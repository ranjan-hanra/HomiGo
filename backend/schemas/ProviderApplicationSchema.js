
const { Schema } = require("mongoose");

const ProviderApplicationSchema = new Schema(
    {
        fullname: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phoneNo: {
            type: String,
            required: true,
            trim: true
        },

        categories: {
            type: [String],
            required: true,
            validate: {
                validator: function (categories) {
                    return categories.length > 0;
                },
                message: "Select at least one service category"
            },
            set: categories =>
                categories.map(category =>
                    category.trim().toLowerCase()
                )
        },

        experience: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = { ProviderApplicationSchema };
