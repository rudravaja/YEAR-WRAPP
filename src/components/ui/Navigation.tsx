import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Box,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Database,
  Share2,
  List,
} from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { BrandLogo } from './BrandLogo';

export const CHAPTERS = [
  { page: 1, spread: 0, title: 'My Builder Passport' },
  { page: 2, spread: 0, title: 'Your Year at a Glance' },
  { page: 3, spread: 1, title: 'Your Creative Identity' },
  { page: 4, spread: 1, title: 'Project Collection' },
  { page: 5, spread: 2, title: 'Your Biggest Shipments' },
  { page: 6, spread: 2, title: 'Your Prompt Journey' },
  { page: 7, spread: 3, title: 'Your Building Timeline' },
  { page: 8, spread: 3, title: 'Your Favorite Tools' },
  { page: 9, spread: 4, title: 'Your Achievements' },
  { page: 10, spread: 4, title: 'The Highlight of Your Year' },
  { page: 11, spread: 5, title: "What's Next?" },
  { page: 12, spread: 5, title: 'The Marvel Archive' },
];

export const GALLERY_CHAPTERS = [
  { page: 1, spread: 0, title: 'My Photo Collection' },
  { page: 2, spread: 0, title: 'Golden Hours' },
  { page: 3, spread: 1, title: 'Form & Architecture' },
  { page: 4, spread: 1, title: 'Nature & Sky' },
  { page: 5, spread: 2, title: 'Sound & Paper' },
  { page: 6, spread: 2, title: 'Curves & Horizons' },
  { page: 7, spread: 3, title: 'Contact Sheet' },
  { page: 8, spread: 3, title: 'Curated Archive' },
];

interface NavigationProps {
  bookVariant?: 'main' | 'gallery';
  data: PassportData;
  isOpen: boolean;
  isMobile: boolean;
  spread: number;
  mobilePage: number;
  totalSpreads: number;
  inspectionMode: boolean;
  muted: boolean;
  isFullscreen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onGoToSpread: (spread: number) => void;
  onGoToMobilePage: (pageIndex: number) => void;
  onToggleInspection: () => void;
  onResetView: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onOpenDataEditor: () => void;
  onOpenShare: () => void;
  onCloseBook: () => void;
  onBackToMainBook?: () => void;
}

const iconBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  padding: '7px 10px',
  borderRadius: '6px',
  border: '1px solid rgba(212, 175, 99, 0.24)',
  background: 'rgba(20, 17, 14, 0.78)',
  color: '#ede4d1',
  fontSize: '12px',
  cursor: 'pointer',
  backdropFilter: 'blur(8px)',
  transition: 'all 0.18s ease',
};

