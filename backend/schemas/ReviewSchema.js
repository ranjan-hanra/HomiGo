
const mongoose = require("mongoose");
const { Schema } = mongoose;

const ReviewSchema = new Schema(
    {
        booking: {
            type: Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
            unique: true
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        service: {
            type: Schema.Types.ObjectId,
            ref: "service",
            required: true
        },
        provider: {
            type: Schema.Types.ObjectId,
            ref: "Provider",
            required: true
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        }
    },
    { timestamps: true }
);

module.exports = { ReviewSchema };
