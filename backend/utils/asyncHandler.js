// Wraps an async route handler so any thrown error / rejected promise
// is automatically forwarded to Express's error-handling middleware,
// instead of every controller needing its own try/catch.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
