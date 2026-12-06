
const router = require("express").Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getAllAdminCustomers,
    getAdminCustomerDetails,
    updateAdminCustomerStatus
} = require("../Controllers/AdminCustomerController");
// GET /api/admin/customers
router.get(
    "/",
    AdminAuthMiddleware,
    getAllAdminCustomers
);

// GET /api/admin/customers/:customerId
router.get(
    "/:customerId",
    AdminAuthMiddleware,
    getAdminCustomerDetails
);
// PATCH /api/admin/customers/:customerId/status
router.patch(
    "/:customerId/status",
    AdminAuthMiddleware,
    updateAdminCustomerStatus
);
module.exports = router;
