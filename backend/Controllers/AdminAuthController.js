
const AdminModel = require("../model/AdminModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// --------------------------------------------------
// ADMIN LOGIN
// --------------------------------------------------

module.exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Find admin
        const admin = await AdminModel.findOne({
            email: normalizedEmail
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password"
            });
        }

        // Check whether admin is active
        if (!admin.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your admin account has been deactivated"
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Incorrect email or password"
            });
        }

        // Generate admin JWT
        const token = jwt.sign(
            {
                id: admin._id,
                role: "admin"
            },
            process.env.ADMIN_JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Store token in HTTP-only cookie
        res.cookie("adminToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Admin logged in successfully",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// --------------------------------------------------
// ADMIN LOGOUT
// --------------------------------------------------

module.exports.adminLogout = (req, res) => {
    res.clearCookie("adminToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Admin logged out successfully"
    });
};


// --------------------------------------------------
// CHECK ADMIN AUTHENTICATION
// Requires AdminAuthMiddleware
// --------------------------------------------------

module.exports.checkAdminAuth = async (req, res) => {
    try {
        const admin = await AdminModel.findById(req.adminId)
            .select("-password");

        if (!admin || !admin.isActive) {
            return res.status(401).json({
                success: false,
                authenticated: false,
                message: "Admin account not found or inactive"
            });
        }

        return res.status(200).json({
            success: true,
            authenticated: true,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin Auth Check Error:", error);

        return res.status(500).json({
            success: false,
            authenticated: false,
            message: "Unable to verify admin authentication"
        });
    }
};


// --------------------------------------------------
// GET ADMIN PROFILE
// Requires AdminAuthMiddleware
// --------------------------------------------------

module.exports.getAdminProfile = async (req, res) => {
    try {
        const admin = await AdminModel.findById(req.adminId)
            .select("-password");

        if (!admin || !admin.isActive) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Admin profile fetched successfully",
            admin
        });

    } catch (error) {
        console.error("Get Admin Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch admin profile"
        });
    }
};
