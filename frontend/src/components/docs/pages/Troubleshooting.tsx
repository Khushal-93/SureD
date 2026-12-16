import React from 'react';
import DocsLayout from '../DocsLayout';

const Troubleshooting: React.FC = () => {
  const relatedLinks = [
    { title: "API Reference", href: "/docs/api-reference", description: "Review current endpoints and their availability." },
    { title: "Contact & Support", href: "/docs/support", description: "Reach out if you can't resolve your issue." }
  ];

  const headingStyle: React.CSSProperties = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.5rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: 12,
  };

  return (
    <DocsLayout
      title="Troubleshooting"
      description="Current SureD setup guidance, API restrictions, and common wallet or authentication errors."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>Authentication and account access</h2>
        <h3>Email registration returns 503</h3>
        <p>This is currently expected. Email/password registration is disabled until SureD has secure email verification delivery and token confirmation. Use verified Google sign-in when the Google client ID is configured.</p>
        <h3>Password recovery returns 503</h3>
        <p>Password recovery is intentionally unavailable until secure one-time reset tokens and trusted email delivery are implemented. Do not try to bypass this restriction.</p>
        <h3>Invalid or expired token</h3>
        <p>SureD access tokens expire after 15 minutes. Sign in again to obtain a new token. If the account was disabled or its role changed, the backend may reject an earlier token.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Wallet and escrow restrictions</h2>
        <h3>Wallet is connected but not verified</h3>
        <p>Connecting Freighter or saving a public address does not prove ownership. The server-side nonce and signature verification flow has not yet been implemented, so wallet-dependent escrow and history access remains restricted.</p>
        <h3>Escrow operation returns 503 / CHAIN_VERIFICATION_REQUIRED</h3>
        <p>This is an intentional fail-closed control. Backend Soroban transaction verification is not implemented, and frontend live escrow signing is disabled. Do not add a frontend override or retry with real funds. The backend must verify the network, contract, method, signer, arguments, execution result, and resulting contract state before writes can be restored.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Freighter and Stellar testnet</h2>
        <h3>Freighter is not detected</h3>
        <p>Confirm that the Freighter extension is installed and enabled, unlock it, and reload the application. Ensure the selected network matches the configured Soroban RPC and network passphrase.</p>
        <h3>Insufficient XLM for fees</h3>
        <p>Stellar transactions require XLM for network fees and account reserve requirements. For testnet-only experimentation, use the official Stellar testnet funding tools. Never use real funds to work around SureD's current escrow restrictions.</p>
        <h3>Transaction status is unclear</h3>
        <p>Do not assume a client-side transaction hash proves the expected escrow state. Check the transaction on a Stellar explorer and treat the SureD database as an application index, not independent proof of chain execution.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Local development configuration</h2>
        <ul>
          <li>Backend must have a reachable MongoDB instance and a <code>JWT_SECRET</code> of at least 32 characters before it starts.</li>
          <li>Set <code>VITE_API_URL</code> to the backend API base URL, including <code>/api</code>.</li>
          <li>Google sign-in requires matching <code>GOOGLE_CLIENT_ID</code> and <code>VITE_GOOGLE_CLIENT_ID</code> values.</li>
          <li>In production, set <code>CORS_ALLOWED_ORIGINS</code> to the exact frontend origin(s).</li>
          <li>Never commit real <code>.env</code> files or place secrets in frontend <code>VITE_*</code> variables.</li>
        </ul>
      </section>
    </DocsLayout>
  );
};

export default Troubleshooting;
