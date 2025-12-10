import express from "express";
import { isInspector } from "../middlewares/auth.js";
import {
  getAllPayments,
  updatePaymentStatus,
  createCashPayment,
} from "../controller/paymentController.js";

const router = express.Router();

// All inspector routes require inspector authentication
router.use(isInspector);

// Payments: inspectors can view and confirm payments
router.get("/payments", getAllPayments);
router.put("/payments/:id/status", updatePaymentStatus);
router.post("/payments/cash", createCashPayment);

export default router;


