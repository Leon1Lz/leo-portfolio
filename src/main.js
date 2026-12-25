/**
 * LEO — THE DEVELOPER'S REALM 3.0 (Main Application Orchestrator — Phase A)
 * Unites:
 *   - Iron Throne 3D Room + Cinematic GSAP Opening
 *   - Guided 3D Medieval Kingdom Overworld (Orbit/Pan/Zoom, Keyboard & 1–7 Shortcuts, Mobile Dock)
 *   - 6 Lazy-Loaded 3D Destination Chambers + Clean Accessible UI Overlays
 *   - Lazy-Initialized Preserved 3D Hall of Credentials (zero second WebGL context on startup!)
 *   - Proper Browser Back/Forward History (pushState/popstate) & Persisted Ambient Audio
 */

import { createRealmWorld } from './scene/world.js';
import { createAmbientAudio } from './audio/ambientAudio.js';
import { createIntroController } from './components/loadingScreen.js';
import { createNavbar } from './components/navbar.js';
import { createPanelsController } from './components/panels.js';
import { DESTINATIONS, getDestinationById, getDestinationByShortcut } from './navigation/destinations.js';

function bootRealm() {
  window.__LEO_REALM_BOOTED = true;

  const canvasHost = document.getElementById('realm-canvas-host');
  const markersHost = document.getElementById('kingdom-markers');
  const transitionVeil = document.getElementById('scene-transition-veil');
  const heroOverlay = document.getElementById('hero-overlay');
  const kingdomHud = document.getElementById('kingdom-hud');
  const kingdomHoverHint = document.getElementById('kingdom-hover-hint');
  const mobileDockEl = document.getElementById('kingdom-mobile-dock');
  const fallbackMapEl = document.getElementById('fallback-kingdom-map');
  const loaderPill = document.getElementById('realm-loader-pill');
  const loaderText = document.getElementById('realm-loader-text');
  const loaderFill = document.getElementById('realm-loader-fill');
  const loaderPct = document.getElementById('realm-loader-pct');
  const toastEl = document.getElementById('spatial-toast');

  const btnEnterRealm = document.getElementById('btn-enter-realm');
  const btnExploreWork = document.getElementById('btn-explore-work');
  const btnReplayIntro = document.getElementById('btn-replay-intro');
  const btnReturnThrone = document.getElementById('btn-return-throne');
  const btnResetKingdomCam = document.getElementById('kingdom-reset-cam');

  let currentView = 'throne'; // 'throne' | 'kingdom' | destination id
  let lastDestinationId = null;
  let selectedKingdomIdx = -1;
  let lastHoverChimeAt = 0;
  let navSeq = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  function setLoadingState(visible, label = '', pct = null) {
    if (!loaderPill) return;
    if (loaderText && label) loaderText.textContent = label;
    if (loaderFill) {
      if (typeof pct === 'number') {
        const clamped = Math.max(0, Math.min(100, Math.round(pct)));
        loaderFill.style.width = `${clamped}%`;
        if (loaderPct) {
          loaderPct.hidden = false;
          loaderPct.textContent = `${clamped}%`;
        }
      } else {
        loaderFill.style.width = '40%';
        if (loaderPct) loaderPct.hidden = true;
      }
    }
    loaderPill.classList.toggle('is-visible', Boolean(visible));
    loaderPill.setAttribute('aria-hidden', String(!visible));
  }

  let hall = null;
  let hallLoadPromise = null;
  let navbar = null;
  let panels = null;
  let world = null;
  let intro = null;

  const ambientAudio = createAmbientAudio({
    onStateChange: () => navbar?.syncAudio?.()
  });

  // Lazy-initialize the preserved 3D Hall of Credentials ONLY on first visit (zero startup overhead!)
  async function ensureHallLoaded() {
    if (hall) return hall;
    if (!hallLoadPromise) {
      setLoadingState(true, 'Opening Hall of Credentials…', 25);
      hallLoadPromise = import('./environments/hallOfCredentials.js')
        .then(({ createHallOfCredentials }) => {
          setLoadingState(true, 'Preparing 17 Exhibition Plates…', 75);
          hall = createHallOfCredentials({
            onBackToKingdom: () => navigateTo('kingdom'),
            onShowToast: showToast,
            onPlayChime: (t) => ambientAudio.playChime(t)
          });
          setLoadingState(false, '', 100);
          return hall;
        })
        .catch((err) => {
          hallLoadPromise = null;
          setLoadingState(false, '', 0);
          throw err;
        });
    }
    return hallLoadPromise;
  }

  function setHeroVisible(show) {
    if (!heroOverlay) return;
    heroOverlay.hidden = !show;
    heroOverlay.classList.toggle('is-visible', show);
  }

  function setKingdomHudVisible(show) {
    if (!kingdomHud) return;
    kingdomHud.hidden = !show;
    kingdomHud.classList.toggle('is-visible', show);
    if (fallbackMapEl && !world?.supported) {
      fallbackMapEl.hidden = !show;
    }
  }

  function syncMobileDockHighlight(destId) {
    if (!mobileDockEl) return;
    mobileDockEl.querySelectorAll('[data-dock-dest]').forEach((btn) => {
      const active = btn.dataset.dockDest === destId;
      btn.classList.toggle('is-highlighted', active);
    });
  }

  function normalizeTarget(target) {
    if (!target) return 'throne';
    return (
      {
        home: 'throne',
        throne: 'throne',
        kingdom: 'kingdom',
        about: 'archives',
        archives: 'archives',
        skills: 'armory',
        armory: 'armory',
        projects: 'kingdoms',
        kingdoms: 'kingdoms',
        credentials: 'credentials',
        education: 'academy',
        academy: 'academy',
        resume: 'record',
        record: 'record',
        contact: 'raven',
        raven: 'raven'
      }[String(target).toLowerCase()] || 'kingdom'
    );
  }

  async function navigateTo(target, { fromHistory = false } = {}) {
    if (!target) return;
    const normalized = normalizeTarget(target);

    if (normalized === currentView && normalized !== 'throne') {
      panels?.closeModals();
      return;
    }

    const prevView = currentView;
    const mySeq = ++navSeq;
    intro?.cancel?.();

    if (getDestinationById(prevView)) {
      lastDestinationId = prevView;
    }

    // Close existing overlays cleanly
    if (prevView === 'credentials') {
      hall?.setActive(false);
    }
    panels?.closeChamber();
    setHeroVisible(false);
    setKingdomHudVisible(false);

    currentView = normalized;
    navbar?.setActive(normalized);

    // Proper browser Back / Forward history entries (pushState on user nav, no duplicate push on popstate)
    const targetHash = normalized === 'throne' ? '#home' : `#${normalized}`;
    if (!fromHistory && window.location.hash !== targetHash) {
      window.history.pushState({ view: normalized }, '', targetHash);
    }

    if (normalized === 'throne') {
      selectedKingdomIdx = -1;
      world?.setSuspended(false);
      await world?.mountView('throne');
      if (mySeq !== navSeq) return;
      setHeroVisible(true);
      ambientAudio.playChime('arrive');
      return;
    }

    if (normalized === 'kingdom') {
      selectedKingdomIdx = -1;
      syncMobileDockHighlight(null);
      world?.setSuspended(false);
      const exitedDest = getDestinationById(prevView) ? prevView : null;
      await world?.enterKingdom({
        fromDestination: exitedDest,
        skipThroneSwoop: prevView !== 'throne'
      });
      if (mySeq !== navSeq) return;
      setKingdomHudVisible(true);
      ambientAudio.playChime('arrive');
      return;
    }

    // Destination chamber or lazy-initialized preserved 3D Hall of Credentials
    // Opens the chamber UI immediately as the scene settles (zero 1.3s empty wait!)
    if (normalized === 'credentials') {
      await world?.flyToDestination(normalized);
      if (mySeq !== navSeq) return;
      world?.setSuspended(true);
      const loadedHall = await ensureHallLoaded();
      if (mySeq !== navSeq) return;
      loadedHall?.setActive(true);
      ambientAudio.playChime('arrive');
      return;
    }

    await world?.flyToDestination(normalized, {
      onSceneReady: () => {
        if (mySeq !== navSeq) return;
        panels?.openChamber(normalized);
        ambientAudio.playChime('arrive');
      }
    });
  }

  world = createRealmWorld({
    canvasHost,
    markersHost,
    transitionVeil,
    onSelectDestination: (destId) => navigateTo(destId),
    onHoverDestination: (destId) => {
      syncMobileDockHighlight(destId);
      if (destId) {
        const now = performance.now();
        if (now - lastHoverChimeAt > 180) {
          lastHoverChimeAt = now;
          ambientAudio.playChime('hover');
        }
      }
      if (!kingdomHoverHint) return;
      const dest = destId ? getDestinationById(destId) : null;
      kingdomHoverHint.textContent = dest
        ? `[${dest.shortcut}] ${dest.title} — ${dest.subtitle} (Click or Press Enter)`
        : 'Drag to orbit · Scroll to zoom · Arrows / 1–7 to select a castle';
    },
    onLoadingState: setLoadingState
  });

  // Compact Touch-Accessible Mobile Kingdom Destination Dock (shown cleanly on screens <= 480px)
  if (mobileDockEl) {
    mobileDockEl.innerHTML = DESTINATIONS.map(
      (d) => `
      <button type="button" class="dock-btn" data-dock-dest="${d.id}" aria-label="Visit ${d.title} (${d.navLabel})">
        <span class="dock-btn__num">${d.shortcut}</span>
        <span class="dock-btn__label">${d.navLabel}</span>
      </button>
    `
    ).join('');
    mobileDockEl.querySelectorAll('[data-dock-dest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ambientAudio.playChime('click');
        navigateTo(btn.dataset.dockDest);
      });
    });
  }

  // Render clean 2D Fallback Kingdom Map cards when WebGL is unavailable
  if (fallbackMapEl) {
    fallbackMapEl.innerHTML = DESTINATIONS.map(
      (d) => `
      <button type="button" class="fallback-castle-card" data-fb-dest="${d.id}">
        <span class="fb-num">${d.numeral} · [${d.shortcut}]</span>
        <strong>${d.title}</strong>
        <span>${d.subtitle}</span>
      </button>
    `
    ).join('');
    fallbackMapEl.querySelectorAll('[data-fb-dest]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.fbDest));
    });
    if (!world.supported) {
      document.body.classList.add('is-webgl-fallback');
    }
  }

  panels = createPanelsController({
    onBackToKingdom: () => navigateTo('kingdom'),
    onNavigate: (target) => navigateTo(target),
    onSelectWeapon: (key) => world?.selectArmoryWeapon(key),
    onDragWeapon: (dx, dy) => world?.dragArmory(dx, dy),
    onDragWeaponState: (flag) => world?.setArmoryDragging(flag),
    onShowToast: showToast,
    onPlayChime: (t) => ambientAudio.playChime(t)
  });

  navbar = createNavbar({
    onNavigate: (target) => navigateTo(target),
    ambientAudio,
    onPlayChime: (t) => ambientAudio.playChime(t)
  });

  intro = createIntroController({
    world,
    onComplete: () => {
      navbar.setActive('throne');
      setHeroVisible(true);
    }
  });

  // Hero & Kingdom HUD Buttons
  btnEnterRealm?.addEventListener('click', () => {
    ambientAudio.playChime('click');
    navigateTo('kingdom');
  });

  btnExploreWork?.addEventListener('click', () => {
    ambientAudio.playChime('click');
    navigateTo('kingdoms');
  });

  btnReplayIntro?.addEventListener('click', () => {
    ambientAudio.playChime('click');
    intro.start({ forceReplay: true });
  });

  btnReturnThrone?.addEventListener('click', () => {
    ambientAudio.playChime('click');
    navigateTo('throne');
  });

  btnResetKingdomCam?.addEventListener('click', () => {
    ambientAudio.playChime('click');
    selectedKingdomIdx = -1;
    world?.setFocusedDestination(null);
    world?.resetKingdomCamera();
  });

  // Global Keyboard Navigation: Escape, Kingdom ArrowLeft/ArrowRight/Enter, and Shortcuts 1–7
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Escape') {
      if (currentView === 'credentials') return; // Handled by Hall of Credentials
      if (navbar.isDrawerOpen()) {
        navbar.closeDrawer();
        return;
      }
      if (panels.hasOpenModal()) {
        panels.closeModals();
        return;
      }
      if (currentView !== 'throne' && currentView !== 'kingdom') {
        navigateTo('kingdom');
      }
      return;
    }

    // Do not intercept keys inside open modals or while inside Hall of Credentials
    if (currentView === 'credentials' || panels.hasOpenModal()) return;

    // Kingdom Keyboard Exploration: Left / Right cycles castles with camera preview; Enter opens it
    if (currentView === 'kingdom') {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectedKingdomIdx = (selectedKingdomIdx + 1) % DESTINATIONS.length;
        world?.setFocusedDestination(DESTINATIONS[selectedKingdomIdx].id);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectedKingdomIdx = selectedKingdomIdx <= 0 ? DESTINATIONS.length - 1 : selectedKingdomIdx - 1;
        world?.setFocusedDestination(DESTINATIONS[selectedKingdomIdx].id);
        return;
      }
      if (e.key === 'Enter' && selectedKingdomIdx >= 0) {
        e.preventDefault();
        navigateTo(DESTINATIONS[selectedKingdomIdx].id);
        return;
      }
    }

    // Direct Destination Shortcuts 1–7 from Throne or Kingdom
    if (currentView === 'kingdom' || currentView === 'throne') {
      const shortcutDest = getDestinationByShortcut(e.key);
      if (shortcutDest) {
        e.preventDefault();
        ambientAudio.playChime('click');
        navigateTo(shortcutDest.id);
      }
    }
  });

  // Browser Back / Forward History Navigation
  window.addEventListener('popstate', (e) => {
    const target = e.state?.view || window.location.hash.replace('#', '').trim() || 'throne';
    navigateTo(target, { fromHistory: true });
  });

  // Seed initial history state cleanly & respect optional deep-link hash
  const initialHash = window.location.hash.replace('#', '').trim();
  const initialView = initialHash ? normalizeTarget(initialHash) : 'throne';
  window.history.replaceState({ view: initialView }, '', initialView === 'throne' ? '#home' : `#${initialView}`);

  if (initialView !== 'throne') {
    intro.skip();
    navigateTo(initialView, { fromHistory: true });
  } else {
    intro.start();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootRealm);
} else {
  bootRealm();
}
