/**
 * PART 4 & PART 16 — PERSISTENT CONVENTIONAL NAVIGATION BAR & AUDIO CONTROL
 * Allows instant direct navigation to Home, Kingdom Map, or any of the 7 portfolio
 * chambers without ever forcing visitors to navigate exclusively inside 3D space.
 */

export function createNavbar({ onNavigate, ambientAudio, onPlayChime }) {
  const header = document.getElementById('site-header');
  const navButtons = Array.from(document.querySelectorAll('[data-nav-target]'));
  const mobileToggle = document.getElementById('nav-mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioLabelEl = document.getElementById('audio-toggle-label');
  const audioVolumeInput = document.getElementById('audio-volume-slider');
  const audioControlWrap = document.getElementById('audio-control-wrap');

  let drawerOpen = false;

  function setDrawerOpen(next) {
    drawerOpen = Boolean(next);
    if (mobileDrawer) {
      if (drawerOpen) {
        mobileDrawer.hidden = false;
        requestAnimationFrame(() => mobileDrawer.classList.add('is-open'));
      } else {
        mobileDrawer.classList.remove('is-open');
        window.setTimeout(() => {
          if (!drawerOpen) mobileDrawer.hidden = true;
        }, 260);
      }
      mobileDrawer.setAttribute('aria-hidden', String(!drawerOpen));
    }
    mobileToggle?.setAttribute('aria-expanded', String(drawerOpen));
    mobileToggle?.classList.toggle('is-open', drawerOpen);
  }

  mobileToggle?.addEventListener('click', () => setDrawerOpen(!drawerOpen));

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.navTarget;
      if (!target) return;
      setDrawerOpen(false);
      onPlayChime?.('click');
      onNavigate?.(target);
    });
  });

  // Ambient Audio Mute/Unmute & Volume Controls (Zero Autoplay; Honors Session Preference)
  function syncAudioUI() {
    const on = ambientAudio?.isEnabled?.() ?? false;
    audioToggleBtn?.classList.toggle('is-active', on);
    audioToggleBtn?.setAttribute('aria-pressed', String(on));
    audioControlWrap?.classList.toggle('is-on', on);
    if (audioLabelEl) {
      audioLabelEl.textContent = on ? 'Sound On' : 'Sound Off';
    }
    if (audioVolumeInput && ambientAudio) {
      audioVolumeInput.value = String(Math.round(ambientAudio.getVolume() * 100));
    }
  }

  audioToggleBtn?.addEventListener('click', async () => {
    await ambientAudio?.toggle?.();
    syncAudioUI();
  });

  audioVolumeInput?.addEventListener('input', () => {
    const v = Number(audioVolumeInput.value) / 100;
    ambientAudio?.setVolume?.(v);
    if (v > 0 && !ambientAudio?.isEnabled?.()) {
      ambientAudio?.setEnabled?.(true).then(syncAudioUI);
    }
  });

  syncAudioUI();

  function setActive(viewId) {
    navButtons.forEach((btn) => {
      const active = btn.dataset.navTarget === viewId;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    // Hide main navbar cleanly while immersive Hall of Credentials has its own top nav
    if (header) {
      header.classList.toggle('is-hidden-for-hall', viewId === 'credentials');
    }
  }

  return {
    setActive,
    syncAudio: syncAudioUI,
    closeDrawer: () => setDrawerOpen(false),
    isDrawerOpen: () => drawerOpen
  };
}
