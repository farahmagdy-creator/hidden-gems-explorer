const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  place: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
  user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:  { type: String, required: true }, // denormalized at creation time so we don't need a populate on every list
  rating: { type: Number, required: true, min: 1, max: 5 },
  text:   { type: String, required: true, maxlength: 1000 },
}, { timestamps: true });

// One review per user per place
reviewSchema.index({ place: 1, user: 1 }, { unique: true });
// Fast "get all reviews for this place, newest first"
reviewSchema.index({ place: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
