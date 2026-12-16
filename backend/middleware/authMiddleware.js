const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { hasTrustedEmailVerification } = require("../utils/verification");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.get("Authorization") || "";
  const match = authHeader.match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/);

  if (!match) {
    return res.status(401).json({ success: false, message: "A valid Bearer token is required." });
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ success: false, message: "Authentication is temporarily unavailable." });
  }

  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "sured-api",
      audience: "sured-client",
      clockTolerance: 5,
    });

    if (!decoded || typeof decoded.id !== "string") {
      return res.status(401).json({ success: false, message: "Invalid authentication token." });
    }

    // Re-check the account on every authenticated request so deleted users or
    // changed roles cannot continue using stale JWT claims.
    const user = await User.findById(decoded.id).select("_id role provider emailVerified emailVerifiedAt emailVerificationMethod");
    if (!user || !["student", "landlord", "admin"].includes(user.role) || !hasTrustedEmailVerification(user)) {
      return res.status(401).json({ success: false, message: "Account is no longer available." });
    }

    req.user = { id: String(user._id), role: user.role };
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expired. Please log in again." });
    }
    if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
      return res.status(401).json({ success: false, message: "Invalid authentication token." });
    }
    return next(error);
  }
};

module.exports = authMiddleware;
