
const { BookingModel } = require("../model/BookingMdel");
const ProviderModel = require("../model/ProviderModel");
const ReviewModel = require("../model/ReviewModel");

const getProviderEarnings = (booking) => {
    if (
        booking.providerEarnings !== null &&
        booking.providerEarnings !== undefined
    ) {
        return Number(booking.providerEarnings);
    }

    return Math.floor(Number(booking.totalAmount || 0) * 0.9);
};

const getProviderDashboard = async (req, res) => {
    try {
        const providerId = req.provider._id;

        // Fetch provider profile and assigned bookings.
        const [provider, bookings] = await Promise.all([
            ProviderModel.findById(providerId).select(
                "name rating reviews"
            ),

            BookingModel.find({
                provider: providerId,
                assignmentStatus: "assigned"
            })
                .populate("user", "fullname name email phoneNo")
                .populate("service", "name category")
                .sort({ createdAt: -1 })
        ]);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found."
            });
        }

        const totalBookings = bookings.length;

        const pendingBookings = bookings.filter(
            booking => booking.status === "pending"
        ).length;

        const completedBookings = bookings.filter(
            booking => booking.status === "completed"
        ).length;

        const upcomingBookings = bookings.filter(
            booking =>
                booking.status === "accepted" ||
                booking.status === "upcoming"
        ).length;

        const paidCompletedBookings = bookings.filter(
            booking =>
                booking.status === "completed" &&
                booking.paymentStatus === "paid"
        );

        const pendingPaymentBookings = bookings.filter(
            booking =>
                booking.status === "completed" &&
                booking.paymentStatus === "pending"
        );

        const totalEarnings = paidCompletedBookings.reduce(
            (total, booking) =>
                total + getProviderEarnings(booking),
            0
        );

        const pendingPayment = pendingPaymentBookings.reduce(
            (total, booking) =>
                total + getProviderEarnings(booking),
            0
        );

        const recentBookings = bookings
            .slice(0, 5)
            .map(booking => ({
                id: booking._id,
                serviceName: booking.serviceName,
                customerName:
                    booking.user?.fullname ||
                    booking.user?.name ||
                    "Customer",
                bookingDate: booking.bookingDate,
                bookingTime: booking.bookingTime,
                totalAmount: booking.totalAmount,
                status: booking.status,
                paymentStatus: booking.paymentStatus
            }));

        const recentEarnings = paidCompletedBookings
            .slice(0, 5)
            .map(booking => ({
                id: booking._id,
                serviceName: booking.serviceName,
                customerName:
                    booking.user?.fullname ||
                    booking.user?.name ||
                    "Customer",
                bookingDate: booking.bookingDate,
                providerEarnings: getProviderEarnings(booking)
            }));

        // Fetch the provider's latest customer reviews.
        const [reviewCount, recentReviews] = await Promise.all([
            ReviewModel.countDocuments({
                provider: providerId
            }),

            ReviewModel.find({
                provider: providerId
            })
                .populate("user", "fullname name")
                .sort({ createdAt: -1 })
                .limit(5)
                .select("rating comment createdAt user service booking")
        ]);

        return res.status(200).json({
            success: true,

            stats: {
                totalBookings,
                pendingBookings,
                completedBookings,
                upcomingBookings,
                totalEarnings,
                pendingPayment,

                // Provider rating information.
                rating: Number(provider.rating || 0),
                totalReviews: reviewCount
            },

            recentBookings,
            recentEarnings,

            recentReviews: recentReviews.map(review => ({
                id: review._id,
                rating: review.rating,
                comment: review.comment,
                customerName:
                    review.user?.fullname ||
                    review.user?.name ||
                    "Customer",
                createdAt: review.createdAt,
                serviceName: review.service?.name || ""
            }))
        });

    } catch (error) {
        console.error("Provider Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load provider dashboard",
            error: error.message
        });
    }
};

module.exports = {
    getProviderDashboard
};
