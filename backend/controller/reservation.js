import ErrorHandler from "../middlewares/error.js";
import { Application } from "../models/reservation.js";
import { Payment } from "../models/payment.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const send_application = async (req, res, next) => {
  try {
    console.log('=== APPLICATION SUBMISSION REQUEST ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Files received:', req.files ? `${req.files.length} files` : 'No files');
    if (req.files && req.files.length > 0) {
      console.log('File details:', req.files.map(f => ({ name: f.originalname, size: f.size, mimetype: f.mimetype })));
    } else {
      console.log('WARNING: No files received!');
    }

    if (!req || !req.body) {
      console.log('ERROR: Request body is missing');
      return next(new ErrorHandler("Request body is missing.", 400));
    }

    const { firstName, lastName, email, phone, businessName, businessAddress, permitType, additionalInfo, inspectionDate, inspectionTime } = req.body;
    
    // Validate required fields
    const missingFields = [];
    if (!firstName || firstName.trim() === "") missingFields.push("First Name");
    if (!lastName || lastName.trim() === "") missingFields.push("Last Name");
    if (!email || email.trim() === "") missingFields.push("Email");
    if (!phone || phone.trim() === "") missingFields.push("Phone");
    if (!permitType || permitType.trim() === "") missingFields.push("Permit Type");
    // Business name and address are optional for bookings
    
    if (missingFields.length > 0) {
      console.log('ERROR: Missing required fields:', missingFields);
      return next(new ErrorHandler(`Please fill in the following fields: ${missingFields.join(", ")}`, 400));
    }

    // Validate and parse inspection date (if provided)
    let parsedInspectionDate = null;
    if (inspectionDate) {
      // Parse date string (format: YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(inspectionDate)) {
        return next(new ErrorHandler("Invalid inspection date format. Expected YYYY-MM-DD", 400));
      }

      const dateParts = inspectionDate.split('-');
      if (dateParts.length !== 3) {
        return next(new ErrorHandler("Invalid inspection date format. Expected YYYY-MM-DD", 400));
      }

      const year = parseInt(dateParts[0], 10);
      const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
      const day = parseInt(dateParts[2], 10);

      // Validate parsed values
      if (isNaN(year) || isNaN(month) || isNaN(day)) {
        return next(new ErrorHandler("Invalid inspection date values", 400));
      }

      const inspectionDateObj = new Date(year, month, day);
      
      // Validate that the date is valid
      if (inspectionDateObj.getFullYear() !== year || 
          inspectionDateObj.getMonth() !== month || 
          inspectionDateObj.getDate() !== day) {
        return next(new ErrorHandler("Invalid inspection date", 400));
      }

      const dayOfWeek = inspectionDateObj.getDay(); // 0 = Sunday, 6 = Saturday
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        return next(new ErrorHandler("Bookings are only available on weekdays (Monday-Friday)!", 400));
      }

      // Create date object for storage (start of day in local timezone)
      parsedInspectionDate = new Date(year, month, day, 0, 0, 0, 0);
      
      console.log('Parsed inspection date:', {
        input: inspectionDate,
        parsed: parsedInspectionDate,
        year,
        month: month + 1, // Display month (1-indexed)
        day
      });
    }

    // Get image paths (optional for booking - inspector will upload inspection images)
    const establishmentImages = req.files && req.files.length > 0 
      ? req.files.map(file => `/uploads/establishments/${file.filename}`)
      : [];

    // Create application with proper date parsing
    const created = await Application.create({ 
      firstName, 
      lastName, 
      email, 
      phone, 
      businessName: businessName || "",
      businessAddress: businessAddress || "",
      permitType, 
      additionalInfo: additionalInfo || "",
      establishmentImages,
      inspectionDate: parsedInspectionDate,
      inspectionTime: inspectionTime || null,
      status: "Pending"
    });

    console.log('Application created with id:', created._id);
    res.status(201).json({
      success: true,
      message: "Application Submitted Successfully!",
      applicationId: created._id,
      status: created.status,
    });
  } catch (error) {
    // If validation fails, delete uploaded files
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const filePath = file.path;
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }

    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return next(new ErrorHandler(validationErrors.join(', '), 400));
    }

    // Handle other errors
    return next(error);
  }
};

// Get all applications - accessible by admin and inspector
const get_applications = async (req, res, next) => {
  try {
    // Query to get all applications, sorted by submission date (newest first)
    const applications = await Application.find()
      .sort({ submittedAt: -1 }) // Sort by newest first
      .populate('inspectorId', 'name email') // Populate inspector details if assigned
      .lean()
      .exec();
    
    return res.status(200).json({ 
      success: true, 
      data: applications,
      count: applications.length
    });
  } catch (error) {
    return next(error);
  }
};

