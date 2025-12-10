import jwt from "jsonwebtoken";
import ErrorHandler from "./error.js";

export const isAuthenticated = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return next(new ErrorHandler("User not authenticated!", 401));
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "default_secret_key"
    );
    req.user = decoded;
    next();
  } catch (error) {
    return next(new ErrorHandler("Invalid token!", 401));
  }
};

export const isAdmin = (req, res, next) => {
  const token = req.cookies.adminToken;

  if (!token) {
    return next(new ErrorHandler("Admin not authenticated!", 401));
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "default_secret_key"
    );
    req.admin = decoded;
    next();
  } catch (error) {
    return next(new ErrorHandler("Invalid admin token!", 401));
  }
};

export const isInspector = (req, res, next) => {
  const token = req.cookies.inspectorToken;

  if (!token) {
    return next(new ErrorHandler("Inspector not authenticated!", 401));
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "default_secret_key"
    );
    req.inspector = decoded;
    next();
  } catch (error) {
    return next(new ErrorHandler("Invalid inspector token!", 401));
  }
};

