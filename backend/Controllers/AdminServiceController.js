const mongoose = require("mongoose");
const { ServicesModel } = require("../model/ServicesModel");

// ----------------------------------
// GET ALL SERVICES
// ----------------------------------

const getAdminServices = async (req, res) => {
    try {
        const { search, category, status } = req.query;

        const filter = {};

        // Search by service name or category
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { name: searchRegex },
                { category: searchRegex }
            ];
        }

        // Filter by category
        if (category && category !== "all") {
            filter.category = category.toLowerCase();
        }

        // Filter by active/inactive status
        if (status === "active") {
            filter.isActive = { $ne: false };
        } else if (status === "inactive") {
            filter.isActive = false;
        }

        const services = await ServicesModel.find(filter)
            .sort({ category: 1, name: 1 });

        return res.status(200).json({
            success: true,
            count: services.length,
            services
        });

    } catch (error) {
        console.error("Admin Get Services Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch services"
        });
    }
};


// ----------------------------------
// ADD NEW SERVICE
// ----------------------------------

const createAdminService = async (req, res) => {
    try {
        const {
            name,
            category,
            price,
            image
        } = req.body;

        if (
            !name?.trim() ||
            !category?.trim() ||
            price === undefined ||
            price === null ||
            price === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, category and price are required"
            });
        }

        const servicePrice = Number(price);

        if (
            !Number.isFinite(servicePrice) ||
            servicePrice < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid service price"
            });
        }

        const newService = new ServicesModel({
            name: name.trim(),
            category: category.trim().toLowerCase(),
            price: servicePrice,
            image: image?.trim() || "",
            rating: 0,
            reviews: 0,
            isActive: true
        });

        await newService.save();

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            service: newService
        });

    } catch (error) {
        console.error("Admin Create Service Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create service"
        });
    }
};


// ----------------------------------
// UPDATE SERVICE
// ----------------------------------

const updateAdminService = async (req, res) => {
    try {
        const { serviceId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID"
            });
        }

        const {
            name,
            category,
            price,
            image
        } = req.body;

        const updateData = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Service name cannot be empty"
                });
            }

            updateData.name = name.trim();
        }

        if (category !== undefined) {
            if (typeof category !== "string" || !category.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Service category cannot be empty"
                });
            }

            updateData.category = category.trim().toLowerCase();
        }

        if (price !== undefined) {
            const servicePrice = Number(price);

            if (
                price === "" ||
                !Number.isFinite(servicePrice) ||
                servicePrice < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid service price"
                });
            }

            updateData.price = servicePrice;
        }

        if (image !== undefined) {
            if (typeof image !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid image URL"
                });
            }

            updateData.image = image.trim();
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        const updatedService = await ServicesModel.findByIdAndUpdate(
            serviceId,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedService) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service: updatedService
        });

    } catch (error) {
        console.error("Admin Update Service Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update service"
        });
    }
};


// ----------------------------------
// ENABLE / DISABLE SERVICE
// ----------------------------------

const updateAdminServiceStatus = async (req, res) => {
    try {
        const { serviceId } = req.params;
        const { isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID"
            });
        }

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be a boolean value"
            });
        }

        const updatedService = await ServicesModel.findByIdAndUpdate(
            serviceId,
            { $set: { isActive } },
            { new: true }
        );

        if (!updatedService) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: isActive
                ? "Service enabled successfully"
                : "Service disabled successfully",
            service: updatedService
        });

    } catch (error) {
        console.error("Admin Service Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update service status"
        });
    }
};

// ----------------------------------
// GET ALL SERVICE CATEGORIES
// ----------------------------------

const getAdminServiceCategories = async (req, res) => {
    try {
        const categories = await ServicesModel.distinct("category", {
            category: { $exists: true, $ne: "" }
        });

        const formattedCategories = categories
            .map(category => String(category).trim().toLowerCase())
            .filter(Boolean);

        const uniqueCategories = [...new Set(formattedCategories)]
            .sort((a, b) => a.localeCompare(b));

        return res.status(200).json({
            success: true,
            categories: uniqueCategories
        });

    } catch (error) {
        console.error("Admin Get Service Categories Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch service categories"
        });
    }
};



module.exports = {
    getAdminServiceCategories,
    getAdminServices,
    createAdminService,
    updateAdminService,
    updateAdminServiceStatus
};
