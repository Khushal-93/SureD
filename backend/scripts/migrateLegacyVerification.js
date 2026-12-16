const mongoose = require("mongoose");
const User = require("../models/User");

const VALID_SCOPES = new Set(["all", "wallets", "emails"]);

// Legacy wallet records that carry walletVerified=true without trusted,
// address-bound provenance. Revoking only clears verification claims; the
// saved walletAddress and connection metadata remain intact.
const LEGACY_WALLET_FILTER = {
  walletVerified: true,
  $or: [
    { walletVerifiedAt: { $exists: false } },
    { walletVerifiedAt: null },
    { walletVerifiedAt: { $not: { $type: "date" } } },
    { walletVerificationMethod: { $ne: "signature_challenge" } },
    { walletVerifiedAddress: { $exists: false } },
    { walletVerifiedAddress: "" },
    { $expr: { $ne: ["$walletVerifiedAddress", "$walletAddress"] } },
    { $expr: { $gt: ["$walletVerifiedAt", "$$NOW"] } },
  ],
};

const CLEAR_WALLET_VERIFICATION_UPDATE = {
  $set: {
    walletVerified: false,
    walletVerifiedAt: null,
    walletVerificationMethod: null,
    walletVerifiedAddress: "",
  },
};

// Legacy email-provider accounts that carry emailVerified=true without trusted
// verification provenance. Never marks any account verified.
const LEGACY_EMAIL_FILTER = {
  provider: "email",
  emailVerified: true,
  $or: [
    { emailVerifiedAt: { $exists: false } },
    { emailVerifiedAt: null },
    { emailVerifiedAt: { $not: { $type: "date" } } },
    { emailVerificationMethod: { $ne: "email_token" } },
    { $expr: { $gt: ["$emailVerifiedAt", "$$NOW"] } },
  ],
};

const CLEAR_EMAIL_VERIFICATION_UPDATE = {
  $set: {
    emailVerified: false,
    emailVerifiedAt: null,
    emailVerificationMethod: null,
  },
};

// Reported for operator visibility only; never modified automatically because
// legitimate Google users backfill provenance on their next verified Google
// ID-token sign-in.
const LEGACY_GOOGLE_REPORT_FILTER = {
  provider: "google",
  emailVerified: true,
  $or: [
    { emailVerifiedAt: { $exists: false } },
    { emailVerifiedAt: null },
    { emailVerifiedAt: { $not: { $type: "date" } } },
    { emailVerificationMethod: { $ne: "google_id_token" } },
    { $expr: { $gt: ["$emailVerifiedAt", "$$NOW"] } },
  ],
};

function parseArgs(argv) {
  let apply = false;
  let dryRunExplicit = false;
  let scope = "all";

  for (const arg of argv) {
    if (arg === "--apply") {
      apply = true;
    } else if (arg === "--dry-run") {
      dryRunExplicit = true;
    } else if (arg.startsWith("--scope=")) {
      scope = arg.slice("--scope=".length);
      if (!VALID_SCOPES.has(scope)) {
        throw new Error(`Invalid --scope value "${scope}". Use all, wallets, or emails.`);
      }
    } else {
      throw new Error(`Unknown argument "${arg}". Supported flags: --dry-run, --apply, --scope=all|wallets|emails`);
    }
  }

  if (apply && dryRunExplicit) {
    throw new Error("Specify either --dry-run or --apply, not both.");
  }

  return { apply, scope };
}

async function runLegacyVerificationMigration({ UserModel = User, apply = false, scope = "all" } = {}) {
  if (!VALID_SCOPES.has(scope)) {
    throw new Error(`Invalid migration scope "${scope}".`);
  }

  const report = {
    mode: apply ? "apply" : "dry-run",
    scope,
    wallets: { matched: 0, modified: 0 },
    emails: { matched: 0, modified: 0 },
    legacyGoogleAccountsObserved: 0,
  };

  if (scope === "all" || scope === "wallets") {
    report.wallets.matched = await UserModel.countDocuments(LEGACY_WALLET_FILTER);
    if (apply && report.wallets.matched > 0) {
      const res = await UserModel.updateMany(LEGACY_WALLET_FILTER, CLEAR_WALLET_VERIFICATION_UPDATE);
      report.wallets.modified = res.modifiedCount || 0;
    }
  }

  if (scope === "all" || scope === "emails") {
    report.emails.matched = await UserModel.countDocuments(LEGACY_EMAIL_FILTER);
    if (apply && report.emails.matched > 0) {
      const res = await UserModel.updateMany(LEGACY_EMAIL_FILTER, CLEAR_EMAIL_VERIFICATION_UPDATE);
      report.emails.modified = res.modifiedCount || 0;
    }
    report.legacyGoogleAccountsObserved = await UserModel.countDocuments(LEGACY_GOOGLE_REPORT_FILTER);
  }

  return report;
}

async function main() {
  require("dotenv").config();
  const { apply, scope } = parseArgs(process.argv.slice(2));
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI must be explicitly configured before running this migration.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });

  try {
    const report = await runLegacyVerificationMigration({ UserModel: User, apply, scope });
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Legacy verification migration failed:", error.message);
    process.exit(1);
  });
}

module.exports = {
  LEGACY_WALLET_FILTER,
  CLEAR_WALLET_VERIFICATION_UPDATE,
  LEGACY_EMAIL_FILTER,
  CLEAR_EMAIL_VERIFICATION_UPDATE,
  LEGACY_GOOGLE_REPORT_FILTER,
  parseArgs,
  runLegacyVerificationMigration,
};
