# SureD Security Notes

## Immediate deployment actions

1. Rotate every credential that has ever been stored in the tracked `.env` files. Deleting the current files does not remove their values from Git history.
2. Generate a new high-entropy `JWT_SECRET` (at least 32 random characters) and configure it in the backend deployment environment.
3. Rotate database credentials and any Google, wallet, RPC-provider, or other service credentials that were present in those files.
4. Review GitHub repository history and deployment logs for exposure. A history rewrite may be required to purge secrets from old commits; coordinate it with all collaborators before force-pushing.
5. Configure `CORS_ALLOWED_ORIGINS` with the exact production frontend origin(s), comma-separated. Production browser requests are denied when the allowlist is empty.
6. Set `TRUST_PROXY_HOPS` only to the exact number of trusted reverse-proxy hops in the deployment. Do not use unrestricted proxy trust.

## Security hardening in this branch

- Public registration accepts only `student` and `landlord`; administrative users must be provisioned out-of-band.
- JWTs use HS256, a 15-minute lifetime, and issuer/audience claims.
- Authentication requests are rate-limited in development and production.
- API errors no longer expose internal exception messages.
- Profile and wallet updates use explicit field allowlists and type checks.
- A client cannot mark a wallet as verified. Wallet addresses remain untrusted until a server-verified signature challenge is implemented.
- Email/password registration and login are blocked for unverified email accounts. Public email registration currently returns `503 EMAIL_VERIFICATION_UNAVAILABLE` because no email verification delivery/consumption flow is configured. Verified Google sign-in remains available. Do not enable email registration until one-time verification tokens, expiry, resend throttling, and token consumption are implemented and tested.
- Password recovery is temporarily disabled. The previous implementation returned the OTP in the HTTP response and printed it in logs. Do not re-enable recovery until a trusted email-delivery provider, hashed one-time tokens, expiry, attempt limits, and generic responses are implemented.
- Escrow mutation endpoints fail closed. A transaction hash supplied by the browser is not proof of successful execution. Do not re-enable these endpoints until the backend independently verifies the transaction, network, contract, invoked method, signer, arguments, and resulting contract state.
- Escrow and transaction-history reads enforce verified-wallet participant authorization.

## Important limitations

This branch is a security-hardening baseline, not a complete security audit or production certification. The existing tracked environment-file values remain in earlier Git commits until repository history is rewritten. Existing deployed credentials must be rotated even after these file deletions are merged.

Before enabling escrow writes, implement and test server-side Soroban verification. Before enabling wallet-dependent features, implement a nonce-based wallet-signature challenge with replay protection and server-side signature verification.
