const { Schema } = require('mongoose');

const ServicesSchema = new Schema({
        name: String,
        category: {
                type: String,
                trim: true,
                lowercase: true,
                required: true
        },
        price: Number,
        rating: Number,
        reviews: Number,
        image: String,
        isActive: {
                type: Boolean,
                default: true
        }
})

module.exports = { ServicesSchema }