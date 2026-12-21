import React from 'react';
import { Compass } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const CoverPage: React.FC<Props> = ({ data, side }) => {
  return (
    <PageFrame pageNumber={1} chapter="CHAPTER I" title="MY BUILDER PASSPORT" year={data.year} side={side}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          textAlign: 'center',
          padding: '10px 6px',
        }}
      >
        <div style={{ marginTop: '6px' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              border: '1.5px solid #8b703a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
              background: 'radial-gradient(circle, rgba(212,175,99,0.16), transparent)',
            }}
          >
            <Compass size={30} color="#8b703a" strokeWidth={1.5} />
          </div>
          <p
            className="font-editorial"
            style={{
              fontSize: '1.35rem',
              fontStyle: 'italic',
              color: '#4c4338',
              marginBottom: '6px',
            }}
          >
            My year in creation.
          </p>
          <span
            className="font-mono-code"
            style={{
              display: 'inline-block',
              fontSize: '10px',
              letterSpacing: '0.18em',
              padding: '3px 10px',
              border: '1px solid rgba(139,112,58,0.35)',
              color: '#8b703a',
            }}
          >
            EDITION {data.year}
          </span>
        </div>

        <div
          style={{
            width: '100%',
            padding: '14px 12px',
            borderTop: '1px solid rgba(139,112,58,0.22)',
            borderBottom: '1px solid rgba(139,112,58,0.22)',
            background: 'rgba(139,112,58,0.04)',
          }}
        >
          <div
            className="font-mono-code"
            style={{ fontSize: '9px', letterSpacing: '0.18em', color: '#786c5c', marginBottom: '4px' }}
          >
            PASSPORT HOLDER
          </div>
          <div
            className="font-editorial"
            style={{ fontSize: '1.65rem', fontWeight: 700, color: '#1f1b16', lineHeight: 1.1 }}
          >
            {data.profile.name}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#4c4338', marginTop: '4px' }}>{data.profile.role}</div>
          <div
            className="font-mono-code"
            style={{ fontSize: '10px', color: '#8b703a', marginTop: '8px', letterSpacing: '0.08em' }}
          >
            {data.profile.handle} · {data.profile.location}
          </div>
        </div>

        <div className="font-mono-code" style={{ fontSize: '10px', color: '#786c5c', letterSpacing: '0.12em' }}>
          NO. {data.profile.passportId}
        </div>
      </div>
    </PageFrame>
  );
};
