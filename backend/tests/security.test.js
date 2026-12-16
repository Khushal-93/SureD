const { test, describe } = require("node:test");
const assert = require("node:assert/strict");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const requireChainVerification = require("../middleware/requireChainVerification");

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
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
    process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
    const req = { get: () => "Bearer not-a-jwt" };
    const res = mockResponse();
    let nextCalled = false;

    await authMiddleware(req, res, () => { nextCalled = true; });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });
});
