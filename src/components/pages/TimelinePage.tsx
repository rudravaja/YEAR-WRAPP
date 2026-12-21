import React from 'react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const TimelinePage: React.FC<Props> = ({ data, side }) => {
  const maxPrompts = Math.max(...data.monthlyActivity.map((m) => m.prompts), 1);

  return (
    <PageFrame pageNumber={7} chapter="CHAPTER VII" title="YOUR BUILDING TIMELINE" year={data.year} side={side}>
      {/* Mini Monthly Prompt Rhythm Chart */}
      <div
        style={{
          padding: '10px 10px 6px',
          border: '1px solid rgba(139,112,58,0.2)',
          background: 'rgba(255,255,255,0.45)',
          marginBottom: '10px',
        }}
      >
        <div className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a', marginBottom: '6px' }}>
          MONTHLY CADENCE ({data.year})
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '52px' }}>
          {data.monthlyActivity.map((m) => {
            const pct = Math.max(12, Math.round((m.prompts / maxPrompts) * 100));
            return (
              <div
                key={m.month}
                title={`${m.month}: ${m.prompts} prompts · ${m.appsShipped} shipped`}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}
              >
                <div
                  style={{
                    width: '100%',
                    height: `${pct}%`,
                    background: m.appsShipped > 0 ? '#8b703a' : 'rgba(139,112,58,0.35)',
                    borderRadius: '1px 1px 0 0',
                  }}
                />
                <span className="font-mono-code" style={{ fontSize: '8px', color: '#786c5c', marginTop: '3px' }}>
                  {m.month.slice(0, 1)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chronological Milestones */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '10px', borderLeft: '1.5px solid rgba(139,112,58,0.35)' }}>
        {data.monthlyActivity
          .filter((m) => m.milestone || m.appsShipped > 0)
          .slice(0, 7)
          .map((m) => (
            <div key={m.month} style={{ position: 'relative', paddingLeft: '10px' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '-14.5px',
                  top: '5px',
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: m.appsShipped > 0 ? '#8b703a' : '#c9a45c',
                  border: '1.5px solid #f6f1e6',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span className="font-mono-code" style={{ fontSize: '10px', fontWeight: 600, color: '#8b703a' }}>
                  {m.month.toUpperCase()} {data.year}
                </span>
                <span className="font-mono-code" style={{ fontSize: '9px', color: '#786c5c' }}>
                  +{m.appsStarted} started · {m.appsShipped} shipped
                </span>
              </div>
              <div style={{ fontSize: '0.74rem', color: '#1f1b16', fontWeight: 500 }}>
                {m.milestone || 'Steady building & iteration'}
              </div>
            </div>
          ))}
      </div>
    </PageFrame>
  );
};
