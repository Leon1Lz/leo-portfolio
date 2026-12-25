/**
 * Unified Three.js World, PBR RoomEnvironment, Bounded Kingdom Orbit/Pan/Zoom,
 * Cinematic Fade-Veil Transitions, Raycasting & GSAP Camera Controller (Phase A).
 *
 * Keeps ONLY the currently active 3D environment mounted, disposes unused scenes
 * and cloned textures cleanly, and suspends completely when the preserved 3D Hall
 * of Credentials is open or when the browser tab is hidden.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { DESTINATIONS, getDestinationById } from '../navigation/destinations.js';

const ENVIRONMENT_LOADERS = {
  throne: () => import('../environments/throneRoom.js').then((m) => m.createThroneRoom),
  kingdom: () => import('../environments/kingdom.js').then((m) => m.createKingdomOverworld),
  archives: () => import('../environments/royalArchives.js').then((m) => m.createRoyalArchives),
  armory: () => import('../environments/armory.js').then((m) => m.createArmory),
  kingdoms: () => import('../environments/kingdoms.js').then((m) => m.createKingdomsView),
  academy: () => import('../environments/royalAcademy.js').then((m) => m.createRoyalAcademy),
  record: () => import('../environments/royalRecord.js').then((m) => m.createRoyalRecord),
  raven: () => import('../environments/ravenChamber.js').then((m) => m.createRavenChamber)
};

// Bounded Kingdom Camera Limits (keeps the 3D valley framed cleanly at all times)
const KINGDOM_CENTER = new THREE.Vector3(0, 2.4, -7.2);
const ORBIT_DEFAULTS = { yaw: 0, pitch: 0.42, dist: 28.8, panX: 0, panZ: 0 };
const ORBIT_LIMITS = {
  minYaw: -0.58,
  maxYaw: 0.58,
  minPitch: 0.28,
  maxPitch: 0.72,
  minDist: 18.5,
  maxDist: 32.0,
  maxPanX: 6.5,
  minPanZ: -4.5,
  maxPanZ: 5.5
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function createRealmWorld({
  canvasHost,
  markersHost,
  transitionVeil,
  onSelectDestination,
  onHoverDestination,
  onLoadingState
}) {
  const isMobile = window.matchMedia('(max-width: 820px)').matches;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener?.('change', (e) => {
    reducedMotion = e.matches;
  });

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    return {
      supported: false,
      async mountView() {},
      async enterKingdom() {},
      async flyToDestination() {},
      playIntroFlight() {},
      selectArmoryWeapon() {},
      dragArmory() {},
      setArmoryDragging() {},
      setFocusedDestination() {},
      resetKingdomCamera() {},
      setSuspended() {},
      getActiveView: () => 'fallback'
    };
  }

  const maxDpr = isMobile ? 1.15 : 1.35;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  // Desktop-only soft shadows for dramatic throne/castle/armory depth (off on mobile for 60 FPS)
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let viewW = Math.max(1, window.innerWidth);
  let viewH = Math.max(1, window.innerHeight);
  renderer.setSize(viewW, viewH, false);
  renderer.domElement.className = 'realm-webgl-canvas';
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090b10);
  scene.fog = new THREE.FogExp2(0x090b10, 0.04);

  // PMREMGenerator + RoomEnvironment for crisp PBR metallic reflections on forged steel & Royal Gold
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = isMobile ? 0.48 : 0.62;
    roomEnv.dispose();
    pmrem.dispose();
  } catch {
    // Graceful fallback if PMREM isn't supported on a minimal GPU driver
  }

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 165);
  const camBasePos = new THREE.Vector3(0, 3.65, 9.2);
  const camLookAt = new THREE.Vector3(0, 3.0, -0.55);
  camera.position.copy(camBasePos);
  camera.lookAt(camLookAt);

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(-9, -9);
  const parallaxTarget = { x: 0, y: 0 };
  const parallaxCurrent = { x: 0, y: 0 };
  const projVec = new THREE.Vector3();

  // Kingdom Bounded Orbit/Pan/Zoom + Hover Camera Preview state
  const orbitTarget = { ...ORBIT_DEFAULTS };
  const orbitCurrent = { ...ORBIT_DEFAULTS };
  const previewLookCurrent = new THREE.Vector3(0, 0, 0);
  const previewLookTarget = new THREE.Vector3(0, 0, 0);

  let activeView = null;
  let activeEnv = null;
  let suspended = false;
  let isTransitioning = false;
  let transitionToken = 0;
  let hoveredDestId = null;
  let keyboardDestId = null;

  // Pointer drag state (Kingdom orbit/pan OR Armory weapon rotation)
  let pointerMode = null; // null | 'armory' | 'kingdom-orbit' | 'kingdom-pan'
  let isDraggingExternal = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let didDragPastThreshold = false;

  // Pre-build accessible 2D projected floating markers for all 7 Kingdom castles
  const markerEls = new Map();
  if (markersHost) {
    markersHost.innerHTML = '';
    DESTINATIONS.forEach((dest) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kingdom-marker';
      btn.dataset.dest = dest.id;
      btn.setAttribute('aria-label', `Visit ${dest.title} (${dest.shortcut}) — ${dest.subtitle}`);
      btn.innerHTML = `
        <span class="km-num">${dest.shortcut}</span>
        <span class="km-text">
          <span class="km-title">${dest.title}</span>
          <span class="km-sub">${dest.navLabel}</span>
        </span>
      `;
      btn.addEventListener('mouseenter', () => {
        if (activeView === 'kingdom' && !isTransitioning) {
          setHighlight(dest.id, { source: 'hover' });
        }
      });
      btn.addEventListener('mouseleave', () => {
        if (activeView === 'kingdom' && !isTransitioning) {
          setHighlight(keyboardDestId, { source: 'hover-leave' });
        }
      });
      btn.addEventListener('click', () => {
        onSelectDestination?.(dest.id);
      });
      markersHost.appendChild(btn);
      markerEls.set(dest.id, btn);
    });
  }

  function getActiveHighlightId() {
    return hoveredDestId || keyboardDestId;
  }

  function updatePreviewBias(destId) {
    const dest = destId ? getDestinationById(destId) : null;
    if (!dest) {
      previewLookTarget.set(0, 0, 0);
      return;
    }
    const [wx, , wz] = dest.worldPos;
    previewLookTarget.set(
      (wx - KINGDOM_CENTER.x) * 0.24,
      0.45,
      (wz - KINGDOM_CENTER.z) * 0.22
    );
  }

  function setHighlight(destId, { source = 'hover' } = {}) {
    const prev = getActiveHighlightId();
    if (source === 'keyboard') {
      keyboardDestId = destId;
      hoveredDestId = null;
    } else if (source === 'hover') {
      hoveredDestId = destId;
    } else if (source === 'hover-leave') {
      hoveredDestId = null;
    }
    const next = getActiveHighlightId();
    activeEnv?.setHovered?.(next);
    updatePreviewBias(next);
    if (next !== prev) {
      onHoverDestination?.(next, { source });
    }
  }

  function setFocusedDestination(destId) {
    setHighlight(destId, { source: 'keyboard' });
  }

  function showMarkers(show) {
    if (!markersHost) return;
    const hideForCompactPhone = window.innerWidth <= 480;
    const visible = Boolean(show) && !hideForCompactPhone;
    markersHost.hidden = !visible;
    markersHost.classList.toggle('is-visible', visible);
    markersHost.setAttribute('aria-hidden', String(!visible));
  }

  // Computes projected 2D screen positions + light vertical de-overlap pass so badges never stack
  function updateMarkersProjection() {
    if (activeView !== 'kingdom' || !markersHost || markersHost.hidden) return;
    const w = viewW;
    const h = viewH;
    const activeId = getActiveHighlightId();
    const placed = [];

    DESTINATIONS.forEach((dest) => {
      const el = markerEls.get(dest.id);
      if (!el) return;
      const [wx, wy, wz] = dest.worldPos;
      projVec.set(wx, wy + (dest.id === 'kingdoms' ? 8.3 : 7.0), wz);
      projVec.project(camera);
      const visible = projVec.z < 1 && projVec.z > -1;
      if (!visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }
      let sx = clamp((projVec.x * 0.5 + 0.5) * w, 86, w - 86);
      let sy = clamp((-projVec.y * 0.5 + 0.5) * h, 118, h - 118);

      // Lightweight vertical repulsion if two badges overlap
      for (const other of placed) {
        if (Math.abs(sx - other.sx) < 138 && Math.abs(sy - other.sy) < 42) {
          sy = clamp(sy - 44, 112, h - 118);
        }
      }
      placed.push({ sx, sy });

      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.classList.toggle('is-hovered', activeId === dest.id);
    });
  }

  function computeKingdomPoseFromOrbit(o, outPos, outLook) {
    const cx = KINGDOM_CENTER.x + o.panX + previewLookCurrent.x;
    const cy = KINGDOM_CENTER.y + previewLookCurrent.y;
    const cz = KINGDOM_CENTER.z + o.panZ + previewLookCurrent.z;
    const horiz = Math.cos(o.pitch) * o.dist;
    outLook.set(cx, cy, cz);
    outPos.set(
      cx + Math.sin(o.yaw) * horiz,
      cy + Math.sin(o.pitch) * o.dist,
      cz + Math.cos(o.yaw) * horiz
    );
  }

  function resetKingdomCamera({ immediate = false } = {}) {
    Object.assign(orbitTarget, ORBIT_DEFAULTS);
    if (immediate || reducedMotion) {
      Object.assign(orbitCurrent, ORBIT_DEFAULTS);
      previewLookTarget.set(0, 0, 0);
      previewLookCurrent.set(0, 0, 0);
    }
  }

  function fadeVeil(opaque) {
    if (!transitionVeil || reducedMotion) return Promise.resolve();
    gsap.killTweensOf(transitionVeil);
    return new Promise((resolve) => {
      transitionVeil.classList.toggle('is-active', opaque);
      gsap.to(transitionVeil, {
        opacity: opaque ? 1 : 0,
        duration: opaque ? 0.14 : 0.22,
        ease: opaque ? 'power2.in' : 'power2.out',
        onComplete: resolve
      });
    });
  }

  function animateCamera(toPos, toLook, duration = 1.05, ease = 'power3.inOut') {
    gsap.killTweensOf(camBasePos);
    gsap.killTweensOf(camLookAt);
    if (reducedMotion || duration <= 0) {
      camBasePos.set(toPos[0], toPos[1], toPos[2]);
      camLookAt.set(toLook[0], toLook[1], toLook[2]);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      gsap.to(camBasePos, { x: toPos[0], y: toPos[1], z: toPos[2], duration, ease });
      gsap.to(camLookAt, { x: toLook[0], y: toLook[1], z: toLook[2], duration, ease, onComplete: resolve });
    });
  }

  async function swapEnvironment(viewKey, { startFromIntro = false } = {}) {
    const loader = ENVIRONMENT_LOADERS[viewKey];
    if (!loader) return;

    if (activeView === viewKey && activeEnv) {
      const camCfg = startFromIntro && activeEnv.introStartCam ? activeEnv.introStartCam : activeEnv.defaultCam;
      camBasePos.set(...camCfg.pos);
      camLookAt.set(...camCfg.lookAt);
      showMarkers(viewKey === 'kingdom');
      canvasHost.classList.toggle('is-armory', viewKey === 'armory');
      canvasHost.classList.toggle('is-kingdom', viewKey === 'kingdom');
      return;
    }

    const label = viewKey === 'kingdom'
      ? 'Entering the Royal Kingdom…'
      : `Loading ${getDestinationById(viewKey)?.title || 'Throne Room'}…`;
    onLoadingState?.(true, label, 22);

    const factory = await loader();
    onLoadingState?.(true, label, 64);

    if (activeEnv) {
      scene.remove(activeEnv.root);
      activeEnv.dispose?.();
      activeEnv = null;
    }

    const built = factory({ isMobile });
    activeEnv = built;
    activeView = viewKey;
    scene.add(built.root);

    const fogColor = built.fogColor ?? 0x090b10;
    scene.background = new THREE.Color(fogColor);
    scene.fog = new THREE.FogExp2(fogColor, built.fogDensity ?? 0.04);

    const camCfg = startFromIntro && built.introStartCam ? built.introStartCam : built.defaultCam;
    camBasePos.set(...camCfg.pos);
    camLookAt.set(...camCfg.lookAt);

    onLoadingState?.(true, label, 92);
    showMarkers(viewKey === 'kingdom');
    canvasHost.classList.toggle('is-armory', viewKey === 'armory');
    canvasHost.classList.toggle('is-kingdom', viewKey === 'kingdom');
    onLoadingState?.(false, '', 100);
  }

  async function mountView(viewKey, options = {}) {
    const myToken = ++transitionToken;
    gsap.killTweensOf(camBasePos);
    gsap.killTweensOf(camLookAt);
    isTransitioning = true;
    suspended = false;
    hoveredDestId = null;
    keyboardDestId = null;
    previewLookTarget.set(0, 0, 0);
    previewLookCurrent.set(0, 0, 0);

    try {
      const useVeil = activeEnv !== null && activeView !== viewKey;
      if (useVeil) {
        await fadeVeil(true);
        if (myToken !== transitionToken) return;
      }
      await swapEnvironment(viewKey, options);
      if (myToken !== transitionToken) return;
      if (useVeil) await fadeVeil(false);
    } finally {
      if (myToken === transitionToken) isTransitioning = false;
    }
  }

  function playIntroFlight(duration = 2.0) {
    if (!activeEnv || activeView !== 'throne') return Promise.resolve();
    const { pos, lookAt } = activeEnv.defaultCam;
    return animateCamera(pos, lookAt, duration, 'power3.out');
  }

  async function enterKingdom({ fromDestination = null, skipThroneSwoop = false } = {}) {
    const myToken = ++transitionToken;
    gsap.killTweensOf(camBasePos);
    gsap.killTweensOf(camLookAt);
    isTransitioning = true;
    suspended = false;
    resetKingdomCamera({ immediate: true });

    try {
      const hadExistingScene = activeEnv !== null;
      if (activeView === 'throne' && !skipThroneSwoop && !reducedMotion) {
        await animateCamera([0, 4.4, 3.2], [0, 3.6, -6.5], 0.52, 'power2.in');
        if (myToken !== transitionToken) return;
      }

      if (hadExistingScene) {
        await fadeVeil(true);
        if (myToken !== transitionToken) return;
      }

      await swapEnvironment('kingdom');
      if (myToken !== transitionToken) return;

      // Proper bidirectional return animation pulling out smoothly from the exited castle!
      const exitedDest = fromDestination ? getDestinationById(fromDestination) : null;
      const targetPos = new THREE.Vector3();
      const targetLook = new THREE.Vector3();
      computeKingdomPoseFromOrbit(ORBIT_DEFAULTS, targetPos, targetLook);

      if (!reducedMotion) {
        if (exitedDest) {
          camBasePos.set(...exitedDest.returnCam);
          camLookAt.set(...exitedDest.lookAt);
          activeEnv?.setHovered?.(exitedDest.id);
        } else {
          camBasePos.set(0, 19.5, 26.5);
          camLookAt.set(0, 1.8, -7.8);
        }
        // Render one positioned frame behind veil before lifting veil (zero 1-frame jump!)
        camera.position.copy(camBasePos);
        camera.lookAt(camLookAt);
        renderer.render(scene, camera);

        showMarkers(false);
        const glidePromise = animateCamera(
          [targetPos.x, targetPos.y, targetPos.z],
          [targetLook.x, targetLook.y, targetLook.z],
          exitedDest ? 0.72 : 0.8,
          'power3.out'
        );
        if (hadExistingScene) await fadeVeil(false);
        await glidePromise;
        if (myToken !== transitionToken) return;

        activeEnv?.setHovered?.(null);
        showMarkers(true);
      } else {
        camBasePos.copy(targetPos);
        camLookAt.copy(targetLook);
        if (hadExistingScene) await fadeVeil(false);
        showMarkers(true);
      }
    } finally {
      if (myToken === transitionToken) isTransitioning = false;
    }
  }

  async function flyToDestination(destId, { onSceneReady } = {}) {
    const dest = getDestinationById(destId);
    if (!dest) return;
    const myToken = ++transitionToken;
    gsap.killTweensOf(camBasePos);
    gsap.killTweensOf(camLookAt);
    isTransitioning = true;
    hoveredDestId = null;
    keyboardDestId = null;
    previewLookTarget.set(0, 0, 0);

    try {
      const hadExistingScene = activeEnv !== null;

      // If overlooking the Kingdom, smoothly glide toward the chosen castle first!
      if (activeView === 'kingdom' && !reducedMotion) {
        showMarkers(false);
        activeEnv?.setHovered?.(dest.id);
        await animateCamera(dest.approachCam, dest.lookAt, 0.56, 'power3.inOut');
        if (myToken !== transitionToken) return;
      }

      if (hadExistingScene) {
        await fadeVeil(true);
        if (myToken !== transitionToken) return;
      }

      // Hall of Credentials uses its own preserved dedicated WebGL corridor
      if (destId === 'credentials') {
        suspended = true;
        showMarkers(false);
        if (hadExistingScene) await fadeVeil(false);
        return;
      }

      suspended = false;
      await swapEnvironment(destId);
      if (myToken !== transitionToken) return;

      if (!reducedMotion && activeEnv?.defaultCam) {
        const d = activeEnv.defaultCam;
        camBasePos.set(d.pos[0], d.pos[1] + 0.55, d.pos[2] + 1.55);
        camLookAt.set(...d.lookAt);
        camera.position.copy(camBasePos);
        camera.lookAt(camLookAt);
        renderer.render(scene, camera);

        // Reveal UI panel immediately in parallel with the smooth camera settle!
        onSceneReady?.();
        const settlePromise = animateCamera(d.pos, d.lookAt, 0.55, 'power3.out');
        if (hadExistingScene) await fadeVeil(false);
        await settlePromise;
      } else {
        onSceneReady?.();
        if (hadExistingScene) await fadeVeil(false);
      }
    } finally {
      if (myToken === transitionToken) isTransitioning = false;
    }
  }

  function selectArmoryWeapon(key) {
    if (activeView === 'armory' && activeEnv?.selectWeapon) {
      activeEnv.selectWeapon(key);
    }
  }

  function dragArmory(dx, dy) {
    if (activeView === 'armory' && activeEnv?.onDragDelta) {
      activeEnv.onDragDelta(dx, dy);
    }
  }

  function setArmoryDragging(flag) {
    isDraggingExternal = Boolean(flag);
  }

  function setSuspended(flag) {
    suspended = Boolean(flag);
    if (suspended) showMarkers(false);
  }

  // Prevent context menu on Kingdom right-drag pan
  renderer.domElement.addEventListener('contextmenu', (e) => {
    if (activeView === 'kingdom') e.preventDefault();
  });

  // Pointer Down: start Kingdom drag-orbit/pan OR Armory weapon drag
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (suspended || isTransitioning) return;
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    didDragPastThreshold = false;

    if (activeView === 'armory') {
      pointerMode = 'armory';
      canvasHost.classList.add('is-dragging');
      return;
    }

    if (activeView === 'kingdom') {
      pointerMode = (e.button === 2 || e.shiftKey) ? 'kingdom-pan' : 'kingdom-orbit';
      return;
    }
  });

  // Pointer Move: Kingdom drag-orbit/pan, castle hover raycasting, parallax & Armory drag
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    parallaxTarget.x = nx;
    parallaxTarget.y = ny;
    pointerNDC.set(nx, ny);

    if (pointerMode) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      if (!didDragPastThreshold && Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) {
        didDragPastThreshold = true;
        canvasHost.classList.add('is-dragging');
      }

      if (pointerMode === 'armory' && activeView === 'armory' && activeEnv?.onDragDelta) {
        activeEnv.onDragDelta(dx, dy);
        return;
      }

      if (didDragPastThreshold && activeView === 'kingdom' && !isTransitioning) {
        if (pointerMode === 'kingdom-orbit') {
          orbitTarget.yaw = clamp(orbitTarget.yaw - dx * 0.0038, ORBIT_LIMITS.minYaw, ORBIT_LIMITS.maxYaw);
          orbitTarget.pitch = clamp(orbitTarget.pitch + dy * 0.0028, ORBIT_LIMITS.minPitch, ORBIT_LIMITS.maxPitch);
        } else if (pointerMode === 'kingdom-pan') {
          orbitTarget.panX = clamp(orbitTarget.panX - dx * 0.022, -ORBIT_LIMITS.maxPanX, ORBIT_LIMITS.maxPanX);
          orbitTarget.panZ = clamp(orbitTarget.panZ - dy * 0.022, ORBIT_LIMITS.minPanZ, ORBIT_LIMITS.maxPanZ);
        }
        return;
      }
    }

    // Castle Hover Raycasting in Kingdom Mode
    if (activeView === 'kingdom' && !suspended && !isTransitioning && activeEnv?.interactiveMeshes) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(activeEnv.interactiveMeshes, false);
      const hitId = hits.length ? hits[0].object.userData.destinationId : null;
      if (hitId !== hoveredDestId) {
        setHighlight(hitId, { source: hitId ? 'hover' : 'hover-leave' });
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    } else if (renderer.domElement.style.cursor === 'pointer' || renderer.domElement.style.cursor === 'grab') {
      renderer.domElement.style.cursor = 'default';
    }
  }, { passive: true });

  // Pointer Up: complete drag OR trigger castle click if movement was < 6px
  window.addEventListener('pointerup', (e) => {
    const mode = pointerMode;
    const dragged = didDragPastThreshold;
    pointerMode = null;
    didDragPastThreshold = false;
    canvasHost.classList.remove('is-dragging');

    if (mode && mode.startsWith('kingdom') && !dragged && activeView === 'kingdom' && !suspended && !isTransitioning && activeEnv?.interactiveMeshes) {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera({ x: nx, y: ny }, camera);
      const hits = raycaster.intersectObjects(activeEnv.interactiveMeshes, false);
      if (hits.length) {
        const destId = hits[0].object.userData.destinationId;
        if (destId) onSelectDestination?.(destId);
      }
    }
  });

  // Double-click empty Kingdom sky/ground smoothly re-centers view
  renderer.domElement.addEventListener('dblclick', () => {
    if (activeView === 'kingdom' && !isTransitioning) {
      resetKingdomCamera();
    }
  });

  // Controlled Kingdom Zoom on Wheel + Armory Scroll Forward
  renderer.domElement.addEventListener('wheel', (e) => {
    if (suspended || isTransitioning) return;
    if (activeView === 'kingdom') {
      e.preventDefault();
      orbitTarget.dist = clamp(orbitTarget.dist + e.deltaY * 0.012, ORBIT_LIMITS.minDist, ORBIT_LIMITS.maxDist);
      return;
    }
    if (activeView === 'armory') {
      const scroller = document.getElementById('chamber-scroll');
      if (scroller) scroller.scrollTop += e.deltaY;
    }
  }, { passive: false });

  function onResize() {
    viewW = Math.max(1, window.innerWidth);
    viewH = Math.max(1, window.innerHeight);
    camera.aspect = viewW / viewH;
    camera.fov = viewW < viewH ? 58 : 46;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(viewW, viewH, false);
    if (activeView === 'kingdom' && !isTransitioning && !suspended) {
      showMarkers(true);
    }
  }
  window.addEventListener('resize', onResize);
  onResize();

  // Main Animation Loop (100% dt-independent exponential damping for butter-smooth 60–144Hz)
  let prevTime = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    if (suspended || document.hidden || !activeEnv) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;
    const t = now * 0.001;

    if (activeView === 'kingdom' && !isTransitioning) {
      const damp = reducedMotion ? 1 : 1 - Math.exp(-dt * 8.5);
      orbitCurrent.yaw += (orbitTarget.yaw - orbitCurrent.yaw) * damp;
      orbitCurrent.pitch += (orbitTarget.pitch - orbitCurrent.pitch) * damp;
      orbitCurrent.dist += (orbitTarget.dist - orbitCurrent.dist) * damp;
      orbitCurrent.panX += (orbitTarget.panX - orbitCurrent.panX) * damp;
      orbitCurrent.panZ += (orbitTarget.panZ - orbitCurrent.panZ) * damp;
      previewLookCurrent.lerp(previewLookTarget, damp * 0.85);

      computeKingdomPoseFromOrbit(orbitCurrent, camBasePos, camLookAt);
    }

    if (!reducedMotion && !isTransitioning) {
      const pDamp = 1 - Math.exp(-dt * 4.2);
      parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * pDamp;
      parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * pDamp;
      const pxScale = activeView === 'kingdom' ? 0.55 : 0.36;
      const pyScale = activeView === 'kingdom' ? 0.28 : 0.18;
      camera.position.set(
        camBasePos.x + parallaxCurrent.x * pxScale,
        camBasePos.y + parallaxCurrent.y * pyScale + Math.sin(t * 0.45) * 0.04,
        camBasePos.z
      );
    } else {
      camera.position.copy(camBasePos);
    }
    camera.lookAt(camLookAt);

    activeEnv.update?.(dt, t, reducedMotion, pointerMode === 'armory' || isDraggingExternal);
    renderer.render(scene, camera);
    updateMarkersProjection();
  }
  requestAnimationFrame(tick);

  return {
    supported: true,
    mountView,
    playIntroFlight,
    enterKingdom,
    flyToDestination,
    selectArmoryWeapon,
    dragArmory,
    setArmoryDragging,
    setFocusedDestination,
    resetKingdomCamera,
    setSuspended,
    getActiveView: () => activeView
  };
}
