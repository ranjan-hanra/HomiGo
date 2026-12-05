
const express = require("express");
const router = express.Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getProviderApplications,
    getProviderApplicationStats,
    getProviderApplicationById
} = require("../Controllers/AdminProviderApplicationController");
const {
    approveProviderApplication,
    rejectProviderApplication
} = require("../Controllers/AdminProviderApplicationReviewController");
// All routes require admin authentication
router.use(AdminAuthMiddleware);

// Application statistics
router.get("/stats", getProviderApplicationStats);

// Get all applications
router.get("/", getProviderApplications);

// Get one application by ID
router.get("/:id", getProviderApplicationById);
router.use(AdminAuthMiddleware);
router.patch("/:id/approve", approveProviderApplication);
router.patch("/:id/reject", rejectProviderApplication);
module.exports = router;
