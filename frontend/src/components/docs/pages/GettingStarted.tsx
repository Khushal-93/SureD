import React from 'react';
import DocsLayout from '../DocsLayout';

const GettingStarted: React.FC = () => {
  const relatedLinks = [
    { title: "User Guide", href: "/docs/user-guide", description: "Understand the intended V1 escrow workflow and current restrictions." },
    { title: "API Reference", href: "/docs/api", description: "Review available API routes and disabled operations." },
    { title: "Troubleshooting", href: "/docs/troubleshooting", description: "Resolve setup and authentication issues." }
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
      title="Getting Started"
      description="Set up SureD and understand which V1 capabilities are currently available."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>What is SureD?</h2>
        <p>SureD is a rental security-deposit escrow project built around a Rust/Soroban contract on Stellar. Its V1 model represents one tenant, one landlord, and one escrow record. The backend provides authentication and application records; the Soroban contract is intended to govern on-chain escrow state and token movement.</p>
        <p>Read the repository README and SECURITY.md before attempting a deployment. The security-hardening baseline is merged, but the application is not production-ready and escrow writes are intentionally disabled.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Account access</h2>
        <p>Verified Google sign-in is supported when the same Google OAuth client ID is configured in the frontend and backend. New accounts can select the <strong>Student</strong> or <strong>Landlord</strong> role.</p>
        <p>Email/password registration currently returns <code>503 EMAIL_VERIFICATION_UNAVAILABLE</code>. Password recovery is also unavailable until secure email delivery and one-time token flows are implemented. These are intentional security restrictions, not setup errors.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Wallet status</h2>
        <p>Freighter can be used by the frontend wallet integration, but connecting a wallet or saving a public address does not prove ownership. Server-side nonce and signature verification has not yet been implemented. A saved address must be treated as unverified.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Current escrow availability</h2>
        <p>The Soroban V1 contract source and unit tests are present. However, escrow write API routes fail closed until the backend independently verifies the submitted network, contract, method, signer, arguments, execution result, and resulting contract state. Frontend live escrow signing is disabled to prevent chain/database inconsistency.</p>
        <p>Do not use real funds or bypass these restrictions. See the <a href="/docs/api" style={{ color: '#A78BFA', textDecoration: 'underline' }}>API Reference</a> and repository <a href="https://github.com/omjoshi-2307/SureD/blob/main/SECURITY.md" style={{ color: '#A78BFA', textDecoration: 'underline' }}>SECURITY.md</a>.</p>
      </section>
    </DocsLayout>
  );
};

export default GettingStarted;
