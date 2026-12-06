const router = require("express").Router();

const AdminAuthMiddleware = require("../Middlewares/AdminAuthMiddleware");

const {
    getAllAdminBookings,
    getAdminBookingDetails
} = require("../Controllers/AdminBookingController");

// Get all bookings with search, filters and pagination.
router.get(
    "/",
    AdminAuthMiddleware,
    getAllAdminBookings
);

// Get details of a specific booking.
router.get(
    "/:bookingId",
    AdminAuthMiddleware,
    getAdminBookingDetails
);

module.exports = router;