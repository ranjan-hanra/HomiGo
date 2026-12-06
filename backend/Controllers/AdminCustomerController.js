
const mongoose = require("mongoose");

const UserModel = require("../model/UserModel");
const { BookingModel } = require("../model/BookingMdel");

// GET ALL CUSTOMERS
const getAllAdminCustomers = async (req, res) => {
    try {
        const search = (req.query.search || "").trim();
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const filter = {};

        if (search) {
            const safeSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchConditions = [
                { fullname: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } }
            ];

            // phoneNo is stored as a Number in UserSchema
            if (/^\d+$/.test(search)) {
                searchConditions.push({
                    phoneNo: Number(search)
                });
            }

            filter.$or = searchConditions;
        }

        const [customers, totalCustomers] = await Promise.all([
            UserModel.find(filter)
                .select("-password")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            UserModel.countDocuments(filter)
        ]);

        // Fetch booking counts for the customers on this page
        const customerIds = customers.map(customer => customer._id);

        const bookingCounts = await BookingModel.aggregate([
            {
                $match: {
                    user: { $in: customerIds }
                }
            },
            {
                $group: {
                    _id: "$user",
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

        const formattedCustomers = customers.map(customer => ({
            ...customer,
            totalBookings: bookingCountMap.get(
                customer._id.toString()
            ) || 0
        }));

        return res.status(200).json({
            success: true,
            message: "Customers fetched successfully",
            customers: formattedCustomers,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalCustomers / limit),
                totalCustomers,
                limit
            }
        });

    } catch (error) {
        console.error("Admin Customers Fetch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch customers"
        });
    }
};


// GET CUSTOMER DETAILS AND BOOKING HISTORY
const getAdminCustomerDetails = async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        const customer = await UserModel.findById(customerId)
            .select("-password")
            .lean();

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const bookings = await BookingModel.find({
            user: customerId
        })
            .select(
                "-startOtpHash -startOtpEncrypted -startOtpExpiresAt " +
                "-completionOtpHash -completionOtpEncrypted -completionOtpExpiresAt"
            )
            .populate("service", "name category price")
            .populate("provider", "name email phoneNo")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Customer details fetched successfully",
            customer: {
                ...customer,
                totalBookings: bookings.length
            },
            bookings
        });

    } catch (error) {
        console.error("Admin Customer Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch customer details"
        });
    }
};

// UPDATE CUSTOMER ACCOUNT STATUS
const updateAdminCustomerStatus = async (req, res) => {
    try {
        const { customerId } = req.params;
        const { isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        const customer = await UserModel.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        customer.isActive = isActive;
        await customer.save();

        return res.status(200).json({
            success: true,
            message: isActive
                ? "Customer account activated successfully"
                : "Customer account deactivated successfully",
            customer: {
                _id: customer._id,
                fullname: customer.fullname,
                email: customer.email,
                phoneNo: customer.phoneNo,
                isActive: customer.isActive
            }
        });

    } catch (error) {
        console.error("Admin Customer Status Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update customer status"
        });
    }
};


module.exports = {
    getAllAdminCustomers,
    getAdminCustomerDetails,
    updateAdminCustomerStatus
};
