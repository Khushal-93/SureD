const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication requests. Please try again later.",
  },
  // Do not skip localhost: local deployments should exercise the same
  // authentication throttling as production.
  skipSuccessfulRequests: false,
  skipFailedRequests: false,
});

module.exports = authLimiter;
