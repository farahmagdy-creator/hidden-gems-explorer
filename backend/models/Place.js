const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  // Stores the matching Category's `slug`. Validated against the Category
  // collection inside placeController (not a hardcoded enum) so admins can
  // add/disable categories from the dashboard without a code change + redeploy.
  category:    { type: String, required: true, trim: true, lowercase: true },
  description: { type: String, required: true, maxlength: 1000 },
  location:    { type: String, required: true },
  city:        { type: String, required: true },
  priceRange:  { type: String, required: true, enum: ['budget','mid','premium'] },
  images:      [{ type: String }],
  tags:        [{ type: String }],
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  submitterName: { type: String },
  approved:    { type: Boolean, default: false },
  isFeatured:  { type: Boolean, default: false },
  // Reviews now live in their own collection (see models/Review.js) so they can be
  // paginated, moderated, and queried independently instead of loading/rewriting
  // the whole Place document on every review add/edit/delete.
  // rating & reviewCount below are a cache, kept in sync by
  // placeController via Review aggregation (see recalculateRating helper).
  rating: {
    type: Number,
    default: 0,
    set: v => Math.round(v * 10) / 10,
  },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

// Indexes that matter for the actual query patterns in placeController:
// - filtering approved/category/priceRange/city
// - default sort (isFeatured desc, createdAt desc)
placeSchema.index({ approved: 1, category: 1, priceRange: 1, city: 1 });
placeSchema.index({ approved: 1, isFeatured: -1, createdAt: -1 });

module.exports = mongoose.model('Place', placeSchema);
