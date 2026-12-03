const ProviderModel = require("../models/ProviderModel");

const normalizeCategory = (category) => {
    return String(category || "")
        .trim()
        .toLowerCase();
};

const findEligibleProviders = async (category) => {
    const normalizedCategory = normalizeCategory(category);

    if (!normalizedCategory) {
        throw new Error("Service category is missing.");
    }

    const providers = await ProviderModel.find({
        categories: normalizedCategory,
        isVerified: true,
        isAvailable: true
    }).select("-password");

    return providers;
};

module.exports = {
    findEligibleProviders,
    normalizeCategory
};