import express from "express";
import { isAdmin } from "../middlewares/auth.js";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getAllInspectors,
  createInspector,
  updateInspector,
  deleteInspector,
  getDashboardStats,
} from "../controller/adminController.js";
import {
  get_applications,
  get_application_by_id,
  update_application_status,
} from "../controller/reservation.js";
import {
  getAllPayments,
  updatePaymentStatus,
} from "../controller/paymentController.js";

const router = express.Router();

// All admin routes require authentication
router.use(isAdmin);

// Dashboard statistics
router.get("/dashboard/stats", getDashboardStats);

// User management routes
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Inspector management routes
router.get("/inspectors", getAllInspectors);
router.post("/inspectors", createInspector);
router.put("/inspectors/:id", updateInspector);
router.delete("/inspectors/:id", deleteInspector);

// Application management routes
router.get("/applications", get_applications);
router.get("/applications/:id", get_application_by_id);
router.put("/applications/:id/status", update_application_status);

// Payment management routes
router.get("/payments", getAllPayments);
router.put("/payments/:id/status", updatePaymentStatus);

export default router;

