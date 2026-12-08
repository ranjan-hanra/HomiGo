
const { model } = require("mongoose");
const { ReviewSchema } = require("../schemas/ReviewSchema");

const ReviewModel = model("Review", ReviewSchema);

module.exports = ReviewModel;
