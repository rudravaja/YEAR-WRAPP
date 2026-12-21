import React from 'react';
import { Sparkles } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const IdentityPage: React.FC<Props> = ({ data, side }) => {
  const { identity } = data;

  return (
    <PageFrame pageNumber={3} chapter="CHAPTER III" title="YOUR CREATIVE IDENTITY" year={data.year} side={side}>
      <div
        style={{
          padding: '12px 14px',
          border: '1px solid rgba(139, 112, 58, 0.35)',
          background: 'linear-gradient(135deg, rgba(212,175,99,0.14), rgba(255,255,255,0.45))',
          marginBottom: '12px',
        }}
      >
        <div
          className="font-mono-code"
          style={{
            fontSize: '9px',
            letterSpacing: '0.16em',
            color: '#8b703a',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '4px',
          }}
        >
          <Sparkles size={11} /> BUILDER ARCHETYPE
        </div>
        <div className="font-editorial" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#1f1b16' }}>
          {identity.personality}
        </div>
        <p style={{ fontSize: '0.75rem', color: '#4c4338', marginTop: '4px', lineHeight: 1.4 }}>
          {identity.personalityTagline}
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
        {[
          { label: 'Main Creative Strength', value: identity.creativeStrength },
          { label: 'Development Style', value: identity.developmentStyle },
          { label: 'Most Active Category', value: identity.topCategory },
          { label: 'Earned Title', value: identity.achievementTitle },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              borderBottom: '1px solid rgba(139, 112, 58, 0.16)',
              paddingBottom: '6px',
            }}
          >
            <div className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a', letterSpacing: '0.1em' }}>
              {item.label.toUpperCase()}
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#1f1b16', marginTop: '2px' }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Trait Bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: 'auto' }}>
        {identity.traits.map((trait) => (
          <div key={trait.label}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '10px',
                color: '#4c4338',
                marginBottom: '3px',
              }}
            >
              <span>{trait.label}</span>
              <span className="font-mono-code">{trait.score}%</span>
            </div>
            <div style={{ height: '5px', background: 'rgba(139,112,58,0.16)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.min(100, Math.max(0, trait.score))}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #8b703a, #d4af63)',
                  transition: 'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
