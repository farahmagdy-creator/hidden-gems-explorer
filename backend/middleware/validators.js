const { body, validationResult } = require('express-validator');

// Run after the relevant chain(s) below; bails out with 400 + field errors
// instead of letting bad input reach Mongoose (which fails less clearly).
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

exports.registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

exports.loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

exports.placeRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('description').trim().isLength({ min: 1, max: 1000 }).withMessage('Description is required (max 1000 chars)'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('priceRange').isIn(['budget', 'mid', 'premium']).withMessage('priceRange must be budget, mid, or premium'),
  body('images').optional().isArray().withMessage('images must be an array'),
  body('images.*').optional().isURL().withMessage('Each image must be a valid URL'),
  body('tags').optional().isArray().withMessage('tags must be an array'),
];

exports.placeUpdateRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('description').optional().trim().isLength({ min: 1, max: 1000 }).withMessage('Description must be 1-1000 chars'),
  body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
  body('city').optional().trim().notEmpty().withMessage('City cannot be empty'),
  body('priceRange').optional().isIn(['budget', 'mid', 'premium']).withMessage('priceRange must be budget, mid, or premium'),
  body('images').optional().isArray().withMessage('images must be an array'),
  body('images.*').optional().isURL().withMessage('Each image must be a valid URL'),
  body('tags').optional().isArray().withMessage('tags must be an array'),
];

exports.reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5'),
  body('text').trim().isLength({ min: 1, max: 1000 }).withMessage('Review text is required (max 1000 chars)'),
];

exports.reviewUpdateRules = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5'),
  body('text').optional().trim().isLength({ min: 1, max: 1000 }).withMessage('Review text must be 1-1000 chars'),
];

exports.categoryRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('slug').trim().notEmpty().withMessage('Slug is required')
    .matches(/^[a-z0-9-]+$/).withMessage('Slug may only contain lowercase letters, numbers, and hyphens'),
];
