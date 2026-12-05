const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const ProviderModel = require("../model/ProviderModel");

const providerLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find provider
        const provider = await ProviderModel.findOne({
            email: email.toLowerCase()
        });

        if (!provider) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            provider.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check provider verification
        if (!provider.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Provider account is not verified"
            });
        }

        // Create provider JWT
        const token = jwt.sign(
            {
                id: provider._id,
                role: "provider"
            },
            process.env.TOKEN_KEY,
            {
                expiresIn: "7d"
            }
        );

        // Store token in HTTP-only cookie
        res.cookie("providerToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite:
                process.env.NODE_ENV === "production"
                    ? "none"
                    : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Provider login successful",

            provider: {
                id: provider._id,
                name: provider.name,
                email: provider.email,
                phoneNo: provider.phoneNo,
                isVerified: provider.isVerified,
                isAvailable: provider.isAvailable
            }
        });

    } catch (error) {
        console.error("Provider Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const providerLogout = async (req, res) => {
    try {
        res.clearCookie("providerToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite:
                process.env.NODE_ENV === "production"
                    ? "none"
                    : "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Provider logged out successfully"
        });

    } catch (error) {
        console.error("Provider Logout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Logout failed"
        });
    }
};


const getProviderProfile = async (req, res) => {
    try {
        const provider = await ProviderModel.findById(req.provider.id)
            .select("-password -passwordSetupTokenHash -passwordSetupExpires");

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        return res.status(200).json({
            success: true,
            provider: {
                id: provider._id,
                name: provider.name,
                email: provider.email,
                phoneNo: provider.phoneNo,
                categories: provider.categories,
                isVerified: provider.isVerified,
                isAvailable: provider.isAvailable
            }
        });

    } catch (error) {
        console.error("Get Provider Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider profile"
        });
    }
};



const updateProviderPhone = async (req, res) => {
    try {
        const { phoneNo } = req.body;

        if (!phoneNo) {
            return res.status(400).json({
                success: false,
                message: "Mobile number is required"
            });
        }

        const cleanedPhone = String(phoneNo).trim();

        // Basic Indian mobile number validation
        if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number"
            });
        }

        // Check whether another provider uses this number
        const existingProvider = await ProviderModel.findOne({
            phoneNo: cleanedPhone,
            _id: { $ne: req.provider._id }
        });

        if (existingProvider) {
            return res.status(409).json({
                success: false,
                message: "This mobile number is already registered"
            });
        }

        const provider = await ProviderModel.findByIdAndUpdate(
            req.provider._id,
            { $set: { phoneNo: cleanedPhone } },
            { new: true, runValidators: true }
        ).select("-password");

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Mobile number updated successfully",
            provider: {
                id: provider._id,
                name: provider.name,
                email: provider.email,
                phoneNo: provider.phoneNo,
                isVerified: provider.isVerified,
                isAvailable: provider.isAvailable
            }
        });

    } catch (error) {
        console.error("Update Provider Phone Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update mobile number"
        });
    }
};


const changeProviderPassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match"
            });
        }

        const provider = await ProviderModel.findById(req.provider._id);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        // Verify current password
        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            provider.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password"
            });
        }

        // Hash and save new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        provider.password = hashedPassword;

        await provider.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Provider Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to change password"
        });
    }
};


module.exports = {
    providerLogin,
    getProviderProfile,
    providerLogout,
    updateProviderPhone,
    changeProviderPassword
};