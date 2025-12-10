import mongoose from "mongoose";
import { Admin } from "../models/admin.js";
import { Inspector } from "../models/inspector.js";

export const dbConnection = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is not defined. Skipping database connection. Check backend/config/config.env and dotenv loading.");
    return;
  }

  try {
    await mongoose.connect(uri, {
      dbName: "RESERVATIONS",
    });
    console.log("Connected to database!");
    
    // Create default admin if it doesn't exist
    await createDefaultAdmin();
    // Create default inspector if it doesn't exist
    await createDefaultInspector();
  } catch (err) {
    console.error(`Some error occurred while connecting to database: ${err}`);
  }
};

const createDefaultAdmin = async () => {
  try {
    const adminExists = await Admin.findOne({ email: "admin@admin.com" });
    if (!adminExists) {
      const defaultAdmin = await Admin.create({
        name: "Admin",
        email: "admin@admin.com",
        password: "admin123",
        role: "super_admin",
      });
      console.log("Default admin created:", defaultAdmin.email);
    } else {
      console.log("Default admin already exists");
    }
  } catch (error) {
    console.error("Error creating default admin:", error);
  }
};

const createDefaultInspector = async () => {
  try {
    const inspectorExists = await Inspector.findOne({ email: "inspector@inspector.com" });
    if (!inspectorExists) {
      const defaultInspector = await Inspector.create({
        name: "Inspector",
        email: "inspector@inspector.com",
        password: "inspector123",
        role: "inspector",
      });
      console.log("Default inspector created:", defaultInspector.email);
    } else {
      console.log("Default inspector already exists");
    }
  } catch (error) {
    console.error("Error creating default inspector:", error);
  }
};
