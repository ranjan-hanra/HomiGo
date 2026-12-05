
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const ProviderModel = require("../model/ProviderModel");

const setupProviderPassword = async (req, res) => {
    try {
        const { token, password, confirmPassword } = req.body;

        if (!token || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const provider = await ProviderModel.findOne({
            passwordSetupTokenHash: tokenHash,
            passwordSetupExpires: { $gt: new Date() },
            isVerified: false
        });

        if (!provider) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired password setup link"
            });
        }

        provider.password = await bcrypt.hash(password, 12);
        provider.isVerified = true;
        provider.passwordSetupTokenHash = null;
        provider.passwordSetupExpires = null;

        await provider.save();

        return res.status(200).json({
            success: true,
            message: "Password created successfully. You can now log in."
        });

    } catch (error) {
        console.error("Provider Password Setup Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to set up provider password"
        });
    }
};

module.exports = { setupProviderPassword };
