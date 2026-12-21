import React from 'react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const PromptJourneyPage: React.FC<Props> = ({ data, side }) => {
  const { promptJourney, stats } = data;
  const maxTopic = Math.max(...promptJourney.topTopics.map((t) => t.count), 1);

  return (
    <PageFrame pageNumber={6} chapter="CHAPTER VI" title="YOUR PROMPT JOURNEY" year={data.year} side={side}>
      {/* Top KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        <div style={{ padding: '8px 10px', border: '1px solid rgba(139,112,58,0.25)', background: 'rgba(255,255,255,0.45)' }}>
          <div className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a' }}>TOTAL PROMPTS</div>
          <div className="font-editorial" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#1f1b16' }}>
            {stats.promptsWritten.toLocaleString()}
          </div>
        </div>
        <div style={{ padding: '8px 10px', border: '1px solid rgba(139,112,58,0.25)', background: 'rgba(255,255,255,0.45)' }}>
          <div className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a' }}>PEAK MONTH</div>
          <div className="font-editorial" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#1f1b16' }}>
            {promptJourney.mostActiveMonth}
          </div>
        </div>
      </div>

      {/* Frequently Explored Topics */}
      <div style={{ marginBottom: '12px' }}>
        <div className="font-mono-code" style={{ fontSize: '9px', letterSpacing: '0.14em', color: '#8b703a', marginBottom: '6px' }}>
          FREQUENTLY EXPLORED TOPICS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {promptJourney.topTopics.map((t) => (
            <div key={t.topic}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#1f1b16', marginBottom: '2px' }}>
                <span>{t.topic}</span>
                <span className="font-mono-code" style={{ fontSize: '10px', color: '#786c5c' }}>{t.count}</span>
              </div>
              <div style={{ height: '5px', background: 'rgba(139,112,58,0.14)' }}>
                <div
                  style={{
                    width: `${(t.count / maxTopic) * 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #8b703a, #c9a45c)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Milestones & Patterns */}
      <div style={{ marginTop: 'auto' }}>
        <div className="font-mono-code" style={{ fontSize: '9px', letterSpacing: '0.14em', color: '#8b703a', marginBottom: '5px' }}>
          PROMPTING MILESTONES & PATTERNS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {promptJourney.milestones.slice(0, 2).map((m) => (
            <div
              key={m.title}
              style={{
                padding: '6px 9px',
                borderLeft: '2px solid #8b703a',
                background: 'rgba(255,255,255,0.4)',
                fontSize: '0.71rem',
              }}
            >
              <strong style={{ color: '#1f1b16' }}>{m.title}</strong>
              <span className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a', marginLeft: '6px' }}>
                {m.date}
              </span>
              <div style={{ color: '#4c4338', marginTop: '1px' }}>{m.detail}</div>
            </div>
          ))}
          {promptJourney.creativePatterns.slice(0, 2).map((pat) => (
            <div key={pat} style={{ fontSize: '0.7rem', color: '#4c4338', paddingLeft: '8px' }}>
              · {pat}
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
};
