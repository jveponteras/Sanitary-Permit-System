import mongoose from "mongoose";
import validator from "validator";

const applicationSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    minLength: [3, "First name must be of at least 3 Characters."],
    maxLength: [30, "First name cannot exceed 30 Characters."],
  },
  lastName: {
    type: String,
    required: true,
    minLength: [3, "Last name must be of at least 3 Characters."],
    maxLength: [30, "Last name cannot exceed 30 Characters."],
  },
  businessName: {
    type: String,
    required: false,
    default: "",
    maxLength: [100, "Business name cannot exceed 100 Characters."],
  },
  businessAddress: {
    type: String,
    required: false,
    default: "",
    maxLength: [200, "Business address cannot exceed 200 Characters."],
  },
  permitType: {
    type: String,
    required: true,
    enum: ["Food Establishment", "Water Supply", "Waste Management", "Building Sanitation", "Health Facility", "Other"],
  },
  email: {
    type: String,
    required: true,
    validate: [validator.isEmail, "Provide a valid email"],
  },
  phone: {
    type: String,
    required: true,
    maxLength: [11, "Phone number must not exceed 11 digits."],
  },
  establishmentImages: {
    type: [String],
    required: false,
    default: []
  },
  additionalInfo: {
    type: String,
    required: false,
    maxLength: [1000, "Additional information cannot exceed 1000 Characters."],
  },
  status: {
    type: String,
    enum: ["Pending", "Under Review", "Approved", "Rejected"],
    default: "Pending"
  },
  certificateNumber: {
    type: String,
    default: null
  },
  certificateIssuedAt: {
    type: Date,
    default: null
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  inspectionDate: {
    type: Date,
    required: false,
    default: null
  },
  inspectionTime: {
    type: String,
    required: false,
    default: null
  },
  inspectorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Inspector",
    required: false,
    default: null
  },
  inspectionImages: {
    type: [String],
    default: []
  },
  inspectionRemarks: {
    type: String,
    required: false,
    default: "",
    maxLength: [1000, "Inspection remarks cannot exceed 1000 Characters."]
  }
});

export const Application = mongoose.model("Application", applicationSchema);
