
const { BookingModel } = require("../model/BookingMdel");

const {
    generateOTP,
    hashOTP,
    verifyOTP,
    encryptOTP,
    calculateOtpExpiry
} = require("../util/otp");

const normalizeCategory = (category) =>
    String(category || "").trim().toLowerCase();


// Get only category-matching unassigned bookings
const getAvailableBookings = async (req, res) => {
    try {
        const provider = req.provider;

        if (!provider.isVerified || !provider.isAvailable) {
            return res.status(403).json({
                success: false,
                message: "You are not currently eligible for bookings"
            });
        }

        const providerCategories = (provider.categories || [])
            .map(normalizeCategory)
            .filter(Boolean);

        if (providerCategories.length === 0) {
            return res.status(200).json({
                success: true,
                bookings: []
            });
        }

        const bookings = await BookingModel.find({
            provider: null,
            status: "pending",
            assignmentStatus: "unassigned"
        })
            .populate("user", "fullname name email phoneNo")
            .populate("service", "name category")
            .sort({ createdAt: -1 });

        // Only show bookings matching this provider's categories
        const eligibleBookings = bookings.filter((booking) => {
            const serviceCategory = normalizeCategory(
                booking.service?.category
            );

            return serviceCategory &&
                providerCategories.includes(serviceCategory);
        });

        return res.status(200).json({
            success: true,
            bookings: eligibleBookings
        });

    } catch (error) {
        console.error("Get Available Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch available bookings",
            error: error.message
        });
    }
};


// Accept booking / update billing
const acceptBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const provider = req.provider;

        const { amount, paymentStatus } = req.body || {};

        const allowedPaymentStatuses = [
            "pending",
            "paid",
            "failed",
            "refunded"
        ];

        // Validate optional amount
        if (amount !== undefined) {
            const numericAmount = Number(amount);

            if (!Number.isFinite(numericAmount) || numericAmount < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking amount"
                });
            }
        }

        // Validate optional payment status
        if (
            paymentStatus !== undefined &&
            !allowedPaymentStatuses.includes(paymentStatus)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        // Fetch booking and its service category
        const existingBooking = await BookingModel.findById(bookingId)
            .populate("service", "name category");

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // -----------------------------------------------
        // CASE 1: Booking is already assigned to this provider
        // Update billing/payment information only
        // -----------------------------------------------

        if (
            existingBooking.provider &&
            existingBooking.provider.toString() === provider._id.toString()
        ) {
            const updateData = {};

            if (amount !== undefined) {
                updateData.totalAmount = Number(amount);
            }

            if (paymentStatus !== undefined) {
                updateData.paymentStatus = paymentStatus;
            }

            if (Object.keys(updateData).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "No booking information was provided to update"
                });
            }

            const booking = await BookingModel.findOneAndUpdate(
                {
                    _id: bookingId,
                    provider: provider._id
                },
                {
                    $set: updateData
                },
                {
                    new: true,
                    runValidators: true
                }
            )
                .populate("user", "fullname name email phoneNo")
                .populate("service", "name category");

            return res.status(200).json({
                success: true,
                message: "Booking updated successfully",
                booking
            });
        }

        // -----------------------------------------------
        // CASE 2: Provider is accepting an unassigned booking
        // -----------------------------------------------

        if (!provider.isAvailable || !provider.isVerified) {
            return res.status(403).json({
                success: false,
                message: "You are currently unavailable for bookings"
            });
        }

        // Check service category against provider categories
        const serviceCategory = normalizeCategory(
            existingBooking.service?.category
        );

        const providerCategories = (provider.categories || [])
            .map(normalizeCategory)
            .filter(Boolean);

        if (
            !serviceCategory ||
            !providerCategories.includes(serviceCategory)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this service category"
            });
        }

        // Generate a fresh Start OTP when the booking is accepted.
        // The customer can retrieve it from /mybookings.
        const startOTP = generateOTP();

        const otpExpiry = calculateOtpExpiry(
            existingBooking.bookingDate,
            existingBooking.bookingTime
        );

        const updateData = {
            provider: provider._id,
            status: "accepted",
            assignmentStatus: "assigned",

            startOtpHash: hashOTP(startOTP),
            startOtpEncrypted: encryptOTP(startOTP),
            startOtpExpiresAt: otpExpiry,
            startOtpVerified: false
        };

        if (amount !== undefined) {
            updateData.totalAmount = Number(amount);
        }

        if (paymentStatus !== undefined) {
            updateData.paymentStatus = paymentStatus;
        }

        // Atomic assignment:
        // Only one provider can claim this booking successfully.
        const booking = await BookingModel.findOneAndUpdate(
            {
                _id: bookingId,
                provider: null,
                status: "pending",
                assignmentStatus: "unassigned"
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("user", "fullname name email phoneNo")
            .populate("service", "name category");

        if (!booking) {
            return res.status(409).json({
                success: false,
                message: "Booking is no longer available. Another provider may have accepted it."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Booking accepted successfully",
            booking
        });

    } catch (error) {
        console.error("Accept/Update Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking",
            error: error.message
        });
    }
};


