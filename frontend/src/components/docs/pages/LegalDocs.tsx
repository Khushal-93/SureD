import React from 'react';
import DocsLayout from '../DocsLayout';

const LegalDocs: React.FC = () => {
  const relatedLinks = [
    { title: "User Guide", href: "/docs/user-guide", description: "Understand the intended escrow workflow and its limitations." },
    { title: "Security Notes", href: "https://github.com/omjoshi-2307/SureD/blob/main/SECURITY.md", description: "Review implemented security controls and outstanding work." }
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
      title="Legal Documents"
      description="Review the published platform terms and privacy information."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>Terms of Service</h2>
        <p>Read the current terms before using the platform. Product availability and feature restrictions may change as the project is developed.</p>
        <p style={{ marginTop: 16 }}><a href="/terms" style={{ color: '#A78BFA', textDecoration: 'underline' }}>View Terms of Service</a></p>
      </section>

      <section>
        <h2 style={headingStyle}>Privacy Policy</h2>
        <p>Review the privacy information to understand how platform information is handled.</p>
        <p style={{ marginTop: 16 }}><a href="/privacy" style={{ color: '#A78BFA', textDecoration: 'underline' }}>View Privacy Policy</a></p>
      </section>

      <section>
        <h2 style={headingStyle}>Smart-contract and legal limitations</h2>
        <p>SureD's Soroban contract source and unit tests are available in the repository, but no independent smart-contract security audit or production certification is claimed here. The application currently blocks escrow write operations while server-side transaction verification is unfinished.</p>
        <p>SureD is software infrastructure, not a law firm, legal mediator, bank, or guarantee that a rental dispute will be resolved in a particular way. Users should review their rental agreement and seek qualified legal advice for legal questions.</p>
      </section>
    </DocsLayout>
  );
};

export default LegalDocs;
