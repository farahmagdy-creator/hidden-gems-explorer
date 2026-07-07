require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const connectDB  = require('./config/db');

const authRoutes      = require('./routes/auth');
const placesRoutes    = require('./routes/places');
const favoritesRoutes = require('./routes/favorites');
const usersRoutes     = require('./routes/users');
const categoriesRoutes = require('./routes/categories');
const reviewsRoutes    = require('./routes/reviews');

connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth',       authRoutes);
app.use('/api/places',     placesRoutes);
app.use('/api/favorites',  favoritesRoutes);
app.use('/api/users',      usersRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/reviews',    reviewsRoutes);

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler — recognizes common Mongoose/JS error shapes so the client
// gets a meaningful status code instead of a generic 500 every time.
app.use((err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate value', field: Object.keys(err.keyValue || {})[0] });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ message: err.message || 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
});
