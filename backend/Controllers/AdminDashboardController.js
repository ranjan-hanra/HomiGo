
const { BookingModel } = require("../model/BookingMdel");
const ProviderModel = require("../model/ProviderModel");
const UserModel = require("../model/UserModel");

const getAdminDashboardStats = async (req, res) => {
    try {
        const [
            totalBookings,
            totalProviders,
            totalCustomers,
            financialResult
        ] = await Promise.all([
            BookingModel.countDocuments(),
            ProviderModel.countDocuments(),
            UserModel.countDocuments(),

            BookingModel.aggregate([
                {
                    $match: {
                        status: "completed",
                        paymentStatus: "paid"
                    }
                },
                {
                    $project: {
                        totalAmount: 1,

                        // Use the saved snapshot for new bookings.
                        // Fall back to 10% for older completed bookings.
                        providerEarnings: {
                            $ifNull: [
                                "$providerEarnings",
                                {
                                    $floor: {
                                        $multiply: [
                                            "$totalAmount",
                                            0.9
                                        ]
                                    }
                                }
                            ]
                        },

                        platformCommission: {
                            $ifNull: [
                                "$platformCommission",
                                {
                                    $subtract: [
                                        "$totalAmount",
                                        {
                                            $floor: {
                                                $multiply: [
                                                    "$totalAmount",
                                                    0.9
                                                ]
                                            }
                                        }
                                    ]
                                }
                            ]
                        }
                    }
                },
                {
                    $group: {
                        _id: null,

                        totalRevenue: {
                            $sum: "$totalAmount"
                        },

                        platformProfit: {
                            $sum: "$platformCommission"
                        },

                        providerEarnings: {
                            $sum: "$providerEarnings"
                        }
                    }
                }
            ])
        ]);

        const financialStats = financialResult[0] || {
            totalRevenue: 0,
            platformProfit: 0,
            providerEarnings: 0
        };

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",

            stats: {
                totalBookings,
                totalProviders,
                totalCustomers,

                totalRevenue: financialStats.totalRevenue,
                platformProfit: financialStats.platformProfit,
                providerEarnings: financialStats.providerEarnings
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

module.exports = { getAdminDashboardStats };
