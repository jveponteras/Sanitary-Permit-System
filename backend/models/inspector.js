import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";

const inspectorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minLength: [3, "Name must be of at least 3 Characters."],
    maxLength: [50, "Name cannot exceed 50 Characters."],
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: [validator.isEmail, "Provide a valid email"],
  },
  password: {
    type: String,
    required: true,
    minLength: [6, "Password must be at least 6 characters"],
    select: false,
  },
  role: {
    type: String,
    enum: ["inspector"],
    default: "inspector",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

inspectorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
});

inspectorSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

export const Inspector = mongoose.model("Inspector", inspectorSchema);

