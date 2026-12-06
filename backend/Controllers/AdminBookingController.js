
const mongoose = require("mongoose");

const { BookingModel } = require("../model/BookingMdel");
const UserModel = require("../model/UserModel");

// Escape special regex characters in search input.
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET /api/admin/bookings
// Supports pagination, search, booking status and payment status filters.
const getAllAdminBookings = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            status = "",
            paymentStatus = ""
        } = req.query;

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        // Validate booking status.
        const allowedStatuses = [
            "pending",
            "accepted",
            "in_progress",
            "completed",
            "cancelled"
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking status"
                });
            }

            filter.status = status;
        }

        // Validate payment status.
        const allowedPaymentStatuses = [
            "pending",
            "paid",
            "failed",
            "refunded"
        ];

        if (paymentStatus) {
            if (!allowedPaymentStatuses.includes(paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment status"
                });
            }

            filter.paymentStatus = paymentStatus;
        }

        // Search by booking ID, service name, customer details or phone.
        const searchText = String(search).trim();

        if (searchText) {
            const regex = new RegExp(
                escapeRegex(searchText),
                "i"
            );

            const searchConditions = [
                { serviceName: regex },
                { phoneNo: regex }
            ];

            // Search using a valid MongoDB booking ID.
            if (mongoose.Types.ObjectId.isValid(searchText)) {
                searchConditions.push({
                    _id: new mongoose.Types.ObjectId(searchText)
                });
            }

            // Search customer name and email.
            const customerConditions = [
                { fullname: regex },
                { email: regex }
            ];

            // User phoneNo is stored as a Number in UserSchema.
            if (/^\d+$/.test(searchText)) {
                customerConditions.push({
                    phoneNo: Number(searchText)
                });
            }

            const matchingCustomers = await UserModel.find({
                $or: customerConditions
            }).select("_id");

            if (matchingCustomers.length > 0) {
                searchConditions.push({
                    user: {
                        $in: matchingCustomers.map((customer) => customer._id)
                    }
                });
            }

            filter.$or = searchConditions;
        }

        const skip = (currentPage - 1) * pageSize;

        const [bookings, totalBookings] = await Promise.all([
            BookingModel.find(filter)
                // Never send internal OTP secrets to the admin frontend.
                .select(
                    "-startOtpHash -startOtpEncrypted -startOtpExpiresAt " +
                    "-completionOtpHash -completionOtpEncrypted -completionOtpExpiresAt"
                )
                .populate("user", "fullname email phoneNo")
                .populate("service", "name category")
                .populate("provider", "name email phoneNo")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize)
                .lean(),

            BookingModel.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalBookings / pageSize);

        return res.status(200).json({
            success: true,
            message: "Bookings fetched successfully",

            bookings,

            pagination: {
                currentPage,
                pageSize,
                totalBookings,
                totalPages,
                hasNextPage: currentPage < totalPages,
                hasPreviousPage: currentPage > 1
            }
        });

    } catch (error) {
        console.error("Admin Get Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookings",
            error: error.message
        });
    }
};


// GET /api/admin/bookings/:bookingId
// Fetch complete details of a single booking.
const getAdminBookingDetails = async (req, res) => {
    try {
        const { bookingId } = req.params;

        // Validate booking ID
        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await BookingModel.findById(bookingId)
            .select(
                "-startOtpHash -startOtpEncrypted -startOtpExpiresAt " +
                "-completionOtpHash -completionOtpEncrypted -completionOtpExpiresAt"
            )
            .populate("user", "fullname email phoneNo")
            .populate("service", "name category")
            .populate("provider", "name email phoneNo categories")
            .lean();

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Booking details fetched successfully",
            booking
        });

    } catch (error) {
        console.error("Admin Booking Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch booking details",
            error: error.message
        });
    }
};
module.exports = {
    getAllAdminBookings,
    getAdminBookingDetails
};