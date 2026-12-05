
const router = require("express").Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getAdminDashboardStats
} = require("../Controllers/AdminDashboardController");

// Protected admin dashboard statistics
router.get(
    "/stats",
    AdminAuthMiddleware,
    getAdminDashboardStats
);

module.exports = router;
