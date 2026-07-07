const Place    = require('../models/Place');
const Category = require('../models/Category');
const Review   = require('../models/Review');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const assertValidCategory = async (slug) => {
  const category = await Category.findOne({ slug, isActive: true });
  if (!category) throw new ApiError(400, `Unknown or disabled category: "${slug}"`);
};

// GET /api/places — public, approved only, with search/filter/sort/pagination
exports.list = asyncHandler(async (req, res) => {
  const { search, category, priceRange, city, sort } = req.query;
  const page  = Math.max(parseInt(req.query.page, 10)  || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

  const filter = { approved: true };
  if (category)   filter.category   = category;
  if (priceRange) filter.priceRange = priceRange;
  if (city)       filter.city       = new RegExp(city, 'i');

  if (search) {
    filter.$or = [
      { name:        new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { location:    new RegExp(search, 'i') },
      { tags:        new RegExp(search, 'i') },
    ];
  }

  let query = Place.find(filter);
  if (sort === 'rating')      query = query.sort({ rating: -1 });
  else if (sort === 'new')    query = query.sort({ createdAt: -1 });
  else                        query = query.sort({ isFeatured: -1, createdAt: -1 });

  const [places, total] = await Promise.all([
    query.skip((page - 1) * limit).limit(limit).populate('submittedBy', 'name').lean(),
    Place.countDocuments(filter),
  ]);

  res.json({
    places,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
    total,
  });
});

// GET /api/places/mine — places submitted by the logged-in user (any status)
exports.mine = asyncHandler(async (req, res) => {
  const places = await Place.find({ submittedBy: req.user._id }).sort({ createdAt: -1 });
  res.json(places);
});

// GET /api/places/:id — single place, including its reviews (own collection)
exports.getOne = asyncHandler(async (req, res) => {
  const place = await Place.findById(req.params.id).populate('submittedBy', 'name').lean();
  if (!place || !place.approved) throw new ApiError(404, 'Not found');

  place.reviews = await Review.find({ place: place._id }).sort({ createdAt: -1 });
  res.json(place);
});

// POST /api/places — authenticated users submit a place
exports.create = asyncHandler(async (req, res) => {
  const { name, category, description, location, city, priceRange, images, tags } = req.body;
  await assertValidCategory(category);

  const place = await Place.create({
    name, category, description, location, city, priceRange,
    images: images || [],
    tags:   tags   || [],
    submittedBy:   req.user._id,
    submitterName: req.user.name,
    approved: false,
  });
  res.status(201).json(place);
});

// PATCH /api/places/:id — owner edits their OWN place while it's still pending.
// Re-submits for approval if it had already been approved, so edits get reviewed.
exports.update = asyncHandler(async (req, res) => {
  const place = await Place.findById(req.params.id);
  if (!place) throw new ApiError(404, 'Not found');
  if (place.submittedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own submissions');
  }

  const { name, category, description, location, city, priceRange, images, tags } = req.body;
  if (category) await assertValidCategory(category);

  if (name        !== undefined) place.name        = name;
  if (category    !== undefined) place.category     = category;
  if (description !== undefined) place.description  = description;
  if (location    !== undefined) place.location      = location;
  if (city        !== undefined) place.city          = city;
  if (priceRange  !== undefined) place.priceRange    = priceRange;
  if (images      !== undefined) place.images        = images;
  if (tags        !== undefined) place.tags          = tags;

  place.approved = false; // re-review after edits
  await place.save();
  res.json(place);
});

// DELETE /api/places/:id — owner deletes their own (e.g. still-pending) submission
exports.removeOwn = asyncHandler(async (req, res) => {
  const place = await Place.findById(req.params.id);
  if (!place) throw new ApiError(404, 'Not found');
  if (place.submittedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own submissions');
  }
  await Review.deleteMany({ place: place._id });
  await place.deleteOne();
  res.json({ message: 'Deleted' });
});

// ── Admin ────────────────────────────────────────────────────

// GET /api/places/admin/pending
exports.adminPending = asyncHandler(async (req, res) => {
  const places = await Place.find({ approved: false }).populate('submittedBy', 'name email').sort({ createdAt: -1 });
  res.json(places);
});

// GET /api/places/admin/all
exports.adminAll = asyncHandler(async (req, res) => {
  const places = await Place.find().populate('submittedBy', 'name email').sort({ createdAt: -1 });
  res.json(places);
});

// PATCH /api/places/admin/:id/approve
exports.adminApprove = asyncHandler(async (req, res) => {
  const place = await Place.findByIdAndUpdate(req.params.id, { approved: true }, { new: true });
  if (!place) throw new ApiError(404, 'Not found');
  res.json(place);
});

// PATCH /api/places/admin/:id/reject
exports.adminReject = asyncHandler(async (req, res) => {
  const place = await Place.findByIdAndDelete(req.params.id);
  if (!place) throw new ApiError(404, 'Not found');
  await Review.deleteMany({ place: place._id });
  res.json({ message: 'Rejected and removed' });
});

// PATCH /api/places/admin/:id/feature
exports.adminToggleFeature = asyncHandler(async (req, res) => {
  const place = await Place.findById(req.params.id);
  if (!place) throw new ApiError(404, 'Not found');
  place.isFeatured = !place.isFeatured;
  await place.save();
  res.json(place);
});

// DELETE /api/places/admin/:id
exports.adminDelete = asyncHandler(async (req, res) => {
  const place = await Place.findByIdAndDelete(req.params.id);
  if (!place) throw new ApiError(404, 'Not found');
  await Review.deleteMany({ place: place._id });
  res.json({ message: 'Deleted' });
});
