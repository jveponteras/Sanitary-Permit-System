import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/user.js";
import { Inspector } from "../models/inspector.js";
import { Application } from "../models/reservation.js";
import bcrypt from "bcryptjs";

// Get all users
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").lean().exec();
    return res.status(200).json({
      success: true,
      data: users,
      count: users.length,
    });
  } catch (error) {
    return next(error);
  }
};

// Get user by ID
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-password").lean().exec();

    if (!user) {
      return next(new ErrorHandler("User not found!", 404));
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

// Create user
export const createUser = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    if (!firstName || !lastName || !email || !phone || !password) {
      return next(new ErrorHandler("Please provide all required fields!", 400));
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ErrorHandler("User already exists with this email!", 400));
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
    });

    const userData = user.toObject();
    delete userData.password;

    return res.status(201).json({
      success: true,
      message: "User created successfully!",
      data: userData,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => err.message);
      return next(new ErrorHandler(validationErrors.join(", "), 400));
    }
    return next(error);
  }
};

// Update user
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, phone, password } = req.body;

    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .select("-password")
      .lean()
      .exec();

    if (!user) {
      return next(new ErrorHandler("User not found!", 404));
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully!",
      data: user,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => err.message);
      return next(new ErrorHandler(validationErrors.join(", "), 400));
    }
    return next(error);
  }
};

// Delete user
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id).lean().exec();

    if (!user) {
      return next(new ErrorHandler("User not found!", 404));
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully!",
    });
  } catch (error) {
    return next(error);
  }
};

// Inspector Management
export const getAllInspectors = async (req, res, next) => {
  try {
    const inspectors = await Inspector.find().select("-password").lean().exec();
    return res.status(200).json({
      success: true,
      data: inspectors,
      count: inspectors.length,
    });
  } catch (error) {
    return next(error);
  }
};

export const createInspector = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(new ErrorHandler("Please provide all required fields!", 400));
    }

    const existingInspector = await Inspector.findOne({ email });
    if (existingInspector) {
      return next(new ErrorHandler("Inspector already exists with this email!", 400));
    }

    const inspector = await Inspector.create({
      name,
      email,
      password,
    });

    const inspectorData = inspector.toObject();
    delete inspectorData.password;

    return res.status(201).json({
      success: true,
      message: "Inspector created successfully!",
      data: inspectorData,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => err.message);
      return next(new ErrorHandler(validationErrors.join(", "), 400));
    }
    return next(error);
  }
};

export const updateInspector = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (email) {
      const emailInUse = await Inspector.findOne({ email, _id: { $ne: id } });
      if (emailInUse) {
        return next(new ErrorHandler("Another inspector already uses this email!", 400));
      }
      updateData.email = email;
    }
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const inspector = await Inspector.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .select("-password")
      .lean()
      .exec();

    if (!inspector) {
      return next(new ErrorHandler("Inspector not found!", 404));
    }

    return res.status(200).json({
      success: true,
      message: "Inspector updated successfully!",
      data: inspector,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => err.message);
      return next(new ErrorHandler(validationErrors.join(", "), 400));
    }
    return next(error);
  }
};

export const deleteInspector = async (req, res, next) => {
  try {
    const { id } = req.params;
    const inspector = await Inspector.findByIdAndDelete(id).lean().exec();

    if (!inspector) {
      return next(new ErrorHandler("Inspector not found!", 404));
    }

    return res.status(200).json({
      success: true,
      message: "Inspector deleted successfully!",
    });
  } catch (error) {
    return next(error);
  }
};

// Get dashboard statistics
export const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalApplications = await Application.countDocuments();
    const pendingApplications = await Application.countDocuments({ status: "Pending" });
    const approvedApplications = await Application.countDocuments({ status: "Approved" });
    const rejectedApplications = await Application.countDocuments({ status: "Rejected" });
    const underReviewApplications = await Application.countDocuments({ status: "Under Review" });

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        underReviewApplications,
      },
    });
  } catch (error) {
    return next(error);
  }
};

