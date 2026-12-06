
const router = require("express").Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getAllAdminProviders,
    getAdminProviderDetails,
    updateAdminProviderVerification
} = require("../Controllers/AdminProviderController");
// GET /api/admin/providers
router.get(
    "/",
    AdminAuthMiddleware,
    getAllAdminProviders
);

// GET /api/admin/providers/:providerId
router.get(
    "/:providerId",
    AdminAuthMiddleware,
    getAdminProviderDetails
);
// PATCH /api/admin/providers/:providerId/verification
router.patch(
    "/:providerId/verification",
    AdminAuthMiddleware,
    updateAdminProviderVerification
);

module.exports = router;
