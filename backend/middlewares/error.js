class ErrorHandler extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorMiddleware = (err, req, res, next) => {
  err.message = err.message || "Internal Server Error";
  err.statusCode = err.statusCode || 500;

  if (err.name === "CastError") {
    const message = `Resource not found. Invalid: ${err.path}`;
    err = new ErrorHandler(message, 400);
  }

  if (err.name === 'ValidationError') {
    const validationErrors = Object.values(err.errors).map(e => e.message);
    err = new ErrorHandler(validationErrors.join(', '), 400);
  }

  // Handle multer errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      err = new ErrorHandler('File size too large. Maximum size is 5MB per file.', 400);
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      err = new ErrorHandler('Too many files. Maximum 10 files allowed.', 400);
    } else {
      err = new ErrorHandler(err.message || 'File upload error.', 400);
    }
  }

  return res.status(err.statusCode).json({
    success: false,
    message: err.message,
  });
};

export default ErrorHandler;
