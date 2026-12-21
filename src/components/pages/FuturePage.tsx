import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const FuturePage: React.FC<Props> = ({ data, side }) => {
  return (
    <PageFrame pageNumber={11} chapter="CHAPTER XI" title="WHAT'S NEXT?" year={data.year} side={side}>
      <p style={{ fontSize: '0.78rem', color: '#4c4338', marginBottom: '12px', lineHeight: 1.45 }}>
        The horizon ahead for {data.year + 1}: planned releases, craft targets, and new territory to explore.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        {data.futureGoals.map((goal, idx) => (
          <div
            key={goal.id}
            style={{
              padding: '12px 13px',
              border: '1px solid rgba(139,112,58,0.26)',
              background: 'rgba(255,255,255,0.48)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a', letterSpacing: '0.12em' }}>
                TARGET 0{idx + 1} · {goal.targetDate.toUpperCase()}
              </span>
              <span
                className="font-mono-code"
                style={{
                  fontSize: '9px',
                  color: '#4c4338',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                }}
              >
                {goal.category} <ArrowUpRight size={10} />
              </span>
            </div>
            <div className="font-editorial" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1f1b16' }}>
              {goal.title}
            </div>
            <p style={{ fontSize: '0.74rem', color: '#4c4338', lineHeight: 1.4 }}>{goal.description}</p>
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
