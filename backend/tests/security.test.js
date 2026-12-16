const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const User = require("../models/User");
const Escrow = require("../models/Escrow");
const TransactionHistory = require("../models/TransactionHistory");
const authMiddleware = require("../middleware/authMiddleware");
const errorHandler = require("../middleware/errorHandler");
const requireChainVerification = require("../middleware/requireChainVerification");
const authController = require("../controllers/authController");
const escrowController = require("../controllers/escrowController");
const historyController = require("../controllers/historyController");
const userController = require("../controllers/userController");
const {
  hasTrustedWalletVerification,
  getVerifiedWalletAddress,
  hasTrustedEmailVerification,
} = require("../utils/verification");
const {
  parseArgs,
  runLegacyVerificationMigration,
  CLEAR_WALLET_VERIFICATION_UPDATE,
  CLEAR_EMAIL_VERIFICATION_UPDATE,
  LEGACY_WALLET_FILTER,
  LEGACY_EMAIL_FILTER,
  LEGACY_GOOGLE_REPORT_FILTER,
} = require("../scripts/migrateLegacyVerification");

const WALLET_A = "G" + "A".repeat(55);
const WALLET_B = "G" + "B".repeat(55);
const TEST_JWT_SECRET = "test-only-secret-with-at-least-32-characters";

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

function makeSelectQuery(result) {
  return {
    select() { return this; },
    sort() { return this; },
    skip() { return this; },
    limit() { return this; },
    lean() { return Promise.resolve(result); },
    then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
  };
}

function makeUserDoc(overrides = {}) {
  const doc = {
    _id: "507f1f77bcf86cd799439011",
    name: "Test User",
    email: "test@example.com",
    role: "student",
    provider: "email",
    password: "",
    walletAddress: "",
    isWalletConnected: false,
    emailVerified: false,
    emailVerifiedAt: null,
    emailVerificationMethod: null,
    googleSub: "",
    walletVerified: false,
    walletVerifiedAt: null,
    walletVerificationMethod: null,
    walletVerifiedAddress: "",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    saveCalled: false,
    ...overrides,
  };
  doc.toObject = () => {
    const copy = { ...doc };
    delete copy.toObject;
    delete copy.save;
    delete copy.saveCalled;
    delete copy.googleSub;
    return copy;
  };
  doc.save = async () => {
    doc.saveCalled = true;
    return doc;
  };
  return doc;
}

// Mirrors userController.buildProfileStatsPipeline() semantics for unit-testing
// aggregation behavior on >100 records, empty datasets, and missing dates.
function evaluateStatsLocally(docs) {
  if (!docs.length) return undefined;
  const pendingSet = new Set(["CREATED", "FUNDED", "PENDING_CONFIRMATION"]);
  let escrowsCreated = 0;
  let escrowsCompleted = 0;
  let escrowsPending = 0;
  let totalDepositValue = 0;
  let totalReleased = 0;
  let totalCompletionMs = 0;
  let completedWithDatesCount = 0;
  let lastEscrowDate = null;

  for (const d of docs) {
    escrowsCreated += 1;
    const numericAmount = typeof d.depositAmount === "number" && Number.isFinite(d.depositAmount)
      ? d.depositAmount
      : (Number.isFinite(Number(d.depositAmount)) && d.depositAmount !== null && d.depositAmount !== "" ? Number(d.depositAmount) : 0);
    totalDepositValue += numericAmount;

    if (d.status === "RELEASED") {
      escrowsCompleted += 1;
      totalReleased += numericAmount;
      if (d.releasedAt instanceof Date && d.createdAt instanceof Date) {
        totalCompletionMs += Math.max(0, d.releasedAt.getTime() - d.createdAt.getTime());
        completedWithDatesCount += 1;
      }
    }
    if (pendingSet.has(d.status)) {
      escrowsPending += 1;
    }
    if (d.createdAt instanceof Date && (!lastEscrowDate || d.createdAt > lastEscrowDate)) {
      lastEscrowDate = d.createdAt;
    }
  }

  return {
    escrowsCreated,
    escrowsCompleted,
    escrowsPending,
    totalDepositValue,
    totalReleased,
    totalCompletionMs,
    completedWithDatesCount,
    lastEscrowDate,
  };
}

