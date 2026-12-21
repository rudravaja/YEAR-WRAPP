import React from 'react';

interface PageFrameProps {
  pageNumber: number;
  chapter: string;
  title: string;
  year: number;
  side: 'left' | 'right' | 'single';
  children: React.ReactNode;
}

export const PageFrame: React.FC<PageFrameProps> = ({
  pageNumber,
  chapter,
  title,
  year,
  side,
  children,
}) => {
  const gutterClass =
    side === 'left'
      ? 'paper-gutter-left'
      : side === 'right'
        ? 'paper-gutter-right'
        : '';

  return (
    <article
      className={`paper-surface ${gutterClass}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        paddingTop: '24px',
        paddingBottom: '20px',
        paddingLeft: side === 'right' || side === 'single' ? '34px' : '22px',
        paddingRight: side === 'left' ? '34px' : '22px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Subtle inner editorial frame */}
      <div
        style={{
          position: 'absolute',
          inset: '10px',
          border: '1px solid rgba(139, 112, 58, 0.2)',
          pointerEvents: 'none',
        }}
      />

      {/* Header */}
      <header style={{ position: 'relative', zIndex: 1, marginBottom: '12px' }}>
        <div
          className="font-mono-code"
          style={{
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: '#8b703a',
            textTransform: 'uppercase',
            marginBottom: '4px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>{chapter}</span>
          <span>{year}</span>
        </div>
        <h2
          className="font-editorial"
          style={{
            fontSize: 'clamp(1.25rem, 2.1vw, 1.65rem)',
            fontWeight: 600,
            color: '#1f1b16',
            lineHeight: 1.12,
            letterSpacing: '0.01em',
          }}
        >
          {title}
        </h2>
        <div
          style={{
            height: '1px',
            background: 'linear-gradient(90deg, rgba(139,112,58,0.45), rgba(139,112,58,0.08))',
            marginTop: '8px',
          }}
        />
      </header>

      {/* Body */}
      <div
        className="custom-scroll"
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          overflowY: 'auto',
          paddingRight: '4px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </div>

      {/* Footer */}
      <footer
        className="font-mono-code"
        style={{
          position: 'relative',
          zIndex: 1,
          marginTop: '10px',
          paddingTop: '6px',
          borderTop: '1px solid rgba(139, 112, 58, 0.14)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '10px',
          color: '#8b703a',
          letterSpacing: '0.14em',
        }}
      >
        <span>BUILDER PASSPORT</span>
        <span>{String(pageNumber).padStart(2, '0')} / 12</span>
      </footer>
    </article>
  );
};
