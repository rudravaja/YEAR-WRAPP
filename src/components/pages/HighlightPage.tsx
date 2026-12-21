import React from 'react';
import { Star } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const HighlightPage: React.FC<Props> = ({ data, side }) => {
  const highlight = data.projects.find((p) => p.isHighlight) || data.projects[0];

  return (
    <PageFrame pageNumber={10} chapter="CHAPTER X" title="THE HIGHLIGHT OF YOUR YEAR" year={data.year} side={side}>
      {highlight ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '14px',
            border: '1.5px solid rgba(139, 112, 58, 0.45)',
            background: 'linear-gradient(160deg, rgba(212,175,99,0.16) 0%, rgba(255,255,255,0.65) 55%, rgba(235,222,196,0.45) 100%)',
          }}
        >
          <div>
            <div
              className="font-mono-code"
              style={{
                fontSize: '10px',
                letterSpacing: '0.16em',
                color: '#8b703a',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                marginBottom: '8px',
              }}
            >
              <Star size={12} fill="#d4af63" color="#8b703a" /> DEFINING MILESTONE · {highlight.createdAt.toUpperCase()}
            </div>

            <h3
              className="font-editorial"
              style={{ fontSize: '2rem', fontWeight: 700, color: '#1f1b16', lineHeight: 1.05, marginBottom: '10px' }}
            >
              {highlight.name}
            </h3>

            <p style={{ fontSize: '0.84rem', color: '#3a3228', lineHeight: 1.55, marginBottom: '14px' }}>
              {highlight.description}
            </p>
          </div>

          <div>
            {highlight.impactMetric && (
              <div
                style={{
                  padding: '10px 12px',
                  borderLeft: '3px solid #8b703a',
                  background: 'rgba(255,255,255,0.65)',
                  marginBottom: '12px',
                }}
              >
                <div className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a', letterSpacing: '0.12em' }}>
                  YEAR-END IMPACT
                </div>
                <div className="font-editorial" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1f1b16' }}>
                  {highlight.impactMetric}
                </div>
              </div>
            )}

            <div className="font-mono-code" style={{ fontSize: '9px', color: '#786c5c', marginBottom: '5px' }}>
              BUILT WITH
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {highlight.technologies.map((t) => (
                <span
                  key={t}
                  className="font-mono-code"
                  style={{
                    fontSize: '10px',
                    padding: '3px 8px',
                    border: '1px solid rgba(139,112,58,0.35)',
                    background: 'rgba(255,255,255,0.5)',
                    color: '#1f1b16',
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: '0.82rem', color: '#4c4338' }}>Add a project in the Data Editor to spotlight your highlight.</p>
      )}
    </PageFrame>
  );
};
