/**
 * PART 7 — THE KINGDOMS (Project Showcase 3D Environment, Phase B Upgraded)
 * Sovereign twilight vista framing distant castle territories rising out of
 * dark rippled obsidian waters & mountain mist, lit by glowing beacon halos,
 * illuminated keep windows, and desktop soft moonlight shadows.
 */

import * as THREE from 'three';
import {
  createPaletteMaterials,
  createParticleField,
  disposeGroup,
  getGlowSprite,
  getStoneBumpTexture,
  PALETTE
} from '../scene/materials.js';

export function createKingdomsView({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const useShadows = !isMobile;

  // Dark Reflective Rippled Obsidian Water / Valley Floor
  const waterBump = getStoneBumpTexture(14, 14);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({
      color: 0x0e131d,
      bumpMap: waterBump,
      bumpScale: 0.025,
      roughness: 0.26,
      metalness: 0.64,
      envMapIntensity: 0.72
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = useShadows;
  root.add(floor);

  // Distant Sovereign Project Citadels across the Horizon
  const territories = [
    { x: -7.6, z: -9.5, accent: PALETTE.gold, glowType: 'gold', spires: 3, scale: 1.05 }, // CPACE Citadel
    { x: 0, z: -13.0, accent: PALETTE.goldBright, glowType: 'gold', spires: 5, scale: 1.3 }, // Developer's Realm Keep
    { x: 7.8, z: -9.5, accent: PALETTE.ice, glowType: 'ice', spires: 3, scale: 1.0 } // Northern Watchtower
  ];

  const beacons = [];
  const winGeo = new THREE.BoxGeometry(0.18, 0.42, 0.06);

  territories.forEach((tr) => {
    const castle = new THREE.Group();
    castle.position.set(tr.x, 0, tr.z);
    castle.scale.setScalar(tr.scale);

    // Rocky Crag Base
    const crag = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.2, 7), mats.stoneWall);
    crag.position.y = 1.0;
    crag.receiveShadow = useShadows;
    crag.castShadow = useShadows;
    castle.add(crag);

    // Curtain Walls & Keep
    const keep = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 2.2), mats.darkIron);
    keep.position.y = 2.6;
    keep.castShadow = useShadows;
    keep.receiveShadow = useShadows;
    castle.add(keep);

    // Warm / Ice Illuminated Arrow-Slit Windows along Keep Facade
    const winMat = new THREE.MeshBasicMaterial({ color: tr.accent });
    [-0.85, 0, 0.85].forEach((wx) => {
      const slit = new THREE.Mesh(winGeo, winMat);
      slit.position.set(wx, 2.85, 1.12);
      castle.add(slit);
    });

    for (let s = 0; s < tr.spires; s++) {
      const offset = (s - (tr.spires - 1) / 2) * 1.15;
      const isCenter = Math.abs(offset) < 0.2;
      const h = isCenter ? 4.8 : 3.2;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, h, 8), mats.stoneWall);
      tower.position.set(offset, 1.8 + h * 0.5, isCenter ? -0.3 : 0.35);
      tower.castShadow = useShadows;
      castle.add(tower);

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 1.25, 8),
        isCenter ? mats.royalGold : mats.darkIron
      );
      roof.position.set(offset, 1.8 + h + 0.6, isCenter ? -0.3 : 0.35);
      roof.castShadow = useShadows;
      castle.add(roof);
    }

    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: tr.accent })
    );
    beacon.position.y = 7.4;
    castle.add(beacon);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowSprite(tr.glowType),
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.y = 7.4;
    halo.scale.set(2.4, 2.4, 1);
    castle.add(halo);

    beacons.push({ beacon, halo });

    const light = new THREE.PointLight(tr.accent, 24, 16, 1.5);
    light.position.set(0, 4.5, 1.4);
    castle.add(light);

    root.add(castle);
  });

  // Distant Mountain Range
  const mCount = isMobile ? 10 : 18;
  for (let i = 0; i < mCount; i++) {
    const x = -28 + (i / (mCount - 1)) * 56;
    const h = 9 + (i % 4) * 4.2;
    const m = new THREE.Mesh(new THREE.ConeGeometry(6.5, h, 5), mats.stoneWall);
    m.position.set(x, h * 0.42, -24 - (i % 3) * 4);
    root.add(m);
  }

  root.add(new THREE.AmbientLight(0x283244, 1.4));
  const moon = new THREE.DirectionalLight(PALETTE.ice, 2.5);
  moon.position.set(10, 18, 12);
  if (useShadows) {
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -22;
    moon.shadow.camera.right = 22;
    moon.shadow.camera.top = 18;
    moon.shadow.camera.bottom = -18;
    moon.shadow.camera.near = 4;
    moon.shadow.camera.far = 48;
    moon.shadow.bias = -0.0006;
  }
  root.add(moon);

  const mistParticles = createParticleField(isMobile ? 55 : 130, 'ice', 0.22, 34, 14, 28);
  const goldParticles = createParticleField(isMobile ? 45 : 95, 'gold', 0.18, 30, 12, 24);
  root.add(mistParticles.points, goldParticles.points);

  return {
    root,
    fogColor: 0x0a0d14,
    fogDensity: 0.032,
    defaultCam: { pos: [0, 5.2, 7.6], lookAt: [0, 3.2, -11.0] },
    update(dt, t, reducedMotion) {
      if (reducedMotion) return;
      beacons.forEach(({ beacon, halo }, i) => {
        beacon.rotation.y = t * 1.1 + i;
        const by = 7.4 + Math.sin(t * 1.8 + i * 1.4) * 0.22;
        beacon.position.y = by;
        halo.position.y = by;
        const hs = 2.25 + Math.sin(t * 2.4 + i) * 0.35;
        halo.scale.set(hs, hs, 1);
      });
      const pos = goldParticles.positions;
      for (let i = 0; i < goldParticles.count; i++) {
        pos[i * 3 + 1] += goldParticles.speeds[i] * dt * 0.7;
        if (pos[i * 3 + 1] > goldParticles.spreadY) pos[i * 3 + 1] = 0.2;
      }
      goldParticles.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
