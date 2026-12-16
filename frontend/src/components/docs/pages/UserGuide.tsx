import React from 'react';
import DocsLayout from '../DocsLayout';

const UserGuide: React.FC = () => {
  const relatedLinks = [
    { title: "Smart Contract Documentation", href: "/docs/smart-contracts", description: "Understand the current V1 contract state machine." },
    { title: "Troubleshooting", href: "/docs/troubleshooting", description: "Understand current feature restrictions." }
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
      title="User Guide"
      description="The intended SureD V1 escrow workflow and the current restrictions on using it."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>Intended tenant workflow</h2>
        <ol style={{ paddingLeft: 24, marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <li>The tenant would create an escrow with the landlord's Stellar address and agreed deposit amount.</li>
          <li>The tenant would authorize the deposit transaction using a supported wallet.</li>
          <li>The tenant and landlord would each provide the required confirmation.</li>
          <li>After both confirmations, the landlord would authorize the contract release; the contract also contains a refund path for supported states.</li>
        </ol>
        <p>This describes the contract's intended V1 flow, not an available live application workflow at this time.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Intended landlord workflow</h2>
        <p>The landlord would review the escrow details, confirm the agreed move-in step, and authorize release only when the contract conditions are satisfied. The contract's current refund function is landlord-authorized and returns the full escrow amount to the student in its supported states.</p>
        <p>Partial deductions, arbitration, evidence-based disputes, and automatic release deadlines are not implemented by the current V1 contract.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Current availability and safety</h2>
        <p>Escrow write API routes are blocked with HTTP 503 until the backend independently verifies Soroban transactions and resulting state. Frontend live escrow signing is disabled. Wallet addresses are not cryptographically verified, so wallet-dependent access remains restricted.</p>
        <p>Do not attempt to create, fund, confirm, release, or refund a live escrow through the UI or by calling the API directly. Do not use real funds. Follow the repository SECURITY.md for the work required before these operations can be re-enabled.</p>
      </section>
    </DocsLayout>
  );
};

export default UserGuide;
