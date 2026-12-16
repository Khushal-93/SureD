import React from 'react';
import { useScrollReveal } from '@/lib/useScrollReveal';
import { Check } from 'lucide-react';

interface ProjectStage {
  name: string;
  status: string;
  cadence: string;
  features: string[];
  cta: string;
  href: string;
  featured?: boolean;
}

const PROJECT_STAGES: ProjectStage[] = [
  {
    name: 'V1 application',
    status: 'Prototype',
    cadence: 'Current application state',
    features: ['React + TypeScript interface', 'Escrow write API fails closed with HTTP 503', 'Wallet ownership verification is not implemented'],
    cta: 'Read security status',
    href: 'https://github.com/omjoshi-2307/SureD/blob/main/SECURITY.md',
  },
  {
    name: 'Soroban V1 contract',
    status: 'Source available',
    cadence: 'Contract model',
    features: ['Create, fund, confirm, release and refund transitions', 'Contract unit tests included', 'Not independently audited or production-certified'],
    cta: 'Review contract',
    href: 'https://github.com/omjoshi-2307/SureD/tree/main/contracts/suredeposit',
    featured: true,
  },
  {
    name: 'SureD V2',
    status: 'Proposal',
    cadence: 'Not implemented',
    features: ['Multiple co-tenants', 'Contribution-aware settlement', 'Replacement-first tenant exit'],
    cta: 'Read V2 proposal',
    href: 'https://github.com/omjoshi-2307/SureD/blob/main/Upcoming/README.md',
  },
];

const CheckIcon: React.FC = () => (
  <Check size={15} strokeWidth={2.5} aria-hidden="true" style={{ color: '#A78BFA', flexShrink: 0 }} />
);

const ProjectCard: React.FC<{ stage: ProjectStage; index: number }> = ({ stage, index }) => (
  <div
    className={`reveal-up delay-${(index + 1) * 100}`}
    style={stage.featured ? { transform: 'scale(1.04)', zIndex: 1 } : undefined}
  >
    <article
      className={`dl-card-hover ${stage.featured ? '' : 'glass'}`}
      aria-label={stage.name}
      style={{
        borderRadius: 20,
        padding: '32px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        height: '100%',
        ...(stage.featured
          ? {
              background:
                'linear-gradient(rgba(18,15,30,0.92), rgba(18,15,30,0.92)) padding-box, linear-gradient(135deg, #7C5CFF, #A78BFA) border-box',
              border: '1.5px solid transparent',
              boxShadow: 'inset 0 0 48px rgba(124,92,255,0.12), 0 0 40px rgba(124,92,255,0.18)',
              position: 'relative' as const,
            }
          : {}),
      }}
    >
      {stage.featured && (
        <span
          className="glass"
          style={{
            position: 'absolute',
            top: -13,
            left: '50%',
            transform: 'translateX(-50%)',
            borderRadius: 999,
            padding: '5px 14px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: '0.7rem',
            letterSpacing: '0.08em',
            color: '#E0D7FF',
            whiteSpace: 'nowrap',
          }}
        >
          On-chain foundation
        </span>
      )}

      <div>
        <h3
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: '0.95rem',
            color: 'rgba(255,255,255,0.85)',
            marginBottom: 14,
          }}
        >
          {stage.name}
        </h3>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span className="text-hero-gradient" style={{ fontSize: '2rem', letterSpacing: '-1px', lineHeight: 1 }}>
            {stage.status}
          </span>
        </div>
        <p
          className="mono-addr"
          style={{ marginTop: 8, fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)' }}
        >
          {stage.cadence}
        </p>
      </div>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        {stage.features.map((feature) => (
          <li
            key={feature}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.88rem',
              color: 'rgba(255,255,255,0.7)',
            }}
          >
            <CheckIcon />
            {feature}
          </li>
        ))}
      </ul>

      <a
        href={stage.href}
        target="_blank"
        rel="noopener noreferrer"
        className={stage.featured ? 'btn-glow' : 'btn-glass'}
        style={{ width: '100%', padding: '13px', fontSize: '0.9rem' }}
        aria-label={`${stage.cta} — ${stage.name}`}
      >
        {stage.cta}
      </a>
    </article>
  </div>
);

const PlansCarousel: React.FC = () => {
  const sectionRef = useScrollReveal<HTMLElement>(0.1);

  return (
    <section
      ref={sectionRef}
      id="pricing"
      aria-label="Project status"
      className="dl-canvas"
      style={{ position: 'relative', padding: 'clamp(72px, 10vw, 112px) 24px' }}
    >
      <div style={{ maxWidth: 1020, margin: '0 auto' }}>
        <div className="reveal-up" style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2
            className="text-hero-gradient"
            style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', letterSpacing: '-1.5px', lineHeight: 1.1, marginBottom: 16 }}
          >
            What exists today.
          </h2>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '1rem', color: 'rgba(255,255,255,0.55)' }}>
            A clear distinction between the V1 source, disabled application operations, and the proposed V2 direction.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
            alignItems: 'stretch',
          }}
        >
          {PROJECT_STAGES.map((stage, i) => (
            <ProjectCard key={stage.name} stage={stage} index={i} />
          ))}
        </div>

        <p
          className="reveal-fade delay-400"
          style={{
            marginTop: 40,
            textAlign: 'center',
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.85rem',
            color: 'rgba(255,255,255,0.45)',
          }}
        >
          No live payment, subscription, or escrow checkout is currently available.
        </p>
      </div>
    </section>
  );
};

export default PlansCarousel;
