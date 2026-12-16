import React from 'react';
import DocsLayout from '../DocsLayout';

const Support: React.FC = () => {
  const relatedLinks = [
    { title: "Troubleshooting", href: "/docs/troubleshooting", description: "Check known setup issues and intentional restrictions." },
    { title: "API Reference", href: "/docs/api", description: "Review endpoint behavior and status codes." }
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
      title="Contact & Support"
      description="Report repository bugs and request technical improvements through the project's public issue tracker."
      relatedLinks={relatedLinks}
    >
      <section>
        <h2 style={headingStyle}>GitHub issue tracker</h2>
        <p>No dedicated support email or guaranteed response-time commitment is currently published. For reproducible bugs, documentation corrections, and feature requests, open an issue in the official repository.</p>
        <p style={{ marginTop: 16 }}><a href="https://github.com/omjoshi-2307/SureD/issues" style={{ color: '#A78BFA', textDecoration: 'underline', fontWeight: 500 }}>Open a SureD GitHub issue</a></p>
      </section>

      <section>
        <h2 style={headingStyle}>Before reporting an issue</h2>
        <ul style={{ paddingLeft: 24, marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <li>Include the affected page, expected behavior, and actual behavior.</li>
          <li>Include relevant browser or server error messages, with tokens, private keys, addresses tied to personal identity, and other secrets removed.</li>
          <li>State whether the issue occurs locally or in a deployed environment.</li>
          <li>Do not publish credentials, private keys, recovery codes, or production transaction secrets in an issue.</li>
        </ul>
      </section>
    </DocsLayout>
  );
};

export default Support;
