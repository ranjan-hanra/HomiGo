
const { Schema } = require("mongoose");

const ProviderSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    phoneNo: {
        type: String,
        required: true,
        trim: true
    },

    isVerified: {
        type: Boolean,
        default: true
    },

    isAvailable: {
        type: Boolean,
        default: true
    },

    categories: {
        type: [String],
        default: [],
        set: (categories) =>
            categories.map(category =>
                category.trim().toLowerCase()
            )
    },
    passwordSetupTokenHash: {
        type: String,
        default: null
    },

    passwordSetupExpires: {
        type: Date,
        default: null
    },
    rating: {
        type: Number,
        default: 0
    },

    reviews: {
        type: Number,
        default: 0
    },
});

module.exports = {
    ProviderSchema
};
