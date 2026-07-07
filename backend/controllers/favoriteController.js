const User  = require('../models/User');
const Place = require('../models/Place');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// GET /api/favorites
exports.list = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('favorites');
  res.json(user.favorites);
});

// POST /api/favorites/:placeId — toggle
exports.toggle = asyncHandler(async (req, res) => {
  const { placeId } = req.params;

  const placeExists = await Place.exists({ _id: placeId });
  if (!placeExists) throw new ApiError(404, 'Place not found');

  const user  = await User.findById(req.user._id);
  const index = user.favorites.indexOf(placeId);

  if (index === -1) user.favorites.push(placeId);
  else user.favorites.splice(index, 1);

  await user.save();
  res.json({ favorites: user.favorites, saved: index === -1 });
});
