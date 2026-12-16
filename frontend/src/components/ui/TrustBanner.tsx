import React from 'react';
import { useScrollReveal } from '@/lib/useScrollReveal';

interface Stat {
  value: string;
  label: string;
}

// Verifiable project facts, not usage or security-performance metrics.
const STATS: Stat[] = [
  { value: 'V1', label: 'contract model in source' },
  { value: '2', label: 'participants per escrow' },
  { value: '2', label: 'required party confirmations' },
  { value: 'OFF', label: 'live escrow writes' },
];

const PARTNERS = ['Stellar', 'Soroban', 'Freighter'];

const TrustBanner: React.FC = () => {
  const ref = useScrollReveal<HTMLElement>(0.2);

  return (
    <section
      ref={ref}
      id="security"
      aria-label="Project facts"
      className="dl-canvas"
      style={{ position: 'relative', padding: '72px 24px 64px' }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: 'linear-gradient(90deg, transparent 0%, rgba(124,92,255,0.4) 50%, transparent 100%)',
        }}
      />

      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '40px 24px',
            textAlign: 'center',
          }}
        >
          {STATS.map((stat, i) => (
            <div key={stat.label} className={`reveal-up delay-${(i + 1) * 100}`}>
              <span
                className="text-hero-gradient"
                style={{ fontSize: 'clamp(1.8rem, 4vw, 2.25rem)', letterSpacing: '-1px', display: 'block', lineHeight: 1.1 }}
              >
                {stat.value}
              </span>
              <span className="dl-stat-underline" aria-hidden="true" style={{ transitionDelay: `${0.2 + i * 0.15}s` }} />
              <span
                style={{
                  display: 'block',
                  marginTop: 10,
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '0.85rem',
                  color: 'rgba(255,255,255,0.5)',
                }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        <div
          className="reveal-fade delay-500"
          style={{
            marginTop: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(20px, 5vw, 48px)',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.3)',
            }}
          >
            Built with
          </span>
          {PARTNERS.map((name) => (
            <span
              key={name}
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 600,
                fontSize: '1.05rem',
                color: 'rgba(255,255,255,0.35)',
                letterSpacing: '-0.02em',
                cursor: 'default',
                transition: 'color 0.25s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBanner;
