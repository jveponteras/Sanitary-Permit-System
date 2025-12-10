import express from "express";
import send_application, { 
  get_applications, 
  get_application_by_id, 
  update_application_status, 
  generate_certificate,
  get_available_time_slots,
  upload_inspection_images,
  get_inspector_applications,
  get_applications_by_status,
  get_booked_applications
} from "../controller/reservation.js";
import { uploadMultiple, uploadInspectionImages } from "../middlewares/upload.js";
import ErrorHandler from "../middlewares/error.js";

const router = express.Router();

// Error handling wrapper for multer
const handleUpload = (req, res, next) => {
  uploadMultiple(req, res, (err) => {
    if (err) {
      if (err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new ErrorHandler('File size too large. Maximum size is 5MB per file.', 400));
        } else if (err.code === 'LIMIT_FILE_COUNT') {
          return next(new ErrorHandler('Too many files. Maximum 10 files allowed.', 400));
        }
      }
      return next(new ErrorHandler(err.message || 'File upload error.', 400));
    }
    next();
  });
};

// POST routes must come before GET routes with parameters to avoid conflicts
// POST /api/v1/application/send -> create a new application (alternate path)
router.post("/send", handleUpload, send_application);

// POST /api/v1/application/ -> create a new application with file upload
router.post("/", handleUpload, send_application);

// GET /api/v1/application/available-slots -> get available time slots for a date (MUST come before :id routes)
router.get("/available-slots", get_available_time_slots);

// GET /api/v1/application/booked -> get all booked applications (with inspection date/time)
router.get("/booked", get_booked_applications);

// GET /api/v1/application/status -> get applications by status (for admin filtering)
router.get("/status", get_applications_by_status);

// GET /api/v1/application/inspector/:inspectorId -> get applications assigned to inspector (MUST come before :id routes)
router.get("/inspector/:inspectorId", get_inspector_applications);

// GET /api/v1/application/:id/certificate -> generate/get certificate (must come before :id)
router.get("/:id/certificate", generate_certificate);

// GET /api/v1/application/:id -> get application by id
router.get("/:id", get_application_by_id);

// GET /api/v1/application/ -> list all applications (or empty array)
router.get("/", get_applications);

// PUT /api/v1/application/:id/status -> update application status
router.put("/:id/status", update_application_status);

// POST /api/v1/application/:id/inspection-images -> upload inspection images (inspector)
const handleInspectionUpload = (req, res, next) => {
  uploadInspectionImages(req, res, (err) => {
    if (err) {
      if (err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new ErrorHandler('File size too large. Maximum size is 5MB per file.', 400));
        } else if (err.code === 'LIMIT_FILE_COUNT') {
          return next(new ErrorHandler('Too many files. Maximum 10 files allowed.', 400));
        }
      }
      return next(new ErrorHandler(err.message || 'File upload error.', 400));
    }
    next();
  });
};
router.post("/:id/inspection-images", handleInspectionUpload, upload_inspection_images);

export default router;
