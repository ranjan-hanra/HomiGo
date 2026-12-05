
const express = require("express");
const router = express.Router();

const providerAuthMiddleware = require("../Middlewares/ProviderAuthMiddleware");

// Existing booking lifecycle controllers
const {
    getMyBookings,
    updateBookingStatus,
    verifyStartOTP,
    verifyCompletionOTP
} = require("../Controllers/ProviderBookingController");

// Phase 3 dispatch controllers
const {
    getAvailableBookings,
    acceptBooking,
    rejectBooking
} = require("../Controllers/ProviderDispatchController");


// ========================================
// PHASE 3: PROVIDER DISPATCH
// ========================================

// Get booking offers assigned to this provider
router.get(
    "/available",
    providerAuthMiddleware,
    getAvailableBookings
);

// Accept an incoming booking offer
router.put(
    "/:bookingId/accept",
    providerAuthMiddleware,
    acceptBooking
);

// Reject an incoming booking offer
router.put(
    "/:bookingId/reject",
    providerAuthMiddleware,
    rejectBooking
);


// ========================================
// EXISTING PROVIDER BOOKING MANAGEMENT
// ========================================

// Get provider's accepted and assigned bookings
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

// Cancel booking
router.put(
    "/:bookingId/status",
    providerAuthMiddleware,
    updateBookingStatus
);

module.exports = router;
