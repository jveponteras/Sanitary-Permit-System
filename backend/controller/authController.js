import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/user.js";
import { Admin } from "../models/admin.js";
import { Inspector } from "../models/inspector.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "default_secret_key";
const JWT_EXPIRE = process.env.JWT_EXPIRE || "7d";

// User Registration
export const registerUser = async (req, res, next) => {
  const { firstName, lastName, email, phone, password } = req.body;

  if (!firstName || !lastName || !email || !phone || !password) {
    return next(new ErrorHandler("Please Fill Full Registration Form!", 400));
  }

  try {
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

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRE,
    });

    res.cookie("token", token, {
      httpOnly: true,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      sameSite: "none",
      secure: true,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map((err) => err.message);
      return next(new ErrorHandler(validationErrors.join(", "), 400));
    }
    return next(error);
  }
};

// User Login
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Please provide email and password!", 400));
  }

  try {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return next(new ErrorHandler("Invalid email or password!", 401));
    }

    const isPasswordMatched = await user.comparePassword(password);

    if (!isPasswordMatched) {
      return next(new ErrorHandler("Invalid email or password!", 401));
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRE,
    });

    res.cookie("token", token, {
      httpOnly: true,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      sameSite: "none",
      secure: true,
    });

    res.status(200).json({
      success: true,
      message: "User logged in successfully!",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// Admin Login
export const loginAdmin = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Please provide email and password!", 400));
  }

  try {
    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin) {
      return next(new ErrorHandler("Invalid email or password!", 401));
    }

    const isPasswordMatched = await admin.comparePassword(password);

    if (!isPasswordMatched) {
      return next(new ErrorHandler("Invalid email or password!", 401));
    }

    const token = jwt.sign({ id: admin._id, email: admin.email, role: admin.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRE,
    });

    res.cookie("adminToken", token, {
      httpOnly: true,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      sameSite: "none",
      secure: true,
    });

    res.status(200).json({
      success: true,
      message: "Admin logged in successfully!",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// Inspector Login
export const loginInspector = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Please provide email and password!", 400));
  }

  try {
    const inspector = await Inspector.findOne({ email }).select("+password");

    if (!inspector) {
      return next(new ErrorHandler("Invalid email or password!", 401));
    }

    const isPasswordMatched = await inspector.comparePassword(password);

    if (!isPasswordMatched) {
      return next(new ErrorHandler("Invalid email or password!", 401));
    }

    const token = jwt.sign({ id: inspector._id, email: inspector.email, role: inspector.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRE,
    });

    res.cookie("inspectorToken", token, {
      httpOnly: true,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      sameSite: "none",
      secure: true,
    });

    res.status(200).json({
      success: true,
      message: "Inspector logged in successfully!",
      token,
      inspector: {
        id: inspector._id,
        name: inspector.name,
        email: inspector.email,
        role: inspector.role,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// Logout
export const logout = async (req, res, next) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(Date.now()),
    sameSite: "none",
    secure: true,
  });

  res.cookie("adminToken", "", {
    httpOnly: true,
    expires: new Date(Date.now()),
    sameSite: "none",
    secure: true,
  });

  res.cookie("inspectorToken", "", {
    httpOnly: true,
    expires: new Date(Date.now()),
    sameSite: "none",
    secure: true,
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully!",
  });
};

