import React, { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { PassportData } from '../../data/passportSchema';
import { PHOTO_STORY_DATA } from '../../data/photoStoryData';
import {
  createFrontCoverTexture,
  createBackCoverTexture,
  createSpineTexture,
  createPaperEdgeTexture,
  createPageTexture,
  updatePage5StatsTexture,
  FEATURED_PHOTO_UV,
  MainBookAssets,
} from '../../utils/bookTextures';
import {
  createGalleryCoverTexture,
  createGalleryBackCoverTexture,
  createGallerySpineTexture,
  createGalleryPageTexture,
} from '../../utils/galleryBookTextures';
import {
  BOOK_W,
  PAGE_H,
  STACK_MAX_THICK,
  BookRig,
  BookRigState,
  BookRigTextures,
  createBookRig,
} from './createBookRig';

export interface BookSideState {
  isOpen: boolean;
  closedSide: 'front' | 'back';
  spread: number;
  mobilePage: number;
}

export interface FeaturedPhotoOverlayState {
  left: number;
  top: number;
  width: number;
  height: number;
  isHovered: boolean;
}

export interface BookSceneProps {
  activeBook: 'main' | 'gallery';
  data: PassportData;
  mainState: BookSideState;
  galleryState: BookSideState;
  inspectionMode: boolean;
  zoom: number;
  resetSignal: number;
  isMobile: boolean;
  onOpenBook: () => void;
  onCloseBook: (side?: 'front' | 'back') => void;
  onSpreadChange: (nextSpread: number) => void;
  onMobilePageChange: (nextPage: number) => void;
  onFlipStateChange: (isFlipping: boolean) => void;
  onRotationChange?: (isDefaultAngle: boolean) => void;
  onZoomChange?: (nextZoom: number) => void;
  onFeaturedPhotoHover?: (state: FeaturedPhotoOverlayState | null) => void;
  onOpenGalleryBook?: () => void;
  onTransitionStateChange?: (isTransitioning: boolean) => void;
}

type BookTransitionPhase =
  | 'IDLE'
  | 'EXITING_BOOK'
  | 'CAMERA_TRANSITION'
  | 'ENTERING_BOOK'
  | 'SETTLING';

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const BookScene: React.FC<BookSceneProps> = ({
  activeBook,
  data,
  mainState,
  galleryState,
  inspectionMode,
  zoom,
  resetSignal,
  isMobile,
  onOpenBook,
  onCloseBook,
  onSpreadChange,
  onMobilePageChange,
  onFlipStateChange,
  onRotationChange,
  onZoomChange,
  onFeaturedPhotoHover,
  onOpenGalleryBook,
  onTransitionStateChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mainRigRef = useRef<BookRig | null>(null);
  const galleryRigRef = useRef<BookRig | null>(null);

  const activeBookState = activeBook === 'gallery' ? galleryState : mainState;

  const propsRef = useRef({
    activeBook,
    mainState,
    galleryState,
    activeBookState,
    inspectionMode,
    zoom,
    isMobile,
    onOpenBook,
    onCloseBook,
    onSpreadChange,
    onMobilePageChange,
    onFlipStateChange,
    onRotationChange,
    onZoomChange,
    onFeaturedPhotoHover,
    onOpenGalleryBook,
    onTransitionStateChange,
  });
  propsRef.current = {
    activeBook,
    mainState,
    galleryState,
    activeBookState,
    inspectionMode,
    zoom,
    isMobile,
    onOpenBook,
    onCloseBook,
    onSpreadChange,
    onMobilePageChange,
    onFlipStateChange,
    onRotationChange,
    onZoomChange,
    onFeaturedPhotoHover,
    onOpenGalleryBook,
    onTransitionStateChange,
  };

  const [fontsLoaded, setFontsLoaded] = React.useState(false);
  const [photoLoadTick, setPhotoLoadTick] = React.useState(0);
  const galleryImgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const featuredCoverImgRef = useRef<HTMLImageElement | null>(null);
  const mainAssetsRef = useRef<MainBookAssets>({});
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const gpuReadyTexturesRef = useRef(new WeakSet<THREE.Texture>());
  const statsAnimRef = useRef({
    progress: 1,
    active: false,
    wasOnStatsSpread: false,
    lastStepTime: 0,
  });

  const ensureTextureGpuReady = useCallback((tex: THREE.Texture | undefined) => {
    const renderer = rendererRef.current;
    if (!renderer || !tex || gpuReadyTexturesRef.current.has(tex)) return false;
    gpuReadyTexturesRef.current.add(tex);
    renderer.initTexture(tex);
    return true;
  }, []);

  const prewarmAdjacentSpreads = useCallback(
    (rig: BookRig | null, spread: number) => {
      if (!rig) return;
      for (let s = Math.max(0, spread - 1); s <= Math.min(rig.totalSpreads - 1, spread + 2); s++) {
        ensureTextureGpuReady(rig.textures.pages[s * 2 + 1]);
        ensureTextureGpuReady(rig.textures.pages[s * 2 + 2]);
      }
    },
    [ensureTextureGpuReady]
  );

  useEffect(() => {
    let active = true;
    const loadAndDecode = (src: string, onReady: (img: HTMLImageElement) => void) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = async () => {
          try {
            if (typeof img.decode === 'function') await img.decode();
          } catch {
            // Ignore decode failures on fallback
          }
          if (active) onReady(img);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    const assetSources: [keyof MainBookAssets, string][] = [
      ['logo', '/meetanshi/logo.png'],
      ['ceo', '/meetanshi/ceo.png'],
      ['mit', '/meetanshi/mit-mascot.png'],
      ['team', '/meetanshi/nine-year-team.jpg'],
      ['anniversary', '/meetanshi/9th-anniversary.jpg'],
      ['gir', '/meetanshi/gir-forest-2026.jpg'],
      ['meetup', '/meetanshi/digital-meetup.jpg'],
      ['treeNation', '/meetanshi/tree-nation.jpg'],
      ['shopifyApp', '/ecommerce/shopify-offer.jpg'],
      ['magentoDev', '/ecommerce/magento-dev-2.jpg'],
      ['ecommerceCode', '/ecommerce/ecommerce-code.jpg'],
      ['ecommerceAnalytics', '/ecommerce/ecommerce-analytics.jpg'],
      ['shopifyStore', '/ecommerce/shopify-store-1.jpg'],
    ];

    const tasks: Promise<void>[] = assetSources.map(([key, src]) =>
      loadAndDecode(src, (img) => {
        mainAssetsRef.current[key] = img;
      })
    );

    if (PHOTO_STORY_DATA.featuredCoverSrc) {
      tasks.push(
        loadAndDecode(PHOTO_STORY_DATA.featuredCoverSrc, (img) => {
          featuredCoverImgRef.current = img;
        })
      );
    }

    PHOTO_STORY_DATA.photos.forEach((photo, idx) => {
      tasks.push(
        loadAndDecode(photo.src, (img) => {
          galleryImgsRef.current[idx] = img;
        })
      );
    });

    // Batch all preloaded & decoded images into a single texture rebuild
    Promise.allSettled(tasks).then(() => {
      if (active) setPhotoLoadTick((t) => t + 1);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsLoaded(true);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const buildMainTextures = useCallback(
    (d: PassportData): BookRigTextures => {
      const pages: Record<number, THREE.CanvasTexture> = {};
      const assets = mainAssetsRef.current;
      for (let i = 1; i <= 14; i++) {
        pages[i] = createPageTexture(i, d, assets, statsAnimRef.current.progress);
      }
      return {
        frontCover: createFrontCoverTexture(d, assets),
        backCover: createBackCoverTexture(d, assets),
        spine: createSpineTexture(d.year),
        pages,
      };
    },
    []
  );

  const buildGalleryTextures = useCallback((year: number): BookRigTextures => {
    const pages: Record<number, THREE.CanvasTexture> = {};
    for (let i = 1; i <= 8; i++) {
      pages[i] = createGalleryPageTexture(
        i,
        year,
        galleryImgsRef.current,
        featuredCoverImgRef.current
      );
    }
    return {
      frontCover: createGalleryCoverTexture(year, mainAssetsRef.current.logo),
      backCover: createGalleryBackCoverTexture(year),
      spine: createGallerySpineTexture(year),
      pages,
    };
  }, []);

  // Update textures on existing persistent rigs without recreating 3D meshes
  useEffect(() => {
    if (mainRigRef.current) {
      mainRigRef.current.updateTextures(buildMainTextures(data));
      prewarmAdjacentSpreads(mainRigRef.current, mainRigRef.current.state.logicalSpread);
    }
    if (galleryRigRef.current) {
      galleryRigRef.current.updateTextures(buildGalleryTextures(data.year));
      prewarmAdjacentSpreads(galleryRigRef.current, galleryRigRef.current.state.logicalSpread);
    }
  }, [data, fontsLoaded, photoLoadTick, buildMainTextures, buildGalleryTextures, prewarmAdjacentSpreads]);

  // Camera & Transition state
  const camStateRef = useRef({
    camX: 0,
    camY: 0.25,
    targetCamX: 0,
    targetCamY: 0.25,
    camZ: 9.0 * 1.671,
    baseCamZ: 9.0 * 1.671,
    targetCamZ: 9.0 * 1.671,
    currentZoom: 1,
    phase: 'IDLE' as BookTransitionPhase,
    progress: 0,
    fromBook: 'main' as 'main' | 'gallery',
    toBook: 'main' as 'main' | 'gallery',
  });

  // Helper to sync a rig's target cover/position from its BookSideState
  const syncRigTargets = useCallback(
    (rig: BookRig, side: BookSideState, inspect: boolean, mobile: boolean) => {
      const s = rig.state;
      if (side.isOpen) {
        s.targetCoverAngle = -Math.PI;
        s.targetBackCoverAngle = 0;
      } else if (side.closedSide === 'back') {
        s.targetCoverAngle = -Math.PI;
        s.targetBackCoverAngle = -Math.PI;
      } else {
        s.targetCoverAngle = 0;
        s.targetBackCoverAngle = 0;
      }

      if (!inspect) {
        s.targetRotX = 0.08;
        s.targetRotY = side.isOpen ? 0 : side.closedSide === 'back' ? 0.24 : -0.24;
      }
      if (!side.isOpen) {
        s.targetBookX = side.closedSide === 'back' ? (BOOK_W + 0.14) / 2 : -(BOOK_W + 0.14) / 2;
      } else if (mobile) {
        s.targetBookX = side.mobilePage % 2 === 0 ? BOOK_W * 0.5 : -BOOK_W * 0.5;
      } else {
        s.targetBookX = 0;
      }
    },
    []
  );

  useEffect(() => {
    if (mainRigRef.current) {
      syncRigTargets(mainRigRef.current, mainState, inspectionMode && activeBook === 'main', isMobile);
    }
    if (galleryRigRef.current) {
      syncRigTargets(
        galleryRigRef.current,
        galleryState,
        inspectionMode && activeBook === 'gallery',
        isMobile
      );
    }
  }, [mainState, galleryState, activeBook, inspectionMode, isMobile, syncRigTargets]);

  useEffect(() => {
    const clampedZoom = Math.max(0.8, Math.min(1.25, zoom));
    const baseZ = (isMobile ? (activeBookState.isOpen ? 8.8 : 9.6) : activeBookState.isOpen ? 8.2 : 9.0) * 1.671;
    const cs = camStateRef.current;
    cs.currentZoom = clampedZoom;
    cs.targetCamZ = baseZ / clampedZoom;
    cs.targetCamX = 0;
    cs.targetCamY = 0.25;
  }, [zoom, activeBookState.isOpen, isMobile]);

  useEffect(() => {
    if (resetSignal === 0) return;
    const rig = activeBook === 'gallery' ? galleryRigRef.current : mainRigRef.current;
    if (!rig) return;
    const side = activeBook === 'gallery' ? galleryState : mainState;
    rig.state.targetRotX = 0.08;
    rig.state.targetRotY = side.isOpen ? 0 : side.closedSide === 'back' ? 0.24 : -0.24;
    camStateRef.current.targetCamX = 0;
    camStateRef.current.targetCamY = 0.25;
    onRotationChange?.(true);
  }, [resetSignal, activeBook, mainState, galleryState, onRotationChange]);

  // Trigger smooth 3D transition when activeBook changes
  const prevActiveBookRef = useRef<'main' | 'gallery'>(activeBook);
  useEffect(() => {
    if (prevActiveBookRef.current === activeBook) return;
    const from = prevActiveBookRef.current;
    prevActiveBookRef.current = activeBook;

    const cs = camStateRef.current;
    cs.phase = 'EXITING_BOOK';
    cs.progress = 0;
    cs.fromBook = from;
    cs.toBook = activeBook;

    // Cancel any active drag/turn safely on the departing rig
    const fromRig = from === 'gallery' ? galleryRigRef.current : mainRigRef.current;
    if (fromRig && fromRig.state.isTurning) {
      fromRig.state.isDraggingPage = false;
      fromRig.state.turnQueue.length = 0;
      fromRig.state.isTurning = false;
      fromRig.state.interactionState = 'IDLE';
      fromRig.turnGroup.visible = false;
    }

    onTransitionStateChange?.(true);
  }, [activeBook, onTransitionStateChange]);

  // External spread changes on the active rig (buttons, keyboard, TOC)
  const reportedMainSpreadRef = useRef(mainState.spread);
  const reportedGallerySpreadRef = useRef(galleryState.spread);
  const prevMainOpenRef = useRef(mainState.isOpen);
  const prevGalleryOpenRef = useRef(galleryState.isOpen);
  const lastExternalNavTimeRef = useRef(0);
  const smoothedExternalNavVelRef = useRef(0);

  const reportSpreadChange = useCallback((book: 'main' | 'gallery', nextSpread: number) => {
    if (book === 'main') {
      if (reportedMainSpreadRef.current === nextSpread) return;
      reportedMainSpreadRef.current = nextSpread;
    } else {
      if (reportedGallerySpreadRef.current === nextSpread) return;
      reportedGallerySpreadRef.current = nextSpread;
    }
    propsRef.current.onSpreadChange(nextSpread);
  }, []);

  const getEffectiveTargetSpread = useCallback((s: BookRigState): number => {
    if (!s.isTurning) return s.logicalSpread;
    if (s.turnQueue.length > 0) return s.turnQueue[s.turnQueue.length - 1].toSpread;
    const completingToTarget =
      (s.turnDirection === 1 && s.targetTurnProgress === 1) ||
      (s.turnDirection === -1 && s.targetTurnProgress === 0);
    return completingToTarget ? s.turnToSpread : s.turnFromSpread;
  }, []);

  const startProgrammaticFlip = useCallback(
    (rig: BookRig, fromSpread: number, toSpread: number, speedFactor = 1.15) => {
      const s = rig.state;
      if (fromSpread === toSpread) return;
      const dir: 1 | -1 = toSpread > fromSpread ? 1 : -1;
      s.interactionState = 'COMPLETING_FLIP';
      s.isTurning = true;
      s.autoCompleting = true;
      s.isDraggingPage = false;
      s.grabV = -0.15;
      s.turnDirection = dir;
      s.turnFromSpread = fromSpread;
      s.turnToSpread = toSpread;
      s.turnProgress = dir === 1 ? 0.01 : 0.99;
      s.targetTurnProgress = dir === 1 ? 1 : 0;
      s.turnSpeedFactor = Math.max(0.85, Math.min(3.4, speedFactor));
      // Immediate initial lift velocity so the turn starts visibly on frame 1
      s.turnVelocity = dir * 1.45 * s.turnSpeedFactor;
      prewarmAdjacentSpreads(rig, toSpread);
      rig.assignTurnTextures(fromSpread, toSpread, dir);
      s.lastAssignedPair = `${fromSpread}-${toSpread}-${dir}`;
      propsRef.current.onFlipStateChange(true);
    },
    [prewarmAdjacentSpreads]
  );

  const enqueueOrReverseTurn = useCallback(
    (rig: BookRig, dir: 1 | -1, speedFactor: number): number | null => {
      const s = rig.state;
      if (!s.isTurning) {
        const nextTo = s.logicalSpread + dir;
        if (nextTo < 0 || nextTo >= rig.totalSpreads) return null;
        startProgrammaticFlip(rig, s.logicalSpread, nextTo, speedFactor);
        return nextTo;
      }

      const effective = getEffectiveTargetSpread(s);
      const nextTo = effective + dir;
      if (nextTo < 0 || nextTo >= rig.totalSpreads) return null;

      if (s.turnQueue.length > 0) {
        const last = s.turnQueue[s.turnQueue.length - 1];
        if (dir !== last.dir) {
          s.turnQueue.pop();
          return getEffectiveTargetSpread(s);
        }
        s.turnQueue.push({
          fromSpread: effective,
          toSpread: nextTo,
          dir,
          speedFactor: Math.max(1.65, Math.min(3.2, speedFactor * 1.22)),
        });
        s.turnSpeedFactor = Math.max(s.turnSpeedFactor, Math.min(3.2, speedFactor * 1.22));
        return nextTo;
      }

      if (!s.isDraggingPage) {
        const completingToTarget =
          (s.turnDirection === 1 && s.targetTurnProgress === 1) ||
          (s.turnDirection === -1 && s.targetTurnProgress === 0);

        if (dir !== s.turnDirection && completingToTarget) {
          const prevFrom = s.turnFromSpread;
          s.turnDirection = dir;
          s.interactionState = 'COMPLETING_FLIP';
          s.turnFromSpread = s.turnToSpread;
          s.turnToSpread = prevFrom;
          s.targetTurnProgress = dir === 1 ? 1 : 0;
          s.turnSpeedFactor = Math.max(s.turnSpeedFactor, speedFactor);
          return s.turnToSpread;
        }

        if (dir === s.turnDirection && !completingToTarget) {
          s.interactionState = 'COMPLETING_FLIP';
          s.targetTurnProgress = dir === 1 ? 1 : 0;
          s.turnSpeedFactor = Math.max(s.turnSpeedFactor, speedFactor);
          return s.turnToSpread;
        }
      }

      s.turnQueue.push({
        fromSpread: effective,
        toSpread: nextTo,
        dir,
        speedFactor: Math.max(1.65, Math.min(3.2, speedFactor * 1.22)),
      });
      s.turnSpeedFactor = Math.max(s.turnSpeedFactor, Math.min(3.2, speedFactor * 1.22));
      return nextTo;
    },
    [getEffectiveTargetSpread, startProgrammaticFlip]
  );

  const navigateToSpread = useCallback(
    (rig: BookRig, rawTarget: number) => {
      const target = Math.max(0, Math.min(rig.totalSpreads - 1, rawTarget));
      const s = rig.state;
      const effective = getEffectiveTargetSpread(s);
      if (target === effective) return;

      const now = performance.now();
      const navDt = Math.max(40, now - lastExternalNavTimeRef.current);
      lastExternalNavTimeRef.current = now;
      if (navDt < 650) {
        const instRate = Math.min(12, 1000 / navDt);
        smoothedExternalNavVelRef.current = smoothedExternalNavVelRef.current * 0.35 + instRate * 0.65;
      } else {
        smoothedExternalNavVelRef.current = 0;
      }
      const navSpeed = 1.15 + 1.85 * (1 - Math.exp(-smoothedExternalNavVelRef.current * 0.28));

      if (!s.isTurning) {
        startProgrammaticFlip(rig, s.logicalSpread, target, navSpeed);
        return;
      }

      if (s.turnQueue.length === 0 && !s.isDraggingPage) {
        const completingToTarget =
          (s.turnDirection === 1 && s.targetTurnProgress === 1) ||
          (s.turnDirection === -1 && s.targetTurnProgress === 0);

        if (completingToTarget && target === s.turnFromSpread) {
          const prevFrom = s.turnFromSpread;
          s.turnDirection = s.turnDirection === 1 ? -1 : 1;
          s.interactionState = 'COMPLETING_FLIP';
          s.turnFromSpread = s.turnToSpread;
          s.turnToSpread = prevFrom;
          s.targetTurnProgress = s.turnDirection === 1 ? 1 : 0;
          s.turnSpeedFactor = Math.max(s.turnSpeedFactor, navSpeed);
          return;
        }

        if (!completingToTarget && target === s.turnToSpread) {
          s.interactionState = 'COMPLETING_FLIP';
          s.targetTurnProgress = s.turnDirection === 1 ? 1 : 0;
          s.turnSpeedFactor = Math.max(s.turnSpeedFactor, navSpeed);
          return;
        }
      }

      if (s.turnQueue.length > 0 && target === s.turnQueue[s.turnQueue.length - 1].fromSpread) {
        s.turnQueue.pop();
        return;
      }

      const dir: 1 | -1 = target > effective ? 1 : -1;
      const queuedSpeed = Math.max(1.85, Math.min(3.2, navSpeed * 1.15));
      s.turnSpeedFactor = Math.max(s.turnSpeedFactor, queuedSpeed);
      s.turnQueue.push({
        fromSpread: effective,
        toSpread: target,
        dir,
        speedFactor: queuedSpeed,
      });
    },
    [getEffectiveTargetSpread, startProgrammaticFlip]
  );

  useEffect(() => {
    const justToggledOpen = prevMainOpenRef.current !== mainState.isOpen;
    prevMainOpenRef.current = mainState.isOpen;
    const rig = mainRigRef.current;
    if (justToggledOpen) {
      reportedMainSpreadRef.current = mainState.spread;
      if (rig) {
        rig.state.logicalSpread = mainState.spread;
        if (!mainState.isOpen) {
          rig.state.isTurning = false;
          rig.state.isDraggingPage = false;
          rig.state.autoCompleting = false;
          rig.state.turnQueue.length = 0;
          rig.state.interactionState = 'IDLE';
          rig.state.lastAssignedPair = '';
          rig.turnGroup.visible = false;
        }
      }
      return;
    }
    if (reportedMainSpreadRef.current !== mainState.spread) {
      reportedMainSpreadRef.current = mainState.spread;
      if (!rig || !mainState.isOpen || activeBook !== 'main') return;
      navigateToSpread(rig, mainState.spread);
    }
  }, [mainState.spread, mainState.isOpen, activeBook, navigateToSpread]);

  useEffect(() => {
    const justToggledOpen = prevGalleryOpenRef.current !== galleryState.isOpen;
    prevGalleryOpenRef.current = galleryState.isOpen;
    const rig = galleryRigRef.current;
    if (justToggledOpen) {
      reportedGallerySpreadRef.current = galleryState.spread;
      if (rig) {
        rig.state.logicalSpread = galleryState.spread;
        if (!galleryState.isOpen) {
          rig.state.isTurning = false;
          rig.state.isDraggingPage = false;
          rig.state.autoCompleting = false;
          rig.state.turnQueue.length = 0;
          rig.state.interactionState = 'IDLE';
          rig.state.lastAssignedPair = '';
          rig.turnGroup.visible = false;
        }
      }
      return;
    }
    if (reportedGallerySpreadRef.current !== galleryState.spread) {
      reportedGallerySpreadRef.current = galleryState.spread;
      if (!rig || !galleryState.isOpen || activeBook !== 'gallery') return;
      navigateToSpread(rig, galleryState.spread);
    }
  }, [galleryState.spread, galleryState.isOpen, activeBook, navigateToSpread]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      22,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.25, camStateRef.current.camZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xfff5e4, 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(0, 4.5, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.radius = 3;
    keyLight.shadow.bias = -0.0002;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.intensity = 0.82;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4af63, 0.65);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xe8d5b0, 0.45, 16);
    fillLight.position.set(0, -3.5, 4);
    scene.add(fillLight);

    const edgeTex = createPaperEdgeTexture();
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 16;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createLinearGradient(0, 0, 256, 0);
    sGrad.addColorStop(0, 'rgba(10, 8, 6, 0.85)');
    sGrad.addColorStop(0.45, 'rgba(10, 8, 6, 0.35)');
    sGrad.addColorStop(1, 'rgba(10, 8, 6, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 16);
    const coverShadowTex = new THREE.CanvasTexture(shadowCanvas);

    // Create both persistent 3D book rigs inside the single shared scene
    const mainRig = createBookRig('main', 14, 7, buildMainTextures(data), edgeTex, coverShadowTex);
    const galleryRig = createBookRig('gallery', 8, 4, buildGalleryTextures(data.year), edgeTex, coverShadowTex);
    mainRig.state.logicalSpread = propsRef.current.mainState.spread;
    galleryRig.state.logicalSpread = propsRef.current.galleryState.spread;
    mainRigRef.current = mainRig;
    galleryRigRef.current = galleryRig;

    // Immediately pre-upload visible covers and initial spread pages to GPU
    ensureTextureGpuReady(mainRig.textures.frontCover);
    ensureTextureGpuReady(mainRig.textures.backCover);
    prewarmAdjacentSpreads(mainRig, mainRig.state.logicalSpread);

    scene.add(mainRig.root);
    scene.add(galleryRig.root);

    syncRigTargets(mainRig, propsRef.current.mainState, false, propsRef.current.isMobile);
    syncRigTargets(galleryRig, propsRef.current.galleryState, false, propsRef.current.isMobile);
    mainRig.root.visible = propsRef.current.activeBook === 'main';
    galleryRig.root.visible = propsRef.current.activeBook === 'gallery';

    // Background Starlight / Ambient Particles (strictly behind book layer)
    const particleCount = 95;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 18;
      particlePos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePos[i * 3 + 2] = -5.5 - Math.random() * 4.5;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf6eedc,
      size: 0.04,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      depthTest: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particles.renderOrder = -10;
    scene.add(particles);

    const getActiveRig = () =>
      propsRef.current.activeBook === 'gallery' ? galleryRig : mainRig;
    const getActiveSideState = () =>
      propsRef.current.activeBook === 'gallery'
        ? propsRef.current.galleryState
        : propsRef.current.mainState;

    // Pointer & Scroll Interaction
    const raycaster = new THREE.Raycaster();
    let pointerDown = false;
    let pointerMode: 'none' | 'rotate' | 'page-drag' | 'cover-drag' | 'photo-story' = 'none';
    let coverDragKind: 'front' | 'back' = 'front';
    let coverDragInitialOpen = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let dragMoved = false;
    let lastWheelTime = 0;
    let lastClickTime = 0;
    let lastDragTime = 0;
    let dragVelocity = 0;
    let smoothedScrollVel = 0;
    let smoothedClickVel = 0;
    let scrollAccumulator = 0;
    let scrollGestureConsumed = false;
    let scrollGestureDir: 1 | -1 | 0 = 0;
    let scrollGestureTimer: number | null = null;
    let isHoveringFeaturedPhoto = false;
    let lastPhotoOverlay: FeaturedPhotoOverlayState | null = null;

    const getNormalizedCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return {
        nx: ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        ny: -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1),
      };
    };

    const hitTestBook = (clientX: number, clientY: number) => {
      const rig = getActiveRig();
      const { nx, ny } = getNormalizedCoords(clientX, clientY);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(rig.hitTargets, true);
      return { isOverBook: hits.length > 0, hits, nx, ny };
    };

    const dragPlane = new THREE.Plane();
    const dragBookNormal = new THREE.Vector3();
    const dragPlaneHit = new THREE.Vector3();

    const projectClientToBookLocalX = (clientX: number, clientY: number): number | null => {
      const rig = getActiveRig();
      const { nx, ny } = getNormalizedCoords(clientX, clientY);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      dragBookNormal.set(0, 0, 1).applyQuaternion(rig.root.quaternion);
      dragPlane.setFromNormalAndCoplanarPoint(dragBookNormal, rig.root.position);
      if (raycaster.ray.intersectPlane(dragPlane, dragPlaneHit)) {
        return rig.root.worldToLocal(dragPlaneHit).x;
      }
      return null;
    };

    const isHitFeaturedPhoto = (hits: THREE.Intersection[]): boolean => {
      const p = propsRef.current;
      const side = getActiveSideState();
      if (
        p.activeBook !== 'main' ||
        camStateRef.current.phase !== 'IDLE' ||
        !side.isOpen ||
        p.inspectionMode ||
        mainRig.state.isTurning ||
        side.spread !== mainRig.totalSpreads - 1
      ) {
        return false;
      }
      for (const hit of hits) {
        if (hit.object === mainRig.pageLastMesh && hit.uv) {
          if (
            hit.uv.x >= FEATURED_PHOTO_UV.uMin - 0.02 &&
            hit.uv.x <= FEATURED_PHOTO_UV.uMax + 0.02 &&
            hit.uv.y >= FEATURED_PHOTO_UV.vMin - 0.04 &&
            hit.uv.y <= FEATURED_PHOTO_UV.vMax + 0.02
          ) {
            return true;
          }
        }
      }
      return false;
    };

    const getFeaturedPhotoScreenRect = () => {
      const rect = renderer.domElement.getBoundingClientRect();
      const pw = BOOK_W - 0.02;
      const ph = PAGE_H;
      const corners = [
        new THREE.Vector3((FEATURED_PHOTO_UV.uMin - 0.5) * pw, (FEATURED_PHOTO_UV.vMax - 0.5) * ph, 0),
        new THREE.Vector3((FEATURED_PHOTO_UV.uMax - 0.5) * pw, (FEATURED_PHOTO_UV.vMax - 0.5) * ph, 0),
        new THREE.Vector3((FEATURED_PHOTO_UV.uMin - 0.5) * pw, (FEATURED_PHOTO_UV.vMin - 0.5) * ph, 0),
        new THREE.Vector3((FEATURED_PHOTO_UV.uMax - 0.5) * pw, (FEATURED_PHOTO_UV.vMin - 0.5) * ph, 0),
      ];
      mainRig.pageLastMesh.updateWorldMatrix(true, false);
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const c of corners) {
        c.applyMatrix4(mainRig.pageLastMesh.matrixWorld).project(camera);
        const sx = rect.left + ((c.x + 1) / 2) * rect.width;
        const sy = rect.top + ((-c.y + 1) / 2) * rect.height;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      }
      return {
        left: minX,
        top: minY,
        width: Math.max(40, maxX - minX),
        height: Math.max(40, maxY - minY),
      };
    };

    const commitSettlingTurnIfReady = (rig: BookRig) => {
      const s = rig.state;
      const p = propsRef.current;
      const side = getActiveSideState();
      if (!s.isTurning || s.isDraggingPage || s.turnQueue.length > 0) return false;
      const distToTarget = Math.abs(s.targetTurnProgress - s.turnProgress);
      if (s.interactionState !== 'SETTLING' && distToTarget >= 0.25) return false;

      const completedForward = s.turnDirection === 1 && s.targetTurnProgress === 1;
      const completedBackward = s.turnDirection === -1 && s.targetTurnProgress === 0;
      const nextSpread = completedForward || completedBackward ? s.turnToSpread : s.turnFromSpread;

      s.turnProgress = s.targetTurnProgress;
      s.isTurning = false;
      s.autoCompleting = false;
      s.interactionState = 'IDLE';
      s.turnVelocity = 0;
      s.lastAssignedPair = '';
      s.logicalSpread = nextSpread;
      reportSpreadChange(p.activeBook, nextSpread);
      rig.syncBookPages(nextSpread, side.isOpen, side.closedSide);
      rig.deformTurningPage(s.turnProgress);
      rig.turnGroup.visible = false;
      return true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (camStateRef.current.phase !== 'IDLE') return;

      const rig = getActiveRig();
      const s = rig.state;
      const p = propsRef.current;
      const side = getActiveSideState();

      pointerDown = true;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastDragTime = performance.now();
      dragVelocity = 0;
      dragMoved = false;

      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (p.inspectionMode) {
        pointerMode = 'rotate';
        isHoveringFeaturedPhoto = false;
        if (lastPhotoOverlay !== null) {
          lastPhotoOverlay = null;
          p.onFeaturedPhotoHover?.(null);
        }
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      const { isOverBook, hits, nx } = hitTestBook(e.clientX, e.clientY);

      if (!isOverBook) {
        pointerMode = 'rotate';
        isHoveringFeaturedPhoto = false;
        if (lastPhotoOverlay !== null) {
          lastPhotoOverlay = null;
          p.onFeaturedPhotoHover?.(null);
        }
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      const isCoverBusy =
        Math.abs(s.targetCoverAngle - s.coverAngle) > 0.12 ||
        Math.abs(s.targetBackCoverAngle - s.backCoverAngle) > 0.12;
      if (isCoverBusy) {
        pointerMode = 'none';
        return;
      }

      if (!side.isOpen) {
        pointerMode = 'cover-drag';
        coverDragKind = side.closedSide;
        coverDragInitialOpen = false;
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      if (isHitFeaturedPhoto(hits)) {
        pointerMode = 'photo-story';
        renderer.domElement.style.cursor = 'pointer';
        return;
      }

      const now = performance.now();
      const clickDt = Math.max(40, now - lastClickTime);
      lastClickTime = now;
      const instClickRate = Math.min(14, 1000 / clickDt);
      smoothedClickVel = smoothedClickVel * 0.3 + instClickRate * 0.7;
      const clickSpeed = 0.9 + 2.0 * (1 - Math.exp(-smoothedClickVel * 0.28));

      const localHit = rig.root.worldToLocal(hits[0].point.clone());
      const localHitX = localHit.x;
      const goForward = localHitX >= 0 || (Math.abs(localHitX) < 0.05 && nx >= 0);

      if (s.isTurning) commitSettlingTurnIfReady(rig);

      if (s.isTurning) {
        const dir: 1 | -1 = goForward ? 1 : -1;
        const nextTarget = enqueueOrReverseTurn(rig, dir, clickSpeed);
        if (nextTarget !== null) {
          reportSpreadChange(p.activeBook, nextTarget);
        }
        pointerMode = 'none';
        return;
      }

      const currentSpread = s.logicalSpread;
      const grabRadius = Math.max(1.15, Math.min(BOOK_W - 0.04, Math.abs(localHitX)));
      const grabV = Math.max(-0.5, Math.min(0.5, localHit.y / PAGE_H));

      if (goForward && currentSpread < rig.totalSpreads - 1) {
        pointerMode = 'page-drag';
        s.interactionState = 'GRABBED';
        s.isTurning = true;
        s.isDraggingPage = true;
        s.autoCompleting = false;
        s.turnDirection = 1;
        s.turnFromSpread = currentSpread;
        s.turnToSpread = currentSpread + 1;
        s.grabRadius = grabRadius;
        s.grabV = grabV;
        s.turnProgress = 0.02;
        s.targetTurnProgress = 0.02;
        s.turnVelocity = 0;
        s.turnSpeedFactor = clickSpeed;
        rig.assignTurnTextures(s.turnFromSpread, s.turnToSpread, 1);
        s.lastAssignedPair = `${s.turnFromSpread}-${s.turnToSpread}-1`;
        p.onFlipStateChange(true);
        renderer.domElement.style.cursor = 'grabbing';
      } else if (!goForward && currentSpread > 0) {
        pointerMode = 'page-drag';
        s.interactionState = 'GRABBED';
        s.isTurning = true;
        s.isDraggingPage = true;
        s.autoCompleting = false;
        s.turnDirection = -1;
        s.turnFromSpread = currentSpread;
        s.turnToSpread = currentSpread - 1;
        s.grabRadius = grabRadius;
        s.grabV = grabV;
        s.turnProgress = 0.98;
        s.targetTurnProgress = 0.98;
        s.turnVelocity = 0;
        s.turnSpeedFactor = clickSpeed;
        rig.assignTurnTextures(s.turnFromSpread, s.turnToSpread, -1);
        s.lastAssignedPair = `${s.turnFromSpread}-${s.turnToSpread}--1`;
        p.onFlipStateChange(true);
        renderer.domElement.style.cursor = 'grabbing';
      } else if (goForward && currentSpread === rig.totalSpreads - 1) {
        pointerMode = 'cover-drag';
        coverDragKind = 'back';
        coverDragInitialOpen = true;
        isHoveringFeaturedPhoto = false;
        if (lastPhotoOverlay !== null) {
          lastPhotoOverlay = null;
          p.onFeaturedPhotoHover?.(null);
        }
        renderer.domElement.style.cursor = 'grabbing';
      } else if (!goForward && currentSpread === 0) {
        pointerMode = 'cover-drag';
        coverDragKind = 'front';
        coverDragInitialOpen = true;
        isHoveringFeaturedPhoto = false;
        if (lastPhotoOverlay !== null) {
          lastPhotoOverlay = null;
          p.onFeaturedPhotoHover?.(null);
        }
        renderer.domElement.style.cursor = 'grabbing';
      } else {
        pointerMode = 'none';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (camStateRef.current.phase !== 'IDLE') {
        isHoveringFeaturedPhoto = false;
        return;
      }
      const rig = getActiveRig();
      const side = getActiveSideState();

      if (!pointerDown) {
        const { isOverBook, hits } = hitTestBook(e.clientX, e.clientY);
        if (isHitFeaturedPhoto(hits)) {
          isHoveringFeaturedPhoto = true;
          renderer.domElement.style.cursor = 'pointer';
          return;
        }
        isHoveringFeaturedPhoto = false;
        if (propsRef.current.inspectionMode || !isOverBook) {
          renderer.domElement.style.cursor = 'grab';
        } else if (side.isOpen && hits.length > 0) {
          const localHover = rig.root.worldToLocal(hits[0].point.clone());
          const nearOuterEdge =
            Math.abs(localHover.x) > BOOK_W * 0.62 || Math.abs(localHover.y) > PAGE_H * 0.34;
          renderer.domElement.style.cursor = nearOuterEdge ? 'grab' : 'pointer';
        } else {
          renderer.domElement.style.cursor = 'pointer';
        }
        return;
      }

      const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
      const latestEvent = samples.length > 0 ? samples[samples.length - 1] : e;
      const dx = latestEvent.clientX - lastX;
      const dy = latestEvent.clientY - lastY;
      lastX = latestEvent.clientX;
      lastY = latestEvent.clientY;

      if (Math.hypot(latestEvent.clientX - startX, latestEvent.clientY - startY) > 4) {
        dragMoved = true;
      }

      const s = rig.state;
      if (pointerMode === 'rotate') {
        s.targetRotY += dx * 0.008;
        s.targetRotX += dy * 0.007;
        propsRef.current.onRotationChange?.(false);
      } else if (pointerMode === 'page-drag' && s.isDraggingPage) {
        if (dragMoved) s.interactionState = 'DRAGGING';
        const localCursorX = projectClientToBookLocalX(latestEvent.clientX, latestEvent.clientY);
        let nextProgress: number;
        if (localCursorX !== null) {
          const cosTheta = Math.max(-0.999, Math.min(0.999, localCursorX / s.grabRadius));
          nextProgress = Math.max(0.015, Math.min(0.985, Math.acos(cosTheta) / Math.PI));
        } else {
          const rect = renderer.domElement.getBoundingClientRect();
          const span = Math.max(320, rect.width * 0.72);
          const totalDelta = startX - latestEvent.clientX;
          nextProgress =
            s.turnDirection === 1
              ? Math.max(0.015, Math.min(0.985, totalDelta / span))
              : Math.max(0.015, Math.min(0.985, 1 + totalDelta / span));
        }

        const nowDrag = performance.now();
        const dtDrag = Math.max(0.006, (nowDrag - lastDragTime) / 1000);
        const instDragVel = (nextProgress - s.targetTurnProgress) / dtDrag;
        dragVelocity = dragVelocity * 0.4 + instDragVel * 0.6;
        lastDragTime = nowDrag;
        s.targetTurnProgress = nextProgress;
      } else if (pointerMode === 'cover-drag') {
        const rect = renderer.domElement.getBoundingClientRect();
        const span = Math.max(280, rect.width * 0.62);
        const dragDelta = startX - latestEvent.clientX;
        const frac = Math.max(0, Math.min(1, Math.abs(dragDelta) / span));

        if (coverDragKind === 'front') {
          if (!coverDragInitialOpen && dragDelta > 0) s.targetCoverAngle = -Math.PI * frac;
          else if (coverDragInitialOpen && dragDelta < 0) s.targetCoverAngle = -Math.PI * (1 - frac);
        } else {
          if (!coverDragInitialOpen && dragDelta < 0) s.targetBackCoverAngle = -Math.PI * (1 - frac);
          else if (coverDragInitialOpen && dragDelta > 0) s.targetBackCoverAngle = -Math.PI * frac;
        }
      }
    };

    const normalizeAngleNear = (current: number, target: number) => {
      const twoPi = Math.PI * 2;
      let diff = (current - target) % twoPi;
      if (diff > Math.PI) diff -= twoPi;
      if (diff < -Math.PI) diff += twoPi;
      return target + diff;
    };

    const resetRotationOnRelease = () => {
      const p = propsRef.current;
      if (p.inspectionMode) return;
      const rig = getActiveRig();
      const side = getActiveSideState();
      const s = rig.state;
      const defaultRotX = 0.08;
      const defaultRotY = side.isOpen ? 0 : side.closedSide === 'back' ? 0.24 : -0.24;
      s.rotX = normalizeAngleNear(s.rotX, defaultRotX);
      s.rotY = normalizeAngleNear(s.rotY, defaultRotY);
      s.targetRotX = defaultRotX;
      s.targetRotY = defaultRotY;
      p.onRotationChange?.(true);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      const rig = getActiveRig();
      const s = rig.state;
      const p = propsRef.current;

      if (pointerMode === 'photo-story') {
        if (!dragMoved) {
          p.onFeaturedPhotoHover?.(null);
          p.onOpenGalleryBook?.();
        }
      } else if (pointerMode === 'cover-drag') {
        if (!dragMoved) {
          if (!coverDragInitialOpen) p.onOpenBook();
          else p.onCloseBook(coverDragKind);
        } else if (coverDragKind === 'front') {
          if (!coverDragInitialOpen) {
            if (s.coverAngle <= -Math.PI * 0.18) p.onOpenBook();
            else s.targetCoverAngle = 0;
          } else {
            if (s.coverAngle >= -Math.PI * 0.82) p.onCloseBook('front');
            else s.targetCoverAngle = -Math.PI;
          }
        } else {
          if (!coverDragInitialOpen) {
            if (s.backCoverAngle >= -Math.PI * 0.82) p.onOpenBook();
            else s.targetBackCoverAngle = -Math.PI;
          } else {
            if (s.backCoverAngle <= -Math.PI * 0.18) p.onCloseBook('back');
            else s.targetBackCoverAngle = 0;
          }
        }
      } else if (pointerMode === 'rotate') {
        resetRotationOnRelease();
      } else if (pointerMode === 'page-drag' && s.isDraggingPage) {
        s.interactionState = 'RELEASING';
        s.isDraggingPage = false;
        s.autoCompleting = true;
        const releaseIdleSec = (performance.now() - lastDragTime) / 1000;
        const freshVel = releaseIdleSec > 0.08 ? 0 : dragVelocity;
        s.turnVelocity = Math.max(-5.5, Math.min(5.5, freshVel));
        s.turnSpeedFactor = Math.max(1.0, Math.min(2.35, 1.0 + Math.abs(s.turnVelocity) * 0.35));
        dragVelocity = 0;

        if (!dragMoved) {
          s.targetTurnProgress = s.turnDirection === 1 ? 1 : 0;
          s.interactionState = 'COMPLETING_FLIP';
          s.turnVelocity = s.turnDirection * 1.45 * s.turnSpeedFactor;
          reportSpreadChange(p.activeBook, s.turnToSpread);
        } else if (s.turnDirection === 1) {
          const shouldComplete =
            s.turnVelocity > -1.1 &&
            (s.turnProgress >= 0.35 ||
              (s.turnProgress >= 0.12 && s.turnVelocity > 0.65) ||
              s.turnVelocity > 1.35);
          s.targetTurnProgress = shouldComplete ? 1 : 0;
          s.interactionState = shouldComplete ? 'COMPLETING_FLIP' : 'RETURNING_PAGE';
          if (shouldComplete) reportSpreadChange(p.activeBook, s.turnToSpread);
        } else {
          const shouldComplete =
            s.turnVelocity < 1.1 &&
            (s.turnProgress <= 0.65 ||
              (s.turnProgress <= 0.88 && s.turnVelocity < -0.65) ||
              s.turnVelocity < -1.35);
          s.targetTurnProgress = shouldComplete ? 0 : 1;
          s.interactionState = shouldComplete ? 'COMPLETING_FLIP' : 'RETURNING_PAGE';
          if (shouldComplete) reportSpreadChange(p.activeBook, s.turnToSpread);
        }
      }

      try {
        if (renderer.domElement.hasPointerCapture(e.pointerId)) {
          renderer.domElement.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      pointerMode = 'none';
      const { isOverBook } = hitTestBook(e.clientX, e.clientY);
      renderer.domElement.style.cursor = p.inspectionMode || !isOverBook ? 'grab' : 'pointer';
    };

    const onPointerCancelOrBlur = () => {
      if (!pointerDown) return;
      pointerDown = false;
      const rig = getActiveRig();
      const side = getActiveSideState();
      const s = rig.state;
      if (pointerMode === 'rotate') resetRotationOnRelease();
      else if (pointerMode === 'cover-drag') {
        s.targetCoverAngle = side.isOpen || side.closedSide === 'back' ? -Math.PI : 0;
        s.targetBackCoverAngle = !side.isOpen && side.closedSide === 'back' ? -Math.PI : 0;
      } else if (pointerMode === 'page-drag' && s.isDraggingPage) {
        s.isDraggingPage = false;
        s.autoCompleting = true;
        s.interactionState = 'RETURNING_PAGE';
        s.targetTurnProgress = s.turnDirection === 1 ? 0 : 1;
      }
      pointerMode = 'none';
      renderer.domElement.style.cursor = propsRef.current.inspectionMode ? 'grab' : 'pointer';
    };

    const applyControlledZoom = (nextZoomRaw: number) => {
      const p = propsRef.current;
      const cs = camStateRef.current;
      const prevZoom = cs.currentZoom;
      const nextZoom = Math.max(0.8, Math.min(1.25, Math.round(nextZoomRaw * 100) / 100));
      if (Math.abs(nextZoom - prevZoom) < 0.005) return;

      const side = getActiveSideState();
      const baseZ = (p.isMobile ? (side.isOpen ? 8.8 : 9.6) : side.isOpen ? 8.2 : 9.0) * 1.671;
      cs.currentZoom = nextZoom;
      cs.targetCamZ = baseZ / nextZoom;
      cs.targetCamX = 0;
      cs.targetCamY = 0.25;

      if (Math.round(nextZoom * 100) !== Math.round(prevZoom * 100)) {
        p.onZoomChange?.(nextZoom);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (camStateRef.current.phase !== 'IDLE') return;
      const p = propsRef.current;
      const rig = getActiveRig();
      const side = getActiveSideState();
      const s = rig.state;
      if (s.isDraggingPage) return;

      const { isOverBook } = hitTestBook(e.clientX, e.clientY);
      const isZoomGesture = e.ctrlKey || e.metaKey || p.inspectionMode || !isOverBook;

      if (isZoomGesture) {
        e.preventDefault();
        const rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        const normalizedDelta =
          e.deltaMode === 1 ? rawDelta * 36 : e.deltaMode === 2 ? rawDelta * 400 : rawDelta;
        if (Math.abs(normalizedDelta) < 2) return;
        // Controlled zoom step (capped at +/- 5% per wheel event)
        const step = Math.max(-0.05, Math.min(0.05, -normalizedDelta * 0.00045));
        applyControlledZoom(camStateRef.current.currentZoom + step);
        return;
      }

      e.preventDefault();
      const rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const normalizedDelta =
        e.deltaMode === 1 ? rawDelta * 36 : e.deltaMode === 2 ? rawDelta * 400 : rawDelta;
      if (Math.abs(normalizedDelta) < 4) return;

      if (scrollGestureTimer !== null) {
        window.clearTimeout(scrollGestureTimer);
      }
      scrollGestureTimer = window.setTimeout(() => {
        scrollGestureConsumed = false;
        scrollGestureDir = 0;
        scrollAccumulator = 0;
        scrollGestureTimer = null;
      }, 160);

      const isCoverBusy =
        Math.abs(s.targetCoverAngle - s.coverAngle) > 0.12 ||
        Math.abs(s.targetBackCoverAngle - s.backCoverAngle) > 0.12;
      if (isCoverBusy) return;

      const now = performance.now();
      const dtMs = now - lastWheelTime;
      lastWheelTime = now;
      const dtSec = Math.max(0.012, Math.min(0.25, dtMs / 1000));
      const instVel = Math.min(26, Math.abs(normalizedDelta) / (dtSec * 120));
      smoothedScrollVel = smoothedScrollVel * 0.55 + instVel * 0.45;
      const speedFactor = 0.8 + 1.95 * (1 - Math.exp(-smoothedScrollVel * 0.18));

      const dir: 1 | -1 = normalizedDelta > 0 ? 1 : -1;
      if (
        scrollGestureConsumed &&
        scrollGestureDir !== 0 &&
        dir !== scrollGestureDir &&
        Math.abs(normalizedDelta) >= 18
      ) {
        scrollGestureConsumed = false;
        scrollAccumulator = 0;
        scrollGestureDir = dir;
      }

      if (scrollGestureConsumed) return;

      if (Math.sign(scrollAccumulator) !== 0 && Math.sign(scrollAccumulator) !== dir) {
        scrollAccumulator = 0;
      }
      scrollAccumulator += normalizedDelta;
      if (Math.abs(scrollAccumulator) < 24) return;

      scrollGestureConsumed = true;
      scrollGestureDir = dir;
      scrollAccumulator = 0;

      if (!side.isOpen) {
        if (side.closedSide === 'front' && dir === 1) p.onOpenBook();
        else if (side.closedSide === 'back' && dir === -1) p.onOpenBook();
        return;
      }

      if (s.isTurning) {
        const nextTarget = enqueueOrReverseTurn(rig, dir, speedFactor);
        if (nextTarget !== null) {
          reportSpreadChange(p.activeBook, nextTarget);
        }
        return;
      }

      const currentSpread = s.logicalSpread;
      const nextSpread = currentSpread + dir;
      if (nextSpread >= 0 && nextSpread < rig.totalSpreads) {
        startProgrammaticFlip(rig, currentSpread, nextSpread, speedFactor);
        reportSpreadChange(p.activeBook, nextSpread);
      } else if (dir === 1 && currentSpread === rig.totalSpreads - 1) {
        p.onCloseBook('back');
      } else if (dir === -1 && currentSpread === 0) {
        p.onCloseBook('front');
      }
    };

    let activePinchDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        activePinchDist = Math.hypot(dx, dy);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && activePinchDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const nextDist = Math.hypot(dx, dy);
        if (nextDist > 10) {
          const ratio = nextDist / activePinchDist;
          activePinchDist = nextDist;
          const clampedDelta = Math.max(-0.05, Math.min(0.05, (ratio - 1) * camStateRef.current.currentZoom));
          applyControlledZoom(camStateRef.current.currentZoom + clampedDelta);
        }
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) activePinchDist = 0;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('touchstart', onTouchStart, { passive: true });
    domEl.addEventListener('touchmove', onTouchMove, { passive: false });
    domEl.addEventListener('touchend', onTouchEnd, { passive: true });
    domEl.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancelOrBlur);
    window.addEventListener('blur', onPointerCancelOrBlur);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const stepTurningRig = (rig: BookRig, side: BookSideState, isMain: boolean, dt: number) => {
      const s = rig.state;
      const p = propsRef.current;

      rig.syncBookPages(s.logicalSpread, side.isOpen, side.closedSide);

      const rightSurfaceZ = rig.rightStackMesh.visible
        ? rig.rightStackMesh.position.z + rig.rightStackMesh.scale.z / 2
        : -STACK_MAX_THICK + 0.002;
      const leftSurfaceZ = rig.leftStackMesh.visible
        ? rig.leftStackMesh.position.z + rig.leftStackMesh.scale.z / 2
        : -STACK_MAX_THICK + 0.004;
      rig.rightCoverShadowMesh.position.z = rightSurfaceZ + 0.0015;
      rig.leftCoverShadowMesh.position.z = leftSurfaceZ + 0.0015;

      if (s.isTurning) {
        const pairKey = `${s.turnFromSpread}-${s.turnToSpread}-${s.turnDirection}`;
        if (s.lastAssignedPair !== pairKey) {
          rig.assignTurnTextures(s.turnFromSpread, s.turnToSpread, s.turnDirection);
          s.lastAssignedPair = pairKey;
        }

        if (s.isDraggingPage) {
          s.turnProgress += (s.targetTurnProgress - s.turnProgress) * (1 - Math.exp(-38 * dt));
          s.turnVelocity = 0;
        } else {
          if (Math.abs(s.targetTurnProgress - s.turnProgress) < 0.04) {
            s.interactionState = 'SETTLING';
          }
          const hasQueued = s.turnQueue.length > 0;
          const spd = hasQueued
            ? Math.min(3.4, s.turnSpeedFactor + s.turnQueue.length * 0.35)
            : s.turnSpeedFactor;
          const stiffness = 34 * spd * spd;
          const damping = 11.2 * spd;
          const force = (s.targetTurnProgress - s.turnProgress) * stiffness;
          s.turnVelocity += force * dt;
          s.turnVelocity *= Math.exp(-damping * dt);
          s.turnProgress = Math.max(0, Math.min(1, s.turnProgress + s.turnVelocity * dt));
        }

        rig.turnGroup.visible = true;
        rig.deformTurningPage(s.turnProgress);

        const hasQueued = s.turnQueue.length > 0;
        const spdThreshold = s.turnSpeedFactor;
        const distToTarget = Math.abs(s.targetTurnProgress - s.turnProgress);
        const readyForNextTurn = hasQueued
          ? distToTarget < 0.08
          : distToTarget < 0.006 && Math.abs(s.turnVelocity) < 0.08 * spdThreshold;

        if (!s.isDraggingPage && readyForNextTurn) {
          const completedForward = s.turnDirection === 1 && s.targetTurnProgress === 1;
          const completedBackward = s.turnDirection === -1 && s.targetTurnProgress === 0;
          const nextSpread = completedForward || completedBackward ? s.turnToSpread : s.turnFromSpread;

          s.turnProgress = s.targetTurnProgress;
          s.isTurning = false;
          s.autoCompleting = false;
          s.interactionState = 'IDLE';
          s.turnVelocity = 0;
          s.lastAssignedPair = '';
          s.logicalSpread = nextSpread;

          const nextQueued = s.turnQueue.shift();
          if (nextQueued !== undefined && nextQueued.toSpread !== nextSpread) {
            startProgrammaticFlip(
              rig,
              nextSpread,
              nextQueued.toSpread,
              nextQueued.speedFactor ?? Math.max(1.65, Math.min(3.2, s.turnSpeedFactor))
            );
            rig.syncBookPages(s.logicalSpread, side.isOpen, side.closedSide);
            rig.deformTurningPage(s.turnProgress);
            rig.turnGroup.visible = true;
          } else {
            s.turnQueue.length = 0;
            reportSpreadChange(isMain ? 'main' : 'gallery', nextSpread);
            rig.syncBookPages(nextSpread, side.isOpen, side.closedSide);
            rig.deformTurningPage(s.turnProgress);
            rig.turnGroup.visible = false;
            p.onFlipStateChange(false);
          }
        }
      } else {
        rig.turnGroup.visible = false;
      }
    };

    let animId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const p = propsRef.current;
      const cs = camStateRef.current;
      const damp = 1 - Math.exp(-8.5 * dt);

      smoothedScrollVel *= Math.exp(-5.0 * dt);
      smoothedClickVel *= Math.exp(-4.5 * dt);
      scrollAccumulator *= Math.exp(-7.5 * dt);

      const mainMove = mainRig.stepCoverAndShadows(dt);
      const galleryMove = galleryRig.stepCoverAndShadows(dt);

      // Update Book-to-Book 3D Transition State Machine
      cs.baseCamZ += (cs.targetCamZ - cs.baseCamZ) * damp;
      if (cs.phase !== 'IDLE') {
        cs.progress = Math.min(1, cs.progress + dt / 1.15);
        const pr = cs.progress;

        if (pr < 0.24) cs.phase = 'EXITING_BOOK';
        else if (pr < 0.72) cs.phase = 'CAMERA_TRANSITION';
        else if (pr < 0.92) cs.phase = 'ENTERING_BOOK';
        else cs.phase = 'SETTLING';

        const enteringGallery = cs.toBook === 'gallery';
        const baseZ = cs.baseCamZ;

        if (enteringGallery) {
          mainRig.root.visible = pr < 0.72;
          galleryRig.root.visible = pr >= 0.24;

          if (pr < 0.24) {
            const t = easeInOutCubic(pr / 0.24);
            camera.position.set(t * 1.15, 0.25 - t * 0.12, baseZ * (1 - t * 0.18));
            mainRig.root.position.set(mainRig.state.bookX, 0, -t * 0.4);
            mainRig.root.scale.setScalar(1 - t * 0.04);
          } else if (pr < 0.72) {
            const t = easeInOutCubic((pr - 0.24) / 0.48);
            camera.position.set((1 - t) * 1.15, 0.13 + t * 0.12, baseZ * (0.82 + t * 0.18));
            mainRig.root.position.set(mainRig.state.bookX - t * 6.5, 0, -0.4 - t * 3.8);
            mainRig.root.scale.setScalar(0.96 - t * 0.3);
            mainRig.root.rotation.y = mainRig.state.rotY + t * 0.35;

            galleryRig.root.position.set((1 - t) * 6.5 + t * galleryRig.state.bookX, 0, -(1 - t) * 4.2);
            galleryRig.root.scale.setScalar(0.66 + t * 0.34);
            galleryRig.root.rotation.y = galleryRig.state.rotY - (1 - t) * 0.35;
          } else {
            camera.position.set(0, 0.25, baseZ);
            galleryRig.root.position.set(galleryRig.state.bookX, 0, 0);
            galleryRig.root.scale.setScalar(1);
          }
        } else {
          // Returning from Gallery Book -> Main Book (zoom-out & restore exact Main Book state)
          galleryRig.root.visible = pr < 0.74;
          mainRig.root.visible = pr >= 0.24;

          if (pr < 0.24) {
            const t = easeInOutCubic(pr / 0.24);
            camera.position.set(0, 0.25, baseZ * (1 + t * 0.12));
            galleryRig.root.position.set(galleryRig.state.bookX, 0, -t * 0.4);
            galleryRig.root.scale.setScalar(1 - t * 0.04);
          } else if (pr < 0.74) {
            const t = easeInOutCubic((pr - 0.24) / 0.5);
            camera.position.set(0, 0.25, baseZ * (1.12 - t * 0.06));
            galleryRig.root.position.set(galleryRig.state.bookX + t * 6.5, 0, -0.4 - t * 3.8);
            galleryRig.root.scale.setScalar(0.96 - t * 0.3);
            galleryRig.root.rotation.y = galleryRig.state.rotY - t * 0.35;

            mainRig.root.position.set(-(1 - t) * 6.5 + t * mainRig.state.bookX, 0, -(1 - t) * 4.2);
            mainRig.root.scale.setScalar(0.66 + t * 0.34);
            mainRig.root.rotation.y = mainRig.state.rotY + (1 - t) * 0.35;
          } else {
            const t = easeInOutCubic((pr - 0.74) / 0.26);
            camera.position.set(0, 0.25, baseZ * (1.06 - t * 0.06));
            mainRig.root.position.set(mainRig.state.bookX, 0, 0);
            mainRig.root.scale.setScalar(1);
          }
        }

        cs.camZ = camera.position.z;
        if (pr >= 1) {
          cs.phase = 'IDLE';
          cs.progress = 0;
          mainRig.root.visible = p.activeBook === 'main';
          galleryRig.root.visible = p.activeBook === 'gallery';
          mainRig.root.scale.setScalar(1);
          galleryRig.root.scale.setScalar(1);
          mainRig.root.position.z = 0;
          galleryRig.root.position.z = 0;
          p.onTransitionStateChange?.(false);
        }
      } else {
        cs.camX += (cs.targetCamX - cs.camX) * damp;
        cs.camY += (cs.targetCamY - cs.camY) * damp;
        cs.camZ = cs.baseCamZ;
        camera.position.set(cs.camX, cs.camY, cs.camZ);
        mainRig.root.visible = p.activeBook === 'main';
        galleryRig.root.visible = p.activeBook === 'gallery';
        mainRig.root.scale.setScalar(1);
        galleryRig.root.scale.setScalar(1);
        mainRig.root.position.z = 0;
        galleryRig.root.position.z = 0;
      }

      const activeCoverMoving = p.activeBook === 'gallery' ? galleryMove : mainMove;
      const targetKeyShadow = 0.82 - activeCoverMoving * 0.28;
      keyLight.shadow.intensity +=
        (targetKeyShadow - keyLight.shadow.intensity) * (1 - Math.exp(-12 * dt));

      particles.rotation.z += dt * 0.012;
      particles.position.x = Math.cos(now * 0.00025) * 0.15;
      particles.position.y = Math.sin(now * 0.0004) * 0.12;

      if (mainRig.root.visible) stepTurningRig(mainRig, p.mainState, true, dt);
      if (galleryRig.root.visible) stepTurningRig(galleryRig, p.galleryState, false, dt);

      // Incrementally pre-upload 1 uncached page texture per frame during idle/reading so turns never stall
      const activeRigForPrewarm = p.activeBook === 'gallery' ? galleryRig : mainRig;
      if (!activeRigForPrewarm.state.isTurning) {
        const curSpread = activeRigForPrewarm.state.logicalSpread;
        let uploadedOne = false;
        for (
          let s = Math.max(0, curSpread - 1);
          s <= Math.min(activeRigForPrewarm.totalSpreads - 1, curSpread + 2) && !uploadedOne;
          s++
        ) {
          if (ensureTextureGpuReady(activeRigForPrewarm.textures.pages[s * 2 + 1])) uploadedOne = true;
          else if (ensureTextureGpuReady(activeRigForPrewarm.textures.pages[s * 2 + 2])) uploadedOne = true;
        }
        if (!uploadedOne) {
          for (let page = 1; page <= activeRigForPrewarm.pageCount; page++) {
            if (ensureTextureGpuReady(activeRigForPrewarm.textures.pages[page])) {
              uploadedOne = true;
              break;
            }
          }
        }
        if (!uploadedOne && p.activeBook === 'main') {
          ensureTextureGpuReady(galleryRig.textures.frontCover) ||
            ensureTextureGpuReady(galleryRig.textures.pages[1]) ||
            ensureTextureGpuReady(galleryRig.textures.pages[2]);
        }
      }

      // Animate Chapter 5 (Page 5) achievement numbers smoothly when Spread 2 becomes visible
      const isTurningToStats =
        p.activeBook === 'main' &&
        p.mainState.isOpen &&
        mainRig.state.isTurning &&
        mainRig.state.turnToSpread === 2;
      const isSettledOnStats =
        p.activeBook === 'main' &&
        p.mainState.isOpen &&
        !mainRig.state.isTurning &&
        mainRig.state.logicalSpread === 2;
      const onStatsSpread = isTurningToStats || isSettledOnStats;

      const sa = statsAnimRef.current;
      if (onStatsSpread && !sa.wasOnStatsSpread) {
        sa.wasOnStatsSpread = true;
        sa.active = true;
        sa.progress = 0.04;
        sa.lastStepTime = 0;
      } else if (!onStatsSpread) {
        sa.wasOnStatsSpread = false;
        if (sa.active) {
          sa.active = false;
          sa.progress = 1;
          updatePage5StatsTexture(mainRig.textures.pages[5], 1);
        }
      }

      if (sa.active) {
        if (isTurningToStats) {
          // Keep animating continuously while the page is turning, never finishing before it settles
          sa.progress = Math.min(0.85, sa.progress + dt * 0.55);
        } else {
          // Finish smoothly once the page has landed and settled on the other side
          sa.progress = Math.min(1, sa.progress + dt / 0.45);
        }

        if (now - sa.lastStepTime >= 45 || (!isTurningToStats && sa.progress >= 1)) {
          sa.lastStepTime = now;
          updatePage5StatsTexture(mainRig.textures.pages[5], sa.progress);
          if (!isTurningToStats && sa.progress >= 1) {
            sa.active = false;
          }
        }
      }

      const mainSide = p.mainState;
      const coverSettled =
        pointerMode !== 'cover-drag' &&
        Math.abs(mainRig.state.coverAngle + Math.PI) < 0.015 &&
        Math.abs(mainRig.state.targetCoverAngle + Math.PI) < 0.015 &&
        Math.abs(mainRig.state.backCoverAngle) < 0.015 &&
        Math.abs(mainRig.state.targetBackCoverAngle) < 0.015;
      const isAtDefaultReadingAngle =
        pointerMode !== 'rotate' &&
        Math.abs(mainRig.state.rotX - 0.08) < 0.015 &&
        Math.abs(mainRig.state.rotY) < 0.015 &&
        Math.abs(mainRig.state.targetRotX - 0.08) < 0.015 &&
        Math.abs(mainRig.state.targetRotY) < 0.015;
      const shouldShowPhotoOverlay =
        p.activeBook === 'main' &&
        cs.phase === 'IDLE' &&
        mainSide.isOpen &&
        !p.inspectionMode &&
        isAtDefaultReadingAngle &&
        !mainRig.state.isTurning &&
        coverSettled &&
        mainRig.state.logicalSpread === mainRig.totalSpreads - 1 &&
        (!p.isMobile || mainSide.mobilePage === mainRig.totalSpreads * 2 - 1) &&
        mainRig.pageLastMesh.visible;

      if (shouldShowPhotoOverlay) {
        const rect = getFeaturedPhotoScreenRect();
        const nextOverlay: FeaturedPhotoOverlayState = {
          ...rect,
          isHovered: isHoveringFeaturedPhoto,
        };
        if (
          !lastPhotoOverlay ||
          lastPhotoOverlay.isHovered !== nextOverlay.isHovered ||
          Math.abs(lastPhotoOverlay.left - nextOverlay.left) >= 0.5 ||
          Math.abs(lastPhotoOverlay.top - nextOverlay.top) >= 0.5 ||
          Math.abs(lastPhotoOverlay.width - nextOverlay.width) >= 0.5 ||
          Math.abs(lastPhotoOverlay.height - nextOverlay.height) >= 0.5
        ) {
          lastPhotoOverlay = nextOverlay;
          p.onFeaturedPhotoHover?.(nextOverlay);
        }
      } else {
        isHoveringFeaturedPhoto = false;
        if (lastPhotoOverlay !== null) {
          lastPhotoOverlay = null;
          p.onFeaturedPhotoHover?.(null);
        }
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      if (scrollGestureTimer !== null) {
        window.clearTimeout(scrollGestureTimer);
        scrollGestureTimer = null;
      }
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('touchstart', onTouchStart);
      domEl.removeEventListener('touchmove', onTouchMove);
      domEl.removeEventListener('touchend', onTouchEnd);
      domEl.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancelOrBlur);
      window.removeEventListener('blur', onPointerCancelOrBlur);

      mainRig.dispose();
      galleryRig.dispose();
      edgeTex.dispose();
      coverShadowTex.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      rendererRef.current = null;
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        touchAction: 'none',
      }}
    />
  );
};