describe("SureD security hardening", () => {
  test("password and password-recovery fields are excluded from ordinary queries", () => {
    assert.equal(User.schema.path("password").options.select, false);
    assert.equal(User.schema.path("resetPasswordOtp").options.select, false);
    assert.equal(User.schema.path("resetPasswordExpires").options.select, false);
  });

  test("email verification and wallet verification default to false", () => {
    assert.equal(User.schema.path("emailVerified").options.default, false);
    assert.equal(User.schema.path("walletVerified").options.default, false);
  });

  test("email registration fails closed until email verification is implemented", async () => {
    const req = { body: { name: "Test User", email: "test@example.com", password: "LongEnoughPassword123", role: "student" } };
    const res = mockResponse();
    await authController.register(req, res);
    assert.equal(res.statusCode, 503);
    assert.equal(res.body.code, "EMAIL_VERIFICATION_UNAVAILABLE");
    assert.equal(res.body.token, undefined);
  });

  test("registration enforces the backend password minimum before failing closed", async () => {
    const req = { body: { name: "Test User", email: "test@example.com", password: "short", role: "student" } };
    const res = mockResponse();
    await authController.register(req, res);
    assert.equal(res.statusCode, 400);
  });

  test("escrow writes fail closed until server-side chain verification exists", () => {
    const req = {};
    const res = mockResponse();
    let nextCalled = false;

    requireChainVerification(req, res, () => { nextCalled = true; });

    assert.equal(res.statusCode, 503);
    assert.equal(res.body.code, "CHAIN_VERIFICATION_REQUIRED");
    assert.equal(nextCalled, false);
  });

  test("authentication rejects missing Bearer tokens before database access", async () => {
    const req = { get: () => "" };
    const res = mockResponse();
    let nextCalled = false;

    await authMiddleware(req, res, () => { nextCalled = true; });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  test("authentication rejects malformed tokens", async () => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    const req = { get: () => "Bearer not-a-jwt" };
    const res = mockResponse();
    let nextCalled = false;

    await authMiddleware(req, res, () => { nextCalled = true; });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  test("verification provenance fields default to null or empty and googleSub is excluded", () => {
    assert.equal(User.schema.path("emailVerifiedAt").options.default, null);
    assert.equal(User.schema.path("emailVerificationMethod").options.default, null);
    assert.equal(User.schema.path("googleSub").options.select, false);
    assert.equal(User.schema.path("walletVerifiedAt").options.default, null);
    assert.equal(User.schema.path("walletVerificationMethod").options.default, null);
    assert.equal(User.schema.path("walletVerifiedAddress").options.default, "");
  });
});

describe("P1 — wallet verification provenance", () => {
  test("legacy walletVerified=true flag without provenance is rejected", () => {
    const now = Date.now();
    const past = new Date(now - 60_000);
    const future = new Date(now + 60_000);

    // Legacy boolean-only flag
    assert.equal(hasTrustedWalletVerification({ walletAddress: WALLET_A, walletVerified: true }, now), false);
    assert.equal(getVerifiedWalletAddress({ walletAddress: WALLET_A, walletVerified: true }, now), null);

    // Missing method
    assert.equal(hasTrustedWalletVerification({
      walletAddress: WALLET_A,
      walletVerified: true,
      walletVerifiedAt: past,
      walletVerificationMethod: null,
      walletVerifiedAddress: WALLET_A,
    }, now), false);

    // Future timestamp
    assert.equal(hasTrustedWalletVerification({
      walletAddress: WALLET_A,
      walletVerified: true,
      walletVerifiedAt: future,
      walletVerificationMethod: "signature_challenge",
      walletVerifiedAddress: WALLET_A,
    }, now), false);

    // Mismatched bound address
    assert.equal(hasTrustedWalletVerification({
      walletAddress: WALLET_B,
      walletVerified: true,
      walletVerifiedAt: past,
      walletVerificationMethod: "signature_challenge",
      walletVerifiedAddress: WALLET_A,
    }, now), false);

    // Valid server-controlled provenance passes
    assert.equal(getVerifiedWalletAddress({
      walletAddress: WALLET_A,
      walletVerified: true,
      walletVerifiedAt: past,
      walletVerificationMethod: "signature_challenge",
      walletVerifiedAddress: WALLET_A,
    }, now), WALLET_A);
  });

  test("legacy wallet flags and unverified wallets cannot access escrow or history endpoints", async (t) => {
    const legacyUser = makeUserDoc({
      walletAddress: WALLET_A,
      walletVerified: true,
      walletVerifiedAt: null,
      walletVerificationMethod: null,
      walletVerifiedAddress: "",
    });
    const unverifiedUser = makeUserDoc({
      walletAddress: WALLET_A,
      walletVerified: false,
    });
    const escrowDoc = {
      _id: "507f1f77bcf86cd799439099",
      escrowId: 42,
      studentWallet: WALLET_A,
      landlordWallet: WALLET_B,
    };

    t.mock.method(Escrow, "findOne", () => escrowDoc);

    // Legacy boolean-only user denied on escrow read
    t.mock.method(User, "findById", () => makeSelectQuery(legacyUser));
    let res = mockResponse();
    await escrowController.getEscrowById({ params: { id: "42" }, user: { id: legacyUser._id, role: "student" } }, res);
    assert.equal(res.statusCode, 403);

    // Legacy boolean-only user denied on history read
    res = mockResponse();
    await historyController.getHistoryByWallet({ params: { wallet: WALLET_A }, query: {}, user: { id: legacyUser._id, role: "student" } }, res);
    assert.equal(res.statusCode, 403);

    // Legacy boolean-only user gets zeroed profile & walletVerified=false
    const aggMock = t.mock.method(Escrow, "aggregate", () => {
      throw new Error("Escrow.aggregate must not run for unverified wallets");
    });
    res = mockResponse();
    await userController.getProfile({ user: { id: legacyUser._id, role: "student" } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.user.walletVerified, false);
    assert.equal(res.body.stats.escrowsCreated, 0);
    assert.equal(aggMock.mock.calls.length, 0);

    // Unverified wallet user also denied
    User.findById.mock.mockImplementation(() => makeSelectQuery(unverifiedUser));
    res = mockResponse();
    await escrowController.getEscrowById({ params: { id: "42" }, user: { id: unverifiedUser._id, role: "student" } }, res);
    assert.equal(res.statusCode, 403);
  });

  test("client requests cannot set wallet or email verification provenance fields", async () => {
    const forbiddenWalletFields = [
      { walletVerified: true },
      { walletVerifiedAt: new Date().toISOString() },
      { walletVerificationMethod: "signature_challenge" },
      { walletVerifiedAddress: WALLET_A },
    ];
    for (const body of forbiddenWalletFields) {
      const res = mockResponse();
      await userController.updateWallet({ user: { id: "507f1f77bcf86cd799439011" }, body }, res);
      assert.equal(res.statusCode, 400);
    }

    const forbiddenProfileFields = [
      { emailVerified: true },
      { emailVerifiedAt: new Date().toISOString() },
      { emailVerificationMethod: "email_token" },
      { googleSub: "sub-123" },
      { walletVerified: true },
    ];
    for (const body of forbiddenProfileFields) {
      const res = mockResponse();
      await userController.updateProfile({ user: { id: "507f1f77bcf86cd799439011" }, body }, res);
      assert.equal(res.statusCode, 400);
    }
  });

  test("changing or disconnecting a wallet clears all verification provenance fields", async (t) => {
    const capturedUpdates = [];
    t.mock.method(User, "findByIdAndUpdate", (_id, update) => {
      capturedUpdates.push(update);
      return makeSelectQuery(makeUserDoc({ ...update.$set }));
    });

    // Changing wallet address
    let res = mockResponse();
    await userController.updateWallet({
      user: { id: "507f1f77bcf86cd799439011" },
      body: { walletAddress: WALLET_B },
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.user.walletVerified, false);
    assert.equal(capturedUpdates[0].$set.walletAddress, WALLET_B);
    assert.equal(capturedUpdates[0].$set.walletVerified, false);
    assert.equal(capturedUpdates[0].$set.walletVerifiedAt, null);
    assert.equal(capturedUpdates[0].$set.walletVerificationMethod, null);
    assert.equal(capturedUpdates[0].$set.walletVerifiedAddress, "");

    // Disconnecting wallet
    res = mockResponse();
    await userController.updateWallet({
      user: { id: "507f1f77bcf86cd799439011" },
      body: { isWalletConnected: false },
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.user.walletVerified, false);
    assert.equal(capturedUpdates[1].$set.walletAddress, "");
    assert.equal(capturedUpdates[1].$set.walletVerified, false);
    assert.equal(capturedUpdates[1].$set.walletVerifiedAt, null);
    assert.equal(capturedUpdates[1].$set.walletVerificationMethod, null);
    assert.equal(capturedUpdates[1].$set.walletVerifiedAddress, "");
  });
});

describe("P1 — email verification provenance and Google sign-in", () => {
  test("hasTrustedEmailVerification rejects legacy flags and mismatched methods", () => {
    const now = Date.now();
    const past = new Date(now - 60_000);

    assert.equal(hasTrustedEmailVerification({ provider: "email", emailVerified: true }, now), false);
    assert.equal(hasTrustedEmailVerification({
      provider: "email",
      emailVerified: true,
      emailVerifiedAt: past,
      emailVerificationMethod: "google_id_token",
    }, now), false);
    assert.equal(hasTrustedEmailVerification({
      provider: "email",
      emailVerified: true,
      emailVerifiedAt: past,
      emailVerificationMethod: "email_token",
    }, now), true);

    assert.equal(hasTrustedEmailVerification({ provider: "google", emailVerified: true }, now), false);
    assert.equal(hasTrustedEmailVerification({
      provider: "google",
      emailVerified: true,
      emailVerifiedAt: past,
      emailVerificationMethod: "email_token",
    }, now), false);
    assert.equal(hasTrustedEmailVerification({
      provider: "google",
      emailVerified: true,
      emailVerifiedAt: past,
      emailVerificationMethod: "google_id_token",
    }, now), true);
  });

  test("legacy email accounts cannot log in or pass authMiddleware", async (t) => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    const password = "LongEnoughPassword123";
    const passwordHash = await bcrypt.hash(password, 4);
    const legacyEmailUser = makeUserDoc({
      email: "legacy@example.com",
      provider: "email",
      password: passwordHash,
      emailVerified: true,
      emailVerifiedAt: null,
      emailVerificationMethod: null,
    });

    t.mock.method(User, "findOne", () => makeSelectQuery(legacyEmailUser));
    let res = mockResponse();
    await authController.login({ body: { email: "legacy@example.com", password } }, res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.token, undefined);

    const token = jwt.sign(
      { id: legacyEmailUser._id, role: legacyEmailUser.role },
      TEST_JWT_SECRET,
      { algorithm: "HS256", expiresIn: "15m", issuer: "sured-api", audience: "sured-client" }
    );
    t.mock.method(User, "findById", () => makeSelectQuery(legacyEmailUser));
    res = mockResponse();
    let nextCalled = false;
    await authMiddleware({ get: () => `Bearer ${token}` }, res, () => { nextCalled = true; });
    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  test("googleLogin refuses to auto-link legacy email accounts even when emailVerified=true", async (t) => {
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({
      getPayload: () => ({
        email: "legacy@example.com",
        email_verified: true,
        sub: "google-sub-1",
        name: "Legacy User",
      }),
    }));
    const legacyEmailUser = makeUserDoc({
      email: "legacy@example.com",
      provider: "email",
      emailVerified: true,
      emailVerifiedAt: null,
      emailVerificationMethod: null,
    });
    t.mock.method(User, "findOne", () => makeSelectQuery(legacyEmailUser));

    const res = mockResponse();
    await authController.googleLogin({ body: { credential: "valid-id-token" } }, res);
    assert.equal(res.statusCode, 409);
    assert.equal(res.body.token, undefined);
    assert.equal(legacyEmailUser.saveCalled, false);
  });

  test("googleLogin accepts verified Google ID tokens, backfills legacy Google provenance, and binds googleSub", async (t) => {
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
    process.env.JWT_SECRET = TEST_JWT_SECRET;

    // 1. Existing legitimate Google account without provenance is backfilled on verified sign-in
    const legacyGoogleUser = makeUserDoc({
      email: "verified@example.com",
      provider: "google",
      emailVerified: true,
      emailVerifiedAt: null,
      emailVerificationMethod: null,
      googleSub: "",
    });
    t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({
      getPayload: () => ({
        email: "verified@example.com",
        email_verified: true,
        sub: "google-sub-42",
        name: "Verified Google User",
      }),
    }));
    t.mock.method(User, "findOne", () => makeSelectQuery(legacyGoogleUser));

    let res = mockResponse();
    await authController.googleLogin({ body: { credential: "valid-id-token" } }, res);
    assert.equal(res.statusCode, 200);
    assert.ok(res.body.token);
    assert.equal(legacyGoogleUser.saveCalled, true);
    assert.equal(legacyGoogleUser.emailVerificationMethod, "google_id_token");
    assert.ok(legacyGoogleUser.emailVerifiedAt instanceof Date);
    assert.equal(legacyGoogleUser.googleSub, "google-sub-42");

    // 2. Different Google subject for same email is rejected
    legacyGoogleUser.googleSub = "google-sub-original";
    res = mockResponse();
    await authController.googleLogin({ body: { credential: "valid-id-token" } }, res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.token, undefined);

    // 3. New Google account creation records provenance
    let createdDoc = null;
    User.findOne.mock.mockImplementation(() => makeSelectQuery(null));
    t.mock.method(User, "create", async (data) => {
      createdDoc = makeUserDoc({ ...data, _id: "507f1f77bcf86cd799439055" });
      return createdDoc;
    });
    res = mockResponse();
    await authController.googleLogin({ body: { credential: "valid-id-token", role: "student" } }, res);
    assert.equal(res.statusCode, 201);
    assert.ok(res.body.token);
    assert.equal(createdDoc.provider, "google");
    assert.equal(createdDoc.emailVerified, true);
    assert.equal(createdDoc.emailVerificationMethod, "google_id_token");
    assert.ok(createdDoc.emailVerifiedAt instanceof Date);
    assert.equal(createdDoc.googleSub, "google-sub-42");
  });

  test("googleLogin rejects unverified or invalid Google credentials", async (t) => {
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
    const verifyMock = t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({
      getPayload: () => ({ email: "unverified@example.com", email_verified: false, sub: "s1" }),
    }));
    const findOneMock = t.mock.method(User, "findOne", () => {
      throw new Error("User.findOne must not be called for unverified Google tokens");
    });

    let res = mockResponse();
    await authController.googleLogin({ body: { credential: "token-unverified" } }, res);
    assert.equal(res.statusCode, 401);
    assert.equal(findOneMock.mock.calls.length, 0);

    verifyMock.mock.mockImplementation(async () => ({
      getPayload: () => ({ email: "unverified@example.com", email_verified: "true", sub: "s1" }),
    }));
    res = mockResponse();
    await authController.googleLogin({ body: { credential: "token-string-true" } }, res);
    assert.equal(res.statusCode, 401);

    verifyMock.mock.mockImplementation(async () => { throw new Error("invalid signature"); });
    res = mockResponse();
    await authController.googleLogin({ body: { credential: "token-bad-sig" } }, res);
    assert.equal(res.statusCode, 401);
  });

  test("password recovery endpoints remain fail-closed with HTTP 503", async () => {
    let res = mockResponse();
    await authController.forgotPassword({ body: { email: "test@example.com" } }, res);
    assert.equal(res.statusCode, 503);

    res = mockResponse();
    await authController.resetPassword({ body: { email: "test@example.com", otp: "123456", password: "LongEnoughPassword123" } }, res);
    assert.equal(res.statusCode, 503);
  });
});

describe("P2 — profile statistics aggregation across all escrows", () => {
  test("computes accurate stats across more than 100 escrows without truncation and keeps history bounded", async (t) => {
    const verifiedUser = makeUserDoc({
      walletAddress: WALLET_A,
      walletVerified: true,
      walletVerifiedAt: new Date(Date.now() - 60_000),
      walletVerificationMethod: "signature_challenge",
      walletVerifiedAddress: WALLET_A,
    });

    // Build 135 escrows: 60 RELEASED (50 with 24h completion, 10 missing releasedAt),
    // 45 pending (CREATED/FUNDED/PENDING_CONFIRMATION), 30 CANCELLED/REFUNDED.
    const escrows = [];
    const baseTime = new Date("2026-01-01T00:00:00.000Z");
    for (let i = 0; i < 135; i++) {
      const createdAt = new Date(baseTime.getTime() + i * 3600_000);
      if (i < 50) {
        escrows.push({
          status: "RELEASED",
          depositAmount: 100,
          createdAt,
          releasedAt: new Date(createdAt.getTime() + 24 * 3600_000),
        });
      } else if (i < 60) {
        escrows.push({
          status: "RELEASED",
          depositAmount: 100,
          createdAt,
          releasedAt: null,
        });
      } else if (i < 105) {
        const statuses = ["CREATED", "FUNDED", "PENDING_CONFIRMATION"];
        escrows.push({
          status: statuses[i % 3],
          depositAmount: 50,
          createdAt,
        });
      } else {
        escrows.push({
          status: i % 2 === 0 ? "REFUNDED" : "CANCELLED",
          depositAmount: 20,
          createdAt,
        });
      }
    }

    let capturedPipeline = null;
    let capturedHistoryLimit = null;
    t.mock.method(User, "findById", () => makeSelectQuery(verifiedUser));
    t.mock.method(Escrow, "aggregate", async (pipeline) => {
      capturedPipeline = pipeline;
      return [evaluateStatsLocally(escrows)];
    });
    t.mock.method(TransactionHistory, "find", () => ({
      sort() { return this; },
      limit(n) {
        capturedHistoryLimit = n;
        return Promise.resolve([
          { _id: "h1", action: "RELEASE", statusAfter: "RELEASED", createdAt: new Date("2026-02-01T00:00:00.000Z"), txHash: "abc" },
        ]);
      },
    }));

    const res = mockResponse();
    await userController.getProfile({ user: { id: verifiedUser._id, role: "student" } }, res);

    assert.equal(res.statusCode, 200);
    // Ensure pipeline has no $limit truncation stage
    assert.equal(capturedPipeline.some((stage) => "$limit" in stage), false);
    assert.equal(capturedPipeline[0].$match.$or.length, 2);
    assert.equal(capturedHistoryLimit, 8);

    assert.deepEqual(res.body.stats, {
      escrowsCreated: 135,
      escrowsCompleted: 60,
      escrowsPending: 45,
      totalDepositValue: 60 * 100 + 45 * 50 + 30 * 20,
      totalReleased: 60 * 100,
      successRate: Math.round((60 / 135) * 100),
      averageCompletionTime: "24h",
      lastTransactionDate: new Date("2026-02-01T00:00:00.000Z"),
    });
  });

  test("handles empty and partially populated escrow datasets cleanly", () => {
    const fallbackDate = new Date("2026-01-01T00:00:00.000Z");

    assert.deepEqual(userController.formatProfileStats(undefined, undefined, fallbackDate), {
      escrowsCreated: 0,
      escrowsCompleted: 0,
      escrowsPending: 0,
      totalDepositValue: 0,
      totalReleased: 0,
      successRate: 0,
      averageCompletionTime: "N/A",
      lastTransactionDate: fallbackDate,
    });

    const partialDocs = [
      { status: "RELEASED", depositAmount: null, createdAt: new Date("2026-01-02T00:00:00.000Z"), releasedAt: null },
      { status: "RELEASED", depositAmount: 200, createdAt: new Date("2026-01-05T00:00:00.000Z"), releasedAt: new Date("2026-01-04T00:00:00.000Z") },
      { status: "FUNDED", depositAmount: 100, createdAt: undefined },
    ];
    const aggRow = evaluateStatsLocally(partialDocs);
    assert.deepEqual(userController.formatProfileStats(aggRow, undefined, fallbackDate), {
      escrowsCreated: 3,
      escrowsCompleted: 2,
      escrowsPending: 1,
      totalDepositValue: 300,
      totalReleased: 200,
      successRate: 67,
      averageCompletionTime: "0h",
      lastTransactionDate: new Date("2026-01-05T00:00:00.000Z"),
    });
  });
});

describe("Legacy verification migration script", () => {
  test("CLI argument parsing defaults to dry-run and rejects ambiguous flags", () => {
    assert.deepEqual(parseArgs([]), { apply: false, scope: "all" });
    assert.deepEqual(parseArgs(["--dry-run", "--scope=wallets"]), { apply: false, scope: "wallets" });
    assert.deepEqual(parseArgs(["--apply", "--scope=emails"]), { apply: true, scope: "emails" });
    assert.throws(() => parseArgs(["--dry-run", "--apply"]));
    assert.throws(() => parseArgs(["--scope=invalid"]));
    assert.throws(() => parseArgs(["--unknown"]));
  });

  test("dry-run never mutates database and apply clears only untrusted claims", async () => {
    const updateCalls = [];
    const fakeUserModel = {
      countDocuments: async () => 3,
      updateMany: async (filter, update) => {
        updateCalls.push({ filter, update });
        return { modifiedCount: 3 };
      },
    };

    const dryReport = await runLegacyVerificationMigration({ UserModel: fakeUserModel, apply: false, scope: "all" });
    assert.equal(dryReport.mode, "dry-run");
    assert.equal(dryReport.wallets.matched, 3);
    assert.equal(dryReport.wallets.modified, 0);
    assert.equal(dryReport.emails.matched, 3);
    assert.equal(dryReport.emails.modified, 0);
    assert.equal(dryReport.legacyGoogleAccountsObserved, 3);
    assert.equal(updateCalls.length, 0);

    const applyReport = await runLegacyVerificationMigration({ UserModel: fakeUserModel, apply: true, scope: "all" });
    assert.equal(applyReport.mode, "apply");
    assert.equal(applyReport.wallets.modified, 3);
    assert.equal(applyReport.emails.modified, 3);
    assert.equal(updateCalls.length, 2);
    assert.deepEqual(updateCalls[0].update, CLEAR_WALLET_VERIFICATION_UPDATE);
    assert.deepEqual(updateCalls[1].update, CLEAR_EMAIL_VERIFICATION_UPDATE);
    assert.equal(updateCalls[1].filter.provider, "email");
  });
});

describe("Follow-up security regression checks", () => {
  test("malformed JSON receives HTTP 400 without exposing parser details", () => {
    const req = { method: "POST", originalUrl: "/api/auth/login" };
    const res = mockResponse();
    res.headersSent = false;

    errorHandler({
      type: "entity.parse.failed",
      status: 400,
      message: "Unexpected token SECRET at position 1",
    }, req, res, () => {
      throw new Error("next must not be called for malformed JSON");
    });

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Invalid JSON request body.");
    assert.doesNotMatch(JSON.stringify(res.body), /SECRET|Unexpected token/);
  });

  test("Google sign-in rejects missing, blank, or oversized subject before database lookup", async (t) => {
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
    const payload = {
      email: "subject-test@example.com",
      email_verified: true,
      name: "Subject Test",
    };
    t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({
      getPayload: () => ({ ...payload }),
    }));
    const findOneMock = t.mock.method(User, "findOne", () => {
      throw new Error("User.findOne must not run without a valid Google subject");
    });

    for (const subject of [undefined, "   ", "s".repeat(256)]) {
      payload.sub = subject;
      const res = mockResponse();
      await authController.googleLogin({ body: { credential: "verified-id-token" } }, res);
      assert.equal(res.statusCode, 401);
      assert.equal(res.body.token, undefined);
    }

    assert.equal(findOneMock.mock.calls.length, 0);
  });

  test("legacy verification migration filters revoke future-dated provenance", () => {
    const hasFutureDateCondition = (filter, field) =>
      filter.$or.some((condition) =>
        condition.$expr?.$gt?.[0] === `$${field}` &&
        condition.$expr.$gt[1] === "$$NOW"
      );

    assert.equal(hasFutureDateCondition(LEGACY_WALLET_FILTER, "walletVerifiedAt"), true);
    assert.equal(hasFutureDateCondition(LEGACY_EMAIL_FILTER, "emailVerifiedAt"), true);
    assert.equal(hasFutureDateCondition(LEGACY_GOOGLE_REPORT_FILTER, "emailVerifiedAt"), true);
  });
});
