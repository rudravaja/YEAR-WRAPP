import * as THREE from 'three';

export const BOOK_W = 3.1;
export const BOOK_H = 4.15;
export const COVER_THICK = 0.045;
export const STACK_MAX_THICK = 0.036;
export const SPIRAL_COIL_COUNT = 16;
export const SPIRAL_MARGIN_Y = 0.255;
export const SPIRAL_RADIUS = 0.14;
export const SPIRAL_CENTER_Z = -0.015;
export const SPIRAL_TUBE = 0.0145;
export const SEG_X = 48;
export const SEG_Y = 24;
export const PAGE_W = BOOK_W - 0.02;
export const PAGE_H = BOOK_H - 0.04;
export const U_HOLE = 43 / 1024;

export type PageInteractionState =
  | 'IDLE'
  | 'GRABBED'
  | 'DRAGGING'
  | 'RELEASING'
  | 'COMPLETING_FLIP'
  | 'RETURNING_PAGE'
  | 'SETTLING';

export interface QueuedTurn {
  fromSpread: number;
  toSpread: number;
  dir: 1 | -1;
  speedFactor?: number;
}

export interface BookRigState {
  coverAngle: number;
  targetCoverAngle: number;
  coverVelocity: number;
  backCoverAngle: number;
  targetBackCoverAngle: number;
  backCoverVelocity: number;
  rotX: number;
  rotY: number;
  targetRotX: number;
  targetRotY: number;
  bookX: number;
  targetBookX: number;
  logicalSpread: number;
  interactionState: PageInteractionState;
  isTurning: boolean;
  turnDirection: 1 | -1;
  turnProgress: number;
  targetTurnProgress: number;
  turnVelocity: number;
  turnSpeedFactor: number;
  turnQueue: QueuedTurn[];
  turnFromSpread: number;
  turnToSpread: number;
  isDraggingPage: boolean;
  autoCompleting: boolean;
  grabRadius: number;
  grabV: number;
  lastAssignedPair: string;
}

export interface BookRigTextures {
  frontCover: THREE.CanvasTexture;
  backCover: THREE.CanvasTexture;
  spine: THREE.CanvasTexture;
  pages: Record<number, THREE.CanvasTexture>;
}

export interface BookRig {
  variant: 'main' | 'gallery';
  pageCount: number;
  totalSpreads: number;
  root: THREE.Group;
  frontCoverPivot: THREE.Group;
  backCoverPivot: THREE.Group;
  frontCoverMesh: THREE.Mesh;
  backCoverMesh: THREE.Mesh;
  page1Mesh: THREE.Mesh;
  pageLastMesh: THREE.Mesh;
  rightStackMesh: THREE.Mesh;
  leftStackMesh: THREE.Mesh;
  spiralGroup: THREE.Group;
  turnGroup: THREE.Group;
  rightCoverShadowMesh: THREE.Mesh;
  leftCoverShadowMesh: THREE.Mesh;
  hitTargets: THREE.Object3D[];
  state: BookRigState;
  textures: BookRigTextures;
  deformTurningPage: (progress: number) => void;
  syncBookPages: (activeSpread: number, isOpen: boolean, closedSide: 'front' | 'back') => void;
  assignTurnTextures: (fromSpread: number, toSpread: number, dir: 1 | -1) => void;
  updateTextures: (next: BookRigTextures) => void;
  updatePageTexture: (pageNumber: number, tex: THREE.CanvasTexture) => void;
  stepCoverAndShadows: (dt: number) => number;
  dispose: () => void;
}