export const Navigation: React.FC<NavigationProps> = ({
  bookVariant = 'main',
  data,
  isOpen,
  isMobile,
  spread,
  mobilePage,
  totalSpreads,
  inspectionMode,
  muted,
  isFullscreen,
  onPrev,
  onNext,
  onGoToSpread,
  onGoToMobilePage,
  onToggleInspection,
  onResetView,
  onToggleMute,
  onToggleFullscreen,
  onOpenDataEditor,
  onOpenShare,
  onCloseBook,
  onBackToMainBook,
}) => {
  const [tocOpen, setTocOpen] = useState(false);

  const totalPages = bookVariant === 'gallery' ? 8 : 12;
  const chaptersList = bookVariant === 'gallery' ? GALLERY_CHAPTERS : CHAPTERS;
  const currentStep = isMobile ? mobilePage : spread;
  const maxStep = isMobile ? totalPages - 1 : totalSpreads - 1;
  const progressPct = Math.round(((currentStep + 1) / (maxStep + 1)) * 100);

  const pageLabel = isMobile
    ? `Page ${mobilePage + 1} of ${totalPages}`
    : `Pages ${spread * 2 + 1}–${spread * 2 + 2} of ${totalPages}`;

  return (
    <>
      {/* Top Studio Bar */}
      <header
        style={{
          position: 'relative',
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 18px',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={isOpen ? onCloseBook : undefined}
            title={isOpen ? 'Close passport cover' : 'Builder Passport'}
            style={{
              background: 'none',
              border: 'none',
              color: '#ecd194',
              cursor: isOpen ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: 0,
            }}
          >
            <BrandLogo size={30} variant={bookVariant} />
            <span className="font-editorial" style={{ fontSize: '1.15rem', fontWeight: 600, letterSpacing: '0.04em' }}>
              {bookVariant === 'gallery' ? 'MY PHOTO COLLECTION' : 'YOUR YEARLY RECAP'}
            </span>
            <span className="font-mono-code" style={{ fontSize: '11px', color: bookVariant === 'gallery' ? '#a78bfa' : '#8b703a' }}>
              {data.year}
            </span>
          </button>

          {bookVariant === 'gallery' && onBackToMainBook && (
            <button
              type="button"
              onClick={onBackToMainBook}
              className="font-mono-code"
              style={{
                fontSize: '11px',
                padding: '5px 12px',
                borderRadius: '999px',
                border: '1px solid rgba(167, 139, 250, 0.55)',
                background: 'rgba(167, 139, 250, 0.16)',
                color: '#e9d5ff',
                cursor: 'pointer',
              }}
            >
              ← Back to Main Book
            </button>
          )}

          {bookVariant === 'main' && (
            <button
              type="button"
              onClick={onOpenDataEditor}
              title="Manage or edit passport data"
              className="font-mono-code"
              style={{
                fontSize: '10px',
                letterSpacing: '0.1em',
                padding: '3px 8px',
                borderRadius: '4px',
                border: data.isDemo
                  ? '1px solid rgba(212, 175, 99, 0.5)'
                  : '1px solid rgba(139, 168, 156, 0.5)',
                background: data.isDemo ? 'rgba(212, 175, 99, 0.14)' : 'rgba(139, 168, 156, 0.14)',
                color: data.isDemo ? '#ecd194' : '#b7d4c8',
                cursor: 'pointer',
              }}
            >
              {data.isDemo ? 'DEMO DATA' : 'PERSONAL DATA'}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {isOpen && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setTocOpen((v) => !v)}
                style={iconBtnStyle}
                title="Table of Contents"
              >
                <List size={14} />
                <span className="hide-sm">Chapters</span>
              </button>
              {tocOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '42px',
                    right: 0,
                    width: '260px',
                    maxHeight: '360px',
                    overflowY: 'auto',
                    background: 'rgba(16, 14, 12, 0.96)',
                    border: '1px solid rgba(212, 175, 99, 0.35)',
                    borderRadius: '10px',
                    padding: '8px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
                    zIndex: 50,
                  }}
                >
                  {chaptersList.map((ch) => {
                    const active = isMobile ? mobilePage === ch.page - 1 : spread === ch.spread;
                    return (
                      <button
                        key={ch.page}
                        type="button"
                        onClick={() => {
                          if (isMobile) onGoToMobilePage(ch.page - 1);
                          else onGoToSpread(ch.spread);
                          setTocOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          background: active ? 'rgba(212, 175, 99, 0.18)' : 'transparent',
                          color: active ? '#ecd194' : '#ded6c6',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                        }}
                      >
                        <span>{ch.title}</span>
                        <span className="font-mono-code" style={{ opacity: 0.6 }}>
                          {String(ch.page).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleInspection}
            style={{
              ...iconBtnStyle,
              background: inspectionMode ? 'rgba(212, 175, 99, 0.25)' : iconBtnStyle.background,
              borderColor: inspectionMode ? '#d4af63' : 'rgba(212, 175, 99, 0.24)',
            }}
            title="360° Book Inspection Mode"
          >
            <Box size={14} />
            <span className="hide-sm">{inspectionMode ? 'Inspecting 3D' : 'Inspect 3D'}</span>
          </button>

          <button type="button" onClick={onResetView} style={iconBtnStyle} title="Reset Camera View">
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            style={iconBtnStyle}
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          <button type="button" onClick={onToggleFullscreen} style={iconBtnStyle} title="Toggle Fullscreen">
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          <button type="button" onClick={onOpenDataEditor} style={iconBtnStyle} title="Edit Data / JSON">
            <Database size={14} />
            <span className="hide-sm">Data</span>
          </button>

          <button
            type="button"
            onClick={onOpenShare}
            style={{ ...iconBtnStyle, background: 'rgba(212, 175, 99, 0.16)', color: '#ecd194' }}
            title="Share or Download Summary"
          >
            <Share2 size={14} />
            <span className="hide-sm">Share</span>
          </button>
        </div>
      </header>

      {/* Bottom Page Controls (visible when open) */}
      {isOpen && (
        <footer
          style={{
            position: 'relative',
            zIndex: 30,
            padding: '10px 18px 14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(18, 16, 14, 0.84)',
              border: '1px solid rgba(212, 175, 99, 0.26)',
              borderRadius: '999px',
              padding: '6px 14px',
              backdropFilter: 'blur(10px)',
              width: 'min(540px, 100%)',
            }}
          >
            <button
              type="button"
              onClick={onPrev}
              disabled={currentStep <= 0}
              style={{
                background: 'none',
                border: 'none',
                color: currentStep <= 0 ? 'rgba(237,228,209,0.28)' : '#ecd194',
                cursor: currentStep <= 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
              }}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <span
              className="font-mono-code"
              style={{ fontSize: '11px', color: '#ede4d1', whiteSpace: 'nowrap', minWidth: '106px', textAlign: 'center' }}
            >
              {pageLabel}
            </span>

            <input
              type="range"
              min={0}
              max={maxStep}
              value={currentStep}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (isMobile) onGoToMobilePage(val);
                else onGoToSpread(val);
              }}
              aria-label="Page navigation slider"
              style={{
                flex: 1,
                accentColor: '#d4af63',
                cursor: 'pointer',
              }}
            />

            <span className="font-mono-code" style={{ fontSize: '10px', color: '#8b703a', minWidth: '34px', textAlign: 'right' }}>
              {progressPct}%
            </span>

            <button
              type="button"
              onClick={onNext}
              disabled={currentStep >= maxStep}
              style={{
                background: 'none',
                border: 'none',
                color: currentStep >= maxStep ? 'rgba(237,228,209,0.28)' : '#ecd194',
                cursor: currentStep >= maxStep ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
              }}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </footer>
      )}
    </>
  );
};
