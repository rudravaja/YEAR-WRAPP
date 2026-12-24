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
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { BrandLogo } from './BrandLogo';

export const CHAPTERS = [
  { page: 1, spread: 0, title: 'About Meetanshi' },
  { page: 2, spread: 0, title: 'Our Journey (2017–2026)' },
  { page: 3, spread: 1, title: 'Our Vision' },
  { page: 4, spread: 1, title: 'Our Mission' },
  { page: 5, spread: 2, title: 'Our Achievements' },
  { page: 6, spread: 2, title: 'Our Expertise' },
  { page: 7, spread: 3, title: 'Products & Innovation' },
  { page: 8, spread: 3, title: 'Leadership & Team' },
  { page: 9, spread: 4, title: 'Work Culture' },
  { page: 10, spread: 4, title: 'Customers & Reviews' },
  { page: 11, spread: 5, title: 'Sustainability' },
  { page: 12, spread: 5, title: 'My Internship Journey' },
  { page: 13, spread: 6, title: 'Meetanshi HQ' },
  { page: 14, spread: 6, title: 'Beyond the Code (Moments)' },
];

export const GALLERY_CHAPTERS = [
  { page: 1, spread: 0, title: 'Meetanshi Memories' },
  { page: 2, spread: 0, title: '9th Year & Sasan Gir' },
  { page: 3, spread: 1, title: 'Meet Magento & New HQ' },
  { page: 4, spread: 1, title: 'Mit Crew & Tree-Nation' },
  { page: 5, spread: 2, title: 'Meetup & Lonavala' },
  { page: 6, spread: 2, title: 'Udaipur & 5th Year' },
  { page: 7, spread: 3, title: 'Company Contact Sheet' },
  { page: 8, spread: 3, title: 'Memories Directory' },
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
  zoom: number;
  muted: boolean;
  isFullscreen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onGoToSpread: (spread: number) => void;
  onGoToMobilePage: (pageIndex: number) => void;
  onToggleInspection: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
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
  zoom,
  muted,
  isFullscreen,
  onPrev,
  onNext,
  onGoToSpread,
  onGoToMobilePage,
  onToggleInspection,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onResetView,
  onToggleMute,
  onToggleFullscreen,
  onOpenDataEditor,
  onOpenShare,
  onCloseBook,
  onBackToMainBook,
}) => {
  const [tocOpen, setTocOpen] = useState(false);

  const totalPages = bookVariant === 'gallery' ? 8 : 14;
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
            <BrandLogo size={20} variant={bookVariant} />
            <span className="font-editorial" style={{ fontSize: '1.15rem', fontWeight: 600, letterSpacing: '0.04em', color: '#ffffff' }}>
              {bookVariant === 'gallery' ? 'MEETANSHI MEMORIES' : 'A YEAR OF INNOVATION'}
            </span>
            <span className="font-mono-code" style={{ fontSize: '11px', color: '#F76B26' }}>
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
                border: '1px solid rgba(247, 107, 38, 0.65)',
                background: 'rgba(247, 107, 38, 0.16)',
                color: '#FFD7C2',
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
                border: '1px solid rgba(247, 107, 38, 0.5)',
                background: 'rgba(247, 107, 38, 0.14)',
                color: '#FFB48C',
                cursor: 'pointer',
              }}
            >
              {data.isDemo ? 'INTERNSHIP EDIT' : 'PERSONALIZED'}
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

          {/* Minimal Zoom Controls (80% - 125%, 5% steps) */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: '6px',
              border: '1px solid rgba(212, 175, 99, 0.24)',
              background: 'rgba(20, 17, 14, 0.78)',
              backdropFilter: 'blur(8px)',
              overflow: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={onZoomOut}
              disabled={zoom <= 0.8}
              title="Zoom Out (-5%, Min 80%)"
              style={{
                ...iconBtnStyle,
                border: 'none',
                borderRadius: 0,
                background: 'transparent',
                opacity: zoom <= 0.8 ? 0.35 : 1,
                cursor: zoom <= 0.8 ? 'not-allowed' : 'pointer',
              }}
            >
              <ZoomOut size={14} />
            </button>
            <span
              className="font-mono-code"
              style={{
                padding: '7px 6px',
                borderLeft: '1px solid rgba(212, 175, 99, 0.16)',
                borderRight: '1px solid rgba(212, 175, 99, 0.16)',
                color: Math.abs(zoom - 1) > 0.005 ? '#F76B26' : '#ede4d1',
                fontSize: '11px',
                fontWeight: 600,
                minWidth: '46px',
                textAlign: 'center',
                userSelect: 'none',
              }}
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={onZoomIn}
              disabled={zoom >= 1.25}
              title="Zoom In (+5%, Max 125%)"
              style={{
                ...iconBtnStyle,
                border: 'none',
                borderRadius: 0,
                background: 'transparent',
                opacity: zoom >= 1.25 ? 0.35 : 1,
                cursor: zoom >= 1.25 ? 'not-allowed' : 'pointer',
              }}
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={onResetZoom}
              disabled={Math.abs(zoom - 1) <= 0.005}
              title="Reset Zoom to 100%"
              className="font-mono-code"
              style={{
                padding: '7px 8px',
                border: 'none',
                borderLeft: '1px solid rgba(212, 175, 99, 0.16)',
                background: 'transparent',
                color: '#ede4d1',
                fontSize: '10px',
                fontWeight: 600,
                opacity: Math.abs(zoom - 1) <= 0.005 ? 0.35 : 1,
                cursor: Math.abs(zoom - 1) <= 0.005 ? 'not-allowed' : 'pointer',
              }}
            >
              Reset
            </button>
          </div>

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
