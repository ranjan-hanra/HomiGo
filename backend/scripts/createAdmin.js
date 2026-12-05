
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const AdminModel = require("../model/AdminModel");

const createAdmin = async () => {
    try {
        // Read admin credentials from environment variables
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        // Validate environment variables
        if (!name || !email || !password) {
            throw new Error(
                "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env"
            );
        }

        if (password.length < 12) {
            throw new Error(
                "Admin password must contain at least 12 characters"
            );
        }

        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from .env");
        }

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully");

        // Check whether admin already exists
        const existingAdmin = await AdminModel.findOne({ email });

        if (existingAdmin) {
            console.log("Admin account already exists. No changes made.");
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create admin account
        const admin = await AdminModel.create({
            name,
            email,
            password: hashedPassword,
            role: "admin",
            isActive: true
        });

        console.log("Admin account created successfully!");
        console.log("Admin ID:", admin._id);
        console.log("Admin Email:", admin.email);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;

    } finally {
        // Close database connection
        await mongoose.disconnect();
        console.log("MongoDB connection closed");
    }
};

createAdmin();
