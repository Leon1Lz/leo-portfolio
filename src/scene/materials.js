/**
 * Shared Procedural PBR Materials, Bump/Roughness Maps, Flame & Glow Helpers,
 * and Safe GPU Disposal (Phase B Upgraded).
 *
 * Locked to LEO's 5-Color Royal Palette:
 *   Obsidian #090B10 · Dark Iron #202630 · Royal Gold #C5A45B · Ice Blue #AFC8E8 · Silver #E6E0D2
 */

import * as THREE from 'three';

export const PALETTE = {
  obsidian: 0x090b10,
  iron: 0x202630,
  gold: 0xc5a45b,
  goldBright: 0xe8cc86,
  ice: 0xafc8e8,
  silver: 0xe6e0d2
};

let sharedStoneColor = null;
let sharedStoneBump = null;
let sharedMetalBump = null;
let sharedWoodColor = null;
let sharedGoldSprite = null;
let sharedIceSprite = null;

function ensureStoneMaps() {
  if (sharedStoneColor && sharedStoneBump) return;

  // Color / Albedo Ashlar Stone Blocks
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#171b23';
  g.fillRect(0, 0, 256, 256);

  // Subtle multi-tone ashlar block variations
  for (let row = 0; row < 4; row++) {
    const offset = (row % 2) * 64;
    for (let col = -1; col < 3; col++) {
      const shade = 20 + ((row * 7 + col * 13 + 11) % 12);
      g.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      g.fillRect(col * 128 + offset + 2, row * 64 + 2, 124, 60);
    }
  }
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 14 + Math.floor(Math.random() * 28);
    g.fillStyle = `rgba(${v}, ${v + 3}, ${v + 8}, 0.55)`;
    g.fillRect(x, y, 2, 2);
  }
  g.strokeStyle = 'rgba(5, 7, 11, 0.72)';
  g.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
    const offset = (row % 2) * 64;
    for (let x = offset; x < 256; x += 128) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 64);
      g.stroke();
    }
  }

  sharedStoneColor = new THREE.CanvasTexture(c);
  sharedStoneColor.wrapS = THREE.RepeatWrapping;
  sharedStoneColor.wrapT = THREE.RepeatWrapping;
  sharedStoneColor.colorSpace = THREE.SRGBColorSpace;
  sharedStoneColor.userData = { disposable: false };

  // Matching Carved Stone Bump / Height Map (bright blocks, dark carved mortar seams)
  const bc = document.createElement('canvas');
  bc.width = 256;
  bc.height = 256;
  const bg = bc.getContext('2d');
  bg.fillStyle = '#909090';
  bg.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 110 + Math.floor(Math.random() * 90);
    bg.fillStyle = `rgb(${v},${v},${v})`;
    bg.fillRect(x, y, 2, 2);
  }
  bg.strokeStyle = '#181818';
  bg.lineWidth = 4;
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    bg.beginPath();
    bg.moveTo(0, y);
    bg.lineTo(256, y);
    bg.stroke();
    const offset = (row % 2) * 64;
    for (let x = offset; x < 256; x += 128) {
      bg.beginPath();
      bg.moveTo(x, y);
      bg.lineTo(x, y + 64);
      bg.stroke();
    }
  }

  sharedStoneBump = new THREE.CanvasTexture(bc);
  sharedStoneBump.wrapS = THREE.RepeatWrapping;
  sharedStoneBump.wrapT = THREE.RepeatWrapping;
  sharedStoneBump.userData = { disposable: false };
}

function getBrushedMetalBump() {
  if (sharedMetalBump) return sharedMetalBump;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const y = Math.random() * 128;
    const v = 90 + Math.floor(Math.random() * 80);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    g.fillRect(0, y, 128, 1);
  }
  sharedMetalBump = new THREE.CanvasTexture(c);
  sharedMetalBump.wrapS = THREE.RepeatWrapping;
  sharedMetalBump.wrapT = THREE.RepeatWrapping;
  sharedMetalBump.userData = { disposable: false };
  return sharedMetalBump;
}

function getDarkWoodColor() {
  if (sharedWoodColor) return sharedWoodColor;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#241b15';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 128;
    const v = 22 + Math.floor(Math.random() * 20);
    g.fillStyle = `rgba(${v + 12}, ${v + 4}, ${v}, 0.5)`;
    g.fillRect(x, 0, 1.5, 128);
  }
  sharedWoodColor = new THREE.CanvasTexture(c);
  sharedWoodColor.wrapS = THREE.RepeatWrapping;
  sharedWoodColor.wrapT = THREE.RepeatWrapping;
  sharedWoodColor.colorSpace = THREE.SRGBColorSpace;
  sharedWoodColor.userData = { disposable: false };
  return sharedWoodColor;
}

export function getStoneTexture(repeatX = 6, repeatY = 6) {
  ensureStoneMaps();
  const tex = sharedStoneColor.clone();
  tex.repeat.set(repeatX, repeatY);
  tex.userData = { disposable: true };
  tex.needsUpdate = true;
  return tex;
}

export function getStoneBumpTexture(repeatX = 6, repeatY = 6) {
  ensureStoneMaps();
  const tex = sharedStoneBump.clone();
  tex.repeat.set(repeatX, repeatY);
  tex.userData = { disposable: true };
  tex.needsUpdate = true;
  return tex;
}

