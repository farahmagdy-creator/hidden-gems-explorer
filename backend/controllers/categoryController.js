const Category = require('../models/Category');
const Place = require('../models/Place');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// GET /api/categories — public, active categories only (for filter dropdowns, submit form, etc.)
exports.listActive = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json(categories);
});

// GET /api/categories/admin/all — admin, including disabled ones
exports.listAll = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

// POST /api/categories — admin
exports.create = asyncHandler(async (req, res) => {
  const { name, slug, icon } = req.body;

  if (await Category.findOne({ slug })) {
    throw new ApiError(400, 'A category with this slug already exists');
  }

  const category = await Category.create({ name, slug, icon });
  res.status(201).json(category);
});

// PATCH /api/categories/:id — admin (rename, change icon, enable/disable)
exports.update = asyncHandler(async (req, res) => {
  const { name, icon, isActive } = req.body;
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  if (name !== undefined) category.name = name;
  if (icon !== undefined) category.icon = icon;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();
  res.json(category);
});

// DELETE /api/categories/:id — admin. Blocked if places still use it, so places
// can never end up with a dangling/invalid category — disable it instead.
exports.remove = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const inUse = await Place.exists({ category: category.slug });
  if (inUse) {
    throw new ApiError(400, 'Category is in use by existing places — disable it instead of deleting');
  }

  await category.deleteOne();
  res.json({ message: 'Category deleted' });
});
