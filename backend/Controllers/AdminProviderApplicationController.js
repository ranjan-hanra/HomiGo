
const mongoose = require("mongoose");
const ProviderApplicationModel = require("../model/ProviderApplicationModel");

// GET ALL PROVIDER APPLICATIONS
const getProviderApplications = async (req, res) => {
    try {
        const {
            status,
            search,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, parseInt(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit) || 10));

        const filter = {};

        // Filter by application status
        if (status) {
            const allowedStatuses = ["pending", "approved", "rejected"];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid application status"
                });
            }

            filter.status = status;
        }

        // Search by name, email or phone number
        if (search && search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchRegex = new RegExp(escapedSearch, "i");

            filter.$or = [
                { fullname: searchRegex },
                { email: searchRegex },
                { phoneNo: searchRegex }
            ];
        }

        const totalApplications =
            await ProviderApplicationModel.countDocuments(filter);

        const applications = await ProviderApplicationModel.find(filter)
            .select("-__v")
            .sort({ createdAt: -1 })
            .skip((currentPage - 1) * pageLimit)
            .limit(pageLimit)
            .lean();

        return res.status(200).json({
            success: true,
            message: "Provider applications fetched successfully",
            applications,
            pagination: {
                currentPage,
                limit: pageLimit,
                totalApplications,
                totalPages: Math.ceil(totalApplications / pageLimit)
            }
        });

    } catch (error) {
        console.error("Get Provider Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider applications"
        });
    }
};


// GET PROVIDER APPLICATION STATISTICS
const getProviderApplicationStats = async (req, res) => {
    try {
        const [
            totalApplications,
            pendingApplications,
            approvedApplications,
            rejectedApplications
        ] = await Promise.all([
            ProviderApplicationModel.countDocuments(),
            ProviderApplicationModel.countDocuments({ status: "pending" }),
            ProviderApplicationModel.countDocuments({ status: "approved" }),
            ProviderApplicationModel.countDocuments({ status: "rejected" })
        ]);

        return res.status(200).json({
            success: true,
            message: "Application statistics fetched successfully",
            stats: {
                totalApplications,
                pendingApplications,
                approvedApplications,
                rejectedApplications
            }
        });

    } catch (error) {
        console.error("Provider Application Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch application statistics"
        });
    }
};


// GET SINGLE PROVIDER APPLICATION
const getProviderApplicationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const application =
            await ProviderApplicationModel.findById(id).select("-__v");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Provider application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Provider application fetched successfully",
            application
        });

    } catch (error) {
        console.error("Get Provider Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider application"
        });
    }
};


module.exports = {
    getProviderApplications,
    getProviderApplicationStats,
    getProviderApplicationById
};
