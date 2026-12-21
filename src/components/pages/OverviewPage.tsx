import React from 'react';
import { PassportData } from '../../data/passportSchema';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
  isActive: boolean;
}

function formatTokens(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return val.toLocaleString();
}

export const OverviewPage: React.FC<Props> = ({ data, side, isActive }) => {
  const appsBuilt = useAnimatedCounter(data.stats.appsBuilt, 950, isActive);
  const appsShipped = useAnimatedCounter(data.stats.appsShipped, 950, isActive);
  const prompts = useAnimatedCounter(data.stats.promptsWritten, 1200, isActive);
  const tokens = useAnimatedCounter(data.stats.tokensGenerated, 1300, isActive);
  const completed = useAnimatedCounter(data.stats.projectsCompleted, 1000, isActive);
  const daysActive = useAnimatedCounter(data.stats.daysActive, 1100, isActive);

  const metrics = [
    { label: 'Apps Built', value: appsBuilt.toLocaleString(), note: 'Prototypes & releases' },
    { label: 'Apps Shipped', value: appsShipped.toLocaleString(), note: 'Published to users' },
    { label: 'Prompts Written', value: prompts.toLocaleString(), note: 'Creative iterations' },
    { label: 'Tokens Generated', value: formatTokens(tokens), note: 'Total model output' },
    { label: 'Projects Completed', value: completed.toLocaleString(), note: 'Finished milestones' },
    { label: 'Days Active', value: daysActive.toLocaleString(), note: `Best streak: ${data.stats.longestStreak}d` },
  ];

  return (
    <PageFrame pageNumber={2} chapter="CHAPTER II" title="YOUR YEAR AT A GLANCE" year={data.year} side={side}>
      <p style={{ fontSize: '0.78rem', color: '#4c4338', marginBottom: '12px', lineHeight: 1.45 }}>
        Every number below captures a moment of curiosity, late-night iteration, and steady craft across {data.year}.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '10px',
          flex: 1,
        }}
      >
        {metrics.map((m) => (
          <div
            key={m.label}
            style={{
              padding: '10px 12px',
              border: '1px solid rgba(139, 112, 58, 0.22)',
              background: 'rgba(255, 255, 255, 0.42)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <span
              className="font-mono-code"
              style={{ fontSize: '9px', letterSpacing: '0.1em', color: '#8b703a', textTransform: 'uppercase' }}
            >
              {m.label}
            </span>
            <span
              className="font-editorial"
              style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f1b16', lineHeight: 1.1, margin: '4px 0' }}
            >
              {m.value}
            </span>
            <span style={{ fontSize: '10px', color: '#786c5c' }}>{m.note}</span>
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
