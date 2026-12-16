import React from 'react';
import DocsLayout from '../DocsLayout';

const SmartContracts: React.FC = () => {
  const relatedLinks = [
    { title: "Stellar Integration", href: "/docs/stellar", description: "Read about the configured Stellar network integration." },
    { title: "API Reference", href: "/docs/api", description: "Review backend routes and current write restrictions." }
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
      title="Smart Contract Documentation"
      description="The current SureDeposit V1 Soroban contract interface, state model, and implementation limitations."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>Soroban architecture</h2>
        <p>The contract is named <code>SureDepositContract</code> and is written in Rust using Soroban SDK 26. Its source is under <code>contracts/suredeposit/contracts/suredeposit/src</code>. It stores escrow records and uses a configured Stellar Asset Contract address for token transfers.</p>
        <p>The contract constructor stores the token address. The repository's test setup uses a test Stellar Asset Contract; deployment configuration must supply the intended asset contract address.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Contract entry points</h2>
        <ul>
          <li><code>initialize(student, landlord, amount)</code> — creates a new escrow after student authorization and input validation.</li>
          <li><code>get_escrow(escrow_id)</code> — reads an escrow record.</li>
          <li><code>deposit(escrow_id, caller)</code> — transfers the configured token from the student to the contract.</li>
          <li><code>confirm(escrow_id, caller)</code> — records one confirmation from either escrow participant.</li>
          <li><code>release(escrow_id, caller)</code> — transfers funds to the landlord after both parties have confirmed.</li>
          <li><code>refund(escrow_id, caller)</code> — allows the landlord to return the escrow amount to the student from the supported funded/confirmation states.</li>
        </ul>
      </section>

      <section>
        <h2 style={headingStyle}>Contract states</h2>
        <p>The status type defines <code>Created</code>, <code>Funded</code>, <code>PendingConfirmation</code>, <code>Released</code>, <code>Refunded</code>, <code>Disputed</code>, and <code>Cancelled</code>. The implemented public transitions cover creation, funding, confirmation, release, and refund. The presence of <code>Disputed</code> and <code>Cancelled</code> enum values does not mean dispute or cancellation workflows are implemented.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Authorization and limitations</h2>
        <p>Contract calls use Soroban authorization and participant checks. The contract's authorization is separate from application account identity: the backend still needs a nonce-based wallet ownership challenge before it can trust a saved wallet address.</p>
        <p>The backend currently does not independently verify Soroban transactions, and escrow write API routes return HTTP 503 with <code>CHAIN_VERIFICATION_REQUIRED</code>. Frontend live escrow signing is disabled. Do not bypass these controls or use real funds.</p>
        <p>The repository contains contract unit tests, but does not claim a formal audit, fuzzing campaign, or complete live-network end-to-end verification.</p>
      </section>
    </DocsLayout>
  );
};

export default SmartContracts;
