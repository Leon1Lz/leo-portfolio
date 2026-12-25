/**
 * PART 11 — THE RAVEN CHAMBER (Contact 3D Environment, Phase B Upgraded)
 * Dark medieval stone messenger watchtower open to the northern sky,
 * lit by a procedural cratered Ice Blue moon with atmospheric halo,
 * twin flickering iron signal braziers, distant gothic spires,
 * desktop soft moonlight shadows, and circling 3D ravens.
 */

import * as THREE from 'three';
import {
  createFlameGroup,
  createPaletteMaterials,
  createParticleField,
  disposeGroup,
  getGlowSprite,
  PALETTE
} from '../scene/materials.js';

function createLunarSurfaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Luminous pale ice-silver lunar disc base
  const rg = g.createRadialGradient(110, 108, 12, 128, 128, 130);
  rg.addColorStop(0, '#eef6ff');
  rg.addColorStop(0.65, '#c6dbf3');
  rg.addColorStop(1, '#8ea9c9');
  g.fillStyle = rg;
  g.fillRect(0, 0, 256, 256);

  // Subtle lunar maria (darker basalt plains)
  const maria = [
    [92, 96, 44, 0.24],
    [154, 124, 38, 0.2],
    [122, 166, 32, 0.18],
    [78, 148, 24, 0.16],
    [172, 82, 26, 0.15]
  ];
  maria.forEach(([mx, my, mr, alpha]) => {
    const mg = g.createRadialGradient(mx, my, 2, mx, my, mr);
    mg.addColorStop(0, `rgba(68, 92, 124, ${alpha})`);
    mg.addColorStop(1, 'rgba(68, 92, 124, 0)');
    g.fillStyle = mg;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();
  });

  // Crisp micro-craters with bright silver rims
  for (let i = 0; i < 42; i++) {
    const cx = (i * 59 + 31) % 236 + 10;
    const cy = (i * 83 + 17) % 236 + 10;
    const cr = 3 + (i % 7) * 1.8;
    g.fillStyle = 'rgba(72, 94, 122, 0.28)';
    g.beginPath();
    g.arc(cx, cy, cr, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(240, 248, 255, 0.35)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx - 0.8, cy - 0.8, cr, 0, Math.PI * 2);
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { disposable: true };
  return tex;
}