export function createBookRig(
  variant: 'main' | 'gallery',
  pageCount: number,
  totalSpreads: number,
  initialTextures: BookRigTextures,
  edgeTex: THREE.CanvasTexture,
  coverShadowTex: THREE.CanvasTexture
): BookRig {
  const root = new THREE.Group();
  const textures: BookRigTextures = {
    frontCover: initialTextures.frontCover,
    backCover: initialTextures.backCover,
    spine: initialTextures.spine,
    pages: { ...initialTextures.pages },
  };

  const state: BookRigState = {
    coverAngle: 0,
    targetCoverAngle: 0,
    coverVelocity: 0,
    backCoverAngle: 0,
    targetBackCoverAngle: 0,
    backCoverVelocity: 0,
    rotX: 0.08,
    rotY: -0.24,
    targetRotX: 0.08,
    targetRotY: -0.24,
    bookX: -(BOOK_W + 0.14) / 2,
    targetBookX: -(BOOK_W + 0.14) / 2,
    logicalSpread: 0,
    interactionState: 'IDLE',
    isTurning: false,
    turnDirection: 1,
    turnProgress: 0,
    targetTurnProgress: 0,
    turnVelocity: 0,
    turnSpeedFactor: 1,
    turnQueue: [],
    turnFromSpread: 0,
    turnToSpread: 0,
    isDraggingPage: false,
    autoCompleting: false,
    grabRadius: 2.2,
    grabV: 0,
    lastAssignedPair: '',
  };

  const darkClothMat = new THREE.MeshStandardMaterial({
    color: 0x151311,
    roughness: 0.78,
    metalness: 0.08,
  });
  const endpaperMat = new THREE.MeshStandardMaterial({
    color: 0x1a1714,
    roughness: 0.82,
    metalness: 0.06,
  });
  const paperEdgeMat = new THREE.MeshStandardMaterial({
    map: edgeTex,
    roughness: 0.9,
    metalness: 0.0,
  });

  const frontCoverFaceMat = new THREE.MeshStandardMaterial({
    map: textures.frontCover,
    roughness: 0.46,
    metalness: 0.24,
  });
  const frontInsidePageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pages[1],
    roughness: 0.85,
    metalness: 0.02,
  });
  const backCoverFaceMat = new THREE.MeshStandardMaterial({
    map: textures.backCover,
    roughness: 0.5,
    metalness: 0.2,
  });
  const backInsidePageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pages[pageCount],
    roughness: 0.85,
    metalness: 0.02,
  });

  // 1. Back Cover Pivot
  const backCoverPivot = new THREE.Group();
  backCoverPivot.position.set(0, 0, -STACK_MAX_THICK);
  root.add(backCoverPivot);

  const backCoverGeo = new THREE.BoxGeometry(BOOK_W + 0.14, BOOK_H + 0.18, COVER_THICK);
  const backCoverMesh = new THREE.Mesh(backCoverGeo, [
    darkClothMat,
    darkClothMat,
    darkClothMat,
    darkClothMat,
    endpaperMat,
    backCoverFaceMat,
  ]);
  backCoverMesh.position.set((BOOK_W + 0.14) / 2, 0, -COVER_THICK / 2);
  backCoverMesh.castShadow = true;
  backCoverMesh.receiveShadow = true;
  backCoverPivot.add(backCoverMesh);

  const pageLastGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H);
  const pageLastMesh = new THREE.Mesh(pageLastGeo, backInsidePageMat);
  pageLastMesh.position.set(BOOK_W / 2, 0, 0.002);
  pageLastMesh.receiveShadow = true;
  backCoverPivot.add(pageLastMesh);

  // 2. Metallic Spiral Coil Binding
  const spiralGroup = new THREE.Group();
  const spiralGeo = new THREE.TorusGeometry(SPIRAL_RADIUS, SPIRAL_TUBE, 14, 36);
  const spiralMat = new THREE.MeshStandardMaterial({
    color: 0xd4af63,
    roughness: 0.24,
    metalness: 0.88,
  });
  const spiralStartY = -(BOOK_H - 0.04) / 2 + SPIRAL_MARGIN_Y;
  const spiralEndY = (BOOK_H - 0.04) / 2 - SPIRAL_MARGIN_Y;
  const spiralStep = (spiralEndY - spiralStartY) / (SPIRAL_COIL_COUNT - 1);
  for (let i = 0; i < SPIRAL_COIL_COUNT; i++) {
    const ring = new THREE.Mesh(spiralGeo, spiralMat);
    ring.position.set(0, spiralStartY + i * spiralStep, SPIRAL_CENTER_Z);
    ring.rotation.set(Math.PI / 2, 0, 0);
    ring.castShadow = true;
    ring.receiveShadow = true;
    spiralGroup.add(ring);
  }
  root.add(spiralGroup);

  // 3. Front Cover Pivot
  const frontCoverPivot = new THREE.Group();
  frontCoverPivot.position.set(0, 0, 0.02);
  root.add(frontCoverPivot);

  const frontCoverGeo = new THREE.BoxGeometry(BOOK_W + 0.14, BOOK_H + 0.18, COVER_THICK);
  const frontCoverMesh = new THREE.Mesh(frontCoverGeo, [
    darkClothMat,
    darkClothMat,
    darkClothMat,
    darkClothMat,
    frontCoverFaceMat,
    endpaperMat,
  ]);
  frontCoverMesh.position.set((BOOK_W + 0.14) / 2, 0, COVER_THICK / 2);
  frontCoverMesh.castShadow = true;
  frontCoverMesh.receiveShadow = true;
  frontCoverPivot.add(frontCoverMesh);

  const page1Geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H);
  const page1Mesh = new THREE.Mesh(page1Geo, frontInsidePageMat);
  page1Mesh.position.set(BOOK_W / 2, 0, -0.004);
  page1Mesh.rotation.y = Math.PI;
  page1Mesh.receiveShadow = true;
  frontCoverPivot.add(page1Mesh);

  // 4. Right & Left Page Stacks
  const rightPageFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
  });
  const rightStackGeo = new THREE.BoxGeometry(PAGE_W, PAGE_H, 1);
  const rightStackMesh = new THREE.Mesh(rightStackGeo, [
    paperEdgeMat,
    paperEdgeMat,
    paperEdgeMat,
    paperEdgeMat,
    rightPageFaceMat,
    paperEdgeMat,
  ]);
  rightStackMesh.position.set(BOOK_W / 2, 0, -STACK_MAX_THICK / 2);
  rightStackMesh.receiveShadow = true;
  root.add(rightStackMesh);

  const leftPageFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
  });
  const leftStackGeo = new THREE.BoxGeometry(PAGE_W, PAGE_H, 1);
  const leftStackMesh = new THREE.Mesh(leftStackGeo, [
    paperEdgeMat,
    paperEdgeMat,
    paperEdgeMat,
    paperEdgeMat,
    leftPageFaceMat,
    paperEdgeMat,
  ]);
  leftStackMesh.position.set(-BOOK_W / 2, 0, -STACK_MAX_THICK / 2);
  leftStackMesh.receiveShadow = true;
  root.add(leftStackMesh);

  // 5. Segmented Turning Page Mesh
  const turnGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, SEG_X, SEG_Y);
  const posAttr = turnGeo.attributes.position;
  const baseU = new Float32Array(posAttr.count);
  const baseV = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    baseU[i] = (posAttr.getX(i) + PAGE_W / 2) / PAGE_W;
    baseV[i] = posAttr.getY(i) / PAGE_H;
  }

  const turnFrontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
    side: THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const turnBackMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
    side: THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const turnBackGeo = new THREE.BufferGeometry();
  turnBackGeo.setAttribute('position', turnGeo.attributes.position);
  const frontUv = turnGeo.attributes.uv;
  const backUvArray = new Float32Array(frontUv.count * 2);
  for (let i = 0; i < frontUv.count; i++) {
    backUvArray[i * 2] = 1 - frontUv.getX(i);
    backUvArray[i * 2 + 1] = frontUv.getY(i);
  }
  turnBackGeo.setAttribute('uv', new THREE.BufferAttribute(backUvArray, 2));
  const backNormAttr = new THREE.BufferAttribute(new Float32Array(posAttr.count * 3), 3);
  turnBackGeo.setAttribute('normal', backNormAttr);

  const frontIndex = turnGeo.getIndex()!;
  const backIndices = new Uint16Array(frontIndex.count);
  for (let i = 0; i < frontIndex.count; i += 3) {
    backIndices[i] = frontIndex.getX(i);
    backIndices[i + 1] = frontIndex.getX(i + 2);
    backIndices[i + 2] = frontIndex.getX(i + 1);
  }
  turnBackGeo.setIndex(new THREE.BufferAttribute(backIndices, 1));

  const turnGroup = new THREE.Group();
  const turnFrontMesh = new THREE.Mesh(turnGeo, turnFrontMat);
  const turnBackMesh = new THREE.Mesh(turnBackGeo, turnBackMat);
  turnFrontMesh.receiveShadow = true;
  turnFrontMesh.frustumCulled = false;
  turnBackMesh.receiveShadow = true;
  turnBackMesh.frustumCulled = false;
  turnGroup.add(turnFrontMesh);
  turnGroup.add(turnBackMesh);
  turnGroup.visible = false;
  root.add(turnGroup);

  // 6. Dynamic Cover & Page-Turn Cast Shadows
  const rightCoverShadowMat = new THREE.MeshBasicMaterial({
    map: coverShadowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const rightCoverShadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_H), rightCoverShadowMat);
  rightCoverShadowMesh.position.set(BOOK_W / 2, 0, 0.008);
  rightCoverShadowMesh.renderOrder = 1;
  root.add(rightCoverShadowMesh);

  const leftCoverShadowMat = new THREE.MeshBasicMaterial({
    map: coverShadowTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const leftCoverShadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_H), leftCoverShadowMat);
  leftCoverShadowMesh.position.set(-BOOK_W / 2, 0, 0.008);
  leftCoverShadowMesh.rotation.z = Math.PI;
  leftCoverShadowMesh.renderOrder = 1;
  root.add(leftCoverShadowMesh);

  const deformTurningPage = (progress: number) => {
    const p = Math.max(0, Math.min(1, progress));
    const theta = p * Math.PI;
    const sinTheta = Math.sin(theta);

    const rightTopZ = -STACK_MAX_THICK + rightStackMesh.scale.z;
    const leftTopZ = -STACK_MAX_THICK + leftStackMesh.scale.z;
    const sinStart = Math.max(-0.92, Math.min(0.92, (rightTopZ - SPIRAL_CENTER_Z) / SPIRAL_RADIUS));
    const sinEnd = Math.max(-0.92, Math.min(0.92, (leftTopZ - SPIRAL_CENTER_Z) / SPIRAL_RADIUS));
    const ringAngleStart = Math.asin(sinStart);
    const ringAngleEnd = Math.PI - Math.asin(sinEnd);

    const ringAngle = ringAngleStart + p * (ringAngleEnd - ringAngleStart);
    const holeX = Math.cos(ringAngle) * SPIRAL_RADIUS;
    const holeZ = SPIRAL_CENTER_Z + Math.sin(ringAngle) * SPIRAL_RADIUS + 0.004 + 0.004 * sinTheta;

    const startHoleX = Math.cos(ringAngleStart) * SPIRAL_RADIUS;
    const endHoleX = Math.abs(Math.cos(ringAngleEnd) * SPIRAL_RADIUS);
    const curHoleAbsX = startHoleX + (endHoleX - startHoleX) * p;
    const innerSpan = Math.max(0.02, curHoleAbsX - 0.01);
    const outerSpan = PAGE_W - innerSpan;

    for (let i = 0; i < posAttr.count; i++) {
      const u = baseU[i];
      const v = baseV[i];
      if (u <= U_HOLE) {
        const offsetFromHole = ((U_HOLE - u) / U_HOLE) * innerSpan;
        const x = holeX - Math.cos(theta) * offsetFromHole;
        const z = holeZ - Math.sin(theta) * offsetFromHole;
        posAttr.setXYZ(i, x, v * PAGE_H, z);
      } else {
        const uBody = (u - U_HOLE) / (1 - U_HOLE);
        const distFromHole = uBody * outerSpan;
        const uEase = uBody * uBody;
        const bendEnv = sinTheta * (0.45 + 0.55 * sinTheta);
        const velBoost = Math.min(0.28, Math.abs(state.turnVelocity) * 0.06);
        const cornerBias = -state.grabV * 2.0;
        const cornerLead = (v * cornerBias + 0.12) * (0.16 + velBoost) * bendEnv * uEase;
        const middleBillow = (1 - Math.abs(state.grabV) * 1.4) * Math.cos(v * Math.PI) * 0.07 * bendEnv * uEase;
        const curlDir = state.turnDirection === 1 ? -1 : 1;
        const curlLag = curlDir * bendEnv * ((0.46 + velBoost * 0.5) * uEase + 0.1 * uBody * uEase);
        const localTheta = Math.max(0, Math.min(Math.PI, theta + curlLag + cornerLead + middleBillow));
        const archZ =
          bendEnv *
          (0.28 + 0.04 * Math.cos(v * Math.PI)) *
          Math.sin(uBody * Math.PI * 0.92) *
          Math.min(1, uBody * 2.5);
        const x = holeX + Math.cos(localTheta) * distFromHole;
        const z = holeZ + Math.sin(localTheta) * distFromHole + archZ;
        posAttr.setXYZ(i, x, v * PAGE_H, z);
      }
    }
    posAttr.needsUpdate = true;
    turnGeo.computeVertexNormals();
    const frontNorm = turnGeo.attributes.normal;
    for (let i = 0; i < frontNorm.count; i++) {
      backNormAttr.setXYZ(i, -frontNorm.getX(i), -frontNorm.getY(i), -frontNorm.getZ(i));
    }
    backNormAttr.needsUpdate = true;
  };

  let lastLeftPage = -1;
  let lastRightPage = -1;
  let dirty = true;

  const syncBookPages = (activeSpread: number, isOpen: boolean, closedSide: 'front' | 'back') => {
    const tRaw = state.turnDirection === 1 ? state.turnProgress : 1 - state.turnProgress;
    const tMove = tRaw * tRaw * (3 - 2 * tRaw);
    const visualSpread = !isOpen
      ? closedSide === 'back'
        ? totalSpreads - 1
        : 0
      : state.isTurning
        ? state.turnFromSpread + (state.turnToSpread - state.turnFromSpread) * tMove
        : activeSpread;
    const ratio = visualSpread / Math.max(1, totalSpreads - 1);

    const minSingleSheet = 0.006;
    const rightThick = minSingleSheet + (STACK_MAX_THICK - minSingleSheet) * (1 - ratio);
    const leftThick = minSingleSheet + (STACK_MAX_THICK - minSingleSheet) * ratio;

    rightStackMesh.scale.z = rightThick;
    rightStackMesh.position.z = -STACK_MAX_THICK + rightThick / 2;
    const activeRightSpread = state.isTurning
      ? state.turnDirection === 1
        ? state.turnToSpread
        : state.turnFromSpread
      : activeSpread;
    rightStackMesh.visible = (!isOpen && closedSide === 'front') || (isOpen && activeRightSpread < totalSpreads - 1);

    leftStackMesh.scale.z = leftThick;
    leftStackMesh.position.z = -STACK_MAX_THICK + leftThick / 2;
    const activeLeftSpread = state.isTurning
      ? state.turnDirection === 1
        ? state.turnFromSpread
        : state.turnToSpread
      : activeSpread;
    leftStackMesh.visible = (!isOpen && closedSide === 'back') || (isOpen && activeLeftSpread >= 1);

    page1Mesh.visible =
      (isOpen && activeLeftSpread === 0) || (!isOpen && closedSide === 'front' && state.coverAngle < -0.05);
    pageLastMesh.visible =
      (isOpen && activeRightSpread === totalSpreads - 1) ||
      (!isOpen && closedSide === 'back' && state.backCoverAngle > -Math.PI + 0.05);

    let leftPageNum = activeSpread * 2 + 1;
    let rightPageNum = activeSpread * 2 + 2;
    if (state.isTurning) {
      if (state.turnDirection === 1) {
        leftPageNum = state.turnFromSpread * 2 + 1;
        rightPageNum = state.turnToSpread * 2 + 2;
      } else {
        leftPageNum = state.turnToSpread * 2 + 1;
        rightPageNum = state.turnFromSpread * 2 + 2;
      }
    }

    if (lastLeftPage !== leftPageNum || lastRightPage !== rightPageNum || dirty) {
      const lTex = textures.pages[leftPageNum];
      const rTex = textures.pages[rightPageNum];
      if (lTex && leftPageFaceMat.map !== lTex) {
        const hadMap = leftPageFaceMat.map !== null;
        leftPageFaceMat.map = lTex;
        if (!hadMap) leftPageFaceMat.needsUpdate = true;
      }
      if (rTex && rightPageFaceMat.map !== rTex) {
        const hadMap = rightPageFaceMat.map !== null;
        rightPageFaceMat.map = rTex;
        if (!hadMap) rightPageFaceMat.needsUpdate = true;
      }
      lastLeftPage = leftPageNum;
      lastRightPage = rightPageNum;
      dirty = false;
    }
  };

  const assignTurnTextures = (fromSpread: number, toSpread: number, dir: 1 | -1) => {
    const frontPageNum = dir === 1 ? fromSpread * 2 + 2 : toSpread * 2 + 2;
    const backPageNum = dir === 1 ? toSpread * 2 + 1 : fromSpread * 2 + 1;
    const fTex = textures.pages[frontPageNum];
    const bTex = textures.pages[backPageNum];
    if (fTex && turnFrontMat.map !== fTex) {
      const hadMap = turnFrontMat.map !== null;
      turnFrontMat.map = fTex;
      if (!hadMap) turnFrontMat.needsUpdate = true;
    }
    if (bTex && turnBackMat.map !== bTex) {
      const hadMap = turnBackMat.map !== null;
      turnBackMat.map = bTex;
      if (!hadMap) turnBackMat.needsUpdate = true;
    }
  };

  const updateTextures = (next: BookRigTextures) => {
    textures.frontCover.dispose();
    textures.backCover.dispose();
    textures.spine.dispose();
    Object.values(textures.pages).forEach((t) => t.dispose());
    textures.frontCover = next.frontCover;
    textures.backCover = next.backCover;
    textures.spine = next.spine;
    textures.pages = { ...next.pages };

    frontCoverFaceMat.map = textures.frontCover;
    frontCoverFaceMat.needsUpdate = true;
    backCoverFaceMat.map = textures.backCover;
    backCoverFaceMat.needsUpdate = true;
    frontInsidePageMat.map = textures.pages[1];
    frontInsidePageMat.needsUpdate = true;
    backInsidePageMat.map = textures.pages[pageCount];
    backInsidePageMat.needsUpdate = true;
    dirty = true;
  };

  const updatePageTexture = (pageNumber: number, tex: THREE.CanvasTexture) => {
    textures.pages[pageNumber]?.dispose();
    textures.pages[pageNumber] = tex;
    dirty = true;
  };

  const stepCoverAndShadows = (dt: number): number => {
    const coverStiff = 78;
    const coverDampCoef = 18.8;
    state.coverVelocity += (state.targetCoverAngle - state.coverAngle) * coverStiff * dt;
    state.coverVelocity *= Math.exp(-coverDampCoef * dt);
    state.coverAngle = Math.max(-Math.PI, Math.min(0, state.coverAngle + state.coverVelocity * dt));
    if (Math.abs(state.targetCoverAngle - state.coverAngle) < 0.001 && Math.abs(state.coverVelocity) < 0.005) {
      state.coverAngle = state.targetCoverAngle;
      state.coverVelocity = 0;
    }

    state.backCoverVelocity += (state.targetBackCoverAngle - state.backCoverAngle) * coverStiff * dt;
    state.backCoverVelocity *= Math.exp(-coverDampCoef * dt);
    state.backCoverAngle = Math.max(-Math.PI, Math.min(0, state.backCoverAngle + state.backCoverVelocity * dt));
    if (
      Math.abs(state.targetBackCoverAngle - state.backCoverAngle) < 0.001 &&
      Math.abs(state.backCoverVelocity) < 0.005
    ) {
      state.backCoverAngle = state.targetBackCoverAngle;
      state.backCoverVelocity = 0;
    }

    const damp = 1 - Math.exp(-8.5 * dt);
    state.rotX += (state.targetRotX - state.rotX) * damp;
    state.rotY += (state.targetRotY - state.rotY) * damp;
    state.bookX += (state.targetBookX - state.bookX) * damp;

    frontCoverPivot.rotation.y = state.coverAngle;
    const openT = Math.min(1, Math.max(0, -state.coverAngle / Math.PI));
    const fcAngleStart = Math.asin((0.0285 - SPIRAL_CENTER_Z) / SPIRAL_RADIUS);
    const fcAngleEnd = Math.PI + Math.asin((STACK_MAX_THICK + COVER_THICK / 2 + SPIRAL_CENTER_Z) / SPIRAL_RADIUS);
    const fcRingAngle = fcAngleStart + openT * (fcAngleEnd - fcAngleStart);
    const fcTargetX = Math.cos(fcRingAngle) * SPIRAL_RADIUS;
    const fcTargetZ = SPIRAL_CENTER_Z + Math.sin(fcRingAngle) * SPIRAL_RADIUS;
    const fcHoleLocalX = 0.1331;
    const fcHoleLocalZ = COVER_THICK / 2;
    const fcRotHoleX = fcHoleLocalX * Math.cos(state.coverAngle) + fcHoleLocalZ * Math.sin(state.coverAngle);
    const fcRotHoleZ = -fcHoleLocalX * Math.sin(state.coverAngle) + fcHoleLocalZ * Math.cos(state.coverAngle);
    frontCoverPivot.position.x = fcTargetX - fcRotHoleX;
    frontCoverPivot.position.z = fcTargetZ - fcRotHoleZ;
    page1Mesh.position.z = -0.004;

    backCoverPivot.rotation.y = state.backCoverAngle;
    const backCloseT = Math.min(1, Math.max(0, -state.backCoverAngle / Math.PI));
    const bcAngleStart = -Math.asin((STACK_MAX_THICK + COVER_THICK / 2 + SPIRAL_CENTER_Z) / SPIRAL_RADIUS);
    const bcAngleEnd = Math.PI - Math.asin((0.049 - SPIRAL_CENTER_Z) / SPIRAL_RADIUS);
    const bcRingAngle = bcAngleStart + backCloseT * (bcAngleEnd - bcAngleStart);
    const bcTargetX = Math.cos(bcRingAngle) * SPIRAL_RADIUS;
    const bcTargetZ = SPIRAL_CENTER_Z + Math.sin(bcRingAngle) * SPIRAL_RADIUS;
    const bcHoleLocalX = 0.1331;
    const bcHoleLocalZ = -COVER_THICK / 2 - (COVER_THICK / 2) * backCloseT;
    const bcRotHoleX = bcHoleLocalX * Math.cos(state.backCoverAngle) + bcHoleLocalZ * Math.sin(state.backCoverAngle);
    const bcRotHoleZ = -bcHoleLocalX * Math.sin(state.backCoverAngle) + bcHoleLocalZ * Math.cos(state.backCoverAngle);
    backCoverPivot.position.x = bcTargetX - bcRotHoleX;
    backCoverPivot.position.z = bcTargetZ - bcRotHoleZ;
    pageLastMesh.position.z = 0.002;

    let finalRightTarget = Math.sin(openT * Math.PI) * (1 - openT * 0.45) * 0.42;
    let finalLeftTarget = Math.sin(backCloseT * Math.PI) * (0.55 + backCloseT * 0.45) * 0.42;
    if (state.isTurning) {
      const pTurn = state.turnProgress;
      const turnArc = Math.pow(Math.sin(Math.min(1, Math.max(0, pTurn)) * Math.PI), 1.6);
      finalRightTarget = Math.max(finalRightTarget, turnArc * (1 - pTurn) * 0.28);
      finalLeftTarget = Math.max(finalLeftTarget, turnArc * pTurn * 0.28);
    }
    const shadowDamp = 1 - Math.exp(-12 * dt);
    rightCoverShadowMat.opacity += (finalRightTarget - rightCoverShadowMat.opacity) * shadowDamp;
    rightCoverShadowMesh.visible = rightCoverShadowMat.opacity > 0.003;
    leftCoverShadowMat.opacity += (finalLeftTarget - leftCoverShadowMat.opacity) * shadowDamp;
    leftCoverShadowMesh.visible = leftCoverShadowMat.opacity > 0.003;

    root.rotation.x = state.rotX;
    root.rotation.y = state.rotY;
    root.position.x = state.bookX;

    return Math.max(Math.sin(openT * Math.PI), Math.sin(backCloseT * Math.PI));
  };

  const dispose = () => {
    turnGeo.dispose();
    turnBackGeo.dispose();
    page1Geo.dispose();
    pageLastGeo.dispose();
    backCoverGeo.dispose();
    frontCoverGeo.dispose();
    rightStackGeo.dispose();
    leftStackGeo.dispose();
    spiralGeo.dispose();
    rightCoverShadowMesh.geometry.dispose();
    leftCoverShadowMesh.geometry.dispose();
    [
      darkClothMat,
      endpaperMat,
      paperEdgeMat,
      frontCoverFaceMat,
      frontInsidePageMat,
      backCoverFaceMat,
      backInsidePageMat,
      rightPageFaceMat,
      leftPageFaceMat,
      turnFrontMat,
      turnBackMat,
      spiralMat,
      rightCoverShadowMat,
      leftCoverShadowMat,
    ].forEach((m) => m.dispose());
    textures.frontCover.dispose();
    textures.backCover.dispose();
    textures.spine.dispose();
    Object.values(textures.pages).forEach((t) => t.dispose());
  };

  return {
    variant,
    pageCount,
    totalSpreads,
    root,
    frontCoverPivot,
    backCoverPivot,
    frontCoverMesh,
    backCoverMesh,
    page1Mesh,
    pageLastMesh,
    rightStackMesh,
    leftStackMesh,
    spiralGroup,
    turnGroup,
    rightCoverShadowMesh,
    leftCoverShadowMesh,
    hitTargets: [frontCoverMesh, page1Mesh, backCoverMesh, pageLastMesh, rightStackMesh, leftStackMesh, spiralGroup],
    state,
    textures,
    deformTurningPage,
    syncBookPages,
    assignTurnTextures,
    updateTextures,
    updatePageTexture,
    stepCoverAndShadows,
    dispose,
  };
}
