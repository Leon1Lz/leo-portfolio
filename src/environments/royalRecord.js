/**
 * PART 10 — THE ROYAL RECORD CHAMBER (Resume 3D Environment, Phase B Upgraded)
 * Candlelit royal document vault featuring a heavy carved oak scriptorium desk,
 * an illuminated calligraphic medieval parchment decree with crimson wax seal,
 * layered flickering candlestick flames, desktop soft shadows, and golden dust motes.
 */

import * as THREE from 'three';
import {
  createFlameGroup,
  createPaletteMaterials,
  createParticleField,
  disposeGroup,
  PALETTE
} from '../scene/materials.js';

function createRoyalDecreeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const g = c.getContext('2d');

  // Aged royal vellum parchment gradient
  const bg = g.createRadialGradient(256, 300, 40, 256, 320, 420);
  bg.addColorStop(0, '#eadec2');
  bg.addColorStop(0.7, '#d5c49e');
  bg.addColorStop(1, '#b6a076');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 640);

  // Subtle vellum fibers
  for (let i = 0; i < 1200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 640;
    g.fillStyle = i % 2 === 0 ? 'rgba(92, 68, 36, 0.08)' : 'rgba(255, 248, 232, 0.1)';
    g.fillRect(x, y, 2, 2);
  }

  // Double Illuminated Royal Gold Ornamental Border
  g.strokeStyle = '#9d7933';
  g.lineWidth = 6;
  g.strokeRect(26, 26, 460, 588);
  g.lineWidth = 2;
  g.strokeRect(38, 38, 436, 564);

  // Corner Flourish Diamonds
  [
    [48, 48],
    [464, 48],
    [48, 592],
    [464, 592]
  ].forEach(([fx, fy]) => {
    g.fillStyle = '#9d7933';
    g.beginPath();
    g.moveTo(fx, fy - 7);
    g.lineTo(fx + 7, fy);
    g.lineTo(fx, fy + 7);
    g.lineTo(fx - 7, fy);
    g.closePath();
    g.fill();
  });

  // Heraldic Crest Diamond Emblem at Top
  g.strokeStyle = '#8e6b27';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(256, 98, 28, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#8e6b27';
  g.beginPath();
  g.moveTo(256, 78);
  g.lineTo(270, 98);
  g.lineTo(256, 118);
  g.lineTo(242, 98);
  g.closePath();
  g.fill();

  // Royal Charter Typography
  g.textAlign = 'center';
  g.fillStyle = '#7e5c1f';
  g.font = 'bold 18px Georgia, serif';
  g.fillText('THE ROYAL RECORD · HOUSE OF LEO', 256, 158);

  g.fillStyle = '#251c14';
  g.font = 'bold 28px Georgia, serif';
  g.fillText('KART LEONIL MENDOZA', 256, 198);

  g.fillStyle = '#5a432a';
  g.font = 'italic 17px Georgia, serif';
  g.fillText('Web Developer & Software Engineering Student', 256, 226);

  // Ornamental Divider
  g.strokeStyle = '#9d7933';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(116, 248);
  g.lineTo(396, 248);
  g.stroke();

  // Structured Charter Sections (simulated clean calligraphic body)
  g.textAlign = 'left';
  const sections = [
    { y: 282, title: 'I. ROYAL CREDENTIALS', lines: [345, 320, 290] },
    { y: 374, title: 'II. ARSENAL & CRAFT', lines: [350, 310, 332] },
    { y: 466, title: 'III. THE ACADEMY', lines: [330, 280] }
  ];
  sections.forEach((sec) => {
    g.fillStyle = '#7e5c1f';
    g.font = 'bold 14px Georgia, serif';
    g.fillText(sec.title, 74, sec.y);
    g.fillStyle = 'rgba(38, 28, 20, 0.72)';
    sec.lines.forEach((lw, idx) => {
      g.fillRect(74, sec.y + 14 + idx * 17, lw, 4.5);
    });
  });

  // Signature Line bottom-left (leaving bottom-right open for 3D wax seal)
  g.strokeStyle = '#5a432a';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(74, 558);
  g.lineTo(246, 558);
  g.stroke();
  g.fillStyle = '#5a432a';
  g.font = 'italic 15px Georgia, serif';
  g.fillText('Sealed in Obsidian & Gold', 74, 578);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { disposable: true };
  return tex;
}

