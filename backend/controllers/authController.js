const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const ALLOWED_ROLES = ["student", "landlord"];
const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_BYTES = 72;

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function issueToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Authentication configuration is unavailable.");
  }
  return jwt.sign(
    { id: String(user._id), role: user.role },
    secret,
    { algorithm: "HS256", expiresIn: "15m", issuer: "sured-api", audience: "sured-client" }
  );
}

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    walletAddress: user.walletAddress || "",
    provider: user.provider,
  };
}

// Public registration can create tenant/landlord accounts only.
// Administrative accounts must be provisioned out-of-band.
exports.register = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;
    const role = req.body.role || "student";

    if (!name || name.length > 100 || !validEmail(email)) {
      return res.status(400).json({ success: false, message: "Please provide a valid name and email address." });
    }
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid account role." });
    }
    if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH || Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES) {
      return res.status(400).json({ success: false, message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and no more than 72 UTF-8 bytes.` });
    }

    // Email/password registration must remain disabled until an email-verification
    // delivery and token-consumption flow is configured. Never issue a session for
    // an account whose emailVerified flag is false.
    return res.status(503).json({ success: false, code: "EMAIL_VERIFICATION_UNAVAILABLE", message: "Email registration is temporarily unavailable. Use verified Google sign-in until email verification is configured." });

    const existing = await User.findOne({ email }).select("_id");
    if (existing) {
      return res.status(409).json({ success: false, message: "Unable to create an account with those details." });
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      role,
      provider: "email",
      emailVerified: false,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token: issueToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "Unable to create an account with those details." });
    }
    console.error("Registration failed:", err.name);
    return res.status(500).json({ success: false, message: "Registration could not be completed." });
  }
};

// Google identity and profile fields are taken only from the verified ID token.
// Client-supplied email/name/picture values are never trusted.
exports.googleLogin = async (req, res) => {
  try {
    const credential = req.body.credential;
    const selectedRole = req.body.role;

    if (typeof credential !== "string" || !credential || !process.env.GOOGLE_CLIENT_ID) {
      return res.status(400).json({ success: false, message: "A valid Google credential is required." });
    }

    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ success: false, message: "Google authentication failed." });
    }

    if (!payload?.email || payload.email_verified !== true) {
      return res.status(401).json({ success: false, message: "A verified Google email address is required." });
    }

    const email = normalizeEmail(payload.email);
    let user = await User.findOne({ email });

    if (user) {
      if (user.provider !== "google" && !user.emailVerified) {
        return res.status(409).json({ success: false, message: "This email is already associated with another sign-in method." });
      }
      return res.status(200).json({
        success: true,
        message: "Google login successful.",
        token: issueToken(user),
        user: publicUser(user),
      });
    }

    if (!ALLOWED_ROLES.includes(selectedRole)) {
      return res.status(200).json({
        success: true,
        isNewUser: true,
        needsRole: true,
        email,
        name: payload.name || "Google User",
        picture: payload.picture || "",
      });
    }

    user = await User.create({
      name: (payload.name || "Google User").slice(0, 100),
      email,
      password: "",
      role: selectedRole,
      provider: "google",
      emailVerified: true,
      profilePicture: payload.picture || "",
    });

    return res.status(201).json({
      success: true,
      message: "Google account created successfully.",
      token: issueToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    console.error("Google authentication failed:", err.name);
    return res.status(500).json({ success: false, message: "Google authentication could not be completed." });
  }
};

exports.login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;

    if (!validEmail(email) || typeof password !== "string" || !password || password.length > 1024) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.password || !(await bcrypt.compare(password, user.password)) || user.emailVerified !== true) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token: issueToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    console.error("Login failed:", err.name);
    return res.status(500).json({ success: false, message: "Login could not be completed." });
  }
};

// Password recovery is deliberately fail-closed until SureD has a configured,
// verified email-delivery provider. Returning/logging an OTP is a credential leak.
exports.forgotPassword = async (req, res) => {
  return res.status(503).json({
    success: false,
    message: "Password recovery is temporarily unavailable. Please contact SureD support.",
  });
};

exports.resetPassword = async (req, res) => {
  return res.status(503).json({
    success: false,
    message: "Password recovery is temporarily unavailable. Please contact SureD support.",
  });
};
