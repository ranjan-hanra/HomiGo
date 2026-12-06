
const { BookingModel } = require("../model/BookingMdel");

const getProviderEarnings = (booking) => {
    // Use the saved commission snapshot for newer bookings.
    if (booking.providerEarnings !== null &&
        booking.providerEarnings !== undefined) {
        return Number(booking.providerEarnings);
    }

    // Fallback for older bookings without commission fields.
    return Math.floor(Number(booking.totalAmount || 0) * 0.9);
};

const getProviderDashboard = async (req, res) => {
    try {
        const providerId = req.provider._id;

        // Only bookings assigned to this provider.
        const bookings = await BookingModel.find({
            provider: providerId,
            assignmentStatus: "assigned"
        })
            .populate("user", "fullname name email phoneNo")
            .populate("service", "name category")
            .sort({ createdAt: -1 });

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

        // Completed and paid bookings only.
        const paidCompletedBookings = bookings.filter(
            booking =>
                booking.status === "completed" &&
                booking.paymentStatus === "paid"
        );

        // Completed bookings awaiting payment.
        const pendingPaymentBookings = bookings.filter(
            booking =>
                booking.status === "completed" &&
                booking.paymentStatus === "pending"
        );

        // Provider's realized earnings.
        const totalEarnings = paidCompletedBookings.reduce(
            (total, booking) =>
                total + getProviderEarnings(booking),
            0
        );

        // Provider's earnings awaiting payment.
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

        // Recent earnings show only completed and paid bookings.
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

        return res.status(200).json({
            success: true,

            stats: {
                totalBookings,
                pendingBookings,
                completedBookings,
                upcomingBookings,
                totalEarnings,
                pendingPayment
            },

            recentBookings,
            recentEarnings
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
