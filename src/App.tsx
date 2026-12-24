import { useState, useEffect, useCallback } from 'react';
import { BookOpen, Share2, Download, RotateCcw, MousePointerClick, ArrowUpRight } from 'lucide-react';
import { usePassportData } from './hooks/usePassportData';
import { useSoundEngine } from './hooks/useSoundEngine';
import { BookScene, FeaturedPhotoOverlayState } from './components/book/BookScene';
import { Navigation } from './components/ui/Navigation';
import { DataEditor } from './components/ui/DataEditor';
import { SharePanel, downloadSummaryImage } from './components/ui/SharePanel';

const MAIN_SPREADS = 7;
const GALLERY_SPREADS = 4;

interface BookNavState {
  isOpen: boolean;
  closedSide: 'front' | 'back';
  spread: number;
  mobilePage: number;
}

export function App() {
  const { data, updateData, resetToDemo, importJson, exportJson } = usePassportData();
  const { muted, toggleMute, playPageFlip } = useSoundEngine();

  const [activeBook, setActiveBook] = useState<'main' | 'gallery'>('main');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [mainBook, setMainBook] = useState<BookNavState>({
    isOpen: false,
    closedSide: 'front',
    spread: 0,
    mobilePage: 0,
  });
  const [galleryBook, setGalleryBook] = useState<BookNavState>({
    isOpen: false,
    closedSide: 'front',
    spread: 0,
    mobilePage: 0,
  });

  const currentBook = activeBook === 'gallery' ? galleryBook : mainBook;
  const totalSpreads = activeBook === 'gallery' ? GALLERY_SPREADS : MAIN_SPREADS;
  const maxMobilePage = totalSpreads * 2 - 1;
  const isOpen = currentBook.isOpen;
  const spread = currentBook.spread;
  const mobilePage = currentBook.mobilePage;

  const setCurrentBook = useCallback(
    (updater: (prev: BookNavState) => BookNavState) => {
      if (activeBook === 'gallery') setGalleryBook(updater);
      else setMainBook(updater);
    },
    [activeBook]
  );

  const handleFlipStateChange = useCallback((_isFlipping: boolean) => {
    // Flipping state is managed inside BookScene's 60fps loop to avoid unnecessary App re-renders
  }, []);
  const [inspectionMode, setInspectionMode] = useState(false);
  const [isDefaultAngle, setIsDefaultAngle] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [resetSignal, setResetSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDataEditor, setShowDataEditor] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [hoveredPhotoRect, setHoveredPhotoRect] = useState<FeaturedPhotoOverlayState | null>(null);
  const [photoClickActive, setPhotoClickActive] = useState(false);
  const [showFirstPhotoHint, setShowFirstPhotoHint] = useState(false);
  const hasShownFirstPhotoHintRef = useState(() => ({ current: false }))[0];

  useEffect(() => {
    if (isOpen && hoveredPhotoRect && !isTransitioning && !hasShownFirstPhotoHintRef.current) {
      hasShownFirstPhotoHintRef.current = true;
      setShowFirstPhotoHint(true);
      const timer = window.setTimeout(() => setShowFirstPhotoHint(false), 1600);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, hoveredPhotoRect, isTransitioning, hasShownFirstPhotoHintRef]);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 860 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 860);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleOpenBook = useCallback(() => {
    playPageFlip(true);
    setInspectionMode(false);
    setIsDefaultAngle(true);
    setCurrentBook((prev) => ({
      ...prev,
      isOpen: true,
      spread: prev.closedSide === 'back' ? totalSpreads - 1 : 0,
      mobilePage: prev.closedSide === 'back' ? maxMobilePage : 0,
      closedSide: 'front',
    }));
  }, [playPageFlip, setCurrentBook, totalSpreads, maxMobilePage]);

  const handleCloseBook = useCallback(
    (side: 'front' | 'back' = 'front') => {
      playPageFlip(true);
      setInspectionMode(false);
      setCurrentBook((prev) => ({
        ...prev,
        isOpen: false,
        closedSide: side,
        spread: side === 'front' ? 0 : totalSpreads - 1,
        mobilePage: side === 'front' ? 0 : maxMobilePage,
      }));
      setResetSignal((s) => s + 1);
    },
    [playPageFlip, setCurrentBook, totalSpreads, maxMobilePage]
  );

  const handleOpenGalleryBook = useCallback(() => {
    if (isTransitioning || activeBook === 'gallery') return;
    setPhotoClickActive(true);
    setInspectionMode(false);
    setIsTransitioning(true);
    playPageFlip(true);

    window.setTimeout(() => {
      setPhotoClickActive(false);
      setHoveredPhotoRect(null);
      setGalleryBook((prev) => ({ ...prev, isOpen: false, closedSide: 'front' }));
      setActiveBook('gallery');

      // Open the Photo Library Book cover naturally as the camera settles on it
      window.setTimeout(() => {
        setGalleryBook((prev) => ({ ...prev, isOpen: true, closedSide: 'front' }));
        playPageFlip(false);
      }, 820);
    }, 150);
  }, [isTransitioning, activeBook, playPageFlip]);

  const handleBackToMainBook = useCallback(() => {
    if (isTransitioning || activeBook === 'main') return;
    setHoveredPhotoRect(null);
    setInspectionMode(false);
    setIsTransitioning(true);
    setGalleryBook((prev) => ({ ...prev, isOpen: false, closedSide: 'front' }));
    setActiveBook('main');
    playPageFlip(true);
  }, [isTransitioning, activeBook, playPageFlip]);

  const goToSpread = useCallback(
    (next: number) => {
      if (isTransitioning) return;
      const clamped = Math.max(0, Math.min(totalSpreads - 1, next));
      if (clamped !== spread) {
        playPageFlip(Math.abs(clamped - spread) > 1);
        setCurrentBook((prev) => ({ ...prev, spread: clamped, mobilePage: clamped * 2 }));
      }
    },
    [isTransitioning, spread, totalSpreads, playPageFlip, setCurrentBook]
  );

  const goToMobilePage = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(maxMobilePage, next));
      if (clamped !== mobilePage) {
        playPageFlip();
        setCurrentBook((prev) => ({ ...prev, mobilePage: clamped, spread: Math.floor(clamped / 2) }));
      }
    },
    [mobilePage, maxMobilePage, playPageFlip, setCurrentBook]
  );

  const handlePrev = useCallback(() => {
    if (!isOpen) return;
    if (isMobile) goToMobilePage(mobilePage - 1);
    else goToSpread(spread - 1);
  }, [isOpen, isMobile, mobilePage, spread, goToMobilePage, goToSpread]);

  const handleNext = useCallback(() => {
    if (!isOpen) return;
    if (isMobile) goToMobilePage(mobilePage + 1);
    else goToSpread(spread + 1);
  }, [isOpen, isMobile, mobilePage, spread, goToMobilePage, goToSpread]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showDataEditor || showSharePanel) {
        if (e.key === 'Escape') {
          setShowDataEditor(false);
          setShowSharePanel(false);
        }
        return;
      }
      if (!isOpen) return;
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'Escape' && inspectionMode) {
        setInspectionMode(false);
        setResetSignal((s) => s + 1);
        setIsDefaultAngle(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showDataEditor, showSharePanel, inspectionMode, handleNext, handlePrev]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => { });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => { });
      setIsFullscreen(false);
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(1.25, Math.round((z + 0.05) * 100) / 100));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(0.8, Math.round((z - 0.05) * 100) / 100));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  const handleResetView = useCallback(() => {
    setInspectionMode(false);
    setZoom(1);
    setResetSignal((s) => s + 1);
    setIsDefaultAngle(true);
  }, []);

  const showClosingActions =
    activeBook === 'main' &&
    isOpen &&
    (isMobile ? mobilePage === maxMobilePage : spread === totalSpreads - 1);

  return (
    <div className="app-shell">
      {/* Top & Bottom Navigation */}
      <Navigation
        bookVariant={activeBook}
        data={data}
        isOpen={isOpen}
        isMobile={isMobile}
        spread={spread}
        mobilePage={mobilePage}
        totalSpreads={totalSpreads}
        inspectionMode={inspectionMode}
        zoom={zoom}
        muted={muted}
        isFullscreen={isFullscreen}
        onPrev={handlePrev}
        onNext={handleNext}
        onGoToSpread={goToSpread}
        onGoToMobilePage={goToMobilePage}
        onToggleInspection={() => {
          setInspectionMode((v) => {
            const next = !v;
            if (!next) {
              setResetSignal((s) => s + 1);
              setIsDefaultAngle(true);
            }
            return next;
          });
        }}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
        onResetView={handleResetView}
        onToggleMute={toggleMute}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenDataEditor={() => setShowDataEditor(true)}
        onOpenShare={() => setShowSharePanel(true)}
        onCloseBook={() => handleCloseBook('front')}
        onBackToMainBook={handleBackToMainBook}
      />

      {/* Main 3D Stage */}
      <main
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Single Persistent Three.js Scene holding both Main Book and Photo Library Book */}
        <BookScene
          activeBook={activeBook}
          data={data}
          mainState={mainBook}
          galleryState={galleryBook}
          inspectionMode={inspectionMode}
          zoom={zoom}
          resetSignal={resetSignal}
          isMobile={isMobile}
          onOpenBook={handleOpenBook}
          onCloseBook={handleCloseBook}
          onSpreadChange={(next) => {
            playPageFlip();
            setCurrentBook((prev) => ({
              ...prev,
              spread: next,
              mobilePage: Math.floor(prev.mobilePage / 2) === next ? prev.mobilePage : next * 2,
            }));
          }}
          onMobilePageChange={goToMobilePage}
          onFlipStateChange={handleFlipStateChange}
          onRotationChange={setIsDefaultAngle}
          onZoomChange={setZoom}
          onFeaturedPhotoHover={setHoveredPhotoRect}
          onOpenGalleryBook={handleOpenGalleryBook}
          onTransitionStateChange={setIsTransitioning}
        />

        {/* Epilogue Quick Actions on Final Page */}
        {showClosingActions && (
          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 20,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '8px',
              padding: '8px 12px',
              background: 'rgba(18, 16, 14, 0.88)',
              border: '1px solid rgba(212, 175, 99, 0.35)',
              borderRadius: '10px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <button
              type="button"
              onClick={() => (isMobile ? goToMobilePage(0) : goToSpread(0))}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                background: '#d4af63',
                color: '#14110f',
                border: 'none',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <BookOpen size={13} /> Revisit Book
            </button>
            <button
              type="button"
              onClick={() => setShowSharePanel(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                background: 'rgba(212, 175, 99, 0.16)',
                color: '#ecd194',
                border: '1px solid rgba(212, 175, 99, 0.35)',
                borderRadius: '6px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              <Share2 size={13} /> Share Passport
            </button>
            <button
              type="button"
              onClick={() => downloadSummaryImage(data)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                background: 'rgba(212, 175, 99, 0.16)',
                color: '#ecd194',
                border: '1px solid rgba(212, 175, 99, 0.35)',
                borderRadius: '6px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              <Download size={13} /> Save Summary
            </button>
            <button
              type="button"
              onClick={() => handleCloseBook('back')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                background: 'transparent',
                color: '#ede4d1',
                border: '1px solid rgba(212, 175, 99, 0.25)',
                borderRadius: '6px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={13} /> Close Cover
            </button>
          </div>
        )}

        {/* Inspection Hint Banner */}
        {isOpen && (inspectionMode || !isDefaultAngle) && (
          <div
            className="font-mono-code"
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 20,
              padding: '6px 14px',
              background: 'rgba(18,16,14,0.88)',
              border: '1px solid rgba(212,175,99,0.35)',
              borderRadius: '999px',
              fontSize: '11px',
              color: '#ecd194',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              pointerEvents: 'none',
            }}
          >
            <span>360° Inspection Active — Drag to rotate</span>
            <button
              type="button"
              onClick={handleResetView}
              style={{
                background: '#d4af63',
                color: '#14110f',
                border: 'none',
                borderRadius: '999px',
                padding: '2px 9px',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'pointer',
                pointerEvents: 'auto',
              }}
            >
              Return to Reading
            </button>
          </div>
        )}
      </main>

      {/* Data Editor Modal */}
      {showDataEditor && (
        <DataEditor
          data={data}
          onUpdate={updateData}
          onResetToDemo={resetToDemo}
          onImportJson={importJson}
          onExportJson={exportJson}
          onClose={() => setShowDataEditor(false)}
        />
      )}

      {/* Share & Summary Panel */}
      {showSharePanel && (
        <SharePanel
          data={data}
          onExportJson={exportJson}
          onClose={() => setShowSharePanel(false)}
        />
      )}

      {/* Interactive Indicator & Hover/Click Feedback over Page 12 Featured Photo */}
      {isOpen && hoveredPhotoRect && ((!inspectionMode && isDefaultAngle && !isTransitioning) || photoClickActive) && (
        <>
          {/* One-time gentle arrival halo when user first reaches Page 12 */}
          {showFirstPhotoHint && !photoClickActive && (
            <div
              className="photo-first-hint-ring"
              style={{
                position: 'fixed',
                left: `${hoveredPhotoRect.left}px`,
                top: `${hoveredPhotoRect.top}px`,
                width: `${hoveredPhotoRect.width}px`,
                height: `${hoveredPhotoRect.height}px`,
                borderRadius: '10px',
                border: '1.5px solid rgba(247, 107, 38, 0.8)',
                pointerEvents: 'none',
                zIndex: 23,
              }}
            />
          )}

          <div
            className={!hoveredPhotoRect.isHovered && !photoClickActive ? 'photo-indicator-idle' : undefined}
            style={{
              position: 'fixed',
              left: `${hoveredPhotoRect.left}px`,
              top: `${hoveredPhotoRect.top}px`,
              width: `${hoveredPhotoRect.width}px`,
              height: `${hoveredPhotoRect.height}px`,
              borderRadius: '10px',
              border: photoClickActive
                ? '2px solid rgba(255, 255, 255, 0.98)'
                : hoveredPhotoRect.isHovered
                  ? '2px solid rgba(247, 107, 38, 0.98)'
                  : '2px solid rgba(247, 107, 38, 0.72)',
              boxShadow: photoClickActive
                ? '0 0 40px rgba(247, 107, 38, 0.65), inset 0 0 20px rgba(255, 255, 255, 0.3)'
                : hoveredPhotoRect.isHovered
                  ? '0 12px 32px rgba(247, 107, 38, 0.45), 0 0 22px rgba(247, 107, 38, 0.35)'
                  : undefined,
              transform: photoClickActive
                ? 'scale(0.975)'
                : hoveredPhotoRect.isHovered
                  ? 'scale(1.028) translateY(-2px)'
                  : 'scale(1)',
              pointerEvents: 'none',
              zIndex: 24,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              padding: isMobile ? '8px' : '12px',
              transition:
                'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease',
            }}
          >
            {/* Occasional subtle diagonal light reflection sweep */}
            <div
              className="photo-sheen-sweep"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '48%',
                height: '100%',
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,236,0.22) 50%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Always-visible centered "EXPLORE COMPANY MOMENTS ↗" pill with animated click icon */}
            <span
              className={`font-mono-code${!hoveredPhotoRect.isHovered && !photoClickActive ? ' photo-pill-float' : ''}`}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: isMobile ? '5px 11px' : '6px 14px',
                borderRadius: '999px',
                background: hoveredPhotoRect.isHovered
                  ? 'rgba(24, 24, 27, 0.96)'
                  : 'rgba(18, 18, 20, 0.9)',
                border: hoveredPhotoRect.isHovered
                  ? '1px solid rgba(247, 107, 38, 0.95)'
                  : '1px solid rgba(247, 107, 38, 0.72)',
                boxShadow: hoveredPhotoRect.isHovered
                  ? '0 8px 24px rgba(247, 107, 38, 0.45)'
                  : '0 6px 18px rgba(0, 0, 0, 0.55), 0 0 12px rgba(247, 107, 38, 0.22)',
                color: '#FFFFFF',
                fontSize: isMobile ? '9.5px' : '10.5px',
                fontWeight: 600,
                letterSpacing: '0.07em',
                backdropFilter: 'blur(8px)',
                transform: hoveredPhotoRect.isHovered ? 'translateY(-2px) scale(1.05)' : undefined,
                transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <span
                className={!hoveredPhotoRect.isHovered && !photoClickActive ? 'photo-click-nudge' : undefined}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '18px',
                  height: '18px',
                  borderRadius: '999px',
                  background: 'rgba(247, 107, 38, 0.26)',
                }}
              >
                <MousePointerClick
                  size={isMobile ? 11 : 12}
                  color="#F76B26"
                />
              </span>
              EXPLORE COMPANY MOMENTS
              <ArrowUpRight size={13} color="#F76B26" />
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
