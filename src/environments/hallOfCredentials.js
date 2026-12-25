/**
 * PART 8 — THE HALL OF CREDENTIALS (Preserved Lanterns 3D Curved Gallery Corridor)
 * Dedicated standalone 3D exhibition hall showcasing all 15 verified certifications
 * of Kart Leonil T. Mendoza (LEO).
 *
 * Preserves 100% of the Lanterns curved-corridor architecture:
 *   - Unlit gradient-shaded stone ring corridor (R = 18, RIN = 12.2, H = 6.2)
 *   - Curved overhead candle-warm picture-light glow & drop shadows
 *   - Bespoke 760×1024 archival museum plates + automatic portrait/landscape photo compositor
 *   - Staggered focus glide (0.95s), cursor-following OPEN CERTIFICATE pill, 300ms Web Animations flyer
 *   - Mount style chips, live local photo previewer, Credly verification & smooth accordions
 *
 * Upgraded cleanly for LEO Developer's Realm 3.0:
 *   - Mutually exclusive `setActive(bool)` render loop (zero GPU clash with main Kingdom world)
 *   - Prominent `← Back to Kingdom` navigation button
 *   - Zoomable full-resolution Certificate Lightbox + Open Original Image
 *   - Data-driven Category Filters (renders ONLY populated categories)
 *   - Subtle gold-frame illumination on 3D hover
 */

import * as THREE from 'three';
import { CREDENTIALS_DATA } from '../data/credentials.js';

