# SureD Security Notes

**Status:** Security hardening baseline merged into `main` on 16 December 2026. This document describes repository controls and outstanding release blockers; it is not a security audit or production certification.

## Current feature availability

| Capability | Current status |
|---|---|
| Google sign-in | Available when Google ID-token verification is configured and succeeds |
| Email/password registration | Disabled; returns `503 EMAIL_VERIFICATION_UNAVAILABLE` |
| Email/password login | Existing accounts must have `emailVerified === true` |
| Password recovery | Disabled; endpoints return HTTP 503 |
| Wallet ownership verification | Not implemented; saved wallet addresses remain unverified |
| Wallet-dependent escrow/history access | Requires a verified wallet and is therefore unavailable until wallet verification exists |
| Escrow write API routes | Fail closed with HTTP 503 `CHAIN_VERIFICATION_REQUIRED` |
| Frontend live escrow signing | Disabled |
| Contract unit tests | Present; not an independent audit or live-network E2E suite |

## Implemented controls

- Express security headers via Helmet and disabled `X-Powered-By`.
- Explicit production CORS allowlist through `CORS_ALLOWED_ORIGINS`; local development origins are added only outside production.
- Explicit reverse-proxy hop configuration; invalid values fail startup.
- Request body limits, request logging, generic 404 responses, and a global error handler that avoids leaking internal exception details.
- JWTs restricted to HS256 with issuer `sured-api`, audience `sured-client`, and a 15-minute lifetime.
- Authenticated requests reload the current user and role from MongoDB rather than trusting role claims alone.
- Authentication rate limiting applies in development and production.
- Public registration role allowlist is limited to `student` and `landlord`; admin accounts must be provisioned out of band.
- Password policy checks require at least 12 characters and no more than 72 UTF-8 bytes; bcrypt cost is 12.
- Google ID tokens are verified server-side, including audience and verified-email checks.
- Sensitive user fields are excluded from ordinary model queries.
- Profile and wallet updates use explicit field allowlists; clients cannot set `walletVerified`.
- Escrow and history reads enforce participant-level authorization and pagination/filter validation.
- Escrow mutation routes fail closed until the backend independently verifies the Soroban transaction and resulting contract state.
- Frontend live escrow signing is disabled so a client cannot submit a successful chain transaction while the API refuses to persist it.

## Why some features are disabled

### Email registration and password recovery

There is no configured, tested email delivery and token-consumption workflow. Registration therefore returns `503 EMAIL_VERIFICATION_UNAVAILABLE` rather than creating an unverified account or issuing a JWT. Password recovery also returns HTTP 503; the former OTP behavior must not be restored because returning or logging reset codes exposes credentials.

Before enabling either feature, implement a trusted email provider, cryptographically random one-time tokens stored only as hashes, expiry, single-use consumption, resend/attempt throttling, generic responses, session invalidation where appropriate, and integration tests.

### Wallet ownership verification

Saving a Stellar public address is not proof of control. Implement a nonce-based challenge, sign it using a supported wallet message-signing standard, verify the signature server-side, expire and consume the nonce, and prevent replay before setting any verified state.

### Soroban transaction verification

A transaction hash supplied by a browser is not proof that the expected contract call succeeded. Before enabling escrow writes, the backend must independently verify the configured network and passphrase, contract ID, transaction success, invoked method, signer, arguments, and resulting contract state. Persist application records only after that verification succeeds.

## Required deployment actions

1. **Rotate credentials:** replace every credential that was previously stored in tracked environment files, including database, JWT, Google, RPC-provider, and any other affected service credentials.
2. **Configure production secrets:** set a fresh high-entropy `JWT_SECRET` (at least 32 characters), a valid `MONGO_URI`, and the exact production `CORS_ALLOWED_ORIGINS`.
3. **Configure proxy trust:** set `TRUST_PROXY_HOPS` only to the exact number of trusted reverse-proxy hops when the deployment uses a known proxy.
4. **Review deployments and logs:** check deployment variables, logs, build artifacts, and any other place where the old credentials may have been copied.
5. **Clean Git history:** tracked environment files were removed from the security-hardening change, but historical commits may still contain old values. Coordinate a history rewrite with collaborators after credential rotation; rewriting history alone does not revoke credentials.
6. **Verify deployment configuration:** do not deploy with placeholder values from `.env.example`.

Never commit real `.env` files. Frontend `VITE_*` variables are public at build time and must never contain secrets.

## Validation and limitations

The repository has backend security tests and frontend lint/build CI. These checks are useful regression gates, but they do not establish that every endpoint, wallet flow, or blockchain interaction is secure. Full API integration tests, wallet challenge tests, live Soroban verification tests, contract security testing, and an independent security review remain outstanding.

**Do not re-enable email registration, password recovery, wallet-dependent operations, or escrow mutations by bypassing the fail-closed controls.** Implement the missing verification flows and tests first.
