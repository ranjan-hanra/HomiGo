const express = require("express");
const router = express.Router();

const providerAuthMiddleware = require("../Middlewares/ProviderAuthMiddleware");

const {
    getAvailableBookings,
    acceptBooking,
    getMyBookings,
    updateBookingStatus,
    verifyStartOTP,
    verifyCompletionOTP
} = require("../Controllers/ProviderBookingController");

// Available bookings
router.get(
    "/available",
    providerAuthMiddleware,
    getAvailableBookings
);

// Accept booking / update billing
router.put(
    "/:bookingId/accept",
    providerAuthMiddleware,
    acceptBooking
);

// Provider's bookings
router.get(
    "/my-bookings",
    providerAuthMiddleware,
    getMyBookings
);

// Verify Start OTP
router.put(
    "/:bookingId/verify-start-otp",
    providerAuthMiddleware,
    verifyStartOTP
);

// Verify Completion OTP
router.put(
    "/:bookingId/verify-completion-otp",
    providerAuthMiddleware,
    verifyCompletionOTP
);

// Other status updates (currently cancellation only)
router.put(
    "/:bookingId/status",
    providerAuthMiddleware,
    updateBookingStatus
);

module.exports = router;