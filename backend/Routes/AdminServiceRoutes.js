const router = require("express").Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getAdminServices,
    createAdminService,
    updateAdminService,
    updateAdminServiceStatus
} = require("../Controllers/AdminServiceController");

// Fetch all services
router.get(
    "/",
    AdminAuthMiddleware,
    getAdminServices
);

// Create a service
router.post(
    "/",
    AdminAuthMiddleware,
    createAdminService
);

// Update service details
router.put(
    "/:serviceId",
    AdminAuthMiddleware,
    updateAdminService
);

// Enable or disable a service
router.patch(
    "/:serviceId/status",
    AdminAuthMiddleware,
    updateAdminServiceStatus
);

module.exports = router;