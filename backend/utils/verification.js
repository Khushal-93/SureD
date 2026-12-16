const STELLAR_PUBLIC_KEY_RE = /^G[A-Z2-7]{55}$/;

const WALLET_VERIFICATION_METHODS = Object.freeze(["signature_challenge"]);
const EMAIL_VERIFICATION_METHODS = Object.freeze(["google_id_token", "email_token"]);

function isValidStellarPublicKey(value) {
  return typeof value === "string" && STELLAR_PUBLIC_KEY_RE.test(value);
}

function isValidVerificationDate(value, nowMs = Date.now()) {
  if (!(value instanceof Date)) return false;
  const timestamp = value.getTime();
  return Number.isFinite(timestamp) && timestamp > 0 && timestamp <= nowMs;
}

// A legacy boolean walletVerified=true flag is not proof of ownership.
// Require server-controlled verification provenance bound to the exact address.
function hasTrustedWalletVerification(user, nowMs = Date.now()) {
  if (!user || user.walletVerified !== true) return false;
  if (!isValidStellarPublicKey(user.walletAddress)) return false;
  if (!WALLET_VERIFICATION_METHODS.includes(user.walletVerificationMethod)) return false;
  if (!isValidVerificationDate(user.walletVerifiedAt, nowMs)) return false;
  return user.walletVerifiedAddress === user.walletAddress;
}

function getVerifiedWalletAddress(user, nowMs = Date.now()) {
  return hasTrustedWalletVerification(user, nowMs) ? user.walletAddress : null;
}

function buildClearedWalletVerificationFields() {
  return {
    walletVerified: false,
    walletVerifiedAt: null,
    walletVerificationMethod: null,
    walletVerifiedAddress: "",
  };
}

// A legacy boolean emailVerified=true flag is not proof of verification.
// Require server-controlled provenance matching the account's auth provider.
function hasTrustedEmailVerification(user, nowMs = Date.now()) {
  if (!user || user.emailVerified !== true) return false;
  if (!isValidVerificationDate(user.emailVerifiedAt, nowMs)) return false;
  if (user.provider === "google") {
    return user.emailVerificationMethod === "google_id_token";
  }
  if (user.provider === "email") {
    return user.emailVerificationMethod === "email_token";
  }
  return false;
}

module.exports = {
  STELLAR_PUBLIC_KEY_RE,
  WALLET_VERIFICATION_METHODS,
  EMAIL_VERIFICATION_METHODS,
  isValidStellarPublicKey,
  isValidVerificationDate,
  hasTrustedWalletVerification,
  getVerifiedWalletAddress,
  buildClearedWalletVerificationFields,
  hasTrustedEmailVerification,
};
