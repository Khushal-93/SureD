module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Keep diagnostic details in server logs only. Never return stack traces,
  // database messages, JWT details, or internal exception text to clients.
  console.error("Unhandled request error:", {
    method: req.method,
    path: req.originalUrl,
    name: err.name,
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });

  if (err.message === "Origin is not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "This origin is not allowed.",
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
};
