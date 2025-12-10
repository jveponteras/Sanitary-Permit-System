import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "./middlewares/error.js";
import applicationRouter from "./routes/reservationRoute.js";
import authRouter from "./routes/authRoute.js";
import adminRouter from "./routes/adminRoute.js";
import paymentRouter from "./routes/paymentRoute.js";
import inspectorRouter from "./routes/inspectorRoute.js";
import { dbConnection } from "./database/dbConnection.js";
import fs from "fs";

const app = express();

// Resolve config.env relative to this file so dotenv works when starting from project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "config", "config.env") });

// Create uploads directories if they don't exist
const establishmentsDir = path.join(__dirname, "uploads", "establishments");
const inspectionsDir = path.join(__dirname, "uploads", "inspections");
if (!fs.existsSync(establishmentsDir)) {
  fs.mkdirSync(establishmentsDir, { recursive: true });
}
if (!fs.existsSync(inspectionsDir)) {
  fs.mkdirSync(inspectionsDir, { recursive: true });
}

// Configure CORS: allow GET, POST, PUT, DELETE, and OPTIONS. If FRONTEND_URL isn't set, allow requests from any origin
app.use(
  cors({
    origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/application", applicationRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/inspector", inspectorRouter);
app.use("/api/v1/payment", paymentRouter);
app.get("/", (req, res, next)=>{return res.status(200).json({
  success: true,
  message: "Sanitary Permit System API"
})})

// Initialize database connection
dbConnection().catch((err) => {
  console.error("Database connection failed:", err);
});

app.use(errorMiddleware);

export default app;
