/**
 * PART 3 — CINEMATIC LOADING SCREEN & IRON THRONE INTRO SEQUENCE
 * Sequence (~2.4s):
 *   1. Completely dark screen -> reveal animated House of LEO royal crest
 *   2. Fade out veil to reveal the 3D Iron Throne Room
 *   3. Smooth GSAP camera glide toward the Iron Throne
 *   4. Reveal LEO title, subtitle, introduction & action buttons
 * Remembers completion in sessionStorage so visitors are never forced to replay it.
 */

import gsap from 'gsap';

const INTRO_SEEN_KEY = 'leo_realm_intro_seen_v3';

export function createIntroController({ world, onComplete }) {
  const overlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('intro-skip-btn');
  const heroOverlay = document.getElementById('hero-overlay');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let tl = null;
  let finished = false;

  function revealHeroImmediately() {
    if (overlay) {
      overlay.classList.add('is-gone');
      overlay.hidden = true;
    }
    if (heroOverlay) {
      heroOverlay.hidden = false;
      heroOverlay.classList.add('is-visible');
      gsap.set('#hero-overlay .hero-anim', { opacity: 1, y: 0, clearProps: 'transform' });
    }
  }

  function cancel() {
    finished = true;
    sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    if (tl) {
      tl.kill();
      tl = null;
    }
    if (overlay) {
      overlay.classList.add('is-gone');
      overlay.hidden = true;
      overlay.style.opacity = '';
    }
    gsap.set('#hero-overlay .hero-anim', { opacity: 1, y: 0, clearProps: 'transform' });
  }

  function finishIntro() {
    if (finished) return;
    finished = true;
    sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    if (tl) {
      tl.kill();
      tl = null;
    }
    revealHeroImmediately();
    onComplete?.();
  }

  skipBtn?.addEventListener('click', () => {
    world?.playIntroFlight?.(0);
    finishIntro();
  });

  async function start({ forceReplay = false } = {}) {
    finished = false;
    const alreadySeen = sessionStorage.getItem(INTRO_SEEN_KEY) === '1';

    if ((alreadySeen && !forceReplay) || reducedMotion || !overlay) {
      await world?.mountView?.('throne', { startFromIntro: false });
      finishIntro();
      return;
    }

    await world?.mountView?.('throne', { startFromIntro: true });

    overlay.hidden = false;
    overlay.classList.remove('is-gone');
    gsap.set(overlay, { opacity: 1 });
    if (heroOverlay) {
      heroOverlay.hidden = false;
      heroOverlay.classList.remove('is-visible');
    }

    gsap.set('#intro-crest', { opacity: 0, scale: 0.86 });
    gsap.set('#intro-wordmark', { opacity: 0, y: 12 });
    gsap.set('#intro-rule', { scaleX: 0 });
    gsap.set('#hero-overlay .hero-anim', { opacity: 0, y: 22 });

    tl = gsap.timeline({
      onComplete: finishIntro
    });

    tl.to('#intro-crest', { opacity: 1, scale: 1, duration: 0.55, ease: 'power2.out' })
      .to('#intro-rule', { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, '-=0.25')
      .to('#intro-wordmark', { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.25')
      .add(() => {
        world?.playIntroFlight?.(1.65);
      }, '+=0.25')
      .to(overlay, {
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        onComplete: () => {
          overlay.classList.add('is-gone');
          overlay.hidden = true;
          overlay.style.opacity = '';
          heroOverlay?.classList.add('is-visible');
        }
      })
      .to(
        '#hero-overlay .hero-anim',
        {
          opacity: 1,
          y: 0,
          duration: 0.58,
          stagger: 0.08,
          ease: 'power3.out'
        },
        '-=0.18'
      );
  }

  return {
    start,
    cancel,
    skip: () => {
      world?.playIntroFlight?.(0);
      finishIntro();
    }
  };
}
