
const mongoose = require("mongoose");

const ProviderModel = require("../model/ProviderModel");
const { BookingModel } = require("../model/BookingMdel");

// GET ALL PROVIDERS
const getAllAdminProviders = async (req, res) => {
    try {
        const search = (req.query.search || "").trim();
        const category = (req.query.category || "").trim().toLowerCase();
        const availability = req.query.availability || "all";
        const verification = req.query.verification || "all";

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const filter = {};

        // SEARCH PROVIDERS
        if (search) {
            const safeSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
                { phoneNo: { $regex: safeSearch, $options: "i" } }
            ];
        }

        // CATEGORY FILTER
        if (category) {
            filter.categories = category;
        }

        // AVAILABILITY FILTER
        if (availability === "available") {
            filter.isAvailable = true;
        } else if (availability === "unavailable") {
            filter.isAvailable = false;
        }

        // VERIFICATION FILTER
        if (verification === "verified") {
            filter.isVerified = true;
        } else if (verification === "unverified") {
            filter.isVerified = false;
        }

        const [providers, totalProviders] = await Promise.all([
            ProviderModel.find(filter)
                .select(
                    "-password -passwordSetupTokenHash -passwordSetupExpires"
                )
                .sort({ _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            ProviderModel.countDocuments(filter)
        ]);

        // GET BOOKING COUNTS FOR LISTED PROVIDERS
        const providerIds = providers.map(provider => provider._id);

        const bookingCounts = await BookingModel.aggregate([
            {
                $match: {
                    provider: { $in: providerIds }
                }
            },
            {
                $group: {
                    _id: "$provider",
                    totalBookings: { $sum: 1 }
                }
            }
        ]);

        const bookingCountMap = new Map(
            bookingCounts.map(item => [
                item._id.toString(),
                item.totalBookings
            ])
        );

        const formattedProviders = providers.map(provider => ({
            ...provider,
            totalBookings:
                bookingCountMap.get(provider._id.toString()) || 0
        }));

        return res.status(200).json({
            success: true,
            message: "Providers fetched successfully",
            providers: formattedProviders,
            pagination: {
                currentPage: page,
                totalPages: Math.max(
                    1,
                    Math.ceil(totalProviders / limit)
                ),
                totalProviders,
                limit
            }
        });

    } catch (error) {
        console.error("Admin Providers Fetch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch providers"
        });
    }
};


// GET PROVIDER DETAILS AND BOOKING HISTORY
const getAdminProviderDetails = async (req, res) => {
    try {
        const { providerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(providerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID"
            });
        }

        const provider = await ProviderModel.findById(providerId)
            .select(
                "-password -passwordSetupTokenHash -passwordSetupExpires"
            )
            .lean();

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        const bookings = await BookingModel.find({
            provider: providerId
        })
            .select(
                "-startOtpHash -startOtpEncrypted -startOtpExpiresAt " +
                "-completionOtpHash -completionOtpEncrypted -completionOtpExpiresAt"
            )
            .populate("user", "fullname email phoneNo")
            .populate("service", "name category price")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Provider details fetched successfully",
            provider: {
                ...provider,
                totalBookings: bookings.length
            },
            bookings
        });

    } catch (error) {
        console.error("Admin Provider Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch provider details"
        });
    }
};


// UPDATE PROVIDER VERIFICATION STATUS
const updateAdminProviderVerification = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { isVerified } = req.body;

        if (!mongoose.Types.ObjectId.isValid(providerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID"
            });
        }

        if (typeof isVerified !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isVerified must be a boolean value"
            });
        }

        const provider = await ProviderModel.findById(providerId);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        provider.isVerified = isVerified;
        await provider.save();

        return res.status(200).json({
            success: true,
            message: isVerified
                ? "Provider verified successfully"
                : "Provider verification revoked successfully",
            provider: {
                _id: provider._id,
                name: provider.name,
                email: provider.email,
                isVerified: provider.isVerified,
                isAvailable: provider.isAvailable
            }
        });

    } catch (error) {
        console.error("Admin Provider Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update provider verification"
        });
    }
};


module.exports = {
    getAllAdminProviders,
    getAdminProviderDetails,
    updateAdminProviderVerification
};