export function getGlowSprite(variant = 'gold') {
  if (variant === 'gold' && sharedGoldSprite) return sharedGoldSprite;
  if (variant === 'ice' && sharedIceSprite) return sharedIceSprite;

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (variant === 'gold') {
    rg.addColorStop(0, 'rgba(255, 236, 186, 1)');
    rg.addColorStop(0.32, 'rgba(218, 174, 92, 0.55)');
    rg.addColorStop(0.7, 'rgba(197, 164, 91, 0.14)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    rg.addColorStop(0, 'rgba(235, 245, 255, 1)');
    rg.addColorStop(0.32, 'rgba(175, 200, 232, 0.52)');
    rg.addColorStop(0.7, 'rgba(120, 164, 218, 0.14)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { disposable: false };

  if (variant === 'gold') sharedGoldSprite = tex;
  else sharedIceSprite = tex;
  return tex;
}

/**
 * Builds a layered flickering medieval flame (tapered outer tongue + bright core +
 * additive glow sprite halo) replacing flat spheres on braziers & candelabra.
 */
export function createFlameGroup(variant = 'gold', scale = 1) {
  const isGold = variant === 'gold';
  const group = new THREE.Group();

  const outerGeo = new THREE.ConeGeometry(0.2 * scale, 0.62 * scale, 7);
  const outerMat = new THREE.MeshBasicMaterial({
    color: isGold ? 0xe8a848 : 0x7cb2e8,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const outer = new THREE.Mesh(outerGeo, outerMat);
  outer.position.y = 0.28 * scale;
  group.add(outer);

  const coreGeo = new THREE.ConeGeometry(0.11 * scale, 0.4 * scale, 6);
  const coreMat = new THREE.MeshBasicMaterial({
    color: isGold ? 0xfff0c8 : 0xeaf4ff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 0.2 * scale;
  group.add(core);

  const haloMat = new THREE.SpriteMaterial({
    map: getGlowSprite(isGold ? 'gold' : 'ice'),
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(1.55 * scale, 1.85 * scale, 1);
  halo.position.y = 0.34 * scale;
  group.add(halo);

  return { group, outer, core, halo, baseHaloScale: 1.55 * scale };
}

export function createPaletteMaterials() {
  const stoneTex = getStoneTexture(7, 7);
  const stoneBump = getStoneBumpTexture(7, 7);
  const metalBump = getBrushedMetalBump();
  const woodColor = getDarkWoodColor();

  return {
    stoneFloor: new THREE.MeshStandardMaterial({
      map: stoneTex,
      bumpMap: stoneBump,
      bumpScale: 0.06,
      color: 0x1b212b,
      roughness: 0.52,
      metalness: 0.28,
      envMapIntensity: 0.48
    }),
    stoneWall: new THREE.MeshStandardMaterial({
      map: stoneTex,
      bumpMap: stoneBump,
      bumpScale: 0.085,
      color: 0x1a202a,
      roughness: 0.78,
      metalness: 0.16,
      envMapIntensity: 0.38
    }),
    darkIron: new THREE.MeshStandardMaterial({
      color: PALETTE.iron,
      bumpMap: metalBump,
      bumpScale: 0.025,
      roughness: 0.36,
      metalness: 0.88,
      envMapIntensity: 1.1
    }),
    forgedSteel: new THREE.MeshStandardMaterial({
      color: 0xa2b0c6,
      bumpMap: metalBump,
      bumpScale: 0.018,
      roughness: 0.2,
      metalness: 0.95,
      envMapIntensity: 1.45
    }),
    royalGold: new THREE.MeshStandardMaterial({
      color: PALETTE.gold,
      bumpMap: metalBump,
      bumpScale: 0.014,
      roughness: 0.19,
      metalness: 0.96,
      envMapIntensity: 1.48
    }),
    silver: new THREE.MeshStandardMaterial({
      color: PALETTE.silver,
      bumpMap: metalBump,
      bumpScale: 0.014,
      roughness: 0.21,
      metalness: 0.92,
      envMapIntensity: 1.3
    }),
    iceCrystal: new THREE.MeshStandardMaterial({
      color: PALETTE.ice,
      emissive: 0x4b7db5,
      emissiveIntensity: 0.78,
      roughness: 0.12,
      metalness: 0.35,
      envMapIntensity: 1.2
    }),
    parchment: new THREE.MeshStandardMaterial({
      color: 0xd9cdb2,
      roughness: 0.78,
      metalness: 0.06,
      envMapIntensity: 0.3
    }),
    darkWood: new THREE.MeshStandardMaterial({
      map: woodColor,
      color: 0x352920,
      roughness: 0.76,
      metalness: 0.1,
      envMapIntensity: 0.3
    })
  };
}

export function createParticleField(count, variant, size, spreadX, spreadY, spreadZ) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX;
    positions[i * 3 + 1] = Math.random() * spreadY;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
    speeds[i] = 0.16 + Math.random() * 0.4;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: getGlowSprite(variant),
    size,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  return { points, positions, speeds, phases, count, spreadX, spreadY };
}

const TEXTURE_SLOTS = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'];

export function disposeGroup(root) {
  if (!root) return;
  const disposedTextures = new Set();
  const disposedMaterials = new Set();
  const disposedGeometries = new Set();

  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function' && !disposedGeometries.has(obj.geometry)) {
      disposedGeometries.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m || disposedMaterials.has(m)) return;
        disposedMaterials.add(m);
        TEXTURE_SLOTS.forEach((slot) => {
          const tex = m[slot];
          if (tex && tex.userData?.disposable === true && !disposedTextures.has(tex)) {
            disposedTextures.add(tex);
            tex.dispose();
          }
        });
        if (typeof m.dispose === 'function') m.dispose();
      });
    }
  });
}