const get_application_by_id = async (req, res, next) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id).lean().exec();
    
    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }

    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return next(error);
  }
};

const update_application_status = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, certificateNumber } = req.body;

    if (!status || !["Pending", "Under Review", "Approved", "Rejected"].includes(status)) {
      return next(new ErrorHandler("Invalid status provided!", 400));
    }

    const updateData = { status };

    // For Approved status, enforce payment and auto-generate certificate number if missing
    if (status === "Approved") {
      const paymentExists = await Payment.findOne({ applicationId: id }).lean().exec();
      if (!paymentExists) {
        return next(
          new ErrorHandler(
            "Cannot approve application: No payment has been recorded for this application.",
            400
          )
        );
      }

      const finalCertNumber =
        (certificateNumber && certificateNumber.toString().trim()) ||
        `SP-${Date.now()}-${id.toString().slice(-6)}`;

      updateData.certificateNumber = finalCertNumber;
      updateData.certificateIssuedAt = new Date();
    }

    const application = await Application.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .lean()
      .exec();

    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully!",
      data: application,
    });
  } catch (error) {
    return next(error);
  }
};

const generate_certificate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id).lean().exec();

    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }

    if (application.status !== "Approved") {
      return next(new ErrorHandler("Certificate can only be generated for approved applications!", 400));
    }

    // Generate certificate number if not exists
    let certificateNumber = application.certificateNumber;
    if (!certificateNumber) {
      certificateNumber = `SP-${Date.now()}-${application._id.toString().slice(-6)}`;
      await Application.findByIdAndUpdate(id, {
        certificateNumber,
        certificateIssuedAt: new Date()
      });
    }

    // Return certificate data (in production, you might want to generate a PDF)
    const certificateData = {
      certificateNumber,
      businessName: application.businessName,
      businessAddress: application.businessAddress,
      permitType: application.permitType,
      ownerName: `${application.firstName} ${application.lastName}`,
      issuedAt: application.certificateIssuedAt || new Date(),
      validUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
    };

    return res.status(200).json({
      success: true,
      message: "Certificate generated successfully!",
      certificate: certificateData
    });
  } catch (error) {
    return next(error);
  }
};

// Get available time slots for a given date
const get_available_time_slots = async (req, res, next) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return next(new ErrorHandler("Date parameter is required!", 400));
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return next(new ErrorHandler("Invalid date format. Expected YYYY-MM-DD", 400));
    }

    // Parse date string (format: YYYY-MM-DD)
    // Create date in local timezone to avoid UTC issues
    const dateParts = date.split('-');
    if (dateParts.length !== 3) {
      return next(new ErrorHandler("Invalid date format. Expected YYYY-MM-DD", 400));
    }

    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
    const day = parseInt(dateParts[2], 10);

    // Validate parsed values
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return next(new ErrorHandler("Invalid date values", 400));
    }

    if (month < 0 || month > 11) {
      return next(new ErrorHandler("Invalid month value", 400));
    }

    if (day < 1 || day > 31) {
      return next(new ErrorHandler("Invalid day value", 400));
    }
    
    const selectedDateObj = new Date(year, month, day);
    
    // Validate that the date is valid
    if (selectedDateObj.getFullYear() !== year || 
        selectedDateObj.getMonth() !== month || 
        selectedDateObj.getDate() !== day) {
      return next(new ErrorHandler("Invalid date", 400));
    }

    const dayOfWeek = selectedDateObj.getDay(); // 0 = Sunday, 6 = Saturday
    
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return next(new ErrorHandler("Bookings are only available on weekdays (Monday-Friday)!", 400));
    }

    // Get all applications with inspection date on the selected date
    // Use the same date parsing method to ensure consistency
    const startOfDay = new Date(year, month, day, 0, 0, 0, 0);
    const endOfDay = new Date(year, month, day, 23, 59, 59, 999);

    // Query for applications on this date
    // We need to check if inspectionDate falls within the day range
    const bookedSlots = await Application.find({
      inspectionDate: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      inspectionTime: { $exists: true, $ne: null }
    }).select("inspectionTime inspectionDate").lean().exec();

    // Additional filter to ensure we're matching the exact date (not just time range)
    // This handles timezone issues by comparing date strings
    const dateString = date; // YYYY-MM-DD format
    const filteredBookedSlots = bookedSlots.filter(slot => {
      if (!slot.inspectionDate) return false;
      const slotDate = new Date(slot.inspectionDate);
      const slotDateString = `${slotDate.getFullYear()}-${String(slotDate.getMonth() + 1).padStart(2, '0')}-${String(slotDate.getDate()).padStart(2, '0')}`;
      return slotDateString === dateString;
    });

    const bookedTimes = filteredBookedSlots.map(slot => slot.inspectionTime).filter(time => time); // Filter out null/undefined

    // Available time slots (9 AM to 5 PM, hourly)
    const allSlots = [
      "09:00", "10:00", "11:00", "12:00", 
      "13:00", "14:00", "15:00", "16:00", "17:00"
    ];

    const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

    // Debug logging (can be removed in production)
    console.log(`Available slots for ${date}:`, availableSlots);
    console.log(`Booked slots for ${date}:`, bookedTimes);
    console.log(`Total bookings found:`, bookedSlots.length);
    console.log(`Filtered bookings:`, filteredBookedSlots.length);

    return res.status(200).json({
      success: true,
      data: availableSlots,
      bookedSlots: bookedTimes
    });
  } catch (error) {
    return next(error);
  }
};

