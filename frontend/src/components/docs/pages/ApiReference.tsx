import React from 'react';
import DocsLayout from '../DocsLayout';

const ApiReference: React.FC = () => {
  const relatedLinks = [
    { title: "Troubleshooting", href: "/docs/troubleshooting", description: "Understand current API restrictions and common errors." }
  ];

  const codeStyle: React.CSSProperties = {
    background: 'rgba(0,0,0,0.3)',
    padding: 16,
    borderRadius: 8,
    marginTop: 12,
    color: '#A78BFA',
    overflowX: 'auto',
    whiteSpace: 'pre-wrap',
  };

  const headingStyle: React.CSSProperties = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.5rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: 12,
  };

  return (
    <DocsLayout
      title="API Reference"
      description="Current SureD REST API routes, authentication requirements, and deliberately restricted operations."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>Base URL and authentication</h2>
        <p>Local development uses the backend origin with the <code>/api</code> prefix, for example <code>http://localhost:5000/api</code>. Private routes require a short-lived JWT in the Authorization header.</p>
        <pre style={codeStyle}><code>Authorization: Bearer {'<your_jwt_token>'}</code></pre>
        <p>JWTs are signed with HS256, include the <code>sured-api</code> issuer and <code>sured-client</code> audience, and expire after 15 minutes. The backend reloads the current account and role from MongoDB on authenticated requests.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Authentication routes</h2>
        <ul>
          <li><strong>POST /api/auth/google</strong> — verifies a Google ID token on the server. The backend checks the configured client ID and requires a verified Google email. New accounts must select an allowed role: <code>student</code> or <code>landlord</code>.</li>
          <li><strong>POST /api/auth/register</strong> — currently returns <code>503 EMAIL_VERIFICATION_UNAVAILABLE</code>. Email registration is disabled until verification delivery and token confirmation are implemented.</li>
          <li><strong>POST /api/auth/login</strong> — email/password login is accepted only for an account whose email is verified. Public email registration is currently disabled.</li>
          <li><strong>POST /api/auth/forgot-password</strong> and <strong>POST /api/auth/reset-password</strong> — currently return HTTP 503 because secure email delivery and one-time reset tokens are not implemented.</li>
        </ul>
      </section>

      <section>
        <h2 style={headingStyle}>User routes</h2>
        <ul>
          <li><strong>GET /api/user/profile</strong> — returns the authenticated user's profile and account summary.</li>
          <li><strong>PUT /api/user/profile</strong> — updates only explicitly allowed profile fields. Unsupported fields are rejected.</li>
          <li><strong>GET /api/user/landlord-wallet</strong> — returns the configured landlord wallet or HTTP 503 when it is not configured.</li>
          <li><strong>PUT /api/user/wallet</strong> — saves or clears wallet metadata. The client cannot set <code>walletVerified</code>; saving an address leaves it unverified.</li>
          <li><strong>GET /api/user/student</strong>, <strong>/api/user/landlord</strong>, and <strong>/api/user/admin</strong> — role-gated test/welcome routes.</li>
        </ul>
        <p>A saved Stellar address is not cryptographic proof of wallet ownership. Do not treat it as verified identity.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Escrow read routes</h2>
        <ul>
          <li><strong>GET /api/escrows/student/:wallet</strong> — lists escrows for the authenticated student's own verified wallet.</li>
          <li><strong>GET /api/escrows/landlord/:wallet</strong> — lists escrows for the authenticated landlord's own verified wallet.</li>
          <li><strong>GET /api/escrows/:id</strong> — retrieves an escrow only when the authenticated user is an authorized participant (or an authorized admin).</li>
        </ul>
      </section>

      <section>
        <h2 style={headingStyle}>Transaction-history routes</h2>
        <ul>
          <li><strong>GET /api/transactions/escrow/:escrowId</strong> — returns history for an escrow after participant authorization (or admin authorization).</li>
          <li><strong>GET /api/transactions/student/:wallet</strong> — student history for the authenticated verified wallet.</li>
          <li><strong>GET /api/transactions/landlord/:wallet</strong> — landlord history for the authenticated verified wallet.</li>
          <li><strong>GET /api/transactions/wallet/:wallet</strong> — role-agnostic history for the authenticated user's own verified wallet.</li>
        </ul>
        <p>History routes support <code>page</code>, <code>limit</code> (1–100), <code>sort=newest|oldest</code>, and an allowed <code>type</code> action filter. A verified wallet is required for wallet-dependent history access.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Escrow write routes — disabled</h2>
        <p>The following routes are protected by fail-closed chain-verification middleware and currently return HTTP 503 with <code>CHAIN_VERIFICATION_REQUIRED</code>:</p>
        <ul>
          <li><strong>POST /api/escrows</strong></li>
          <li><strong>PATCH /api/escrows/:id/fund</strong></li>
          <li><strong>PATCH /api/escrows/:id/release</strong></li>
          <li><strong>PATCH /api/escrows/:id/confirm</strong></li>
          <li><strong>PATCH /api/escrows/:id/cancel</strong></li>
          <li><strong>PATCH /api/escrows/:id/refund</strong></li>
        </ul>
        <p>These operations must remain disabled until the backend independently verifies the Stellar network, contract, invoked method, signer, arguments, successful execution, and resulting contract state. A transaction hash supplied by a browser is not sufficient proof.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Health, rate limiting, and errors</h2>
        <ul>
          <li><strong>GET /health</strong> — unauthenticated backend health response.</li>
          <li>Authentication routes share a rate limiter; excessive requests may be rejected with HTTP 429.</li>
          <li>HTTP 401 indicates missing/invalid authentication; HTTP 403 indicates an authorization or verified-wallet requirement; HTTP 404 indicates an unknown route/resource; HTTP 503 indicates a deliberately unavailable feature or dependency.</li>
        </ul>
        <p>Production CORS requires an explicit <code>CORS_ALLOWED_ORIGINS</code> allowlist. See the repository SECURITY.md for deployment requirements and current limitations.</p>
      </section>
    </DocsLayout>
  );
};

export default ApiReference;
