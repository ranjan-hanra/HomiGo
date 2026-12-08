
const router = require("express").Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getAdminDashboardStats,
    getAdminReviews
} = require("../Controllers/AdminDashboardController");

// Dashboard statistics
router.get(
    "/stats",
    AdminAuthMiddleware,
    getAdminDashboardStats
);

// Customer reviews and provider ratings
router.get(
    "/reviews",
    AdminAuthMiddleware,
    getAdminReviews
);

module.exports = router;