// Upload inspection images (Inspector only)
const upload_inspection_images = async (req, res, next) => {
  try {
    const { id } = req.params;
    const inspectorId = req.body.inspectorId; // Should come from authenticated inspector
    const inspectionRemarks = (req.body.inspectionRemarks || "").toString().trim();

    if (!req.files || req.files.length === 0) {
      return next(new ErrorHandler("At least one inspection image is required!", 400));
    }

    // Get image paths
    const inspectionImages = req.files.map(file => `/uploads/inspections/${file.filename}`);

    // Build update object
    const updateData = {
      $push: { inspectionImages: { $each: inspectionImages } },
      inspectorId: inspectorId || null,
      status: "Under Review"
    };

    if (inspectionRemarks) {
      updateData.inspectionRemarks = inspectionRemarks;
    }

    // Update application with inspection images, remarks, and assign inspector
    const application = await Application.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).lean().exec();

    if (!application) {
      // Delete uploaded files if application not found
      req.files.forEach(file => {
        const filePath = file.path;
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
      return next(new ErrorHandler("Application not found!", 404));
    }

    return res.status(200).json({
      success: true,
      message: "Inspection images uploaded successfully!",
      data: application
    });
  } catch (error) {
    // Delete uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const filePath = file.path;
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    return next(error);
  }
};

// Get applications assigned to inspector
const get_inspector_applications = async (req, res, next) => {
  try {
    const { inspectorId } = req.params;
    
    // Validate inspectorId format (MongoDB ObjectId)
    if (!inspectorId || !inspectorId.match(/^[0-9a-fA-F]{24}$/)) {
      return next(new ErrorHandler("Invalid inspector ID format", 400));
    }
    
    // Query to get applications assigned to specific inspector
    // Includes applications with inspection date/time (booked inspections)
    const applications = await Application.find({
      $or: [
        { inspectorId: inspectorId }, // Assigned to this inspector
        { 
          inspectorId: null, // Not yet assigned
          inspectionDate: { $exists: true, $ne: null }, // But has inspection date
          inspectionTime: { $exists: true, $ne: null }
        }
      ]
    })
    .sort({ inspectionDate: 1, inspectionTime: 1 }) // Sort by inspection date and time
    .populate('inspectorId', 'name email')
    .lean()
    .exec();

    return res.status(200).json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    return next(error);
  }
};

// Get applications by status (for admin filtering)
const get_applications_by_status = async (req, res, next) => {
  try {
    const { status } = req.query;
    
    // Validate status
    const validStatuses = ["Pending", "Under Review", "Approved", "Rejected"];
    if (status && !validStatuses.includes(status)) {
      return next(new ErrorHandler(`Invalid status. Must be one of: ${validStatuses.join(", ")}`, 400));
    }

    // Build query
    const query = {};
    if (status) {
      query.status = status;
    }

    // Query MongoDB for applications by status
    const applications = await Application.find(query)
      .sort({ submittedAt: -1 })
      .populate('inspectorId', 'name email')
      .lean()
      .exec();

    return res.status(200).json({
      success: true,
      data: applications,
      count: applications.length,
      status: status || "all"
    });
  } catch (error) {
    return next(error);
  }
};

// Get applications with inspection date (for inspector dashboard)
const get_booked_applications = async (req, res, next) => {
  try {
    // Query to get all applications that have inspection date/time (booked)
    const applications = await Application.find({
      inspectionDate: { $exists: true, $ne: null },
      inspectionTime: { $exists: true, $ne: null }
    })
    .sort({ inspectionDate: 1, inspectionTime: 1 }) // Sort by inspection date and time
    .populate('inspectorId', 'name email')
    .lean()
    .exec();

    return res.status(200).json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    return next(error);
  }
};

export default send_application;
export { 
  get_applications, 
  get_application_by_id, 
  update_application_status, 
  generate_certificate,
  get_available_time_slots,
  upload_inspection_images,
  get_inspector_applications,
  get_applications_by_status,
  get_booked_applications
};

