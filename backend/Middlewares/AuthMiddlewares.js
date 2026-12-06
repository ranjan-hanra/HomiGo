
const jwt = require("jsonwebtoken");
const User = require("../model/UserModel");

const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first",
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find the authenticated customer
        const user = await User.findById(decoded.id).select("_id isActive");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found. Please login again.",
            });
        }

        // Block deactivated accounts
        if (user.isActive === false) {
            res.clearCookie("token");

            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact support.",
            });
        }

        req.userId = user._id;

        next();

    } catch (error) {
        console.error("Authentication Error:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }
};

module.exports = verifyToken;
