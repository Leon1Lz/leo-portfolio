/**
 * PART 5 — THE ROYAL ARCHIVES (About Me 3D Environment, Phase B Upgraded)
 * Grand medieval library chamber with instanced leather & gilded tomes
 * (cutting ~405 book draw calls down to 2), vaulted gothic stone arches,
 * layered flickering candelabra flames, illuminated manuscript lectern,
 * desktop soft shadows, and drifting golden dust motes.
 */

import * as THREE from 'three';
import {
  createFlameGroup,
  createPaletteMaterials,
  createParticleField,
  disposeGroup,
  PALETTE
} from '../scene/materials.js';

function createManuscriptPageTexture(isLeft) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d');

  const bg = g.createLinearGradient(0, 0, 256, 320);
  bg.addColorStop(0, '#e3d6b8');
  bg.addColorStop(1, '#c7b58e');
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 320);

  // Ornamental gold rule border
  g.strokeStyle = '#9c7a36';
  g.lineWidth = 3;
  g.strokeRect(16, 16, 224, 288);
  g.lineWidth = 1;
  g.strokeRect(22, 22, 212, 276);

  if (isLeft) {
    // Illuminated drop cap + royal heading
    g.fillStyle = '#8b2828';
    g.fillRect(34, 38, 42, 42);
    g.strokeStyle = '#c5a45b';
    g.lineWidth = 2;
    g.strokeRect(34, 38, 42, 42);
    g.fillStyle = '#f3e5c0';
    g.font = 'bold 28px Georgia, serif';
    g.fillText('L', 45, 69);

    g.fillStyle = '#33261a';
    g.font = 'bold 12px Georgia, serif';
    g.fillText('CHRONICLE OF', 88, 54);
    g.fillText('HOUSE LEO', 88, 72);
  } else {
    // Celestial diagram emblem at top right page
    g.strokeStyle = '#9c7a36';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(128, 66, 26, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(128, 36);
    g.lineTo(128, 96);
    g.moveTo(98, 66);
    g.lineTo(158, 66);
    g.stroke();
  }

  // Simulated medieval calligraphy lines
  g.fillStyle = 'rgba(42, 31, 22, 0.72)';
  for (let row = 0; row < 12; row++) {
    const y = 108 + row * 15;
    const lineW = row === 11 ? 110 : 178 - ((row * 19) % 28);
    g.fillRect(36, y, lineW, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { disposable: true };
  return tex;
}

export function createRoyalArchives({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const useShadows = !isMobile;

  // Polished Obsidian Stone Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), mats.stoneFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = useShadows;
  root.add(floor);

  // Vaulted Gothic Ceiling Ribs spanning the Archives
  for (let r = 0; r < 3; r++) {
    const zPos = -1.2 - r * 3.8;
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(9.2, 0.24, 7, 28, Math.PI),
      mats.stoneWall
    );
    arch.position.set(0, 4.4, zPos);
    root.add(arch);

    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(8.92, 0.04, 6, 28, Math.PI),
      mats.royalGold
    );
    trim.position.set(0, 4.4, zPos + 0.08);
    root.add(trim);
  }

  // Curved Semi-Circular Grand Library Shelves with Instanced Tomes
  const shelfCount = isMobile ? 5 : 9;
  const booksInRow = isMobile ? 6 : 9;
  const bookPalette = [
    new THREE.Color(0x4b2422), // Oxblood leather
    new THREE.Color(0x223047), // Midnight folio
    new THREE.Color(0x3f3424), // Aged umber
    new THREE.Color(0x523923), // Chestnut binding
    new THREE.Color(0x262c38)  // Obsidian slate
  ];

  const backGeo = new THREE.BoxGeometry(2.5, 7.6, 0.24);
  const sideGeo = new THREE.BoxGeometry(0.18, 7.6, 0.72);
  const crownGeo = new THREE.BoxGeometry(2.75, 0.28, 0.85);
  const plankGeo = new THREE.BoxGeometry(2.35, 0.1, 0.65);

  const leatherTransforms = [];
  const leatherColors = [];
  const goldTransforms = [];
  const caseMatrix = new THREE.Matrix4();
  const localMatrix = new THREE.Matrix4();
  const worldMatrix = new THREE.Matrix4();
  const tempPos = new THREE.Vector3();
  const tempQuat = new THREE.Quaternion();
  const tempScale = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < shelfCount; i++) {
    const frac = shelfCount === 1 ? 0 : i / (shelfCount - 1) - 0.5;
    const angle = frac * Math.PI * 1.05;
    const radius = 8.4;
    const caseX = Math.sin(angle) * radius;
    const caseZ = -Math.cos(angle) * radius;

    const caseGroup = new THREE.Group();
    caseGroup.position.set(caseX, 0, caseZ);
    caseGroup.rotation.y = -angle;

    const back = new THREE.Mesh(backGeo, mats.darkWood);
    back.position.y = 3.8;
    back.receiveShadow = useShadows;
    caseGroup.add(back);

    [-1.2, 1.2].forEach((sx) => {
      const side = new THREE.Mesh(sideGeo, mats.darkWood);
      side.position.set(sx, 3.8, 0.25);
      side.castShadow = useShadows;
      caseGroup.add(side);
    });

    const crown = new THREE.Mesh(crownGeo, mats.royalGold);
    crown.position.set(0, 7.68, 0.25);
    caseGroup.add(crown);

    tempPos.set(caseX, 0, caseZ);
    tempQuat.setFromAxisAngle(upAxis, -angle);
    tempScale.set(1, 1, 1);
    caseMatrix.compose(tempPos, tempQuat, tempScale);

    for (let row = 0; row < 5; row++) {
      const sy = 1.15 + row * 1.25;
      const plank = new THREE.Mesh(plankGeo, mats.darkWood);
      plank.position.set(0, sy, 0.25);
      caseGroup.add(plank);

      for (let b = 0; b < booksInRow; b++) {
        const bw = 0.16 + ((b + row) % 3) * 0.035;
        const bh = 0.68 + ((b * 3 + row) % 4) * 0.09;
        const bx = -0.96 + (b / booksInRow) * 1.95;
        const by = sy + bh * 0.5 + 0.05;
        const tilt = ((b + row + i) % 11 === 0) ? 0.12 : 0;

        tempPos.set(bx, by, 0.28);
        tempQuat.setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt);
        tempScale.set(bw, bh, 1);
        localMatrix.compose(tempPos, tempQuat, tempScale);
        worldMatrix.multiplyMatrices(caseMatrix, localMatrix);

        if (b % 5 === 0) {
          goldTransforms.push(worldMatrix.clone());
        } else {
          leatherTransforms.push(worldMatrix.clone());
          leatherColors.push(bookPalette[(b + row + i) % bookPalette.length]);
        }
      }
    }

    root.add(caseGroup);
  }

  // 2 InstancedMesh Draw Calls for ALL ~405 Library Tomes
  const bookGeo = new THREE.BoxGeometry(1, 1, 0.44);
  const leatherBookMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.16,
    envMapIntensity: 0.35
  });

  const instLeatherBooks = new THREE.InstancedMesh(bookGeo, leatherBookMat, leatherTransforms.length);
  leatherTransforms.forEach((m, idx) => {
    instLeatherBooks.setMatrixAt(idx, m);
    instLeatherBooks.setColorAt(idx, leatherColors[idx]);
  });
  instLeatherBooks.instanceMatrix.needsUpdate = true;
  if (instLeatherBooks.instanceColor) instLeatherBooks.instanceColor.needsUpdate = true;
  root.add(instLeatherBooks);

  const instGoldBooks = new THREE.InstancedMesh(bookGeo, mats.royalGold, goldTransforms.length);
  goldTransforms.forEach((m, idx) => instGoldBooks.setMatrixAt(idx, m));
  instGoldBooks.instanceMatrix.needsUpdate = true;
  root.add(instGoldBooks);

  // Central Reading Dais & Ancient Illuminated Manuscript Lectern
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.55, 0.34, 8), mats.stoneWall);
  dais.position.set(2.4, 0.17, -1.8);
  dais.receiveShadow = useShadows;
  dais.castShadow = useShadows;
  root.add(dais);

  const daisRing = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.03, 6, 24), mats.royalGold);
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.set(2.4, 0.35, -1.8);
  root.add(daisRing);

  const lecternStand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 1.55, 8), mats.darkIron);
  lecternStand.position.set(2.4, 1.1, -1.8);
  lecternStand.castShadow = useShadows;
  root.add(lecternStand);

  const leftPageMat = new THREE.MeshStandardMaterial({
    map: createManuscriptPageTexture(true),
    roughness: 0.72,
    metalness: 0.08
  });
  const rightPageMat = new THREE.MeshStandardMaterial({
    map: createManuscriptPageTexture(false),
    roughness: 0.72,
    metalness: 0.08
  });

  const openBook = new THREE.Group();
  openBook.position.set(2.4, 1.95, -1.8);
  openBook.rotation.set(0.38, -0.35, 0);
  const bookCover = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.04, 1.04), mats.darkWood);
  openBook.add(bookCover);

  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.045, 0.96), [
    mats.parchment, mats.parchment, leftPageMat, mats.parchment, mats.parchment, mats.parchment
  ]);
  leftPage.position.set(-0.36, 0.04, 0);
  leftPage.rotation.z = -0.14;
  leftPage.castShadow = useShadows;

  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.045, 0.96), [
    mats.parchment, mats.parchment, rightPageMat, mats.parchment, mats.parchment, mats.parchment
  ]);
  rightPage.position.set(0.36, 0.04, 0);
  rightPage.rotation.z = 0.14;
  rightPage.castShadow = useShadows;

  openBook.add(leftPage, rightPage);
  root.add(openBook);

  // Floating Iron & Gold Candelabra with Layered Flickering Flames
  const flames = [];
  const candlePositions = [
    [-3.4, 2.1, -3.4],
    [4.4, 2.1, -3.4],
    [0.2, 2.4, -5.8]
  ];
  candlePositions.forEach(([cx, cy, cz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, cy, 8), mats.darkIron);
    pole.position.set(cx, cy * 0.5, cz);
    pole.castShadow = useShadows;
    root.add(pole);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.12, 0.14, 8), mats.royalGold);
    bowl.position.set(cx, cy, cz);
    root.add(bowl);

    const flameObj = createFlameGroup('gold', 0.58);
    flameObj.group.position.set(cx, cy + 0.08, cz);
    root.add(flameObj.group);
    flames.push(flameObj);
  });

  // Atmospheric Warm Library Candlelight + Soft-Shadow Ice Moonlight
  root.add(new THREE.AmbientLight(0x2d2a34, 1.3));
  const candleKey = new THREE.PointLight(0xe5ba6c, 38, 22, 1.45);
  candleKey.position.set(2.4, 3.6, -1.2);
  root.add(candleKey);

  const rimMoon = new THREE.DirectionalLight(PALETTE.ice, 1.75);
  rimMoon.position.set(-6, 9, 4);
  if (useShadows) {
    rimMoon.castShadow = true;
    rimMoon.shadow.mapSize.set(1024, 1024);
    rimMoon.shadow.camera.left = -10;
    rimMoon.shadow.camera.right = 10;
    rimMoon.shadow.camera.top = 10;
    rimMoon.shadow.camera.bottom = -10;
    rimMoon.shadow.camera.near = 1;
    rimMoon.shadow.camera.far = 26;
    rimMoon.shadow.bias = -0.0006;
  }
  root.add(rimMoon);

  const goldDust = createParticleField(isMobile ? 48 : 115, 'gold', 0.14, 14, 8, 14);
  root.add(goldDust.points);

  return {
    root,
    fogColor: 0x0b0c12,
    fogDensity: 0.055,
    defaultCam: { pos: [-1.4, 3.1, 6.2], lookAt: [1.1, 2.4, -2.5] },
    update(dt, t, reducedMotion) {
      if (reducedMotion) return;
      candleKey.intensity = 35 + Math.sin(t * 4.4) * 3.0 + Math.cos(t * 7.1) * 1.4;
      openBook.position.y = 1.98 + Math.sin(t * 1.4) * 0.05;
      flames.forEach((f, idx) => {
        const flick = 0.88 + Math.sin(t * 7.8 + idx * 1.9) * 0.16 + Math.cos(t * 12.1 + idx) * 0.07;
        f.outer.scale.set(0.95 + (flick - 0.88) * 0.4, flick, 0.95 + (flick - 0.88) * 0.4);
        f.core.scale.set(1, 0.92 + Math.sin(t * 10.2 + idx) * 0.14, 1);
        const hs = f.baseHaloScale * (0.94 + Math.sin(t * 5.6 + idx * 2.1) * 0.1);
        f.halo.scale.set(hs, hs * 1.2, 1);
      });
      const pos = goldDust.positions;
      for (let i = 0; i < goldDust.count; i++) {
        pos[i * 3 + 1] += goldDust.speeds[i] * dt * 0.45;
        if (pos[i * 3 + 1] > goldDust.spreadY) pos[i * 3 + 1] = 0.2;
      }
      goldDust.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
