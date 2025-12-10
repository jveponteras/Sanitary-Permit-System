import ErrorHandler from "../middlewares/error.js";
import { Payment } from "../models/payment.js";
import { Application } from "../models/reservation.js";

// Create a payment record from user
export const createPayment = async (req, res, next) => {
  try {
    const { applicationId, amount, method, referenceNumber, payerName, email, notes } = req.body;

    if (!applicationId || !amount || !payerName || !email) {
      return next(new ErrorHandler("Application, payer name, email and amount are required.", 400));
    }

    const application = await Application.findById(applicationId).lean().exec();
    if (!application) {
      return next(new ErrorHandler("Application not found for this payment.", 404));
    }

    const payment = await Payment.create({
      applicationId,
      amount,
      method: method || "Cash",
      referenceNumber: referenceNumber || "",
      payerName,
      email,
      notes: notes || "",
      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully!",
      data: payment,
    });
  } catch (error) {
    return next(error);
  }
};

// Get payments for a specific application (user view)
export const getPaymentsByApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    if (!applicationId) {
      return next(new ErrorHandler("Application ID is required.", 400));
    }

    const payments = await Payment.find({ applicationId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return res.status(200).json({
      success: true,
      data: payments,
      count: payments.length,
    });
  } catch (error) {
    return next(error);
  }
};

// Admin: list all payments
export const getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate("applicationId", "firstName lastName businessName permitType status")
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return res.status(200).json({
      success: true,
      data: payments,
      count: payments.length,
    });
  } catch (error) {
    return next(error);
  }
};

// Admin: update payment status
export const updatePaymentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["Pending", "Paid", "Failed", "Refunded"];
    if (!status || !validStatuses.includes(status)) {
      return next(new ErrorHandler(`Invalid status. Must be one of: ${validStatuses.join(", ")}`, 400));
    }

    const payment = await Payment.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .lean()
      .exec();

    if (!payment) {
      return next(new ErrorHandler("Payment not found.", 404));
    }

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully!",
      data: payment,
    });
  } catch (error) {
    return next(error);
  }
};

// Inspector: create cash payment record
export const createCashPayment = async (req, res, next) => {
  try {
    const { applicationId, amount } = req.body;

    if (!applicationId || !amount || Number(amount) <= 0) {
      return next(new ErrorHandler("Application ID and valid amount are required.", 400));
    }

    const application = await Application.findById(applicationId).lean().exec();
    if (!application) {
      return next(new ErrorHandler("Application not found.", 404));
    }

    // Check if payment already exists for this application
    const existingPayment = await Payment.findOne({ applicationId }).lean().exec();
    if (existingPayment) {
      return next(new ErrorHandler("Payment already exists for this application. Please update the existing payment instead.", 400));
    }

    const payment = await Payment.create({
      applicationId,
      amount: Number(amount),
      method: "Cash",
      referenceNumber: "",
      payerName: `${application.firstName} ${application.lastName}`,
      email: application.email,
      notes: "Cash payment recorded by inspector during inspection",
      status: "Paid", // Automatically mark as paid when inspector records it
    });

    return res.status(201).json({
      success: true,
      message: "Cash payment recorded successfully!",
      data: payment,
    });
  } catch (error) {
    return next(error);
  }
};


