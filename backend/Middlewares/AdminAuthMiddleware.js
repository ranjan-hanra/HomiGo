
const jwt = require("jsonwebtoken");
const AdminModel = require("../model/AdminModel");

const AdminAuthMiddleware = async (req, res, next) => {
    try {
        // 1. Get admin token from HTTP-only cookie
        const token = req.cookies?.adminToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Admin authentication required"
            });
        }

        // 2. Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.ADMIN_JWT_SECRET
        );

        // 3. Check admin role
        if (
            !decoded.id ||
            decoded.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin privileges required."
            });
        }

        // 4. Check whether admin exists and is active
        const admin = await AdminModel.findById(decoded.id)
            .select("_id role isActive");

        if (!admin || !admin.isActive || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin account is inactive or unavailable"
            });
        }

        // 5. Attach admin information to request
        req.adminId = admin._id;
        req.adminRole = admin.role;

        // 6. Continue to protected route
        next();

    } catch (error) {
        console.error("Admin Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin session"
        });
    }
};

module.exports = AdminAuthMiddleware;
