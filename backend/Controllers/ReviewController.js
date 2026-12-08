
const mongoose = require("mongoose");

const ReviewModel = require("../model/ReviewModel");
const { BookingModel } = require("../model/BookingMdel");
const { ServicesModel } = require("../model/ServicesModel");
const ProviderModel = require("../model/ProviderModel");

const submitReview = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { bookingId } = req.params;
        const { rating, comment } = req.body;

        // Validate booking ID
        if (!mongoose.isValidObjectId(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        // Validate rating
        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a rating between 1 and 5"
            });
        }

        // Validate comment
        const cleanComment = String(comment || "").trim();

        if (!cleanComment) {
            return res.status(400).json({
                success: false,
                message: "Please write your feedback"
            });
        }

        if (cleanComment.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Feedback cannot exceed 1000 characters"
            });
        }

        let createdReview;
        let updatedService;
        let updatedProvider;

        await session.withTransaction(async () => {
            // Find only the logged-in customer's booking
            const booking = await BookingModel.findOne({
                _id: bookingId,
                user: req.userId
            }).session(session);

            if (!booking) {
                const error = new Error("Booking not found");
                error.statusCode = 404;
                throw error;
            }

            // Only completed bookings can be reviewed
            if (booking.status !== "completed") {
                const error = new Error(
                    "You can review only completed bookings"
                );
                error.statusCode = 400;
                throw error;
            }

            // Provider must have been assigned
            if (!booking.provider) {
                const error = new Error(
                    "No provider is assigned to this booking"
                );
                error.statusCode = 400;
                throw error;
            }

            // Prevent duplicate review
            if (booking.reviewSubmitted) {
                const error = new Error(
                    "You have already reviewed this booking"
                );
                error.statusCode = 409;
                throw error;
            }

            // Create the review
            const reviews = await ReviewModel.create(
                [{
                    booking: booking._id,
                    user: booking.user,
                    service: booking.service,
                    provider: booking.provider,
                    rating: numericRating,
                    comment: cleanComment
                }],
                { session }
            );

            createdReview = reviews[0];

            // Recalculate service rating
            const serviceStats = await ReviewModel.aggregate([
                {
                    $match: {
                        service: booking.service
                    }
                },
                {
                    $group: {
                        _id: null,
                        averageRating: { $avg: "$rating" },
                        totalReviews: { $sum: 1 }
                    }
                }
            ]).session(session);

            const serviceRating = serviceStats[0];

            updatedService = await ServicesModel.findByIdAndUpdate(
                booking.service,
                {
                    rating: serviceRating.averageRating,
                    reviews: serviceRating.totalReviews
                },
                {
                    new: true,
                    session
                }
            );

            // Recalculate provider rating
            const providerStats = await ReviewModel.aggregate([
                {
                    $match: {
                        provider: booking.provider
                    }
                },
                {
                    $group: {
                        _id: null,
                        averageRating: { $avg: "$rating" },
                        totalReviews: { $sum: 1 }
                    }
                }
            ]).session(session);

            const providerRating = providerStats[0];

            updatedProvider = await ProviderModel.findByIdAndUpdate(
                booking.provider,
                {
                    rating: providerRating.averageRating,
                    reviews: providerRating.totalReviews
                },
                {
                    new: true,
                    session
                }
            );

            // Mark booking as reviewed
            booking.reviewSubmitted = true;
            await booking.save({ session });
        });

        return res.status(201).json({
            success: true,
            message: "Your review has been submitted successfully",
            review: createdReview,
            service: updatedService
                ? {
                    rating: updatedService.rating,
                    reviews: updatedService.reviews
                }
                : null,
            provider: updatedProvider
                ? {
                    rating: updatedProvider.rating,
                    reviews: updatedProvider.reviews
                }
                : null
        });

    } catch (error) {
        console.error("Submit review error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this booking"
            });
        }

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to submit review"
        });

    } finally {
        await session.endSession();
    }
};

const getServiceReviews = async (req, res) => {
    try {
        const { serviceId } = req.params;

        // Validate service ID
        if (!mongoose.isValidObjectId(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID"
            });
        }

        // Check whether service exists
        const service = await ServicesModel.findById(serviceId);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        // Fetch all reviews for this service
        const reviews = await ReviewModel.find({
            service: serviceId
        })
            .populate("user", "fullname")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            service: {
                _id: service._id,
                name: service.name,
                rating: service.rating || 0,
                reviews: service.reviews || 0
            },
            totalReviews: reviews.length,
            reviews: reviews.map(review => ({
                _id: review._id,
                rating: review.rating,
                comment: review.comment,
                customerName: review.user?.fullname || "Customer",
                createdAt: review.createdAt
            }))
        });

    } catch (error) {
        console.error("Get Service Reviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch service reviews"
        });
    }
};

module.exports = { submitReview, getServiceReviews };