export function createRavenChamber({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const useShadows = !isMobile;

  // Watchtower Stone Parapet Deck
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.5, 16), mats.stoneFloor);
  deck.position.y = -0.25;
  deck.receiveShadow = useShadows;
  root.add(deck);

  // Subtle Carved Compass Ring on Watchtower Deck
  const deckRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.028, 6, 42), mats.royalGold);
  deckRing.rotation.x = Math.PI / 2;
  deckRing.position.y = 0.02;
  root.add(deckRing);

  // Battlement Merlons around the Tower Rim
  const merlonCount = 16;
  const merlonGeo = new THREE.BoxGeometry(1.55, 1.35, 0.55);
  for (let i = 0; i < merlonCount; i++) {
    const a = (i / merlonCount) * Math.PI * 2;
    const wall = new THREE.Mesh(merlonGeo, mats.stoneWall);
    wall.position.set(Math.cos(a) * 6.9, 0.65, Math.sin(a) * 6.9);
    wall.rotation.y = -a + Math.PI / 2;
    wall.castShadow = useShadows;
    wall.receiveShadow = useShadows;
    root.add(wall);
  }

  // Distant Silhouetted Gothic Spires rising through the Northern Mist
  const spireSpecs = [
    [-16, -22, 11.5, 1.4],
    [-9.5, -25, 14.5, 1.7],
    [11.5, -24, 13.0, 1.5],
    [18.5, -21, 10.5, 1.3],
    [-2.5, -28, 12.0, 1.5]
  ];
  spireSpecs.forEach(([sx, sz, sh, sr]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(sr * 0.65, sr, sh, 7), mats.stoneWall);
    tower.position.set(sx, sh * 0.35 - 3.5, sz);
    root.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(sr * 0.9, sh * 0.34, 7), mats.darkIron);
    roof.position.set(sx, sh * 0.85 - 3.5 + sh * 0.16, sz);
    root.add(roof);
  });

  // Procedural Cratered Luminous Ice Blue Moon + Atmospheric Halo Sprite
  const lunarTex = createLunarSurfaceTexture();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.45, 28, 28),
    new THREE.MeshBasicMaterial({ map: lunarTex, fog: false })
  );
  moonMesh.position.set(4.5, 9.5, -24);
  root.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getGlowSprite('ice'),
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  moonHalo.position.set(4.5, 9.5, -24.4);
  moonHalo.scale.set(14.5, 14.5, 1);
  root.add(moonHalo);

  // Twin Iron Signal Braziers on the Battlements with Layered Flames
  const flames = [];
  [-3.8, 3.8].forEach((bx) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.9, 8), mats.darkIron);
    stand.position.set(bx, 0.95, -4.4);
    stand.castShadow = useShadows;
    root.add(stand);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, 0.34, 8), mats.darkIron);
    bowl.position.set(bx, 1.95, -4.4);
    bowl.castShadow = useShadows;
    root.add(bowl);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.026, 6, 16), mats.royalGold);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(bx, 2.1, -4.4);
    root.add(rim);

    const flameObj = createFlameGroup(bx < 0 ? 'gold' : 'ice', 0.96);
    flameObj.group.position.set(bx, 2.08, -4.4);
    root.add(flameObj.group);
    flames.push(flameObj);
  });

  // Sculpted Circling 3D Ravens
  const ravenMat = new THREE.MeshStandardMaterial({ color: 0x0f1219, roughness: 0.45, metalness: 0.5 });
  const ravens = [];
  const ravenCount = isMobile ? 4 : 7;
  const bodyGeo = new THREE.ConeGeometry(0.11, 0.58, 5);
  const wingGeo = new THREE.BoxGeometry(0.68, 0.03, 0.24);

  for (let i = 0; i < ravenCount; i++) {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, ravenMat);
    body.rotation.x = Math.PI / 2;
    bird.add(body);

    const wingL = new THREE.Mesh(wingGeo, ravenMat);
    wingL.position.set(-0.34, 0, 0);
    wingL.name = 'wingL';
    const wingR = new THREE.Mesh(wingGeo, ravenMat);
    wingR.position.set(0.34, 0, 0);
    wingR.name = 'wingR';
    bird.add(wingL, wingR);

    root.add(bird);
    ravens.push({
      mesh: bird,
      wingL,
      wingR,
      radius: 4.2 + (i % 3) * 2.1,
      height: 3.4 + (i % 4) * 1.15,
      speed: 0.38 + (i % 3) * 0.14,
      phase: (i / ravenCount) * Math.PI * 2
    });
  }

  root.add(new THREE.AmbientLight(0x28354d, 1.4));
  const moonDir = new THREE.DirectionalLight(PALETTE.ice, 2.7);
  moonDir.position.set(5, 12, -16);
  if (useShadows) {
    moonDir.castShadow = true;
    moonDir.shadow.mapSize.set(1024, 1024);
    moonDir.shadow.camera.left = -9;
    moonDir.shadow.camera.right = 9;
    moonDir.shadow.camera.top = 9;
    moonDir.shadow.camera.bottom = -9;
    moonDir.shadow.camera.near = 2;
    moonDir.shadow.camera.far = 36;
    moonDir.shadow.bias = -0.0005;
  }
  root.add(moonDir);

  const goldSignal = new THREE.PointLight(PALETTE.gold, 30, 18, 1.5);
  goldSignal.position.set(-3.8, 3.0, -3.8);
  root.add(goldSignal);

  const frost = createParticleField(isMobile ? 55 : 135, 'ice', 0.16, 20, 14, 20);
  root.add(frost.points);

  return {
    root,
    fogColor: 0x090c14,
    fogDensity: 0.034,
    defaultCam: { pos: [0, 3.1, 6.2], lookAt: [1.4, 3.8, -6.5] },
    update(dt, t, reducedMotion) {
      if (reducedMotion) return;
      moonMesh.rotation.y = t * 0.03;
      goldSignal.intensity = 28 + Math.sin(t * 5.8) * 3.0;
      ravens.forEach((r) => {
        const a = t * r.speed + r.phase;
        r.mesh.position.set(
          Math.cos(a) * r.radius,
          r.height + Math.sin(t * 1.6 + r.phase) * 0.3,
          Math.sin(a) * r.radius - 2.5
        );
        r.mesh.rotation.y = -a;
        const flap = Math.sin(t * 7.5 + r.phase) * 0.42;
        r.wingL.rotation.z = flap;
        r.wingR.rotation.z = -flap;
      });
      flames.forEach((f, i) => {
        const flick = 0.88 + Math.sin(t * 7.4 + i * 2.3) * 0.18 + Math.cos(t * 11.8 + i) * 0.08;
        f.outer.scale.set(0.96 + (flick - 0.88) * 0.35, flick, 0.96 + (flick - 0.88) * 0.35);
        f.core.scale.set(1, 0.92 + Math.sin(t * 9.8 + i) * 0.15, 1);
        const hs = f.baseHaloScale * (0.94 + Math.sin(t * 5.2 + i * 2) * 0.1);
        f.halo.scale.set(hs, hs * 1.18, 1);
      });
      const pos = frost.positions;
      for (let i = 0; i < frost.count; i++) {
        pos[i * 3 + 1] -= frost.speeds[i] * dt * 0.55;
        if (pos[i * 3 + 1] < 0.2) pos[i * 3 + 1] = frost.spreadY;
      }
      frost.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
