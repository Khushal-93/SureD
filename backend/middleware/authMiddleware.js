const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.get("Authorization") || "";
  const match = authHeader.match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: "A valid Bearer token is required.",
    });
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({
      success: false,
      message: "Authentication is temporarily unavailable.",
    });
  }

  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "sured-api",
      audience: "sured-client",
      clockTolerance: 5,
    });

    if (!decoded || typeof decoded.id !== "string" || !["student", "landlord", "admin"].includes(decoded.role)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please log in again.",
      });
    }
    if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }
    return next(error);
  }
};

module.exports = authMiddleware;
