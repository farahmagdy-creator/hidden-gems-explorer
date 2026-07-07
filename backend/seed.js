require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('./models/User');
const Place    = require('./models/Place');
const Category = require('./models/Category');
const Review   = require('./models/Review');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany();
  await Place.deleteMany();
  await Category.deleteMany();
  await Review.deleteMany();

  // Create admin user
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@hiddengems.com',
    password: 'admin123',
    role: 'admin',
  });

  // Create test user
  const user = await User.create({
    name: 'Sara',
    email: 'sara@test.com',
    password: 'test123',
    role: 'user',
  });

  // Seed categories (replaces the old hardcoded enum)
  // `icon` stores a key from frontend/src/utils/categoryIcons.js
  // (CATEGORY_ICON_OPTIONS), rendered as a Bootstrap Icon on the frontend.
  await Category.insertMany([
    { name: 'Cafe',       slug: 'cafe',       icon: 'cafe' },
    { name: 'Restaurant', slug: 'restaurant', icon: 'restaurant' },
    { name: 'Park',       slug: 'park',       icon: 'park' },
    { name: 'Bookshop',   slug: 'bookshop',   icon: 'bookshop' },
    { name: 'Art',        slug: 'art',        icon: 'art' },
    { name: 'Market',     slug: 'market',     icon: 'market' },
    { name: 'Viewpoint',  slug: 'viewpoint',  icon: 'viewpoint' },
    { name: 'Other',      slug: 'other',      icon: 'other' },
  ]);

  // Seed places
  const places = [
    {
      name: 'The Dusty Page',
      category: 'bookshop',
      description: 'A tiny secondhand bookshop tucked inside a 1940s building. The owner brews free tea for anyone who stays long enough to read a chapter.',
      location: 'El-Attarin, Alexandria',
      city: 'Alexandria',
      priceRange: 'budget',
      images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80'],
      tags: ['cozy', 'books', 'tea', 'quiet'],
      submittedBy: user._id,
      submitterName: user.name,
      approved: true,
      isFeatured: true,
      rating: 4.8,
      reviewCount: 34,
    },
    {
      name: 'Rooftop 7',
      category: 'cafe',
      description: 'An unmarked rooftop café you reach via an old elevator. No sign outside — you just have to know it exists.',
      location: 'Sidi Gaber, Alexandria',
      city: 'Alexandria',
      priceRange: 'mid',
      images: ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&q=80'],
      tags: ['rooftop', 'view', 'coffee', 'sunset'],
      submittedBy: user._id,
      submitterName: user.name,
      approved: true,
      isFeatured: true,
      rating: 4.6,
      reviewCount: 61,
    },
    {
      name: "Baba Ganoush's Kitchen",
      category: 'restaurant',
      description: 'A home kitchen turned restaurant. The grandmother cooks everything from scratch — no menu, she tells you what she made today.',
      location: 'Sporting, Alexandria',
      city: 'Alexandria',
      priceRange: 'budget',
      images: ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80'],
      tags: ['homemade', 'authentic', 'lunch', 'local'],
      submittedBy: user._id,
      submitterName: user.name,
      approved: true,
      isFeatured: true,
      rating: 4.9,
      reviewCount: 88,
    },
  ];

  const createdPlaces = await Place.insertMany(places);

  // Seed a couple of reviews in the separate Review collection, and let
  // recalculateRating-style logic run manually here (insertMany bypasses hooks).
  const [dustyPage, rooftop7] = createdPlaces;
  await Review.insertMany([
    { place: dustyPage._id, user: admin._id, name: admin.name, rating: 5, text: 'Found a first edition here I had been hunting for years. The owner remembered my name on my second visit.' },
    { place: dustyPage._id, user: user._id,  name: user.name,  rating: 4, text: 'Cozy and quiet, exactly what I needed after a long week. Tea was a lovely touch.' },
    { place: rooftop7._id,  user: admin._id, name: admin.name, rating: 5, text: 'Sunset view from up there is unreal. Wouldn\'t have found it without the tip.' },
  ]);
  // Recompute cached rating/reviewCount on the seeded places from the reviews above
  const { recalculateRating } = require('./controllers/reviewController');
  await recalculateRating(dustyPage._id);
  await recalculateRating(rooftop7._id);

  // A couple of pending submissions so you can test the admin approve/reject flow immediately
  await Place.insertMany([
    {
      name: 'Secret Garden Café',
      category: 'cafe',
      description: 'A café hidden inside a century-old villa garden. Only 8 tables, and you need to know which gate to use.',
      location: 'Roushdy',
      city: 'Alexandria',
      priceRange: 'mid',
      images: ['https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=600&q=80'],
      tags: ['garden', 'cozy', 'brunch'],
      submittedBy: user._id,
      submitterName: user.name,
      approved: false,
    },
    {
      name: "The Mechanic's Workshop Gallery",
      category: 'art',
      description: 'An auto mechanic turned the back of his garage into an art gallery on weekends. Genuinely strange and wonderful.',
      location: 'Sidi Gaber',
      city: 'Alexandria',
      priceRange: 'budget',
      images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&q=80'],
      tags: ['art', 'weird', 'free'],
      submittedBy: user._id,
      submitterName: user.name,
      approved: false,
    },
  ]);

  console.log(`✓ Seeded: ${await Category.countDocuments()} categories, 1 admin, 1 user, ${places.length} published places, 2 pending submissions`);
  console.log('  Admin  → admin@hiddengems.com / admin123');
  console.log('  User   → sara@test.com / test123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
