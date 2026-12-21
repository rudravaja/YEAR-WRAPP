import React from 'react';
import { Award, Lock } from 'lucide-react';
import { PassportData, evaluateAchievements } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const AchievementsPage: React.FC<Props> = ({ data, side }) => {
  const stamps = evaluateAchievements(data);
  const earnedCount = stamps.filter((s) => s.earned).length;

  return (
    <PageFrame pageNumber={9} chapter="CHAPTER IX" title="YOUR ACHIEVEMENTS" year={data.year} side={side}>
      <div
        className="font-mono-code"
        style={{
          fontSize: '10px',
          color: '#8b703a',
          marginBottom: '10px',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span>PASSPORT STAMPS EARNED</span>
        <span>
          {earnedCount} / {stamps.length} UNLOCKED
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '9px',
          flex: 1,
        }}
      >
        {stamps.map((stamp) => (
          <div
            key={stamp.id}
            style={{
              padding: '10px',
              border: stamp.earned
                ? '1.5px solid #8b703a'
                : '1px dashed rgba(139, 112, 58, 0.3)',
              background: stamp.earned
                ? 'radial-gradient(circle at 85% 15%, rgba(212,175,99,0.18), rgba(255,255,255,0.55))'
                : 'rgba(31, 27, 22, 0.03)',
              opacity: stamp.earned ? 1 : 0.62,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span
                className="font-mono-code"
                style={{ fontSize: '9px', color: stamp.earned ? '#8b703a' : '#786c5c', fontWeight: 600 }}
              >
                {stamp.stampCode}
              </span>
              {stamp.earned ? <Award size={14} color="#8b703a" /> : <Lock size={12} color="#786c5c" />}
            </div>

            <div className="font-editorial" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#1f1b16', lineHeight: 1.15 }}>
              {stamp.title}
            </div>

            <p style={{ fontSize: '0.66rem', color: '#4c4338', margin: '4px 0 6px', lineHeight: 1.32 }}>
              {stamp.earned ? stamp.description : stamp.criteriaText}
            </p>

            <div
              className="font-mono-code"
              style={{
                fontSize: '9px',
                color: stamp.earned ? '#6b5324' : '#786c5c',
                borderTop: '1px solid rgba(139,112,58,0.15)',
                paddingTop: '4px',
              }}
            >
              {stamp.earned ? `STAMPED · ${stamp.progressLabel}` : stamp.progressLabel}
            </div>
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
