
const jwt = require("jsonwebtoken");
const ProviderModel = require("../model/ProviderModel");

const providerAuthMiddleware = async (req, res, next) => {
    try {

        const token = req.cookies?.providerToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Provider not authenticated"
            });
        }

        if (!process.env.TOKEN_KEY) {
            console.error("TOKEN_KEY is missing from environment variables");

            return res.status(500).json({
                success: false,
                message: "Authentication configuration error"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.TOKEN_KEY
        );

        // Verify provider role and token ID
        if (
            decoded.role !== "provider" ||
            !decoded.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Invalid provider access token"
            });
        }

        // Fetch the provider from database
        const provider = await ProviderModel.findById(
            decoded.id
        ).select("-password -passwordSetupTokenHash -passwordSetupExpires");

        if (!provider) {
            return res.status(401).json({
                success: false,
                message: "Provider account not found"
            });
        }

        // Prevent unverified providers from accessing protected APIs
        if (!provider.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Provider account is not verified"
            });
        }

        // Attach authenticated provider
        req.provider = provider;

        next();

    } catch (error) {

        console.error("Provider Auth Error:", error);

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired provider session"
            });
        }

        if (error.name === "CastError") {
            return res.status(401).json({
                success: false,
                message: "Invalid provider account"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

module.exports = providerAuthMiddleware;
