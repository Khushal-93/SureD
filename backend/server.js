require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.disable("x-powered-by");

// Only trust a reverse proxy when the deployment explicitly configures it.
// Never enable unrestricted proxy trust: client-supplied X-Forwarded-For
// values would otherwise undermine IP-based rate limiting.
if (process.env.TRUST_PROXY_HOPS) {
  const hops = Number(process.env.TRUST_PROXY_HOPS);
  if (!Number.isSafeInteger(hops) || hops < 1) {
    throw new Error("TRUST_PROXY_HOPS must be a positive integer when configured.");
  }
  app.set("trust proxy", hops);
}

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  referrerPolicy: { policy: "no-referrer" },
}));

const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

// Local development origins are allowed only outside production.
if (process.env.NODE_ENV !== "production") {
  [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
  ].forEach((origin) => allowedOrigins.add(origin));
}

app.use(cors({
  origin(origin, callback) {
    // Requests without Origin (health checks/server-to-server) are not
    // browser CORS requests. Browser origins must match the explicit allowlist.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: false,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 600,
}));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined", {
    skip: (req) => req.path === "/health",
  }));
}

app.use(express.json({ limit: "10kb", strict: true }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/escrows", require("./routes/escrowRoutes"));
app.use("/api/transactions", require("./routes/historyRoutes"));

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global Error Handler
app.use(errorHandler);

const PORT = Number(process.env.PORT || 5000);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters.");
}

connectDB()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`SureD API listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database initialization failed.");
    process.exit(1);
  });

module.exports = app;
