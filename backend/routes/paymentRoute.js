import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import {
  createPayment,
  getPaymentsByApplication,
} from "../controller/paymentController.js";

const router = express.Router();

// User must be authenticated to create or view payments
router.use(isAuthenticated);

// POST /api/v1/payment -> create a new payment
router.post("/", createPayment);

// GET /api/v1/payment/application/:applicationId -> list payments for one application
router.get("/application/:applicationId", getPaymentsByApplication);

export default router;


