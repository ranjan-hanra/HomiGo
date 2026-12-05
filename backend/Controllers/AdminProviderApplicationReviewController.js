
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const ProviderApplicationModel = require("../model/ProviderApplicationModel");
const ProviderModel = require("../model/ProviderModel");

// APPROVE APPLICATION
const approveProviderApplication = async (req, res) => {
    try {
        const { id } = req.params;

        const application = await ProviderApplicationModel.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Provider application not found"
            });
        }

        if (application.status !== "pending") {
            return res.status(409).json({
                success: false,
                message: `This application is already ${application.status}`
            });
        }

        const existingProvider = await ProviderModel.findOne({
            email: application.email
        });

        if (existingProvider) {
            return res.status(409).json({
                success: false,
                message: "A provider account already exists with this email"
            });
        }

        // Generate a secure, one-time password setup token
        const setupToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto
            .createHash("sha256")
            .update(setupToken)
            .digest("hex");

        // Temporary random password; provider cannot log in until setup
        const temporaryPassword = crypto.randomBytes(32).toString("hex");
        const hashedTemporaryPassword = await bcrypt.hash(
            temporaryPassword,
            12
        );

        const provider = await ProviderModel.create({
            name: application.fullname,
            email: application.email,
            phoneNo: application.phoneNo,
            categories: application.categories,
            password: hashedTemporaryPassword,
            isVerified: false,
            isAvailable: true,
            passwordSetupTokenHash: tokenHash,
            passwordSetupExpires: new Date(Date.now() + 30 * 60 * 1000)
        });

        application.status = "approved";
        application.reviewedAt = new Date();
        await application.save();

        // Replace this with your deployed frontend URL later
        const setupUrl = `${process.env.FRONTEND_URL}/provider/set-password?token=${setupToken}`;

        return res.status(200).json({
            success: true,
            message: "Application approved and provider account created",
            provider: {
                id: provider._id,
                name: provider.name,
                email: provider.email
            },
            setupUrl,
            setupLinkExpiresIn: "30 minutes"
        });

    } catch (error) {
        console.error("Approve Provider Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to approve provider application"
        });
    }
};


// REJECT APPLICATION
const rejectProviderApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const application = await ProviderApplicationModel.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Provider application not found"
            });
        }

        if (application.status !== "pending") {
            return res.status(409).json({
                success: false,
                message: `This application is already ${application.status}`
            });
        }

        application.status = "rejected";
        application.reviewedAt = new Date();

        if (reason && typeof reason === "string") {
            application.message = [
                application.message,
                `Admin rejection reason: ${reason.trim()}`
            ].filter(Boolean).join("\n");
        }

        await application.save();

        return res.status(200).json({
            success: true,
            message: "Provider application rejected successfully",
            application: {
                id: application._id,
                status: application.status
            }
        });

    } catch (error) {
        console.error("Reject Provider Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reject provider application"
        });
    }
};

module.exports = {
    approveProviderApplication,
    rejectProviderApplication
};
