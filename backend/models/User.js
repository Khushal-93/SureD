const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: false, default: "", select: false },
    role: { type: String, enum: ["student", "landlord", "admin"], required: true },
    provider: { type: String, enum: ["email", "google"], default: "email" },
    walletAddress: { type: String, default: "" },
    username: { type: String, default: "", maxlength: 40 },
    bio: { type: String, default: "", maxlength: 500 },
    phone: { type: String, default: "", maxlength: 30 },
    location: { type: String, default: "", maxlength: 120 },
    profilePicture: { type: String, default: "", maxlength: 2048 },
    isWalletConnected: { type: Boolean, default: false },
    walletType: { type: String, default: "", maxlength: 40 },
    network: { type: String, default: "Testnet", maxlength: 40 },
    emailVerified: { type: Boolean, default: false },
    // Server-controlled verification provenance. Legacy boolean-only flags
    // without these fields are treated as unverified.
    emailVerifiedAt: { type: Date, default: null },
    emailVerificationMethod: {
      type: String,
      enum: ["google_id_token", "email_token", null],
      default: null,
    },
    googleSub: { type: String, default: "", select: false },
    walletVerified: { type: Boolean, default: false },
    walletVerifiedAt: { type: Date, default: null },
    walletVerificationMethod: {
      type: String,
      enum: ["signature_challenge", null],
      default: null,
    },
    walletVerifiedAddress: { type: String, default: "" },
    kycStatus: { type: String, default: "Pending" },
    twoFactorEnabled: { type: Boolean, default: false },
    lastLogin: { type: Date, default: Date.now },
    theme: { type: String, default: "system", enum: ["system", "light", "dark"] },
    notifications: { type: Boolean, default: true },
    language: { type: String, default: "English", maxlength: 30 },
    privacyPreferences: { type: String, default: "Standard", maxlength: 40 },
    // Kept hidden from ordinary queries and API serialization. Password recovery
    // remains disabled until a trusted email-delivery provider is configured.
    resetPasswordOtp: { type: String, default: "", select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true, strict: "throw" }
);

module.exports = mongoose.model("User", UserSchema);