export function createRoyalRecord({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const useShadows = !isMobile;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mats.stoneFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = useShadows;
  root.add(floor);

  // Back Stone Alcove Arch
  const alcoveArch = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.34, 8, 28, Math.PI), mats.stoneWall);
  alcoveArch.position.set(1.8, 0.2, -4.6);
  alcoveArch.receiveShadow = useShadows;
  root.add(alcoveArch);

  const goldTrimArch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.045, 6, 28, Math.PI), mats.royalGold);
  goldTrimArch.position.set(1.8, 0.2, -4.5);
  root.add(goldTrimArch);

  // Dark Carved Royal Document Table
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 2.0), mats.darkWood);
  tableTop.position.set(2.1, 1.3, -1.6);
  tableTop.castShadow = useShadows;
  tableTop.receiveShadow = useShadows;
  root.add(tableTop);

  [-1.7, 1.7].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.3, 1.5), mats.darkIron);
    leg.position.set(2.1 + lx, 0.65, -1.6);
    leg.castShadow = useShadows;
    root.add(leg);
  });

  // Floating Unfurled Illuminated Royal Scroll + Gold Rollers + Crimson Seal
  const scrollGroup = new THREE.Group();
  scrollGroup.position.set(2.1, 2.85, -1.55);
  scrollGroup.rotation.y = -0.22;
  root.add(scrollGroup);

  const decreeFrontMat = new THREE.MeshStandardMaterial({
    map: createRoyalDecreeTexture(),
    roughness: 0.72,
    metalness: 0.08,
    envMapIntensity: 0.32
  });

  const parchmentSheet = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.25, 0.045),
    [mats.parchment, mats.parchment, mats.parchment, mats.parchment, decreeFrontMat, mats.parchment]
  );
  parchmentSheet.castShadow = useShadows;
  scrollGroup.add(parchmentSheet);

  const borderFrame = new THREE.Mesh(new THREE.BoxGeometry(1.84, 2.32, 0.02), mats.royalGold);
  borderFrame.position.z = -0.015;
  scrollGroup.add(borderFrame);

  [-1.16, 1.16].forEach((ry) => {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.15, 14), mats.darkWood);
    roller.rotation.z = Math.PI / 2;
    roller.position.y = ry;
    roller.castShadow = useShadows;
    scrollGroup.add(roller);

    [-1.14, 1.14].forEach((capX) => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.royalGold);
      finial.position.set(capX, ry, 0);
      scrollGroup.add(finial);
    });
  });

  const waxSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.06, 14),
    new THREE.MeshStandardMaterial({ color: 0x8b2828, roughness: 0.42, metalness: 0.22 })
  );
  waxSeal.rotation.x = Math.PI / 2;
  waxSeal.position.set(0.45, -0.68, 0.05);
  scrollGroup.add(waxSeal);

  const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 16), mats.royalGold);
  sealRim.position.set(0.45, -0.68, 0.085);
  scrollGroup.add(sealRim);

  // Twin Table Candlesticks with Layered Flickering Flames
  const flames = [];
  [0.45, 3.75].forEach((cx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.62, 8), mats.royalGold);
    stick.position.set(cx, 1.72, -1.1);
    stick.castShadow = useShadows;
    root.add(stick);

    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 8), mats.parchment);
    candle.position.set(cx, 2.18, -1.1);
    root.add(candle);

    const flameObj = createFlameGroup('gold', 0.46);
    flameObj.group.position.set(cx, 2.34, -1.1);
    root.add(flameObj.group);
    flames.push(flameObj);
  });

  root.add(new THREE.AmbientLight(0x2a2730, 1.35));
  const candleLight = new THREE.PointLight(0xebbf6d, 40, 18, 1.45);
  candleLight.position.set(2.1, 3.4, 0.4);
  root.add(candleLight);

  const rimIce = new THREE.DirectionalLight(PALETTE.ice, 1.55);
  rimIce.position.set(-5, 8, 4);
  if (useShadows) {
    rimIce.castShadow = true;
    rimIce.shadow.mapSize.set(1024, 1024);
    rimIce.shadow.camera.left = -7;
    rimIce.shadow.camera.right = 7;
    rimIce.shadow.camera.top = 7;
    rimIce.shadow.camera.bottom = -7;
    rimIce.shadow.camera.near = 1;
    rimIce.shadow.camera.far = 22;
    rimIce.shadow.bias = -0.0005;
  }
  root.add(rimIce);

  const motes = createParticleField(isMobile ? 42 : 95, 'gold', 0.13, 12, 8, 12);
  root.add(motes.points);

  return {
    root,
    fogColor: 0x0b0b10,
    fogDensity: 0.052,
    defaultCam: { pos: [-1.2, 3.05, 5.4], lookAt: [1.3, 2.65, -1.6] },
    update(dt, t, reducedMotion) {
      if (reducedMotion) return;
      scrollGroup.position.y = 2.85 + Math.sin(t * 1.45) * 0.09;
      scrollGroup.rotation.y = -0.22 + Math.sin(t * 0.6) * 0.12;
      candleLight.intensity = 38 + Math.sin(t * 5.2) * 2.8 + Math.cos(t * 8.4) * 1.1;
      flames.forEach((f, i) => {
        const flick = 0.88 + Math.sin(t * 7.6 + i * 2.1) * 0.18 + Math.cos(t * 12.2 + i) * 0.07;
        f.outer.scale.set(0.95, flick, 0.95);
        f.core.scale.set(1, 0.92 + Math.sin(t * 10.4 + i) * 0.14, 1);
        const hs = f.baseHaloScale * (0.94 + Math.sin(t * 5.5 + i * 2) * 0.1);
        f.halo.scale.set(hs, hs * 1.2, 1);
      });
      const pos = motes.positions;
      for (let i = 0; i < motes.count; i++) {
        pos[i * 3 + 1] += motes.speeds[i] * dt * 0.4;
        if (pos[i * 3 + 1] > motes.spreadY) pos[i * 3 + 1] = 0.2;
      }
      motes.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
