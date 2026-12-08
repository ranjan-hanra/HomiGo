
const { BookingModel } = require("../model/BookingMdel");
const ProviderModel = require("../model/ProviderModel");
const UserModel = require("../model/UserModel");
const ReviewModel = require("../model/ReviewModel");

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
                        providerEarnings: {
                            $ifNull: [
                                "$providerEarnings",
                                {
                                    $floor: {
                                        $multiply: ["$totalAmount", 0.9]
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
                                                $multiply: ["$totalAmount", 0.9]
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
                        totalRevenue: { $sum: "$totalAmount" },
                        platformProfit: { $sum: "$platformCommission" },
                        providerEarnings: { $sum: "$providerEarnings" }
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


// =====================================
// ADMIN: PROVIDER REVIEWS
// =====================================

const getAdminReviews = async (req, res) => {
    try {
        const [reviewStats, reviews] = await Promise.all([
            ReviewModel.aggregate([
                {
                    $group: {
                        _id: null,
                        averageRating: { $avg: "$rating" },
                        totalReviews: { $sum: 1 }
                    }
                }
            ]),

            ReviewModel.find()
                .select("rating comment createdAt user provider service")
                .populate("user", "fullname email phoneNo")
                .populate("provider", "name email phoneNo")
                .populate("service", "name category")
                .sort({ createdAt: -1 })
                .limit(50)
                .lean()
        ]);

        const summary = reviewStats[0] || {
            averageRating: 0,
            totalReviews: 0
        };

        return res.status(200).json({
            success: true,
            message: "Customer reviews fetched successfully",
            summary: {
                averageRating: Number(
                    (summary.averageRating || 0).toFixed(2)
                ),
                totalReviews: summary.totalReviews || 0
            },
            reviews
        });

    } catch (error) {
        console.error("Admin Reviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch customer reviews"
        });
    }
};

module.exports = {
    getAdminDashboardStats,
    getAdminReviews
};
