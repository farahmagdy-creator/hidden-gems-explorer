const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  // URL/db-friendly key used as the value stored on Place.category, e.g. "bookshop"
  slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
  icon: { type: String, default: '' }, // icon key for the frontend (see CATEGORY_ICON_OPTIONS), not an emoji
  isActive: { type: Boolean, default: true }, // soft-disable instead of hard delete
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