export function createHallOfCredentials({ onBackToKingdom, onShowToast, onPlayChime } = {}) {
  const credentials = CREDENTIALS_DATA;
  const wrap = document.getElementById('hall-destination-wrap');
  const shell = document.getElementById('hall-shell');
  const galleryEl = document.getElementById('hall-gallery');

  if (!wrap || !shell || !galleryEl || !credentials.length) {
    return { setActive() {}, focusCertificate() {}, openList() {}, isOpen: () => false };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smallScreenQuery = window.matchMedia(
    '(max-width: 819px), ((orientation: portrait) and (max-width: 1100px)), ((orientation: landscape) and (max-height: 500px))'
  );

  // DOM References (Exact preserved IDs + new Back-to-Kingdom & Zoom Lightbox hooks)
  const veilEl = document.getElementById('hall-veil');
  const fallbackBanner = document.getElementById('hall-fallback-banner');
  const prevBtn = document.getElementById('hall-prev-btn');
  const nextBtn = document.getElementById('hall-next-btn');
  const hint1El = document.getElementById('hall-hint-1');
  const hint2El = document.getElementById('hall-hint-2');
  const kickerEl = document.getElementById('hall-kicker-text');
  const headlineEl = document.getElementById('hall-headline');
  const enterListBtn = document.getElementById('hall-enter-list-btn');
  const btnGallery = document.getElementById('hall-btn-gallery');
  const btnList = document.getElementById('hall-btn-list');
  const navGalleryBtn = document.getElementById('hall-nav-gallery');
  const navListBtn = document.getElementById('hall-nav-list');
  const logoBtn = document.getElementById('hall-logo-btn');
  const navCounterEl = document.getElementById('hall-nav-counter');
  const backKingdomBtn = document.getElementById('hall-back-kingdom-btn');
  const pillEl = document.getElementById('hall-pill');

  const detailSection = document.getElementById('hall-detail');
  const detailFrameBox = document.getElementById('hall-detail-frame-box');
  const detailImg = document.getElementById('hall-detail-img');
  const detailMetaRow = document.getElementById('hall-detail-meta-row');
  const detailIndexEl = document.getElementById('hall-detail-index');
  const detailRight = document.getElementById('hall-detail-right');
  const detailEyebrow = document.getElementById('hall-detail-eyebrow');
  const detailTitle = document.getElementById('hall-detail-title');
  const detailIssuer = document.getElementById('hall-detail-issuer');
  const detailDesc = document.getElementById('hall-detail-desc');
  const detailCode = document.getElementById('hall-detail-code');
  const detailSubline = document.getElementById('hall-detail-subline');
  const mountValEl = document.getElementById('hall-mount-val');
  const trackValEl = document.getElementById('hall-track-val');
  const specChipsEl = document.getElementById('hall-spec-chips');
  const photoStatusEl = document.getElementById('hall-photo-status');
  const photoUploadInput = document.getElementById('hall-photo-upload');
  const photoResetBtn = document.getElementById('hall-photo-reset');
  const viewInRoomBtn = document.getElementById('hall-view-in-room-btn');
  const zoomCertBtn = document.getElementById('hall-zoom-cert-btn');
  const copyCredBtn = document.getElementById('hall-copy-cred-btn');
  const detailBackBtn = document.getElementById('hall-detail-back-btn');
  const verifyCta = document.getElementById('hall-verify-cta');
  const accCompetencies = document.getElementById('hall-acc-competencies');
  const accVerification = document.getElementById('hall-acc-verification');
  const accPhotoGuide = document.getElementById('hall-acc-photo-guide');
  const bandEl = document.getElementById('hall-band');
  const bandRowEl = document.getElementById('hall-band-row');

  const listSection = document.getElementById('hall-list');
  const listGridEl = document.getElementById('hall-list-grid');
  const listFiltersHost = document.getElementById('hall-list-filters');
  const mountChipBtns = Array.from(document.querySelectorAll('[data-mount]'));

  // Lightbox Zoom Modal DOM
  const lightboxEl = document.getElementById('cert-lightbox');
  const lightboxImg = document.getElementById('cert-lightbox-img');
  const lightboxTitle = document.getElementById('cert-lightbox-title');
  const lightboxMeta = document.getElementById('cert-lightbox-meta');
  const lightboxZoomBtn = document.getElementById('cert-lightbox-zoom');
  const lightboxOriginalBtn = document.getElementById('cert-lightbox-original');
  const lightboxCloseBtn = document.getElementById('cert-lightbox-close');

  // Test WebGL support cleanly
  let renderer = null;
  let webglAvailable = true;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    webglAvailable = false;
  }

  /* =========================================================================
     1. BESPOKE ARCHIVAL CERTIFICATE CANVAS & REAL PHOTO COMPOSITOR
     ========================================================================= */
  const CERT_W = 760;
  const CERT_H = 1024;
  const maxAniso = renderer ? renderer.capabilities.getMaxAnisotropy() : 1;

  const certAssets = credentials.map((cred) => {
    const canvas = document.createElement('canvas');
    canvas.width = CERT_W;
    canvas.height = CERT_H;
    const texture = webglAvailable ? new THREE.CanvasTexture(canvas) : null;
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAniso;
    }
    return {
      cred,
      canvas,
      texture,
      dataUrl: '',
      customImg: null,
      customLabel: ''
    };
  });

  function wrapLines(ctx, text, maxWidth, maxLines = 3) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length === maxLines - 1) break;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, maxLines);
  }

  function drawCertMotif(ctx, motif, cx, cy, r, accent, ink) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 2.2;

    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    switch (motif) {
      case 'cloud': {
        ctx.beginPath();
        ctx.arc(-r * 0.36, r * 0.14, r * 0.34, Math.PI * 0.5, Math.PI * 1.55);
        ctx.arc(-r * 0.04, -r * 0.16, r * 0.42, Math.PI * 1.05, Math.PI * 1.92);
        ctx.arc(r * 0.42, r * 0.12, r * 0.32, Math.PI * 1.4, Math.PI * 0.5);
        ctx.closePath();
        ctx.stroke();
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.52, r * (0.68 + i * 0.14));
          ctx.lineTo(r * 0.52, r * (0.68 + i * 0.14));
          ctx.globalAlpha = 0.55 - Math.abs(i) * 0.15;
          ctx.stroke();
        }
        break;
      }
      case 'hardware': {
        ctx.strokeRect(-r * 0.48, -r * 0.48, r * 0.96, r * 0.96);
        ctx.strokeRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
        for (let i = -1; i <= 1; i++) {
          const off = i * r * 0.26;
          ctx.beginPath();
          ctx.moveTo(off, -r * 0.48); ctx.lineTo(off, -r * 0.78);
          ctx.moveTo(off, r * 0.48); ctx.lineTo(off, r * 0.78);
          ctx.moveTo(-r * 0.48, off); ctx.lineTo(-r * 0.78, off);
          ctx.moveTo(r * 0.48, off); ctx.lineTo(r * 0.78, off);
          ctx.stroke();
        }
        break;
      }
      case 'web': {
        ctx.strokeRect(-r * 0.78, -r * 0.54, r * 1.56, r * 1.08);
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.28); ctx.lineTo(r * 0.78, -r * 0.28);
        ctx.moveTo(-r * 0.26, -r * 0.28); ctx.lineTo(-r * 0.26, r * 0.54);
        ctx.moveTo(r * 0.26, -r * 0.28); ctx.lineTo(r * 0.26, r * 0.54);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-r * 0.58, -r * 0.41, 4, 0, Math.PI * 2);
        ctx.arc(-r * 0.42, -r * 0.41, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'ux': {
        ctx.strokeRect(-r * 0.7, -r * 0.52, r * 0.9, r * 1.04);
        ctx.beginPath();
        ctx.arc(r * 0.22, 0, r * 0.52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, r * 0.52); ctx.lineTo(r * 0.2, -r * 0.52);
        ctx.globalAlpha = 0.45;
        ctx.stroke();
        break;
      }
      case 'code': {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, -r * 0.44); ctx.lineTo(-r * 0.74, 0); ctx.lineTo(-r * 0.34, r * 0.44);
        ctx.moveTo(r * 0.34, -r * 0.44); ctx.lineTo(r * 0.74, 0); ctx.lineTo(r * 0.34, r * 0.44);
        ctx.moveTo(r * 0.14, -r * 0.54); ctx.lineTo(-r * 0.14, r * 0.54);
        ctx.stroke();
        break;
      }
      case 'data': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.82, r * 0.46); ctx.lineTo(r * 0.82, r * 0.46);
        ctx.stroke();
        ctx.beginPath();
        for (let i = -24; i <= 24; i++) {
          const x = (i / 24) * r * 0.78;
          const t = i / 9;
          const y = r * 0.46 - Math.exp(-t * t * 0.45) * r * 0.94;
          if (i === -24) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        [-0.45, -0.15, 0.18, 0.48].forEach((px, idx) => {
          ctx.beginPath();
          ctx.arc(px * r, r * (0.28 - (idx % 2) * 0.32), 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'network': {
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          pts.push([Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74]);
        }
        ctx.beginPath();
        pts.forEach(([x, y], i) => {
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.stroke();
        pts.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(x, y);
          ctx.globalAlpha = 0.4;
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(x, y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'loop': {
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const t = (i / 80) * Math.PI * 2;
          const x = (r * 0.8 * Math.cos(t)) / (1 + Math.sin(t) * Math.sin(t));
          const y = (r * 0.8 * Math.sin(t) * Math.cos(t)) / (1 + Math.sin(t) * Math.sin(t));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        break;
      }
      case 'shield': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.78);
        ctx.lineTo(r * 0.64, -r * 0.48);
        ctx.lineTo(r * 0.54, r * 0.22);
        ctx.quadraticCurveTo(0, r * 0.86, 0, r * 0.86);
        ctx.quadraticCurveTo(0, r * 0.86, -r * 0.54, r * 0.22);
        ctx.lineTo(-r * 0.64, -r * 0.48);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.04, r * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'neural': {
        const layers = [[-0.64, [-0.4, 0, 0.4]], [0, [-0.55, -0.18, 0.18, 0.55]], [0.64, [-0.3, 0.3]]];
        ctx.globalAlpha = 0.35;
        for (let l = 0; l < layers.length - 1; l++) {
          const [x1, ys1] = layers[l];
          const [x2, ys2] = layers[l + 1];
          ys1.forEach((y1) => ys2.forEach((y2) => {
            ctx.beginPath();
            ctx.moveTo(x1 * r, y1 * r);
            ctx.lineTo(x2 * r, y2 * r);
            ctx.stroke();
          }));
        }
        ctx.globalAlpha = 1;
        layers.forEach(([x, ys]) => ys.forEach((y) => {
          ctx.beginPath();
          ctx.arc(x * r, y * r, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }));
        break;
      }
      case 'compass': {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.84); ctx.lineTo(r * 0.18, 0); ctx.lineTo(0, r * 0.84); ctx.lineTo(-r * 0.18, 0); ctx.closePath();
        ctx.moveTo(-r * 0.84, 0); ctx.lineTo(0, -r * 0.18); ctx.lineTo(r * 0.84, 0); ctx.lineTo(0, r * 0.18); ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'orbit': {
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.82, r * 0.32, Math.PI / 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.82, r * 0.32, -Math.PI / 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'mobile':
      case 'mobile-ux': {
        ctx.strokeRect(-r * 0.42, -r * 0.72, r * 0.84, r * 1.44);
        ctx.beginPath();
        ctx.moveTo(-r * 0.42, -r * 0.48); ctx.lineTo(r * 0.42, -r * 0.48);
        ctx.moveTo(-r * 0.42, r * 0.48); ctx.lineTo(r * 0.42, r * 0.48);
        ctx.stroke();
        if (motif === 'mobile-ux') {
          ctx.beginPath();
          ctx.arc(r * 0.32, r * 0.48, r * 0.56, Math.PI, Math.PI * 1.55);
          ctx.stroke();
        } else {
          ctx.strokeRect(-r * 0.24, -r * 0.28, r * 0.48, r * 0.24);
          ctx.strokeRect(-r * 0.24, r * 0.06, r * 0.48, r * 0.24);
        }
        break;
      }
      default: {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderCertificateCanvas(asset) {
    const { cred, canvas, customImg } = asset;
    const ctx = canvas.getContext('2d');
    const W = CERT_W;
    const H = CERT_H;

    if (customImg && customImg.naturalWidth > 0 && customImg.naturalHeight > 0) {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#EDE7DB');
      bg.addColorStop(1, '#DDD4C4');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(34, 30, 26, 0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      const imgRatio = customImg.naturalWidth / customImg.naturalHeight;
      const isLandscape = imgRatio >= 0.92;

      const boxX = 48;
      const boxW = W - 96;
      const boxY = isLandscape ? 116 : 48;
      const boxH = isLandscape ? 548 : H - 96;

      let drawW = boxW;
      let drawH = drawW / imgRatio;
      if (drawH > boxH) {
        drawH = boxH;
        drawW = drawH * imgRatio;
      }
      const dx = boxX + (boxW - drawW) / 2;
      const dy = boxY + (boxH - drawH) / 2;

      ctx.save();
      ctx.shadowColor = 'rgba(18, 15, 22, 0.34)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(dx - 8, dy - 8, drawW + 16, drawH + 16);
      ctx.restore();

      ctx.drawImage(customImg, dx, dy, drawW, drawH);

      if (isLandscape) {
        ctx.fillStyle = '#7E6030';
        ctx.font = '500 21px "DM Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${cred.issuer.toUpperCase()}  ·  #${cred.num}`, W / 2, 742);

        ctx.fillStyle = '#1D1B23';
        ctx.font = '600 40px "Oswald", sans-serif';
        const lines = wrapLines(ctx, cred.title.toUpperCase(), W - 120, 2);
        lines.forEach((line, idx) => ctx.fillText(line, W / 2, 796 + idx * 46));

        ctx.fillStyle = 'rgba(29, 27, 35, 0.68)';
        ctx.font = 'italic 400 28px "Newsreader", Georgia, serif';
        ctx.fillText('Awarded to Kart Leonil T. Mendoza', W / 2, 910);

        ctx.fillStyle = 'rgba(29, 27, 35, 0.54)';
        ctx.font = '400 19px "DM Mono", ui-monospace, monospace';
        ctx.fillText(`${cred.track.toUpperCase()}  ·  ${cred.date.toUpperCase()}`, W / 2, 954);
      }

      if (asset.texture) asset.texture.needsUpdate = true;
      asset.dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      return;
    }

    const palettes = {
      dark: {
        bgTop: '#1A1822', bgBot: '#121118', panel: 'rgba(242, 236, 226, 0.03)',
        ink: '#F2ECE2', muted: 'rgba(242, 236, 226, 0.62)', rule: 'rgba(208, 172, 108, 0.42)', accent: '#D2AC6A'
      },
      ivory: {
        bgTop: '#EFE8DA', bgBot: '#DFD6C4', panel: 'rgba(28, 26, 34, 0.035)',
        ink: '#1C1A22', muted: 'rgba(28, 26, 34, 0.64)', rule: 'rgba(148, 109, 48, 0.42)', accent: '#9C7334'
      },
      slate: {
        bgTop: '#1A1E28', bgBot: '#12151D', panel: 'rgba(236, 240, 246, 0.035)',
        ink: '#ECEFF4', muted: 'rgba(236, 240, 246, 0.62)', rule: 'rgba(182, 194, 212, 0.36)', accent: '#C9B182'
      }
    };

    const p = palettes[cred.tone] || palettes.dark;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, p.bgTop);
    grad.addColorStop(1, p.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, 210, 20, W / 2, 250, 420);
    glow.addColorStop(0, cred.tone === 'ivory' ? 'rgba(255, 252, 244, 0.45)' : 'rgba(243, 196, 130, 0.11)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.lineWidth = 1;
    ctx.strokeRect(44, 44, W - 88, H - 88);

    const corners = [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]];
    ctx.fillStyle = p.accent;
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx - 6, cy);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = p.muted;
    ctx.font = '500 20px "DM Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(cred.issuer.toUpperCase(), 76, 102);
    ctx.textAlign = 'right';
    ctx.fillText(`PLATE #${cred.num}`, W - 76, 102);

    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(76, 122); ctx.lineTo(W - 76, 122);
    ctx.stroke();

    ctx.fillStyle = p.panel;
    ctx.fillRect(76, 152, W - 152, 316);
    ctx.strokeStyle = p.rule;
    ctx.strokeRect(76, 152, W - 152, 316);

    drawCertMotif(ctx, cred.motif, W / 2, 310, 96, p.accent, p.ink);

    ctx.fillStyle = p.accent;
    ctx.font = '500 18px "DM Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(cred.emblem, W - 98, 188);

    ctx.textAlign = 'center';
    ctx.fillStyle = p.accent;
    ctx.font = '500 20px "DM Mono", ui-monospace, monospace';
    ctx.fillText(`VERIFIED CREDENTIAL  ·  ${cred.track.toUpperCase()}`, W / 2, 530);

    ctx.fillStyle = p.ink;
    ctx.font = '600 50px "Oswald", "Arial Narrow", sans-serif';
    const titleLines = wrapLines(ctx, cred.title.toUpperCase(), W - 148, 3);
    const startY = titleLines.length === 1 ? 616 : titleLines.length === 2 ? 598 : 582;
    titleLines.forEach((line, idx) => ctx.fillText(line, W / 2, startY + idx * 58));

    const divY = startY + titleLines.length * 58 + 18;
    ctx.strokeStyle = p.rule;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 72, divY); ctx.lineTo(W / 2 + 72, divY);
    ctx.stroke();

    ctx.fillStyle = p.muted;
    ctx.font = '400 19px "DM Mono", ui-monospace, monospace';
    ctx.fillText('AWARDED TO', W / 2, divY + 42);

    ctx.fillStyle = p.ink;
    ctx.font = 'italic 400 36px "Newsreader", Georgia, serif';
    ctx.fillText('Kart Leonil T. Mendoza', W / 2, divY + 86);

    ctx.strokeStyle = p.rule;
    ctx.beginPath();
    ctx.moveTo(76, H - 144); ctx.lineTo(W - 76, H - 144);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = p.muted;
    ctx.font = '400 17px "DM Mono", ui-monospace, monospace';
    ctx.fillText('ISSUED', 76, H - 108);
    ctx.fillStyle = p.ink;
    ctx.font = '500 22px "DM Mono", ui-monospace, monospace';
    ctx.fillText(cred.date.toUpperCase(), 76, H - 76);

    ctx.textAlign = 'center';
    ctx.fillStyle = p.muted;
    ctx.font = '400 17px "DM Mono", ui-monospace, monospace';
    ctx.fillText('REGISTRY', W / 2 - 20, H - 108);
    ctx.fillStyle = p.ink;
    ctx.font = '500 20px "DM Mono", ui-monospace, monospace';
    ctx.fillText((cred.registry || 'CREDLY').toUpperCase(), W / 2 - 20, H - 76);

    const sx = W - 122;
    const sy = H - 94;
    ctx.save();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = p.accent;
    ctx.font = '600 18px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LEO', sx, sy + 1);
    ctx.restore();

    if (asset.texture) asset.texture.needsUpdate = true;
    asset.dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  }

  function loadConfiguredImage(asset, url, label = '') {
    if (!url) {
      asset.customImg = null;
      asset.customLabel = '';
      renderCertificateCanvas(asset);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        asset.customImg = img;
        asset.customLabel = label || url;
        renderCertificateCanvas(asset);
        resolve();
      };
      img.onerror = () => {
        asset.customImg = null;
        asset.customLabel = '';
        renderCertificateCanvas(asset);
        resolve();
      };
      img.src = url;
    });
  }

  certAssets.forEach((asset) => renderCertificateCanvas(asset));

  /* =========================================================================
     2. THREE.JS 3D CURVED GALLERY CORRIDOR (PRESERVED LANTERNS ARCHITECTURE)
     ========================================================================= */
  const R = 18;
  const RIN = 12.2;
  const H = 6.2;
  const PW = 1.36;
  const PH = (PW * 763) / 567;
  const PY = 1.95;
  const OUTER_SLOTS = 30;
  const INNER_SLOTS = 24;
  const STEP = (Math.PI * 2) / OUTER_SLOTS;

  let scene = null;
  let camera = null;
  const printMeshes = [];
  const outerSlotsList = [];
  const labelTextures = [];

  if (webglAvailable && renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    galleryEl.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#26232C');
    scene.fog = new THREE.Fog('#26232C', 10, 46);

    camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.05, 100);
    scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55));
    scene.add(new THREE.AmbientLight(0xfff6e6, 0.55));

    const makeVerticalGradientTex = (stops) => {
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 256;
      const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, 0, 0, 256);
      stops.forEach(([pos, col]) => grd.addColorStop(pos, col));
      g.fillStyle = grd;
      g.fillRect(0, 0, 4, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const outerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 160, 1, true),
      new THREE.MeshBasicMaterial({
        map: makeVerticalGradientTex([[0, '#1C1A21'], [0.2, '#2A2730'], [0.6, '#2A2730'], [0.86, '#25222B'], [1, '#18161C']]),
        side: THREE.BackSide
      })
    );
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
      new THREE.MeshBasicMaterial({
        map: makeVerticalGradientTex([[0, '#1E1C23'], [0.3, '#2E2B35'], [0.8, '#2A2730'], [1, '#1A181F']]),
        side: THREE.FrontSide
      })
    );
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 1024;
    floorCanvas.height = 1024;
    const fCtx = floorCanvas.getContext('2d');
    fCtx.fillStyle = '#16141A';
    fCtx.fillRect(0, 0, 1024, 1024);
    const fGrad = fCtx.createRadialGradient(512, 512, (512 * RIN) / R, 512, 512, 512);
    fGrad.addColorStop(0, '#16141A');
    fGrad.addColorStop(0.55, '#1F1D24');
    fGrad.addColorStop(1, '#18161C');
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 1024, 1024);
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: floorTex }));
    floorMesh.rotation.x = -Math.PI / 2;
    scene.add(floorMesh);

    const ceilingMesh = new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ color: '#211E26', side: THREE.BackSide })
    );
    ceilingMesh.rotation.x = -Math.PI / 2;
    ceilingMesh.position.y = H;
    scene.add(ceilingMesh);

    const createPictureLightTexture = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 512;
      const g = c.getContext('2d');
      g.save();
      g.translate(128, 186);
      g.scale(1, 1.3);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, 128);
      rg.addColorStop(0, 'rgba(255, 196, 120, 0.95)');
      rg.addColorStop(0.32, 'rgba(255, 196, 120, 0.59)');
      rg.addColorStop(0.66, 'rgba(255, 196, 120, 0.19)');
      rg.addColorStop(1, 'rgba(255, 196, 120, 0)');
      g.fillStyle = rg;
      g.fillRect(-128, -220, 256, 440);
      g.restore();

      g.globalCompositeOperation = 'destination-in';
      const vg = g.createLinearGradient(0, 0, 0, 512);
      vg.addColorStop(0, 'rgba(255,255,255,1)');
      vg.addColorStop(0.4, 'rgba(255,255,255,1)');
      vg.addColorStop(0.7, 'rgba(255,255,255,0.16)');
      vg.addColorStop(0.9, 'rgba(255,255,255,0)');
      vg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = vg;
      g.fillRect(0, 0, 256, 512);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const createDropShadowTexture = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(128, 128, 32, 128, 128, 128);
      rg.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
      rg.addColorStop(0.25, 'rgba(0, 0, 0, 0.5)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    };

    const glowTex = createPictureLightTexture();
    const shadowTex = createDropShadowTexture();

    const createCurvedGlowGeo = (rr, sign) => {
      const geo = new THREE.PlaneGeometry(1.75 * PW, 1.6 * PH, 32, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        pos.setZ(i, sign * (rr - Math.sqrt(Math.max(0.0001, rr * rr - x * x))));
      }
      pos.needsUpdate = true;
      return geo;
    };

    const outerGlowGeo = createCurvedGlowGeo(17.98, 1);
    const innerGlowGeo = createCurvedGlowGeo(12.22, -1);
    const shadowGeo = new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH);
    const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
    const printGeo = new THREE.PlaneGeometry(PW, PH);
    const labelGeo = new THREE.PlaneGeometry(0.96, (0.96 * 260) / 640);

    const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: true });
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, fog: true });

    credentials.forEach((cred) => {
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 260;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      labelTextures.push({ cred, canvas: c, tex });
    });

    const addFramedCertificate = ({ certIndex, angle, wallSide }) => {
      const group = new THREE.Group();
      const isOuter = wallSide === 'outer';
      const radius = isOuter ? 17.98 : 12.22;
      const gx = Math.cos(angle) * radius;
      const gz = Math.sin(angle) * radius;
      group.position.set(gx, 0, gz);
      if (isOuter) group.lookAt(0, 0, 0);
      else group.lookAt(gx * 2, 0, gz * 2);

      const glow = new THREE.Mesh(isOuter ? outerGlowGeo : innerGlowGeo, glowMat);
      glow.position.set(0, PY + 0.276 * PH, 0.005);
      group.add(glow);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.set(0.05, PY - 0.06, 0.01);
      group.add(shadow);

      // Per-certificate frame material so hovering gently illuminates its antique gold border
      const frameMat = new THREE.MeshBasicMaterial({ color: '#B8893E' });
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, PY, 0.045);
      group.add(frame);

      const printMesh = new THREE.Mesh(printGeo, new THREE.MeshBasicMaterial({ map: certAssets[certIndex].texture }));
      printMesh.position.set(0, PY, 0.077);
      printMesh.userData = { certIndex, angle, wallSide, group, frameMat };
      group.add(printMesh);
      printMeshes.push(printMesh);
      if (isOuter) outerSlotsList.push(printMesh);

      const label = new THREE.Mesh(
        labelGeo,
        new THREE.MeshBasicMaterial({ map: labelTextures[certIndex].tex, transparent: true, depthWrite: false, fog: true })
      );
      label.position.set(-PW / 2 + 0.48, PY - PH / 2 - 0.42, 0.02);
      group.add(label);

      scene.add(group);
    };

    for (let s = 0; s < OUTER_SLOTS; s++) {
      addFramedCertificate({ certIndex: s % credentials.length, angle: -s * STEP, wallSide: 'outer' });
    }
    for (let k = 0; k < INNER_SLOTS; k++) {
      addFramedCertificate({ certIndex: (k + 7) % credentials.length, angle: -((k + 0.5) * Math.PI * 2) / INNER_SLOTS, wallSide: 'inner' });
    }
  }

  function drawWallLabels() {
    labelTextures.forEach(({ cred, canvas, tex }) => {
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, 640, 260);
      g.fillStyle = '#F2ECE2';
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';

      g.font = '500 50px "Newsreader", Georgia, serif';
      g.fillText(cred.issuer, 28, 76);

      g.font = 'italic 400 44px "Newsreader", Georgia, serif';
      let titleStr = cred.title;
      while (g.measureText(titleStr).width > 586 && titleStr.length > 12) {
        titleStr = `${titleStr.slice(0, -2).trimEnd()}…`;
      }
      g.fillText(titleStr, 28, 142);

      g.fillStyle = 'rgba(242, 236, 226, 0.7)';
      g.font = '400 28px "DM Mono", ui-monospace, monospace';
      g.fillText(`${cred.date.toUpperCase()} · #${cred.num}`, 28, 208);

      tex.needsUpdate = true;
    });
  }
  drawWallLabels();

  /* =========================================================================
     3. CAMERA POSE MODEL, WALKING, FOCUS GLIDE & STATE
     ========================================================================= */
  let isActive = false;
  let isSmallScreen = smallScreenQuery.matches;
  let currentMode = webglAvailable ? 'gallery' : 'list';
  let activeDetailIdx = 0;
  let lastVisitedIdx = 0;
  let currentCategoryFilter = 'all';

  function getWalkOffset() {
    const portraitSmall = isSmallScreen && galleryEl.clientWidth < galleryEl.clientHeight;
    return portraitSmall ? 0.14 + 0.9 * STEP : 0.14;
  }

  function getWalkPose(th) {
    const portraitSmall = isSmallScreen && galleryEl.clientWidth < galleryEl.clientHeight;
    if (portraitSmall) return { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 };
    return { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
  }

  function getFocusPose(angle, wallSide) {
    const portraitSmall = isSmallScreen && galleryEl.clientWidth < galleryEl.clientHeight;
    const isOuter = wallSide === 'outer';
    if (portraitSmall) {
      return { th: angle, r: isOuter ? R - 5.2 : RIN + 5.2, yaw: isOuter ? Math.PI / 2 : -Math.PI / 2, y: PY - 1.05, pitch: 0 };
    }
    return { th: angle, r: isOuter ? R - 4.26 : RIN + 4.26, yaw: isOuter ? Math.PI / 2 : -Math.PI / 2, y: PY - 0.52, pitch: 0 };
  }

  function shortestAngleNear(angle, ref) {
    const twoPi = Math.PI * 2;
    const diff = (((angle - ref + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
    return ref + diff;
  }

  let walkTarget = getWalkOffset();
  const pose = getWalkPose(walkTarget);
  let focusedMesh = null;
  let hoveredMesh = null;
  let glide = null;
  let introPlayed = false;
  let detailRevealTimer = null;

  function applyCameraPose(p) {
    if (!camera) return;
    const cx = p.r * Math.cos(p.th);
    const cz = p.r * Math.sin(p.th);
    camera.position.set(cx, p.y, cz);

    const tx = Math.sin(p.th);
    const tz = -Math.cos(p.th);
    const nx = Math.cos(p.th);
    const nz = Math.sin(p.th);

    const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * nx;
    const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * nz;
    camera.lookAt(cx + dx, p.y + p.pitch, cz + dz);
  }

  function startGlide(toPose, durationMs, type) {
    if (prefersReducedMotion || durationMs <= 0) {
      Object.assign(pose, toPose);
      glide = null;
      return;
    }
    glide = { from: { ...pose }, to: { ...toPose }, start: performance.now(), duration: durationMs, type };
  }

  let cachedHint1 = '';
  let cachedHint2 = '';
  let cachedCounter = '';
  let cachedKicker = '';

  function updateHintsAndCounter() {
    const nextH1 = focusedMesh ? 'Click the certificate to open it' : 'Scroll or drag to walk round';
    const nextH2 = focusedMesh ? 'Esc or click away to step back' : 'Click a certificate to look closer';
    if (hint1El && nextH1 !== cachedHint1) { hint1El.textContent = nextH1; cachedHint1 = nextH1; }
    if (hint2El && nextH2 !== cachedHint2) { hint2El.textContent = nextH2; cachedHint2 = nextH2; }

    let displayIdx = lastVisitedIdx;
    if (focusedMesh) {
      displayIdx = focusedMesh.userData.certIndex;
    } else {
      const rawSlot = Math.round(-(pose.th - getWalkOffset()) / STEP);
      const slot = ((rawSlot % OUTER_SLOTS) + OUTER_SLOTS) % OUTER_SLOTS;
      displayIdx = slot % credentials.length;
    }
    lastVisitedIdx = displayIdx;
    const cred = credentials[displayIdx];
    if (cred) {
      const nextCounter = `${cred.num} / ${String(credentials.length).padStart(2, '0')}`;
      const nextKicker = `YOU ARE WALKING PAST  ·  #${cred.num} ${cred.issuer.toUpperCase()}`;
      if (navCounterEl && nextCounter !== cachedCounter) { navCounterEl.textContent = nextCounter; cachedCounter = nextCounter; }
      if (kickerEl && nextKicker !== cachedKicker) { kickerEl.textContent = nextKicker; cachedKicker = nextKicker; }
    }
  }

  function focusOnMesh(mesh) {
    focusedMesh = mesh;
    const targetTh = shortestAngleNear(mesh.userData.angle, pose.th);
    startGlide(getFocusPose(targetTh, mesh.userData.wallSide), 950, 'focus');
    updateHintsAndCounter();
    onPlayChime?.('click');
    if (isSmallScreen) positionSmallScreenPill();
  }

  function stepBackFromFocus(immediateWalkDelta = 0) {
    if (!focusedMesh && !glide) return;
    const baseTh = pose.th;
    focusedMesh = null;
    hidePill();
    walkTarget = baseTh + getWalkOffset() + immediateWalkDelta;
    startGlide(getWalkPose(walkTarget), 950, 'unfocus');
    updateHintsAndCounter();
  }

  /* =========================================================================
     4. RAYCASTING, OPEN PILL & SCREEN PROJECTION
     ========================================================================= */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let lastPointerLocalX = 0;
  let lastPointerLocalY = 0;

  function raycastFromEvent(e) {
    if (!webglAvailable || !camera) return null;
    const rect = galleryEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    lastPointerLocalX = lx;
    lastPointerLocalY = ly;
    pointerNdc.x = (lx / rect.width) * 2 - 1;
    pointerNdc.y = -(ly / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(printMeshes, false);
    return hits.length ? hits[0].object : null;
  }

  function showPillAt(x, y) {
    if (!pillEl) return;
    pillEl.style.left = `${x}px`;
    pillEl.style.top = `${y}px`;
    pillEl.classList.add('is-visible');
  }

  function hidePill() {
    pillEl?.classList.remove('is-visible');
  }

  function getProjectedScreenRect(mesh) {
    mesh.updateWorldMatrix(true, false);
    const rect = galleryEl.getBoundingClientRect();
    const halfW = PW / 2;
    const halfH = PH / 2;
    const corners = [
      new THREE.Vector3(-halfW, -halfH, 0),
      new THREE.Vector3(halfW, -halfH, 0),
      new THREE.Vector3(halfW, halfH, 0),
      new THREE.Vector3(-halfW, halfH, 0)
    ];

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    corners.forEach((v) => {
      v.applyMatrix4(mesh.matrixWorld).project(camera);
      const sx = rect.left + (v.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    });

    return { left: minX, top: minY, width: Math.max(40, maxX - minX), height: Math.max(54, maxY - minY) };
  }

  function positionSmallScreenPill() {
    if (!focusedMesh || !isSmallScreen || currentMode !== 'gallery') return;
    const gRect = galleryEl.getBoundingClientRect();
    const pRect = getProjectedScreenRect(focusedMesh);
    showPillAt(pRect.left - gRect.left + pRect.width / 2, pRect.top - gRect.top + pRect.height * 0.55);
  }

  /* =========================================================================
     5. ZOOM LIGHTBOX, DETAIL PAGE, WEB ANIMATIONS FLYER & POPULATED FILTERS
     ========================================================================= */
  let lightboxZoomed = false;
  let activeLightboxBlobUrl = null;

  function revokeLightboxBlob() {
    if (activeLightboxBlobUrl) {
      URL.revokeObjectURL(activeLightboxBlobUrl);
      activeLightboxBlobUrl = null;
    }
  }

  function openLightbox(certIndex) {
    if (!lightboxEl) return;
    const asset = certAssets[certIndex];
    if (!asset) return;
    revokeLightboxBlob();
    lightboxZoomed = false;
    lightboxEl.classList.remove('is-zoomed');
    if (lightboxImg) {
      lightboxImg.src = asset.dataUrl;
      lightboxImg.alt = `${asset.cred.title} — full resolution certificate view`;
    }
    if (lightboxTitle) lightboxTitle.textContent = asset.cred.title;
    if (lightboxMeta) lightboxMeta.textContent = `${asset.cred.issuer} · ${asset.cred.date} · ${asset.cred.category}`;
    if (lightboxZoomBtn) lightboxZoomBtn.textContent = 'Zoom In (1.8×)';
    if (lightboxOriginalBtn && asset.canvas) {
      asset.canvas.toBlob((blob) => {
        if (!blob) return;
        revokeLightboxBlob();
        activeLightboxBlobUrl = URL.createObjectURL(blob);
        lightboxOriginalBtn.href = activeLightboxBlobUrl;
      }, 'image/jpeg', 0.94);
    }
    lightboxEl.hidden = false;
    lightboxEl.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => lightboxEl.classList.add('is-open'));
    onPlayChime?.('click');
  }

  function closeLightbox() {
    if (!lightboxEl || lightboxEl.hidden) return;
    lightboxEl.classList.remove('is-open', 'is-zoomed');
    lightboxEl.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => {
      if (!lightboxEl.classList.contains('is-open')) {
        lightboxEl.hidden = true;
        revokeLightboxBlob();
      }
    }, 220);
  }

  lightboxZoomBtn?.addEventListener('click', () => {
    lightboxZoomed = !lightboxZoomed;
    lightboxEl?.classList.toggle('is-zoomed', lightboxZoomed);
    if (lightboxZoomBtn) lightboxZoomBtn.textContent = lightboxZoomed ? 'Fit to Screen' : 'Zoom In (1.8×)';
  });

  lightboxImg?.addEventListener('click', () => {
    lightboxZoomBtn?.click();
  });

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxEl?.addEventListener('click', (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });

  function buildPopulatedCategoryFilters() {
    if (!listFiltersHost) return;
    const counts = new Map();
    credentials.forEach((c) => {
      const cat = c.category || 'Other Credentials';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });

    listFiltersHost.replaceChildren();
    const makeBtn = (value, label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hall-chip${currentCategoryFilter === value ? ' is-selected' : ''}`;
      btn.dataset.hallCat = value;
      btn.setAttribute('aria-pressed', String(currentCategoryFilter === value));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        currentCategoryFilter = value;
        listFiltersHost.querySelectorAll('.hall-chip').forEach((b) => {
          const active = b.dataset.hallCat === value;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderListGrid();
      });
      listFiltersHost.appendChild(btn);
    };

    makeBtn('all', `All · ${credentials.length}`);
    counts.forEach((count, cat) => {
      makeBtn(cat, `${cat} · ${count}`);
    });
  }
  buildPopulatedCategoryFilters();

  function setMode(nextMode) {
    if (!webglAvailable && nextMode === 'gallery') nextMode = 'list';
    currentMode = nextMode;
    shell.setAttribute('data-mode', nextMode);
    hidePill();

    btnGallery?.classList.toggle('is-active', nextMode === 'gallery');
    btnGallery?.setAttribute('aria-pressed', String(nextMode === 'gallery'));
    btnList?.classList.toggle('is-active', nextMode === 'list');
    btnList?.setAttribute('aria-pressed', String(nextMode === 'list'));

    if (nextMode === 'gallery') {
      detailSection?.classList.remove('is-open');
      listSection?.classList.remove('is-open');
      window.setTimeout(() => {
        if (currentMode === 'gallery') {
          if (detailSection) { detailSection.hidden = true; detailSection.setAttribute('aria-hidden', 'true'); }
          if (listSection) { listSection.hidden = true; listSection.setAttribute('aria-hidden', 'true'); }
        }
      }, prefersReducedMotion ? 0 : 300);
    } else if (nextMode === 'list') {
      detailSection?.classList.remove('is-open');
      if (detailSection) { detailSection.hidden = true; detailSection.setAttribute('aria-hidden', 'true'); }
      if (listSection) {
        listSection.hidden = false;
        listSection.setAttribute('aria-hidden', 'false');
        listSection.scrollTop = 0;
        requestAnimationFrame(() => listSection.classList.add('is-open'));
      }
      renderListGrid();
    } else if (nextMode === 'detail') {
      listSection?.classList.remove('is-open');
      if (listSection) { listSection.hidden = true; listSection.setAttribute('aria-hidden', 'true'); }
      if (detailSection) {
        detailSection.hidden = false;
        detailSection.setAttribute('aria-hidden', 'false');
        detailSection.scrollTop = 0;
        requestAnimationFrame(() => detailSection.classList.add('is-open'));
      }
    }
  }

  function populateDetail(certIndex) {
    activeDetailIdx = certIndex;
    lastVisitedIdx = certIndex;
    const asset = certAssets[certIndex];
    const cred = asset.cred;

    if (detailImg) {
      detailImg.src = asset.dataUrl;
      detailImg.alt = `${cred.title} — ${cred.issuer} certification`;
    }
    if (detailIndexEl) detailIndexEl.textContent = `${cred.num} / ${String(credentials.length).padStart(2, '0')}`;
    if (navCounterEl) navCounterEl.textContent = `${cred.num} / ${String(credentials.length).padStart(2, '0')}`;
    if (detailEyebrow) detailEyebrow.textContent = `${cred.issuer.toUpperCase()}  ·  ${cred.category.toUpperCase()}  ·  #${cred.num}`;
    if (detailTitle) detailTitle.textContent = cred.title;
    if (detailIssuer) detailIssuer.textContent = `Issued by ${cred.issuer} — Awarded to Kart Leonil T. Mendoza`;
    if (detailDesc) detailDesc.textContent = cred.summary;
    if (detailCode) detailCode.textContent = `VERIFIED CREDENTIAL  ·  #${cred.num}`;
    if (detailSubline) {
      if (cred.verificationType === 'tesda') {
        detailSubline.textContent = 'TESDA National Certificate II competency record (Philippines RWAC Registry).';
      } else if (cred.verificationType === 'cursa') {
        detailSubline.textContent = 'Course completion certificate issued by Cursa — preview full plate or attach scan below.';
      } else {
        detailSubline.textContent = 'Digital badge verifiable on Credly (credly.com/users/kart-tena).';
      }
    }
    if (trackValEl) trackValEl.textContent = `${cred.track} · ${cred.category}`;
    if (verifyCta) {
      if (cred.verificationType === 'tesda') {
        verifyCta.href = cred.url;
        verifyCta.target = '_blank';
        verifyCta.textContent = 'TESDA RWAC REGISTRY ↗';
        verifyCta.dataset.action = 'external';
      } else if (cred.verificationType === 'cursa' || !cred.url) {
        verifyCta.href = '#zoom-plate';
        verifyCta.removeAttribute('target');
        verifyCta.textContent = 'INSPECT FULL PLATE ↗';
        verifyCta.dataset.action = 'lightbox';
      } else {
        verifyCta.href = cred.url;
        verifyCta.target = '_blank';
        verifyCta.textContent = 'VERIFY ON CREDLY ↗';
        verifyCta.dataset.action = 'external';
      }
    }
    if (photoStatusEl) {
      photoStatusEl.textContent = asset.customImg ? `Custom Photo (${asset.customLabel})` : 'Generated Archival Plate';
    }
    if (photoResetBtn) photoResetBtn.hidden = !asset.customImg;

    if (specChipsEl) {
      specChipsEl.replaceChildren();
      [cred.issuer, cred.category, cred.track, cred.date, `Code: ${cred.emblem}`].forEach((txt) => {
        const span = document.createElement('span');
        span.className = 'hall-chip';
        span.textContent = txt;
        specChipsEl.appendChild(span);
      });
    }

    if (accCompetencies) {
      accCompetencies.replaceChildren();
      const ul = document.createElement('ul');
      ul.style.display = 'flex';
      ul.style.flexDirection = 'column';
      ul.style.gap = '0.45rem';
      (cred.competencies || []).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = `— ${item}`;
        ul.appendChild(li);
      });
      accCompetencies.appendChild(ul);
    }

    if (accVerification) {
      const verifyNote =
        cred.verificationType === 'tesda'
          ? 'Verify via the official TESDA RWAC Registry above or request the NC II scan through the Raven Chamber.'
          : cred.verificationType === 'cursa'
            ? 'Issued upon completing the Cursa course. Attach the downloaded certificate image using "Preview Your Photo Here" above or in src/data/credentials.js.'
            : 'Use "Verify on Credly" above to inspect Kart Leonil T. Mendoza\'s live public Credly badge profile.';
      accVerification.textContent = `Recipient: Kart Leonil T. Mendoza · Category: ${cred.category} · Issuing Organization: ${cred.issuer} · Obtained: ${cred.date}. ${verifyNote}`;
    }

    if (accPhotoGuide) {
      accPhotoGuide.innerHTML = `Drop your official photo or scan into <code>public/assets/images/certs/cert-${cred.num}.jpg</code> and set <code>image: './assets/images/certs/cert-${cred.num}.jpg'</code> on entry <code>#${cred.num}</code> inside <code>src/data/credentials.js</code>. You can also test any photo live right now using <em>Preview Your Photo Here</em> above.`;
    }

    if (bandRowEl) {
      bandRowEl.replaceChildren();
      for (let offset = 0; offset < 4; offset++) {
        bandRowEl.appendChild(createExhibitionCard((certIndex + offset) % credentials.length));
      }
    }
  }

  function openCertificateDetail(certIndex, sourceRect = null) {
    window.clearTimeout(detailRevealTimer);
    populateDetail(certIndex);
    onPlayChime?.('arrive');

    detailMetaRow?.classList.remove('is-revealed');
    detailRight?.classList.remove('is-revealed');
    bandEl?.classList.remove('is-revealed');
    setMode('detail');

    const revealDetails = () => {
      detailMetaRow?.classList.add('is-revealed');
      detailRight?.classList.add('is-revealed');
      bandEl?.classList.add('is-revealed');
    };

    if (!sourceRect || prefersReducedMotion || !detailFrameBox) {
      detailFrameBox?.classList.remove('is-flight-hidden');
      revealDetails();
      return;
    }

    detailFrameBox.classList.add('is-flight-hidden');

    requestAnimationFrame(() => {
      const targetRect = detailFrameBox.getBoundingClientRect();
      if (targetRect.width < 20 || sourceRect.width < 20) {
        detailFrameBox.classList.remove('is-flight-hidden');
        revealDetails();
        return;
      }

      const flyer = document.createElement('div');
      flyer.className = 'hall-flyer';
      flyer.style.left = `${targetRect.left}px`;
      flyer.style.top = `${targetRect.top}px`;
      flyer.style.width = `${targetRect.width}px`;
      flyer.style.height = `${targetRect.height}px`;
      flyer.style.transformOrigin = 'top left';

      const img = document.createElement('img');
      img.src = certAssets[certIndex].dataUrl;
      img.alt = '';
      flyer.appendChild(img);
      document.body.appendChild(flyer);

      const dx = sourceRect.left - targetRect.left;
      const dy = sourceRect.top - targetRect.top;
      const sx = sourceRect.width / targetRect.width;
      const sy = sourceRect.height / targetRect.height;

      const anim = flyer.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
          { transform: 'translate(0px, 0px) scale(1, 1)' }
        ],
        { duration: 300, easing: 'cubic-bezier(0.25, 0.75, 0.25, 1)', fill: 'forwards' }
      );

      anim.onfinish = () => {
        detailFrameBox.classList.remove('is-flight-hidden');
        flyer.remove();
      };

      detailRevealTimer = window.setTimeout(revealDetails, 380);
    });
  }

  function createExhibitionCard(certIndex) {
    const asset = certAssets[certIndex];
    const cred = asset.cred;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hall-card';
    btn.setAttribute('aria-label', `Inspect ${cred.title} — ${cred.issuer}`);

    const frame = document.createElement('div');
    frame.className = 'hall-card__frame';
    const img = document.createElement('img');
    img.src = asset.dataUrl;
    img.alt = `${cred.title} certificate plate`;
    img.loading = 'lazy';
    frame.appendChild(img);

    const title = document.createElement('p');
    title.className = 'hall-card__title';
    title.textContent = cred.title;

    const issuer = document.createElement('p');
    issuer.className = 'hall-card__issuer';
    issuer.textContent = cred.issuer;

    const meta = document.createElement('p');
    meta.className = 'hall-card__meta';
    meta.textContent = `${cred.date} · #${cred.num}`;

    btn.append(frame, title, issuer, meta);
    btn.addEventListener('click', () => {
      const rect = frame.getBoundingClientRect();
      if (detailSection) detailSection.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      openCertificateDetail(certIndex, rect);
    });
    return btn;
  }

  function renderListGrid() {
    if (!listGridEl) return;
    listGridEl.replaceChildren();
    credentials.forEach((cred, idx) => {
      if (currentCategoryFilter !== 'all' && cred.category !== currentCategoryFilter) return;
      listGridEl.appendChild(createExhibitionCard(idx));
    });
  }

  function returnToRoomFocusing(certIndex) {
    setMode('gallery');
    if (!outerSlotsList.length) return;
    let bestMesh = outerSlotsList[0];
    let bestDist = Infinity;
    outerSlotsList.forEach((mesh) => {
      if (mesh.userData.certIndex !== certIndex) return;
      const candidate = shortestAngleNear(mesh.userData.angle, pose.th);
      const dist = Math.abs(candidate - pose.th);
      if (dist < bestDist) {
        bestDist = dist;
        bestMesh = mesh;
      }
    });
    if (bestMesh) focusOnMesh(bestMesh);
  }

  /* =========================================================================
     6. RESIZE, ALIGNMENT & LIFECYCLE (`setActive`)
     ========================================================================= */
  function alignEnterCollectionLink() {
    if (!headlineEl || !enterListBtn) return;
    const row = headlineEl.parentElement;
    if (!row) return;
    if (isSmallScreen) {
      row.classList.remove('is-stacked');
      enterListBtn.style.left = '';
      return;
    }
    row.classList.remove('is-stacked');
    const shellRect = shell.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const hRect = headlineEl.getBoundingClientRect();
    const uPx = parseFloat(getComputedStyle(shell).getPropertyValue('--u')) || 1;
    const desiredLeft = Math.round(hRect.right - rowRect.left + 26 * uPx);
    const availableWidth = shellRect.right - rowRect.left - 24;
    if (desiredLeft + enterListBtn.offsetWidth > availableWidth) {
      row.classList.add('is-stacked');
      enterListBtn.style.left = '';
    } else {
      enterListBtn.style.left = `${desiredLeft}px`;
    }
  }

  function resizeRenderer() {
    if (!isActive) return;
    isSmallScreen = smallScreenQuery.matches;
    if (webglAvailable && renderer && camera) {
      const width = Math.max(1, galleryEl.clientWidth);
      const height = Math.max(1, galleryEl.clientHeight);
      camera.fov = width >= height ? 56 : 70;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    alignEnterCollectionLink();
    if (focusedMesh && isSmallScreen) positionSmallScreenPill();
  }

  function playHallEntrance() {
    const masks = Array.from(shell.querySelectorAll('.hall-gui .hall-mask__in'));
    masks.forEach((el, idx) => {
      el.style.setProperty('--hall-delay', `${180 + idx * 55}ms`);
    });
    veilEl?.classList.add('is-cleared');
    shell.classList.add('is-entered');

    if (!prefersReducedMotion && webglAvailable) {
      const finalPose = getWalkPose(walkTarget);
      pose.th = finalPose.th + 0.16;
      pose.r = finalPose.r - 0.35;
      pose.yaw = finalPose.yaw;
      pose.y = finalPose.y;
      pose.pitch = finalPose.pitch;
      startGlide(finalPose, 1250, 'intro');
    } else {
      Object.assign(pose, getWalkPose(walkTarget));
    }
    alignEnterCollectionLink();
    updateHintsAndCounter();
  }

  function setActive(active, { keepFocus = false } = {}) {
    isActive = Boolean(active);
    wrap.hidden = !isActive;
    wrap.classList.toggle('is-active', isActive);
    wrap.setAttribute('aria-hidden', String(!isActive));

    if (isActive) {
      if (!keepFocus) {
        focusedMesh = null;
        glide = null;
      }
      if (detailSection) {
        detailSection.classList.remove('is-open');
        detailSection.hidden = true;
        detailSection.setAttribute('aria-hidden', 'true');
      }
      if (listSection) {
        listSection.classList.remove('is-open');
        listSection.hidden = true;
        listSection.setAttribute('aria-hidden', 'true');
      }
      if (!webglAvailable) {
        if (fallbackBanner) fallbackBanner.hidden = false;
        setMode('list');
      } else {
        setMode('gallery');
      }
      resizeRenderer();
      requestAnimationFrame(() => {
        resizeRenderer();
        if (!introPlayed) {
          introPlayed = true;
          playHallEntrance();
        } else if (!focusedMesh && !prefersReducedMotion && webglAvailable) {
          pose.th += 0.08;
          pose.r -= 0.18;
          updateHintsAndCounter();
        }
      });
    } else {
      closeLightbox();
      hidePill();
    }
  }

  /* =========================================================================
     7. POINTER, WHEEL, KEYBOARD & UI LISTENERS
     ========================================================================= */
  let pointerDown = false;
  let dragStarted = false;
  let downX = 0;
  let downY = 0;
  let dragStartTarget = 0;

  galleryEl.addEventListener('pointerdown', (e) => {
    if (!isActive || currentMode !== 'gallery') return;
    pointerDown = true;
    dragStarted = false;
    downX = e.clientX;
    downY = e.clientY;
    dragStartTarget = focusedMesh ? pose.th + getWalkOffset() : walkTarget;
    if (galleryEl.setPointerCapture) {
      try { galleryEl.setPointerCapture(e.pointerId); } catch {}
    }
  });

  galleryEl.addEventListener('pointermove', (e) => {
    if (!isActive || currentMode !== 'gallery') return;

    if (pointerDown) {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (!dragStarted && Math.hypot(dx, dy) > 6) {
        dragStarted = true;
        galleryEl.classList.add('is-dragging');
        if (focusedMesh) stepBackFromFocus(0);
        glide = null;
      }
      if (dragStarted) {
        const dominant = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        const sens = isSmallScreen ? 0.0042 : 0.0022;
        walkTarget = dragStartTarget + dominant * sens;
        hidePill();
        return;
      }
    }

    const hit = raycastFromEvent(e);
    if (hoveredMesh && hoveredMesh !== hit && hoveredMesh.userData.frameMat) {
      hoveredMesh.userData.frameMat.color.set('#B8893E');
    }
    hoveredMesh = hit;
    if (hoveredMesh && hoveredMesh.userData.frameMat) {
      hoveredMesh.userData.frameMat.color.set('#E8C57B');
    }
    galleryEl.classList.toggle('is-hover-card', Boolean(hit));

    if (!isSmallScreen) {
      if (focusedMesh && hit === focusedMesh) {
        showPillAt(lastPointerLocalX, lastPointerLocalY);
      } else {
        hidePill();
      }
    }
  });

  galleryEl.addEventListener('pointerup', (e) => {
    if (!pointerDown) return;
    pointerDown = false;
    galleryEl.classList.remove('is-dragging');
    if (dragStarted) { dragStarted = false; return; }

    const hit = raycastFromEvent(e);
    if (hit) {
      if (focusedMesh === hit) {
        openCertificateDetail(hit.userData.certIndex, getProjectedScreenRect(hit));
      } else {
        focusOnMesh(hit);
      }
    } else if (focusedMesh) {
      stepBackFromFocus(0);
    }
  });

  galleryEl.addEventListener('pointercancel', () => {
    pointerDown = false;
    dragStarted = false;
    galleryEl.classList.remove('is-dragging');
  });

  galleryEl.addEventListener('pointerleave', () => {
    if (hoveredMesh?.userData.frameMat) hoveredMesh.userData.frameMat.color.set('#B8893E');
    hoveredMesh = null;
    galleryEl.classList.remove('is-hover-card');
    if (!isSmallScreen) hidePill();
  });

  galleryEl.addEventListener(
    'wheel',
    (e) => {
      if (!isActive || currentMode !== 'gallery') return;
      e.preventDefault();
      let raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) raw *= 33;
      const deltaAngle = -raw * 0.0016;
      if (focusedMesh) stepBackFromFocus(deltaAngle);
      else { glide = null; walkTarget += deltaAngle; }
    },
    { passive: false }
  );

  function stepCorridor(dir) {
    if (focusedMesh) stepBackFromFocus(0);
    glide = null;
    const D = getWalkOffset();
    walkTarget = (Math.round((walkTarget - D) / STEP) - dir) * STEP + D;
  }

  prevBtn?.addEventListener('click', () => stepCorridor(-1));
  nextBtn?.addEventListener('click', () => stepCorridor(1));
  btnGallery?.addEventListener('click', () => setMode('gallery'));
  btnList?.addEventListener('click', () => setMode('list'));
  navGalleryBtn?.addEventListener('click', () => returnToRoomFocusing(lastVisitedIdx));
  logoBtn?.addEventListener('click', () => returnToRoomFocusing(lastVisitedIdx));
  navListBtn?.addEventListener('click', () => setMode('list'));
  enterListBtn?.addEventListener('click', () => setMode('list'));
  backKingdomBtn?.addEventListener('click', () => onBackToKingdom?.());

  detailBackBtn?.addEventListener('click', () => returnToRoomFocusing(activeDetailIdx));
  viewInRoomBtn?.addEventListener('click', () => returnToRoomFocusing(activeDetailIdx));
  zoomCertBtn?.addEventListener('click', () => openLightbox(activeDetailIdx));
  detailFrameBox?.addEventListener('click', () => openLightbox(activeDetailIdx));
  verifyCta?.addEventListener('click', (e) => {
    if (verifyCta.dataset.action === 'lightbox') {
      e.preventDefault();
      openLightbox(activeDetailIdx);
    }
  });

  copyCredBtn?.addEventListener('click', async () => {
    const cred = credentials[activeDetailIdx];
    if (!cred) return;
    const summaryText = `${cred.title} — ${cred.issuer} (${cred.date}) | Kart Leonil T. Mendoza | Verify: ${cred.url}`;
    try {
      await navigator.clipboard.writeText(summaryText);
      onShowToast?.('Credential summary copied');
    } catch {
      onShowToast?.('Clipboard unavailable');
    }
  });

  const MOUNT_LABELS = {
    bronze: 'Archival Bronze Mat',
    steel: 'Valyrian Steel Rim',
    minimal: 'Frameless Print'
  };

  mountChipBtns.forEach((chip) => {
    chip.addEventListener('click', () => {
      const mount = chip.dataset.mount;
      mountChipBtns.forEach((c) => c.classList.toggle('is-selected', c === chip));
      if (detailFrameBox) detailFrameBox.setAttribute('data-mount', mount);
      if (mountValEl) mountValEl.textContent = MOUNT_LABELS[mount] || 'Archival Bronze Mat';
    });
  });

  photoUploadInput?.addEventListener('change', () => {
    const file = photoUploadInput.files?.[0];
    if (!file) return;
    const asset = certAssets[activeDetailIdx];
    if (!asset) return;
    const objectUrl = URL.createObjectURL(file);
    loadConfiguredImage(asset, objectUrl, file.name).then(() => {
      if (detailImg) detailImg.src = asset.dataUrl;
      if (photoStatusEl) photoStatusEl.textContent = `Live Preview (${file.name})`;
      if (photoResetBtn) photoResetBtn.hidden = false;
      renderListGrid();
      onShowToast?.(`Hung "${file.name}" on the 3D Hall walls`);
    });
    photoUploadInput.value = '';
  });

  photoResetBtn?.addEventListener('click', () => {
    const asset = certAssets[activeDetailIdx];
    if (!asset) return;
    loadConfiguredImage(asset, asset.cred.image || '', '').then(() => {
      if (detailImg) detailImg.src = asset.dataUrl;
      if (photoStatusEl) photoStatusEl.textContent = asset.customImg ? `Custom Photo (${asset.customLabel})` : 'Generated Archival Plate';
      if (photoResetBtn) photoResetBtn.hidden = !asset.customImg;
      renderListGrid();
      onShowToast?.('Restored archival certificate plate');
    });
  });

  shell.querySelectorAll('.hall-accord__head').forEach((head) => {
    head.addEventListener('click', () => {
      const row = head.closest('.hall-accord');
      if (!row) return;
      const willOpen = !row.classList.contains('is-open');
      row.classList.toggle('is-open', willOpen);
      head.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // Keyboard navigation while Hall is active
  window.addEventListener('keydown', (e) => {
    if (!isActive) return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      if (lightboxEl && !lightboxEl.hidden) {
        e.preventDefault();
        closeLightbox();
      } else if (currentMode === 'detail' || currentMode === 'list') {
        e.preventDefault();
        returnToRoomFocusing(lastVisitedIdx);
      } else if (focusedMesh) {
        e.preventDefault();
        stepBackFromFocus(0);
      } else {
        e.preventDefault();
        onBackToKingdom?.();
      }
      return;
    }

    if (currentMode === 'gallery') {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); stepCorridor(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); stepCorridor(-1); }
    }
  });

  // Load any user-configured certificate photos + re-render canvases once fonts finish
  const photoPromises = certAssets.map((asset) => loadConfiguredImage(asset, asset.cred.image));
  const fontsPromise = document.fonts?.ready || Promise.resolve();
  Promise.all([...photoPromises, fontsPromise]).then(() => {
    certAssets.forEach((asset) => renderCertificateCanvas(asset));
    drawWallLabels();
    if (isActive) alignEnterCollectionLink();
  });

  window.addEventListener('resize', resizeRenderer);

  // 60FPS Render Loop (runs ONLY when Hall is active & in gallery mode & tab is visible!)
  let lastFrameTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    if (!isActive || !webglAvailable || document.hidden || currentMode !== 'gallery') return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (glide) {
      const rawT = Math.min(1, (now - glide.start) / glide.duration);
      if (glide.type === 'intro') {
        const e = rawT === 1 ? 1 : 1 - Math.pow(2, -10 * rawT);
        pose.th = glide.from.th + (glide.to.th - glide.from.th) * e;
        pose.r = glide.from.r + (glide.to.r - glide.from.r) * e;
        pose.yaw = glide.from.yaw + (glide.to.yaw - glide.from.yaw) * e;
        pose.y = glide.from.y + (glide.to.y - glide.from.y) * e;
        pose.pitch = glide.from.pitch + (glide.to.pitch - glide.from.pitch) * e;
      } else {
        const eTh = 1 - Math.pow(1 - rawT, 4);
        const eYaw = 1 - Math.pow(1 - rawT, 2);
        const ePos = 1 - Math.pow(1 - rawT, 3);
        pose.th = glide.from.th + (glide.to.th - glide.from.th) * eTh;
        pose.yaw = glide.from.yaw + (glide.to.yaw - glide.from.yaw) * eYaw;
        pose.r = glide.from.r + (glide.to.r - glide.from.r) * ePos;
        pose.y = glide.from.y + (glide.to.y - glide.from.y) * ePos;
        pose.pitch = glide.from.pitch + (glide.to.pitch - glide.from.pitch) * ePos;
      }
      if (rawT >= 1) {
        Object.assign(pose, glide.to);
        const finishedType = glide.type;
        glide = null;
        if (finishedType === 'focus' && isSmallScreen) positionSmallScreenPill();
      }
    } else if (!focusedMesh) {
      if (prefersReducedMotion) pose.th = walkTarget;
      else pose.th += (walkTarget - pose.th) * (1 - Math.exp(-dt / 0.36));

      const targetWalk = getWalkPose(pose.th);
      pose.r += (targetWalk.r - pose.r) * 0.12;
      pose.yaw += (targetWalk.yaw - pose.yaw) * 0.12;
      pose.y += (targetWalk.y - pose.y) * 0.12;
      pose.pitch += (targetWalk.pitch - pose.pitch) * 0.12;
    }

    applyCameraPose(pose);
    renderer.render(scene, camera);
    updateHintsAndCounter();
  }
  requestAnimationFrame(animate);

  return {
    setActive,
    focusCertificate(idx) {
      if (!isActive) setActive(true);
      returnToRoomFocusing(idx);
    },
    openList() {
      if (!isActive) setActive(true);
      setMode('list');
    },
    isOpen: () => isActive
  };
}
