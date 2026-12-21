import React from 'react';
import { Rocket } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const ShipmentsPage: React.FC<Props> = ({ data, side }) => {
  const shipments = data.projects.filter((p) => p.isMajorShipment || p.status === 'Shipped').slice(0, 3);

  return (
    <PageFrame pageNumber={5} chapter="CHAPTER V" title="YOUR BIGGEST SHIPMENTS" year={data.year} side={side}>
      <p style={{ fontSize: '0.76rem', color: '#4c4338', marginBottom: '12px', lineHeight: 1.4 }}>
        The flagship releases that crossed the finish line and reached real people.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        {shipments.map((proj, idx) => (
          <div
            key={proj.id}
            style={{
              padding: '12px 14px',
              border: '1px solid rgba(139, 112, 58, 0.32)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.65), rgba(236,225,204,0.4))',
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '4px',
              }}
            >
              <span
                className="font-mono-code"
                style={{ fontSize: '9px', color: '#8b703a', letterSpacing: '0.14em', display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                <Rocket size={11} /> RELEASE 0{idx + 1} · {proj.createdAt.toUpperCase()}
              </span>
              <span
                className="font-mono-code"
                style={{ fontSize: '9px', color: '#1f1b16', fontWeight: 600 }}
              >
                {proj.category}
              </span>
            </div>

            <h3 className="font-editorial" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1f1b16' }}>
              {proj.name}
            </h3>

            <p style={{ fontSize: '0.74rem', color: '#4c4338', margin: '4px 0 8px', lineHeight: 1.4 }}>
              {proj.description}
            </p>

            {proj.impactMetric && (
              <div
                className="font-mono-code"
                style={{
                  fontSize: '10px',
                  color: '#6b5324',
                  background: 'rgba(212, 175, 99, 0.16)',
                  padding: '4px 8px',
                  display: 'inline-block',
                }}
              >
                {proj.impactMetric}
              </div>
            )}
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
