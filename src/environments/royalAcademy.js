/**
 * PART 9 — THE ROYAL ACADEMY (Education 3D Environment, Phase B Upgraded)
 * Ancient royal university observatory hall featuring a domed stone colonnade,
 * overhead celestial starfield dome, desktop soft shadows, and a monumental
 * rotating Royal Gold & Ice Blue Armillary Astrolabe with luminous core halo.
 */

import * as THREE from 'three';
import {
  createPaletteMaterials,
  createParticleField,
  disposeGroup,
  getGlowSprite,
  PALETTE
} from '../scene/materials.js';

export function createRoyalAcademy({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const useShadows = !isMobile;

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.8, 0.3, 24), mats.stoneFloor);
  floor.position.y = -0.15;
  floor.receiveShadow = useShadows;
  root.add(floor);

  const compassRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.035, 6, 48), mats.royalGold);
  compassRing.rotation.x = Math.PI / 2;
  compassRing.position.set(2.0, 0.04, -1.8);
  root.add(compassRing);

  const innerCompassRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.022, 6, 36), mats.silver);
  innerCompassRing.rotation.x = Math.PI / 2;
  innerCompassRing.position.set(2.0, 0.04, -1.8);
  root.add(innerCompassRing);

  // Encircling Stone Observatory Colonnade
  const colCount = isMobile ? 8 : 12;
  const colGeo = new THREE.CylinderGeometry(0.32, 0.38, 10, 8);
  const capGeo = new THREE.CylinderGeometry(0.48, 0.34, 0.32, 8);
  for (let i = 0; i < colCount; i++) {
    const a = (i / colCount) * Math.PI * 2;
    const cx = Math.cos(a) * 9.5;
    const cz = Math.sin(a) * 9.5 - 1.5;
    const col = new THREE.Mesh(colGeo, mats.stoneWall);
    col.position.set(cx, 5, cz);
    col.castShadow = useShadows;
    root.add(col);

    const cap = new THREE.Mesh(capGeo, mats.royalGold);
    cap.position.set(cx, 9.75, cz);
    root.add(cap);
  }

  // Open Celestial Dome Ribs overhead
  for (let r = 0; r < 6; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.14, 6, 32, Math.PI), mats.darkIron);
    rib.position.set(0, 9.6, -1.5);
    rib.rotation.y = (r / 6) * Math.PI;
    root.add(rib);
  }

  // Overhead Starfield Dome visible through the Observatory Ribs
  const starCount = isMobile ? 110 : 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48;
    const rad = 18 + Math.random() * 8;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
    starPos[i * 3 + 1] = 4.5 + Math.cos(phi) * rad;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad - 4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      map: getGlowSprite('ice'),
      size: 0.32,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  root.add(starField);

  // Grand Rotating Celestial Armillary Astrolabe
  const astrolabe = new THREE.Group();
  astrolabe.position.set(2.3, 3.3, -1.8);
  root.add(astrolabe);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.058, 10, 48), mats.royalGold);
  outerRing.castShadow = useShadows;
  // 8 Cardinal Gilded Star Markers around Outer Ring
  const nodeGeo = new THREE.OctahedronGeometry(0.095, 0);
  for (let n = 0; n < 8; n++) {
    const na = (n / 8) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeo, mats.silver);
    node.position.set(Math.cos(na) * 2.15, Math.sin(na) * 2.15, 0);
    outerRing.add(node);
  }

  const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.044, 10, 40), mats.silver);
  midRing.castShadow = useShadows;
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.036, 10, 36), mats.iceCrystal);
  const coreStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mats.iceCrystal);

  const coreHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getGlowSprite('ice'),
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  coreHalo.scale.set(2.9, 2.9, 1);

  midRing.rotation.x = Math.PI * 0.35;
  innerRing.rotation.y = Math.PI * 0.45;
  astrolabe.add(outerRing, midRing, innerRing, coreStar, coreHalo);

  // Carved Pedestal beneath the Astrolabe
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.15, 1.0, 8), mats.darkIron);
  plinth.position.set(2.3, 0.5, -1.8);
  plinth.castShadow = useShadows;
  plinth.receiveShadow = useShadows;
  root.add(plinth);

  const plinthCrown = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.032, 6, 20), mats.royalGold);
  plinthCrown.rotation.x = Math.PI / 2;
  plinthCrown.position.set(2.3, 1.0, -1.8);
  root.add(plinthCrown);

  root.add(new THREE.AmbientLight(0x28354a, 1.4));
  const iceCoreLight = new THREE.PointLight(PALETTE.ice, 36, 22, 1.45);
  iceCoreLight.position.set(2.3, 3.4, -1.2);
  root.add(iceCoreLight);

  const goldWarm = new THREE.PointLight(PALETTE.gold, 26, 20, 1.5);
  goldWarm.position.set(-3.4, 3.8, 2.2);
  root.add(goldWarm);

  const starDir = new THREE.DirectionalLight(PALETTE.ice, 1.5);
  starDir.position.set(4.5, 11, 2.5);
  if (useShadows) {
    starDir.castShadow = true;
    starDir.shadow.mapSize.set(1024, 1024);
    starDir.shadow.camera.left = -9;
    starDir.shadow.camera.right = 9;
    starDir.shadow.camera.top = 9;
    starDir.shadow.camera.bottom = -9;
    starDir.shadow.camera.near = 2;
    starDir.shadow.camera.far = 26;
    starDir.shadow.bias = -0.0005;
  }
  root.add(starDir);

  const starDust = createParticleField(isMobile ? 55 : 130, 'ice', 0.16, 18, 12, 18);
  root.add(starDust.points);

  return {
    root,
    fogColor: 0x090c14,
    fogDensity: 0.044,
    defaultCam: { pos: [-1.4, 3.4, 6.4], lookAt: [1.3, 3.0, -1.8] },
    update(dt, t, reducedMotion) {
      if (reducedMotion) return;
      outerRing.rotation.y = t * 0.28;
      outerRing.rotation.x = Math.sin(t * 0.25) * 0.22;
      midRing.rotation.x = t * 0.42;
      midRing.rotation.z = t * 0.2;
      innerRing.rotation.y = -t * 0.65;
      innerRing.rotation.z = t * 0.32;
      coreStar.rotation.y = t * 0.9;
      coreStar.position.y = Math.sin(t * 1.8) * 0.08;
      coreHalo.position.y = coreStar.position.y;
      const hs = 2.75 + Math.sin(t * 2.2) * 0.32;
      coreHalo.scale.set(hs, hs, 1);
      starField.rotation.y = t * 0.014;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
