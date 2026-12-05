
const router = require("express").Router();

const {
    adminLogin,
    adminLogout,
    checkAdminAuth,
    getAdminProfile
} = require("../Controllers/AdminAuthController");

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

// Public route: Admin login
router.post("/login", adminLogin);

// Public route: Admin logout
router.post("/logout", adminLogout);

// Protected route: Check admin authentication
router.get("/check", AdminAuthMiddleware, checkAdminAuth);

// Protected route: Get admin profile
router.get("/profile", AdminAuthMiddleware, getAdminProfile);

module.exports = router;