// Get provider's own bookings
const getMyBookings = async (req, res) => {
    try {
        const providerId = req.provider._id;

        const bookings = await BookingModel.find({
            provider: providerId,
            assignmentStatus: "assigned"
        })
            .populate("user", "fullname name email phoneNo")
            .populate("service", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your bookings",
            error: error.message
        });
    }
};


// Update booking status
const updateBookingStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { status } = req.body;
        const providerId = req.provider._id;

        const allowedStatuses = ["cancelled"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }

        const booking = await BookingModel.findOne({
            _id: bookingId,
            provider: providerId,
            assignmentStatus: "assigned"
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        booking.status = status;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: `Booking marked as ${status}`,
            booking
        });

    } catch (error) {
        console.error("Update Booking Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking status",
            error: error.message
        });
    }
};


// Verify Start OTP and start the service
const verifyStartOTP = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { otp } = req.body;
        const providerId = req.provider._id;

        if (!otp || !/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP"
            });
        }

        const booking = await BookingModel.findOne({
            _id: bookingId,
            provider: providerId,
            assignmentStatus: "assigned"
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.status !== "accepted") {
            return res.status(400).json({
                success: false,
                message: "This booking is not ready to start"
            });
        }

        if (booking.startOtpVerified) {
            return res.status(400).json({
                success: false,
                message: "Start OTP has already been verified"
            });
        }

        if (
            !booking.startOtpHash ||
            !booking.startOtpExpiresAt ||
            booking.startOtpExpiresAt <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Start OTP has expired"
            });
        }

        const isValidOTP = verifyOTP(
            String(otp),
            booking.startOtpHash
        );

        if (!isValidOTP) {
            return res.status(400).json({
                success: false,
                message: "Incorrect Start OTP"
            });
        }

        const completionOTP = generateOTP();

        booking.startOtpVerified = true;
        booking.startOtpHash = null;
        booking.startOtpEncrypted = null;

        booking.status = "in_progress";

        booking.completionOtpHash = hashOTP(completionOTP);
        booking.completionOtpEncrypted = encryptOTP(completionOTP);
        booking.completionOtpExpiresAt = calculateOtpExpiry(
            booking.bookingDate,
            booking.bookingTime
        );
        booking.completionOtpVerified = false;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Start OTP verified. Service started successfully."
        });

    } catch (error) {
        console.error("Verify Start OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify Start OTP",
            error: error.message
        });
    }
};


// Verify Completion OTP and complete the service
const verifyCompletionOTP = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { otp } = req.body;
        const providerId = req.provider._id;

        if (!otp || !/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP"
            });
        }

        const booking = await BookingModel.findOne({
            _id: bookingId,
            provider: providerId,
            assignmentStatus: "assigned"
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.status !== "in_progress") {
            return res.status(400).json({
                success: false,
                message: "This booking is not currently in progress"
            });
        }

        if (booking.completionOtpVerified) {
            return res.status(400).json({
                success: false,
                message: "Completion OTP has already been verified"
            });
        }

        if (
            !booking.completionOtpHash ||
            !booking.completionOtpExpiresAt ||
            booking.completionOtpExpiresAt <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Completion OTP has expired"
            });
        }

        if (booking.paymentStatus !== "paid") {
            return res.status(400).json({
                success: false,
                message: "Payment must be completed before the task can be marked as completed."
            });
        }

        const isValidOTP = verifyOTP(
            String(otp),
            booking.completionOtpHash
        );

        if (!isValidOTP) {
            return res.status(400).json({
                success: false,
                message: "Incorrect Completion OTP"
            });
        }

        // Calculate HomiGo commission after successful OTP verification.
        const commissionRate = 10;

        const providerEarnings = Math.floor(
            Number(booking.totalAmount) * (1 - commissionRate / 100)
        );

        const platformCommission =
            Number(booking.totalAmount) - providerEarnings;

        // Complete the booking and save the commission snapshot.
        booking.completionOtpVerified = true;
        booking.completionOtpHash = null;
        booking.completionOtpEncrypted = null;

        booking.commissionRate = commissionRate;
        booking.platformCommission = platformCommission;
        booking.providerEarnings = providerEarnings;

        booking.status = "completed";

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Completion OTP verified. Booking completed successfully."
        });

    } catch (error) {
        console.error("Verify Completion OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify Completion OTP",
            error: error.message
        });
    }
};


module.exports = {
    getAvailableBookings,
    acceptBooking,
    getMyBookings,
    updateBookingStatus,
    verifyStartOTP,
    verifyCompletionOTP
};
