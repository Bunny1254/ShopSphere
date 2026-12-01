
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

dotenv.config();

const connectDB = require("../config/db");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    // Check environment variables
    const {
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PHONE,
      ADMIN_PASSWORD
    } = process.env;

    if (
      !ADMIN_NAME ||
      !ADMIN_EMAIL ||
      !ADMIN_PHONE ||
      !ADMIN_PASSWORD
    ) {
      throw new Error(
        "Please configure all ADMIN variables in .env"
      );
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error(
        "Admin password must contain at least 12 characters"
      );
    }

    // Connect to MongoDB
    await connectDB();

    const email = ADMIN_EMAIL.toLowerCase().trim();

    // Check whether account already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log(
        "An account with this email already exists. No changes were made."
      );
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(
      ADMIN_PASSWORD,
      12
    );

    // Create administrator
    const admin = await User.create({
      name: ADMIN_NAME.trim(),
      email,
      phone: ADMIN_PHONE.trim(),
      passwordHash,
      role: "admin"
    });

    console.log("\nAdmin account created successfully!");
    console.log("Name:", admin.name);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);

  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

createAdmin();
