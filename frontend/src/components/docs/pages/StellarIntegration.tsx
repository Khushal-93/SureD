import React from 'react';
import DocsLayout from '../DocsLayout';

const StellarIntegration: React.FC = () => {
  const relatedLinks = [
    { title: "Smart Contract Documentation", href: "/docs/smart-contracts", description: "Read the current SureDeposit contract interface." },
    { title: "Getting Started", href: "/docs/getting-started", description: "Review setup and feature availability." }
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
      title="Stellar Integration"
      description="How the SureDeposit codebase is configured to interact with Stellar and Soroban."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>Network configuration</h2>
        <p>The tracked environment examples point to Stellar Testnet's Soroban RPC and Testnet network passphrase. The selected network, passphrase, contract ID, and token contract must match across deployment and client configuration. Do not assume a production Mainnet deployment exists.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Asset support</h2>
        <p>The contract constructor stores a Stellar Asset Contract address and its transfer logic uses the token client interface. The repository's test harness creates a test asset contract. The environment examples are configured for Testnet; no claim of production Mainnet asset support or USDC integration is made.</p>
      </section>

      <section>
        <h2 style={headingStyle}>Wallet signing and transaction verification</h2>
        <p>The frontend includes the Freighter API integration and Stellar SDK transaction-building code. However, frontend live escrow signing is currently disabled. The backend also rejects escrow write routes until it independently verifies the network, contract, invoked method, signer, arguments, transaction result, and resulting contract state.</p>
        <p>Connecting a wallet is not proof of ownership. A server-side nonce-based signature challenge with replay protection remains to be implemented before wallet-dependent access can be enabled.</p>
      </section>
    </DocsLayout>
  );
};

export default StellarIntegration;
