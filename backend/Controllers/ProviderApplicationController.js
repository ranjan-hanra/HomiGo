
const ProviderApplicationModel = require("../model/ProviderApplicationModel");
const ProviderModel = require("../model/ProviderModel");

const submitProviderApplication = async (req, res) => {
    try {
        const {
            fullname,
            email,
            phoneNo,
            categories,
            experience,
            address,
            message
        } = req.body;

        // Validate required fields
        if (
            !fullname ||
            !email ||
            !phoneNo ||
            !experience ||
            !address
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields"
            });
        }

        // Validate categories
        if (!Array.isArray(categories) || categories.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one service category"
            });
        }

        const cleanedCategories = [
            ...new Set(
                categories
                    .filter(category => typeof category === "string")
                    .map(category => category.trim().toLowerCase())
                    .filter(Boolean)
            )
        ];

        if (cleanedCategories.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select valid service categories"
            });
        }

        const cleanedName = fullname.trim();
        const cleanedEmail = email.trim().toLowerCase();
        const cleanedPhone = String(phoneNo).trim();

        if (!cleanedName) {
            return res.status(400).json({
                success: false,
                message: "Please enter your full name"
            });
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        // Validate Indian mobile number
        if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number"
            });
        }

        // Check whether the applicant is already a provider
        const existingProvider = await ProviderModel.findOne({
            email: cleanedEmail
        });

        if (existingProvider) {
            return res.status(409).json({
                success: false,
                message: "A provider account already exists with this email"
            });
        }

        // Prevent multiple pending applications
        const existingApplication =
            await ProviderApplicationModel.findOne({
                email: cleanedEmail,
                status: "pending"
            });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You already have a pending application"
            });
        }

        // Create application
        const application = await ProviderApplicationModel.create({
            fullname: cleanedName,
            email: cleanedEmail,
            phoneNo: cleanedPhone,
            categories: cleanedCategories,
            experience: experience.trim(),
            address: address.trim(),
            message: message ? message.trim() : "",
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Your application has been submitted successfully",
            application: {
                id: application._id,
                fullname: application.fullname,
                status: application.status
            }
        });

    } catch (error) {
        console.error("Provider Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit your application"
        });
    }
};

module.exports = {
    submitProviderApplication
};
