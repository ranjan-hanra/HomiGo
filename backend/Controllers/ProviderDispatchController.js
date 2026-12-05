
const { BookingModel } = require("../model/BookingMdel");
const ProviderModel = require("../model/ProviderModel");

const {
    generateOTP,
    hashOTP,
    encryptOTP,
    calculateOtpExpiry
} = require("../util/otp");

const {
    processDispatchQueue,
    dispatchBooking,
    normalizeCategory
} = require("../util/bookingDispatch");


// Get only the offer sent to the logged-in provider.
const getAvailableBookings = async (req, res) => {
    try {
        const provider = req.provider;

        if (!provider.isVerified || !provider.isAvailable) {
            return res.status(403).json({
                success: false,
                message: "You are not currently eligible for bookings"
            });
        }

        await processDispatchQueue();

        const bookings = await BookingModel.find({
            offeredProvider: provider._id,
            assignmentStatus: "offered",
            offerExpiresAt: { $gt: new Date() },
            provider: null,
            status: "pending"
        })
            .populate("user", "fullname name email phoneNo")
            .populate("service", "name category")
            .sort({ offerExpiresAt: 1 });

        return res.status(200).json({
            success: true,
            bookings
        });

    } catch (error) {
        console.error("Get Provider Offers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch booking offers",
            error: error.message
        });
    }
};


// Accept an offer. Also supports the existing billing update
// operation for bookings already assigned to this provider.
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

        if (amount !== undefined) {
            const numericAmount = Number(amount);

            if (!Number.isFinite(numericAmount) || numericAmount < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking amount"
                });
            }
        }

        if (
            paymentStatus !== undefined &&
            !allowedPaymentStatuses.includes(paymentStatus)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        // Existing assigned booking: update billing only.
        const assignedBooking = await BookingModel.findOne({
            _id: bookingId,
            provider: provider._id,
            assignmentStatus: "assigned"
        });

        if (assignedBooking) {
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
                    message: "No billing information was provided"
                });
            }

            const updatedBooking = await BookingModel.findOneAndUpdate(
                {
                    _id: bookingId,
                    provider: provider._id,
                    assignmentStatus: "assigned"
                },
                { $set: updateData },
                { new: true, runValidators: true }
            )
                .populate("user", "fullname name email phoneNo")
                .populate("service", "name category");

            return res.status(200).json({
                success: true,
                message: "Booking billing updated successfully",
                booking: updatedBooking
            });
        }

        if (!provider.isVerified || !provider.isAvailable) {
            return res.status(403).json({
                success: false,
                message: "You are currently unavailable for bookings"
            });
        }

        // Confirm this provider is still eligible for this category.
        const existingBooking = await BookingModel.findById(bookingId)
            .populate("service", "name category");

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const serviceCategory = normalizeCategory(
            existingBooking.service?.category
        );

        const providerCategories = (provider.categories || [])
            .map(normalizeCategory);

        if (!providerCategories.includes(serviceCategory)) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this service category"
            });
        }

        // Generate OTP only when the offer is accepted.
        const startOTP = generateOTP();

        const otpExpiry = calculateOtpExpiry(
            existingBooking.bookingDate,
            existingBooking.bookingTime
        );

        const updateData = {
            provider: provider._id,
            assignmentStatus: "assigned",
            status: "accepted",

            offeredProvider: null,
            offerExpiresAt: null,

            startOtpHash: hashOTP(startOTP),
            startOtpEncrypted: encryptOTP(startOTP),
            startOtpExpiresAt: otpExpiry,
            startOtpVerified: false,

            completionOtpHash: null,
            completionOtpEncrypted: null,
            completionOtpExpiresAt: null,
            completionOtpVerified: false
        };

        if (amount !== undefined) {
            updateData.totalAmount = Number(amount);
        }

        if (paymentStatus !== undefined) {
            updateData.paymentStatus = paymentStatus;
        }

        // The provider must be the current offer recipient.
        // The expiry check and assignment happen atomically.
        const booking = await BookingModel.findOneAndUpdate(
            {
                _id: bookingId,
                provider: null,
                offeredProvider: provider._id,
                assignmentStatus: "offered",
                offerExpiresAt: { $gt: new Date() },
                status: "pending"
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
                message: "This offer has expired or is no longer available"
            });
        }

        // Never return OTP hashes or encrypted OTP to the provider.
        const safeBooking = booking.toObject();

        delete safeBooking.startOtpHash;
        delete safeBooking.startOtpEncrypted;
        delete safeBooking.startOtpExpiresAt;
        delete safeBooking.completionOtpHash;
        delete safeBooking.completionOtpEncrypted;
        delete safeBooking.completionOtpExpiresAt;

        return res.status(200).json({
            success: true,
            message: "Booking accepted successfully",
            booking: safeBooking
        });

    } catch (error) {
        console.error("Accept Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to accept booking",
            error: error.message
        });
    }
};


// Reject the current offer and immediately try the next provider.
const rejectBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const providerId = req.provider._id;

        const rejectedBooking = await BookingModel.findOneAndUpdate(
            {
                _id: bookingId,
                provider: null,
                offeredProvider: providerId,
                assignmentStatus: "offered",
                offerExpiresAt: { $gt: new Date() },
                status: "pending"
            },
            {
                $addToSet: {
                    rejectedProviders: providerId
                },
                $set: {
                    assignmentStatus: "searching",
                    offeredProvider: null,
                    offerExpiresAt: null
                }
            },
            {
                new: true
            }
        );

        if (!rejectedBooking) {
            return res.status(409).json({
                success: false,
                message: "Offer has expired or is no longer available"
            });
        }

        // Immediately attempt to find the next provider.
        await dispatchBooking(bookingId);

        return res.status(200).json({
            success: true,
            message: "Offer rejected. Searching for the next provider."
        });

    } catch (error) {
        console.error("Reject Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject booking",
            error: error.message
        });
    }
};

module.exports = {
    getAvailableBookings,
    acceptBooking,
    rejectBooking
};
