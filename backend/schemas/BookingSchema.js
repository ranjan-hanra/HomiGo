const mongoose = require("mongoose");
const { Schema } = mongoose;

const BookingSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "service",
      required: true,
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      default: null,
    },

    serviceName: {
      type: String,
      required: true,
    },

    bookingTime: {
      type: String,
      required: true,
    },

    bookingDate: {
      type: Date,
      required: true,
    },

    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },

    price: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },
    assignmentStatus: {
      type: String,
      enum: [
        "searching",
        "offered",
        "assigned",
        "unassigned"
      ],
      default: "searching"
    },
    offeredProvider: {
      type: Schema.Types.ObjectId,
      ref: "Provider"
    },

    offerExpiresAt: Date,

    rejectedProviders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Provider"
      }
    ],

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "in_progress",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "failed",
        "refunded",
      ],
      default: "pending",
    },

    // Customer phone number for this particular booking
    phoneNo: {
      type: String,
      required: true,
      match: [/^\d{10}$/, "Please enter a valid 10-digit phone number"],
    },

    address: {
      type: String,
      required: true,
    },
    startOtpHash: {
      type: String,
      default: null
    },

    startOtpExpiresAt: {
      type: Date,
      default: null
    },

    startOtpVerified: {
      type: Boolean,
      default: false
    },
    startOtpEncrypted: {
      type: String,
      default: null
    },

    completionOtpHash: {
      type: String,
      default: null
    },
    completionOtpEncrypted: {
      type: String,
      default: null
    },
    completionOtpExpiresAt: {
      type: Date,
      default: null
    },

    completionOtpVerified: {
      type: Boolean,
      default: false
    },
    commissionRate: {
      type: Number,
      default: null,
      min: 0,
      max: 100
    },

    platformCommission: {
      type: Number,
      default: null,
      min: 0
    },

    providerEarnings: {
      type: Number,
      default: null,
      min: 0
    },
    reviewSubmitted: {
      type: Boolean,
      default: false
    },
  },
  { timestamps: true }
);

module.exports = { BookingSchema };