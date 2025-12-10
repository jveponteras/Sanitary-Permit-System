import express from "express";
import { registerUser, loginUser, loginAdmin, loginInspector, logout } from "../controller/authController.js";

const router = express.Router();

// User routes
router.post("/user/register", registerUser);
router.post("/user/login", loginUser);

// Admin routes
router.post("/admin/login", loginAdmin);

// Inspector routes
router.post("/inspector/login", loginInspector);

// Logout route
router.get("/logout", logout);

export default router;

