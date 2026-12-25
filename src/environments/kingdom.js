/**
 * PART 4 — CINEMATIC GUIDED MEDIEVAL KINGDOM OVERWORLD (Phase A Upgraded)
 * Expansive 3D fantasy kingdom landscape: dark alpine obsidian mountains,
 * winding illuminated stone royal roads, central courtyard plinth, atmospheric fog,
 * moonlight, and 7 clickable sculpted 3D castles with glowing selection rings,
 * highlighted road runes, shared mountain materials, single roving spotlight
 * (4 total lights for crisp mobile/desktop performance), and zero per-frame allocations.
 */

import * as THREE from 'three';
import { createPaletteMaterials, createParticleField, disposeGroup, getGlowSprite, PALETTE } from '../scene/materials.js';
import { CUSTOM_MODELS, loadOptionalGLB } from '../scene/modelLoader.js';
import { DESTINATIONS } from '../navigation/destinations.js';

const _tmpScale = new THREE.Vector3();
const _tmpLightTarget = new THREE.Vector3();
const _tmpLightColor = new THREE.Color();

export function createKingdomOverworld({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const shadowsOn = !isMobile;

  // Kingdom Valley Terrain (Subtle Undulating Obsidian/Stone Ground)
  const groundGeo = new THREE.PlaneGeometry(130, 130, isMobile ? 28 : 40, isMobile ? 28 : 40);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const y = gPos.getY(i);
    const dist = Math.hypot(x, y + 5);
    const rimLift = Math.max(0, (dist - 24) * 0.34);
    const undulation = Math.sin(x * 0.14) * Math.cos(y * 0.14) * 0.35;
    gPos.setZ(i, rimLift + (dist > 14 ? undulation : 0));
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, mats.stoneFloor);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = shadowsOn;
  root.add(ground);

  // Central Royal Courtyard Plaza & Glowing Compass Star Inlay
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.7, 0.24, 12), mats.stoneWall);
  plaza.position.set(0, 0.12, -4.5);
  plaza.receiveShadow = shadowsOn;
  root.add(plaza);

  const plazaGoldRing = new THREE.Mesh(new THREE.TorusGeometry(4.05, 0.05, 6, 36), mats.royalGold);
  plazaGoldRing.rotation.x = Math.PI / 2;
  plazaGoldRing.position.set(0, 0.25, -4.5);
  root.add(plazaGoldRing);

  const plazaInnerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.03, 6, 32), mats.silver);
  plazaInnerRing.rotation.x = Math.PI / 2;
  plazaInnerRing.position.set(0, 0.25, -4.5);
  root.add(plazaInnerRing);

  for (let arm = 0; arm < 4; arm++) {
    const compassBar = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.025, 0.08), mats.royalGold);
    compassBar.position.set(0, 0.25, -4.5);
    compassBar.rotation.y = (arm / 4) * Math.PI;
    root.add(compassBar);
  }

  // Distant Encircling Alpine Obsidian Mountain Peaks (2 shared materials — zero material bloat)
  const mountainMatDark = new THREE.MeshStandardMaterial({
    color: 0x131720,
    roughness: 0.9,
    metalness: 0.14,
    envMapIntensity: 0.3
  });
  const mountainMatSlate = new THREE.MeshStandardMaterial({
    color: 0x1a202c,
    roughness: 0.88,
    metalness: 0.16,
    envMapIntensity: 0.35
  });

  const mountainCount = isMobile ? 16 : 28;
  for (let i = 0; i < mountainCount; i++) {
    const angle = (i / mountainCount) * Math.PI * 2;
    const dist = 34 + (i % 3) * 9;
    const height = 13 + (i % 5) * 4.8;
    const radius = 6.5 + (i % 4) * 2.4;
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 6),
      i % 2 === 0 ? mountainMatDark : mountainMatSlate
    );
    peak.position.set(Math.cos(angle) * dist, height * 0.45, Math.sin(angle) * dist - 6);
    peak.rotation.y = i * 0.7;
    root.add(peak);
  }

  // Shared Road Stone Material & Shared Geometries for Landmark Foundations
  const roadStoneMat = new THREE.MeshStandardMaterial({
    color: 0x262c38,
    roughness: 0.85,
    metalness: 0.16,
    envMapIntensity: 0.35
  });
  const pedestalGeo = new THREE.CylinderGeometry(2.6, 3.1, 0.55, 8);
  const goldRingGeo = new THREE.TorusGeometry(2.65, 0.045, 6, 24);
  const selectionRingGeo = new THREE.TorusGeometry(3.35, 0.075, 8, 40);
  const beaconGeo = new THREE.OctahedronGeometry(0.28, 0);
  const hitGeo = new THREE.CylinderGeometry(3.2, 3.2, 7.8, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  // Sculpted Clickable Medieval Structures for All 7 Destinations
  const interactiveMeshes = [];
  const landmarks = new Map();

  function buildLandmarkStructure(dest) {
    const group = new THREE.Group();
    const [wx, wy, wz] = dest.worldPos;
    group.position.set(wx, wy, wz);

    // Stone Foundation Pedestal & Gold Rim
    const base = new THREE.Mesh(pedestalGeo, mats.stoneWall);
    base.position.y = 0.27;
    group.add(base);

    const goldRing = new THREE.Mesh(goldRingGeo, mats.royalGold);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = 0.56;
    group.add(goldRing);

    const accentHex = dest.accent === '#AFC8E8' ? PALETTE.ice : PALETTE.gold;

    // Ground Luminous Selection Ring (activates & pulses smoothly on hover/keyboard focus)
    const selectionMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.18,
      depthWrite: false
    });
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionMat);
    selectionRing.rotation.x = Math.PI / 2;
    selectionRing.position.y = 0.14;
    group.add(selectionRing);

    // Road Ribbon from Plaza (0, 0.05, -4.5) to Landmark + Glowing Center Rune Path
    const dx = wx - 0;
    const dz = wz - -4.5;
    const roadLen = Math.max(1, Math.hypot(dx, dz) - 4.5);
    const roadAngle = Math.atan2(dx, dz);

    const road = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, roadLen), roadStoneMat);
    road.position.set(wx * 0.5, 0.04, (-4.5 + wz) * 0.5);
    road.rotation.y = roadAngle;
    root.add(road);

    const roadGlowMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });
    const roadGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.24, roadLen), roadGlowMat);
    roadGlow.rotation.x = -Math.PI / 2;
    roadGlow.rotation.z = -roadAngle;
    roadGlow.position.set(wx * 0.5, 0.085, (-4.5 + wz) * 0.5);
    root.add(roadGlow);

    // Distinctive Medieval Architectural Silhouette per Destination
    const beaconMat = new THREE.MeshBasicMaterial({ color: accentHex });

    if (dest.id === 'archives') {
      const hall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 2.4), mats.darkIron);
      hall.position.y = 1.9;
      group.add(hall);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.8, 4), mats.stoneWall);
      roof.position.y = 4.2;
      roof.rotation.y = Math.PI / 4;
      group.add(roof);
    } else if (dest.id === 'armory') {
      const keep = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.1, 2.4, 6), mats.darkIron);
      keep.position.y = 1.75;
      group.add(keep);
      const monolithBlade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 3.2, 4), mats.forgedSteel);
      monolithBlade.scale.set(1, 1, 0.35);
      monolithBlade.position.y = 4.4;
      group.add(monolithBlade);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.2), mats.royalGold);
      guard.position.y = 3.05;
      group.add(guard);
    } else if (dest.id === 'kingdoms') {
      const proceduralKeep = new THREE.Group();
      const mainKeep = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 3.2), mats.darkIron);
      mainKeep.position.y = 2.3;
      proceduralKeep.add(mainKeep);
      [-1.7, 0, 1.7].forEach((tx, idx) => {
        const h = idx === 1 ? 5.6 : 4.2;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, h, 8), mats.stoneWall);
        spire.position.set(tx, h * 0.5 + 0.5, idx === 1 ? -0.3 : 0.4);
        proceduralKeep.add(spire);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 8), idx === 1 ? mats.royalGold : mats.darkIron);
        cap.position.set(tx, h + 1.2, idx === 1 ? -0.3 : 0.4);
        proceduralKeep.add(cap);
      });
      group.add(proceduralKeep);

      if (CUSTOM_MODELS.kingdomKeep) {
        loadOptionalGLB(CUSTOM_MODELS.kingdomKeep, 6.2).then((customKeep) => {
          if (customKeep) {
            proceduralKeep.visible = false;
            customKeep.position.y = 0.55;
            group.add(customKeep);
          }
        });
      }
    } else if (dest.id === 'credentials') {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 2.5, 16), mats.darkIron);
      drum.position.y = 1.8;
      group.add(drum);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.05, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), mats.royalGold);
      dome.position.y = 3.0;
      group.add(dome);
      for (let c = 0; c < 8; c++) {
        const a = (c / 8) * Math.PI * 2;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 8), mats.silver);
        pillar.position.set(Math.cos(a) * 2.15, 1.75, Math.sin(a) * 2.15);
        group.add(pillar);
      }
    } else if (dest.id === 'academy') {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.75, 3.6, 10), mats.stoneWall);
      tower.position.y = 2.3;
      group.add(tower);
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.045, 6, 24), mats.royalGold);
      ringA.position.y = 4.9;
      ringA.rotation.x = 0.6;
      ringA.name = 'spinRing';
      group.add(ringA);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.035, 6, 24), mats.iceCrystal);
      ringB.position.y = 4.9;
      ringB.rotation.y = 0.8;
      ringB.name = 'spinRingB';
      group.add(ringB);
    } else if (dest.id === 'record') {
      const vault = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), mats.darkIron);
      vault.scale.set(1.2, 1.35, 1.2);
      vault.position.y = 2.2;
      group.add(vault);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.055, 6, 16), mats.royalGold);
      crown.rotation.x = Math.PI / 2;
      crown.position.y = 2.2;
      group.add(crown);
    } else {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.45, 4.8, 8), mats.darkIron);
      spire.position.y = 2.9;
      group.add(spire);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.05, 0.7, 8), mats.stoneWall);
      crown.position.y = 5.45;
      group.add(crown);
    }

    // Floating Luminous Beacon Crystal + Soft Volumetric Halo above every Castle
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = dest.id === 'kingdoms' ? 7.6 : 6.4;
    group.add(beacon);

    const beaconHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowSprite(dest.accent === '#AFC8E8' ? 'ice' : 'gold'),
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    beaconHalo.scale.set(2.3, 2.3, 1);
    beaconHalo.position.y = beacon.position.y;
    group.add(beaconHalo);

    // Enable crisp desktop shadows on solid castle geometry (exclude hitboxes, rings & glowing beacons)
    if (shadowsOn) {
      group.traverse((child) => {
        if (child.isMesh && child !== beacon && child.material !== hitMat && child.material !== selectionMat) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }

    // Generous Invisible Raycast Hitbox Cylinder
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = 3.9;
    hitMesh.userData = { destinationId: dest.id };
    group.add(hitMesh);
    interactiveMeshes.push(hitMesh);

    root.add(group);
    landmarks.set(dest.id, {
      group,
      beacon,
      beaconHalo,
      selectionRing,
      selectionMat,
      roadGlowMat,
      accentHex,
      dest,
      baseBeaconY: beacon.position.y,
      spinRingA: group.getObjectByName('spinRing') || null,
      spinRingB: group.getObjectByName('spinRingB') || null
    });
  }

  DESTINATIONS.forEach(buildLandmarkStructure);

  // Optimized 4-Light Kingdom Rig (replaces 10-light rig for smooth mobile & laptop FPS!)
  root.add(new THREE.AmbientLight(0x36435c, 1.45));

  const moonDir = new THREE.DirectionalLight(PALETTE.ice, 2.55);
  moonDir.position.set(16, 28, 18);
  if (shadowsOn) {
    moonDir.castShadow = true;
    moonDir.shadow.mapSize.set(1024, 1024);
    moonDir.shadow.camera.near = 6;
    moonDir.shadow.camera.far = 68;
    moonDir.shadow.camera.left = -22;
    moonDir.shadow.camera.right = 22;
    moonDir.shadow.camera.top = 22;
    moonDir.shadow.camera.bottom = -22;
    moonDir.shadow.bias = -0.0008;
  }
  root.add(moonDir);

  const horizonGold = new THREE.PointLight(PALETTE.gold, 46, 56, 1.35);
  horizonGold.position.set(0, 10, -24);
  root.add(horizonGold);

  // Single dynamic spotlight gliding seamlessly to whichever castle is hovered or keyboard-selected
  const focusLight = new THREE.PointLight(PALETTE.gold, 0, 22, 1.4);
  focusLight.position.set(0, 6.2, -14);
  root.add(focusLight);

  // Drifting Royal Gold Embers & Northern Frost Particles
  const embers = createParticleField(isMobile ? 55 : 130, 'gold', 0.24, 48, 18, 46);
  const frost = createParticleField(isMobile ? 65 : 145, 'ice', 0.22, 54, 22, 50);
  root.add(embers.points, frost.points);

  let activeHighlightId = null;

  return {
    root,
    fogColor: 0x0b0e15,
    fogDensity: 0.021,
    defaultCam: { pos: [0, 13.5, 19.5], lookAt: [0, 2.4, -7.2] },
    interactiveMeshes,
    landmarks,
    setHovered(id) {
      activeHighlightId = id;
    },
    update(dt, t, reducedMotion) {
      let highlightedLm = null;
      const smooth = reducedMotion ? 1 : 1 - Math.exp(-dt * 9.0);

      landmarks.forEach((lm, id) => {
        const isHot = id === activeHighlightId;
        if (isHot) highlightedLm = lm;

        const targetScale = isHot ? 1.48 : 1.0;
        _tmpScale.set(targetScale, targetScale, targetScale);
        lm.beacon.scale.lerp(_tmpScale, smooth);

        const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 3.4) * 0.065;
        const ringScale = isHot ? 1.12 * pulse : 0.96;
        _tmpScale.set(ringScale, ringScale, 1);
        lm.selectionRing.scale.lerp(_tmpScale, smooth);

        const targetRingOpacity = isHot ? 0.88 : 0.16;
        lm.selectionMat.opacity += (targetRingOpacity - lm.selectionMat.opacity) * smooth;

        const targetRoadOpacity = isHot ? 0.78 : 0.12;
        lm.roadGlowMat.opacity += (targetRoadOpacity - lm.roadGlowMat.opacity) * smooth;

        const targetHaloScale = isHot ? 3.2 : 2.3;
        _tmpScale.set(targetHaloScale, targetHaloScale, 1);
        lm.beaconHalo.scale.lerp(_tmpScale, smooth);
        lm.beaconHalo.material.opacity += ((isHot ? 0.9 : 0.56) - lm.beaconHalo.material.opacity) * smooth;

        if (!reducedMotion) {
          lm.beacon.rotation.y = t * (isHot ? 2.4 : 0.9);
          const by = lm.baseBeaconY + Math.sin(t * 2.1 + lm.group.position.x) * 0.25;
          lm.beacon.position.y = by;
          lm.beaconHalo.position.y = by;
          if (lm.spinRingA) lm.spinRingA.rotation.y = t * 0.65;
          if (lm.spinRingB) lm.spinRingB.rotation.x = t * 0.9;
        }
      });

      // Smoothly glide single dynamic highlight spotlight to active castle
      if (highlightedLm) {
        const [wx, , wz] = highlightedLm.dest.worldPos;
        _tmpLightTarget.set(wx, 5.2, wz + 1.2);
        focusLight.position.lerp(_tmpLightTarget, smooth);
        _tmpLightColor.setHex(highlightedLm.accentHex);
        focusLight.color.lerp(_tmpLightColor, smooth);
        focusLight.intensity += (38 - focusLight.intensity) * smooth;
      } else {
        focusLight.intensity += (0 - focusLight.intensity) * smooth;
      }

      if (reducedMotion) return;

      const ePos = embers.positions;
      for (let i = 0; i < embers.count; i++) {
        ePos[i * 3 + 1] += embers.speeds[i] * dt * 1.1;
        if (ePos[i * 3 + 1] > embers.spreadY) ePos[i * 3 + 1] = 0.3;
      }
      embers.points.geometry.attributes.position.needsUpdate = true;

      const fPos = frost.positions;
      for (let i = 0; i < frost.count; i++) {
        fPos[i * 3 + 1] -= frost.speeds[i] * dt * 0.65;
        if (fPos[i * 3 + 1] < 0.2) fPos[i * 3 + 1] = frost.spreadY;
      }
      frost.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
