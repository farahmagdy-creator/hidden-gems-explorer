const Review = require('../models/Review');
const Place  = require('../models/Place');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// Recomputes Place.rating / Place.reviewCount from the Review collection.
// Called after any review create/update/delete so the cached fields on
// Place (used for sorting/filtering/list display) never drift out of sync.
async function recalculateRating(placeId) {
  const stats = await Review.aggregate([
    { $match: { place: placeId } },
    { $group: { _id: '$place', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const { avg = 0, count = 0 } = stats[0] || {};
  await Place.findByIdAndUpdate(placeId, { rating: avg, reviewCount: count });
}

// GET /api/places/:id/reviews — list reviews for a place, newest first
exports.listForPlace = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ place: req.params.id }).sort({ createdAt: -1 });
  res.json(reviews);
});

// POST /api/places/:id/reviews
exports.create = asyncHandler(async (req, res) => {
  const { rating, text } = req.body;
  const place = await Place.findById(req.params.id);
  if (!place || !place.approved) throw new ApiError(404, 'Place not found');

  try {
    const review = await Review.create({
      place: place._id,
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      text,
    });
    await recalculateRating(place._id);
    res.status(201).json(review);
  } catch (err) {
    // unique {place,user} index violation
    if (err.code === 11000) throw new ApiError(400, 'You already reviewed this place');
    throw err;
  }
});

// PATCH /api/places/:id/reviews/:reviewId — author edits their own review
exports.update = asyncHandler(async (req, res) => {
  const { rating, text } = req.body;
  const review = await Review.findById(req.params.reviewId);
  if (!review || review.place.toString() !== req.params.id) {
    throw new ApiError(404, 'Review not found');
  }
  if (review.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own review');
  }

  if (rating !== undefined) review.rating = Number(rating);
  if (text   !== undefined) review.text   = text;
  await review.save();
  await recalculateRating(review.place);

  res.json(review);
});

// DELETE /api/places/:id/reviews/:reviewId — author OR admin can remove a review
exports.remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review || review.place.toString() !== req.params.id) {
    throw new ApiError(404, 'Review not found');
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own review');
  }

  const placeId = review.place;
  await review.deleteOne();
  await recalculateRating(placeId);

  res.json({ message: 'Review deleted' });
});

// ── Admin moderation ─────────────────────────────────────────

// GET /api/reviews/admin/all — every review, across all places, newest first
exports.adminListAll = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('place', 'name')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json(reviews);
});

// DELETE /api/reviews/admin/:reviewId — admin removes any review
exports.adminRemove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) throw new ApiError(404, 'Review not found');

  const placeId = review.place;
  await review.deleteOne();
  await recalculateRating(placeId);

  res.json({ message: 'Review deleted' });
});

exports.recalculateRating = recalculateRating;
