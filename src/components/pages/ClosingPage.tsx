import React from 'react';
import { BookOpen, Share2, Download, RotateCcw } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
  onRevisit: () => void;
  onShare: () => void;
  onDownloadSummary: () => void;
  onRestart: () => void;
}

export const ClosingPage: React.FC<Props> = ({
  data,
  side,
  onRevisit,
  onShare,
  onDownloadSummary,
  onRestart,
}) => {
  const btnStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    padding: '8px 10px',
    fontSize: '11px',
    fontWeight: 500,
    cursor: 'pointer',
    border: '1px solid rgba(139, 112, 58, 0.4)',
    background: 'rgba(255, 255, 255, 0.6)',
    color: '#1f1b16',
    transition: 'all 0.2s ease',
  };

  return (
    <PageFrame pageNumber={12} chapter="EPILOGUE" title="THIS IS JUST THE BEGINNING." year={data.year} side={side}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '6px',
        }}
      >
        <div style={{ textAlign: 'center', padding: '10px 8px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              border: '1.5px solid #8b703a',
              margin: '0 auto 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-serif)',
              fontSize: '1.15rem',
              fontWeight: 700,
              color: '#8b703a',
            }}
          >
            {data.year}
          </div>

          <p
            className="font-editorial"
            style={{
              fontSize: '1.08rem',
              fontStyle: 'italic',
              color: '#3a3228',
              lineHeight: 1.5,
              marginBottom: '10px',
            }}
          >
            “{data.closingNote}”
          </p>

          <div className="font-mono-code" style={{ fontSize: '10px', color: '#8b703a', letterSpacing: '0.12em' }}>
            — {data.profile.name.toUpperCase()} · {data.profile.passportId}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
          <button
            type="button"
            onClick={onRevisit}
            style={{ ...btnStyle, background: '#1f1b16', color: '#f6f1e6', borderColor: '#1f1b16' }}
          >
            <BookOpen size={13} /> Revisit Book
          </button>
          <button type="button" onClick={onShare} style={btnStyle}>
            <Share2 size={13} /> Share Passport
          </button>
          <button type="button" onClick={onDownloadSummary} style={btnStyle}>
            <Download size={13} /> Save Summary
          </button>
          <button type="button" onClick={onRestart} style={btnStyle}>
            <RotateCcw size={13} /> Close Cover
          </button>
        </div>
      </div>
    </PageFrame>
  );
};
