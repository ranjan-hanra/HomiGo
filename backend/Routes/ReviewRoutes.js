
const express = require("express");
const router = express.Router();

const verifyToken = require("../Middlewares/AuthMiddlewares");

const {
    submitReview,
    getServiceReviews
} = require("../Controllers/ReviewController");

// Public: Get all reviews for a service
router.get("/service/:serviceId", getServiceReviews);

// Protected: Submit review for a completed booking
router.post("/:bookingId", verifyToken, submitReview);

module.exports = router;
