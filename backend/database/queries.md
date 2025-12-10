# MongoDB Queries for Applications

This document outlines all MongoDB queries used to store and access applications by Inspector and Admin.

## Application Model Schema

The Application model includes the following fields:
- `firstName`, `lastName`, `email`, `phone`
- `businessName`, `businessAddress`, `permitType`
- `establishmentImages` (array of image paths)
- `inspectionImages` (array of image paths - uploaded by inspector)
- `inspectionDate`, `inspectionTime`
- `inspectorId` (ObjectId reference to Inspector)
- `status` (Pending, Under Review, Approved, Rejected)
- `certificateNumber`, `certificateIssuedAt`
- `submittedAt`, `additionalInfo`

## Queries for Storing Applications

### 1. Create New Application (User Booking)
```javascript
// Endpoint: POST /api/v1/application/send
// Controller: send_application

const created = await Application.create({ 
  firstName, 
  lastName, 
  email, 
  phone, 
  businessName: businessName || "",
  businessAddress: businessAddress || "",
  permitType, 
  additionalInfo: additionalInfo || "",
  establishmentImages, // Optional for bookings
  inspectionDate: parsedInspectionDate, // Date object (weekday only)
  inspectionTime: inspectionTime || null,
  status: "Pending"
});
```

## Queries for Accessing Applications

### 2. Get All Applications (Admin & Inspector)
```javascript
// Endpoint: GET /api/v1/application
// Controller: get_applications

const applications = await Application.find()
  .sort({ submittedAt: -1 }) // Newest first
  .populate('inspectorId', 'name email') // Populate inspector details
  .lean()
  .exec();
```

### 3. Get Application by ID
```javascript
// Endpoint: GET /api/v1/application/:id
// Controller: get_application_by_id

const application = await Application.findById(id)
  .populate('inspectorId', 'name email')
  .lean()
  .exec();
```

### 4. Get Applications by Status (Admin Filtering)
```javascript
// Endpoint: GET /api/v1/application/status?status=Pending
// Controller: get_applications_by_status

const query = {};
if (status) {
  query.status = status; // Pending, Under Review, Approved, Rejected
}

const applications = await Application.find(query)
  .sort({ submittedAt: -1 })
  .populate('inspectorId', 'name email')
  .lean()
  .exec();
```

### 5. Get Booked Applications (With Inspection Date/Time)
```javascript
// Endpoint: GET /api/v1/application/booked
// Controller: get_booked_applications

const applications = await Application.find({
  inspectionDate: { $exists: true, $ne: null },
  inspectionTime: { $exists: true, $ne: null }
})
.sort({ inspectionDate: 1, inspectionTime: 1 }) // Sort by inspection date and time
.populate('inspectorId', 'name email')
.lean()
.exec();
```

### 6. Get Applications Assigned to Inspector
```javascript
// Endpoint: GET /api/v1/application/inspector/:inspectorId
// Controller: get_inspector_applications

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
.sort({ inspectionDate: 1, inspectionTime: 1 })
.populate('inspectorId', 'name email')
.lean()
.exec();
```

### 7. Get Available Time Slots for a Date
```javascript
// Endpoint: GET /api/v1/application/available-slots?date=YYYY-MM-DD
// Controller: get_available_time_slots

// Parse date
const dateParts = date.split('-');
const year = parseInt(dateParts[0], 10);
const month = parseInt(dateParts[1], 10) - 1;
const day = parseInt(dateParts[2], 10);

const startOfDay = new Date(year, month, day, 0, 0, 0, 0);
const endOfDay = new Date(year, month, day, 23, 59, 59, 999);

// Find booked slots
const bookedSlots = await Application.find({
  inspectionDate: {
    $gte: startOfDay,
    $lte: endOfDay
  },
  inspectionTime: { $exists: true, $ne: null }
})
.select("inspectionTime inspectionDate")
.lean()
.exec();

// Filter by exact date match (handles timezone issues)
const filteredBookedSlots = bookedSlots.filter(slot => {
  if (!slot.inspectionDate) return false;
  const slotDate = new Date(slot.inspectionDate);
  const slotDateString = `${slotDate.getFullYear()}-${String(slotDate.getMonth() + 1).padStart(2, '0')}-${String(slotDate.getDate()).padStart(2, '0')}`;
  return slotDateString === date;
});
```

### 8. Update Application Status
```javascript
// Endpoint: PUT /api/v1/application/:id/status
// Controller: update_application_status

const updateData = { status };
if (status === "Approved" && certificateNumber) {
  updateData.certificateNumber = certificateNumber;
  updateData.certificateIssuedAt = new Date();
}

const application = await Application.findByIdAndUpdate(
  id,
  updateData,
  { new: true, runValidators: true }
)
.populate('inspectorId', 'name email')
.lean()
.exec();
```

### 9. Upload Inspection Images (Inspector)
```javascript
// Endpoint: POST /api/v1/application/:id/inspection-images
// Controller: upload_inspection_images

const inspectionImages = req.files.map(file => `/uploads/inspections/${file.filename}`);

const application = await Application.findByIdAndUpdate(
  id,
  {
    $push: { inspectionImages: { $each: inspectionImages } },
    inspectorId: inspectorId || null,
    status: "Under Review"
  },
  { new: true, runValidators: true }
)
.populate('inspectorId', 'name email')
.lean()
.exec();
```

## Query Examples for Common Use Cases

### Get Pending Applications for Inspector
```javascript
const pendingApplications = await Application.find({
  status: "Pending",
  inspectionDate: { $exists: true, $ne: null }
})
.sort({ inspectionDate: 1 })
.exec();
```

### Get Applications by Inspector with Status
```javascript
const applications = await Application.find({
  inspectorId: inspectorId,
  status: "Under Review"
})
.sort({ inspectionDate: 1 })
.exec();
```

### Get Approved Applications with Certificates
```javascript
const approvedApplications = await Application.find({
  status: "Approved",
  certificateNumber: { $exists: true, $ne: null }
})
.sort({ certificateIssuedAt: -1 })
.exec();
```

### Get Applications by Date Range
```javascript
const startDate = new Date('2024-01-01');
const endDate = new Date('2024-12-31');

const applications = await Application.find({
  submittedAt: {
    $gte: startDate,
    $lte: endDate
  }
})
.sort({ submittedAt: -1 })
.exec();
```

### Get Applications by Permit Type
```javascript
const applications = await Application.find({
  permitType: "Food Establishment"
})
.sort({ submittedAt: -1 })
.exec();
```

## Indexes Recommendation

For better performance, consider adding these indexes:

```javascript
// In the Application model schema:
applicationSchema.index({ inspectorId: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ inspectionDate: 1 });
applicationSchema.index({ submittedAt: -1 });
applicationSchema.index({ email: 1 });
applicationSchema.index({ permitType: 1 });
```

