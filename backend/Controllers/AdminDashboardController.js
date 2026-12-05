
const {BookingModel} = require("../model/BookingMdel");
const ProviderModel = require("../model/ProviderModel");
const UserModel = require("../model/UserModel");
console.log("BookingModel:", typeof BookingModel);
console.log("ProviderModel:", typeof ProviderModel);
console.log("UserModel:", typeof UserModel);
const getAdminDashboardStats = async (req, res) => {
    try {
        // Fetch all dashboard statistics simultaneously
        const [
            totalBookings,
            totalProviders,
            totalCustomers,
            revenueResult
        ] = await Promise.all([

            // Count all bookings
            BookingModel.countDocuments(),

            // Count all providers
            ProviderModel.countDocuments(),

            // Count all registered customers
            UserModel.countDocuments(),

            // Calculate revenue from completed and paid bookings
            BookingModel.aggregate([
                {
                    $match: {
                        status: "completed",
                        paymentStatus: "paid"
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: {
                            $sum: "$totalAmount"
                        }
                    }
                }
            ])
        ]);

        const totalRevenue = revenueResult.length > 0
            ? revenueResult[0].totalRevenue
            : 0;

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            stats: {
                totalBookings,
                totalProviders,
                totalCustomers,
                totalRevenue
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Statistics Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics"
        });
    }
};

module.exports = {
    getAdminDashboardStats
};
