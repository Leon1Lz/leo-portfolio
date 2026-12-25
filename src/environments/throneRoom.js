/**
 * PART 3 — THE IRON THRONE ROOM (Phase B Upgraded)
 * Massive 110+ interconnected forged swords Iron Throne rendered via
 * THREE.InstancedMesh (cutting ~450 sword draw calls down to just 7!),
 * carved ashlar stone pillars with hanging heraldic Royal Banners,
 * gothic pointed throne backplate & gold relief trim, layered flickering
 * brazier flames with volumetric glow halos, and desktop soft moonlight shadows.
 */

import * as THREE from 'three';
import {
  createFlameGroup,
  createPaletteMaterials,
  createParticleField,
  disposeGroup,
  PALETTE
} from '../scene/materials.js';
import { CUSTOM_MODELS, loadOptionalGLB } from '../scene/modelLoader.js';

export function createThroneRoom({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const shadowsOn = !isMobile;

  // Cathedral Carved Stone Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(58, 68), mats.stoneFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -4);
  floor.receiveShadow = shadowsOn;
  root.add(floor);

  // 5-Tier Octagonal Obsidian & Royal Gold Dais
  const daisSteps = [
    { rTop: 4.9, rBot: 5.35, h: 0.26, y: 0.13 },
    { rTop: 4.15, rBot: 4.55, h: 0.28, y: 0.4 },
    { rTop: 3.4, rBot: 3.75, h: 0.3, y: 0.69 },
    { rTop: 2.65, rBot: 2.95, h: 0.32, y: 1.0 },
    { rTop: 2.0, rBot: 2.25, h: 0.32, y: 1.32 }
  ];
  daisSteps.forEach((s, idx) => {
    const stepMesh = new THREE.Mesh(new THREE.CylinderGeometry(s.rTop, s.rBot, s.h, 8), mats.stoneWall);
    stepMesh.position.set(0, s.y, -0.4);
    stepMesh.rotation.y = Math.PI / 8;
    stepMesh.receiveShadow = shadowsOn;
    stepMesh.castShadow = shadowsOn && idx >= 2;
    root.add(stepMesh);

    if (idx === 0 || idx === 2 || idx === 4) {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(s.rTop * 0.992, 0.02, 6, 8), mats.royalGold);
      trim.rotation.x = Math.PI / 2;
      trim.rotation.z = Math.PI / 8;
      trim.position.set(0, s.y + s.h / 2 - 0.01, -0.4);
      root.add(trim);
    }
  });

  // Grand Gothic Stone Pillars, Buttresses, Vaulted Arches & Royal Hanging Banners
  const pillarGeo = new THREE.CylinderGeometry(0.46, 0.58, 15, 12);
  const plinthGeo = new THREE.BoxGeometry(1.45, 0.95, 1.45);
  const capitalGeo = new THREE.BoxGeometry(1.42, 0.65, 1.42);
  const bandGeo = new THREE.TorusGeometry(0.51, 0.028, 6, 16);
  const archGeo = new THREE.TorusGeometry(6.9, 0.24, 8, 28, Math.PI);

  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0x141822,
    roughness: 0.85,
    metalness: 0.14,
    side: THREE.DoubleSide
  });
  const bannerGeo = new THREE.PlaneGeometry(0.82, 3.6);
  const bannerTrimGeo = new THREE.BoxGeometry(0.92, 0.06, 0.06);
  const banners = [];

  const rowCount = isMobile ? 4 : 6;
  for (let row = 0; row < rowCount; row++) {
    const zPos = 5.4 - row * 4.5;
    [-6.9, 6.9].forEach((xPos) => {
      const col = new THREE.Mesh(pillarGeo, mats.stoneWall);
      col.position.set(xPos, 7.5, zPos);
      col.castShadow = shadowsOn && row < 3;
      col.receiveShadow = shadowsOn;
      root.add(col);

      const plinth = new THREE.Mesh(plinthGeo, mats.stoneFloor);
      plinth.position.set(xPos, 0.47, zPos);
      plinth.receiveShadow = shadowsOn;
      root.add(plinth);

      const cap = new THREE.Mesh(capitalGeo, mats.stoneFloor);
      cap.position.set(xPos, 12.6, zPos);
      root.add(cap);

      const band = new THREE.Mesh(bandGeo, mats.royalGold);
      band.rotation.x = Math.PI / 2;
      band.position.set(xPos, 3.6, zPos);
      root.add(band);

      // Subtle hanging House of LEO obsidian & gold royal banners along mid pillars
      if (row >= 1 && row <= 3) {
        const inward = xPos < 0 ? 0.64 : -0.64;
        const bGroup = new THREE.Group();
        bGroup.position.set(xPos + inward, 8.2, zPos);
        bGroup.rotation.y = xPos < 0 ? Math.PI / 2 : -Math.PI / 2;

        const rod = new THREE.Mesh(bannerTrimGeo, mats.royalGold);
        bGroup.add(rod);

        const cloth = new THREE.Mesh(bannerGeo, bannerMat);
        cloth.position.y = -1.82;
        bGroup.add(cloth);

        const goldStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 3.1), mats.royalGold);
        goldStripe.position.set(0, -1.75, 0.01);
        bGroup.add(goldStripe);

        root.add(bGroup);
        banners.push({ group: bGroup, phase: row * 1.3 + (xPos < 0 ? 0 : 2.1) });
      }
    });

    const arch = new THREE.Mesh(archGeo, mats.stoneWall);
    arch.position.set(0, 11.4, zPos);
    root.add(arch);
  }

  // Towering Gothic Rose Window Silhouette behind the Throne
  const roseOuter = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.1, 8, 44), mats.darkIron);
  roseOuter.position.set(0, 6.4, -7.8);
  root.add(roseOuter);

  const roseInner = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.05, 6, 32), mats.royalGold);
  roseInner.position.set(0, 6.4, -7.8);
  root.add(roseInner);

  const spokeGeo = new THREE.BoxGeometry(0.055, 7.6, 0.055);
  for (let spoke = 0; spoke < 12; spoke++) {
    const bar = new THREE.Mesh(spokeGeo, mats.darkIron);
    bar.position.set(0, 6.4, -7.82);
    bar.rotation.z = (spoke / 12) * Math.PI * 2;
    root.add(bar);
  }

  // Volumetric Overhead Ice Blue Moonlight Shaft
  const moonBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 4.4, 14.5, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: PALETTE.ice,
      transparent: true,
      opacity: 0.048,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  moonBeam.position.set(0, 6.8, -0.35);
  root.add(moonBeam);

  // Forged Castle Braziers with Layered Flickering Flames & Glow Halos (Replaces flat domes!)
  const flames = [];
  const brazierCoords = [
    { x: -4.2, z: 2.35, variant: 'gold' },
    { x: 4.2, z: 2.35, variant: 'ice' },
    { x: -4.8, z: -2.2, variant: 'gold' },
    { x: 4.8, z: -2.2, variant: 'ice' }
  ];
  const standGeo = new THREE.CylinderGeometry(0.14, 0.3, 1.65, 8);
  const bowlGeo = new THREE.CylinderGeometry(0.5, 0.22, 0.38, 8);
  const lipGeo = new THREE.TorusGeometry(0.49, 0.024, 6, 16);

  brazierCoords.forEach((b) => {
    const stand = new THREE.Mesh(standGeo, mats.darkIron);
    stand.position.set(b.x, 0.82, b.z);
    stand.castShadow = shadowsOn;
    root.add(stand);

    const bowl = new THREE.Mesh(bowlGeo, mats.darkIron);
    bowl.position.set(b.x, 1.72, b.z);
    root.add(bowl);

    const lip = new THREE.Mesh(lipGeo, mats.royalGold);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(b.x, 1.9, b.z);
    root.add(lip);

    const flame = createFlameGroup(b.variant, 1.05);
    flame.group.position.set(b.x, 1.9, b.z);
    root.add(flame.group);
    flames.push(flame);
  });

  // Procedural Giant Iron Throne (105+ Interconnected Blades via THREE.InstancedMesh!)
  const throneHolder = new THREE.Group();
  throneHolder.position.set(0, 1.48, -0.55);
  root.add(throneHolder);

  const proceduralThrone = new THREE.Group();
  proceduralThrone.scale.setScalar(1.22);
  throneHolder.add(proceduralThrone);

  // Sculpted Gothic Seat Base, Armrests & Pointed Arch Throne Backplate (Replaces flat box!)
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.9, 1.3), mats.darkIron);
  seatBase.position.set(0, 0.45, 0.06);
  seatBase.castShadow = shadowsOn;
  seatBase.receiveShadow = shadowsOn;
  proceduralThrone.add(seatBase);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.2), mats.forgedSteel);
  seatCushion.position.set(0, 0.94, 0.08);
  proceduralThrone.add(seatCushion);

  const seatGoldBar = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.045, 0.06), mats.royalGold);
  seatGoldBar.position.set(0, 0.91, 0.72);
  proceduralThrone.add(seatGoldBar);

  // Pointed Gothic Arch Throne Backplate (ExtrudeGeometry)
  const archShape = new THREE.Shape();
  archShape.moveTo(-0.68, 0);
  archShape.lineTo(0.68, 0);
  archShape.lineTo(0.68, 2.05);
  archShape.quadraticCurveTo(0.52, 2.75, 0, 3.12);
  archShape.quadraticCurveTo(-0.52, 2.75, -0.68, 2.05);
  archShape.closePath();

  const backGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035
  });
  const backPlate = new THREE.Mesh(backGeo, mats.darkIron);
  backPlate.position.set(0, 0.78, -0.56);
  backPlate.rotation.x = -0.06;
  backPlate.castShadow = shadowsOn;
  proceduralThrone.add(backPlate);

  // Ornamental Royal Gold Medallion Crest on Backplate
  const crestOuter = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.032, 8, 32), mats.royalGold);
  crestOuter.position.set(0, 2.42, -0.32);
  proceduralThrone.add(crestOuter);

  const crestInner = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 6, 24), mats.silver);
  crestInner.position.set(0, 2.42, -0.31);
  proceduralThrone.add(crestInner);

  const crestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), mats.royalGold);
  crestCore.position.set(0, 2.42, -0.31);
  crestCore.scale.set(1, 1.38, 0.45);
  proceduralThrone.add(crestCore);

  [-0.86, 0.86].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 1.38), mats.darkIron);
    arm.position.set(ax, 1.34, 0.12);
    arm.castShadow = shadowsOn;
    proceduralThrone.add(arm);

    const armTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 1.4), mats.royalGold);
    armTrim.position.set(ax, 1.46, 0.12);
    proceduralThrone.add(armTrim);

    const support = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.22, 0.26), mats.darkIron);
    support.position.set(ax, 0.64, 0.64);
    proceduralThrone.add(support);
  });

  // Collect all ~80–100 Sword Transforms into Arrays, then bake into 6 InstancedMeshes!
  const swordSpecs = [];

  // Armrest projecting swords (2)
  [-0.86, 0.86].forEach((ax) => {
    swordSpecs.push({
      pos: [ax, 1.4, 0.74],
      rot: [Math.PI * 0.48, 0, ax < 0 ? 0.14 : -0.14],
      len: 0.98,
      w: 0.86,
      gold: true
    });
  });

  // Outer Crown Fan
  const outerCount = isMobile ? 25 : 35;
  for (let i = 0; i < outerCount; i++) {
    const centered = (i / (outerCount - 1) - 0.5) * 2;
    const angle = centered * 1.12;
    const peak = 1 - Math.pow(Math.abs(centered), 1.38);
    const len = 2.15 + peak * 2.4 + Math.sin(i * 3.7) * 0.22;
    const mid = Math.floor(outerCount / 2);
    swordSpecs.push({
      pos: [Math.sin(angle) * 0.96, 1.12 + peak * 0.38, -0.58 - Math.abs(centered) * 0.2],
      rot: [-0.14 - Math.abs(centered) * 0.08, centered * 0.22, -angle * 0.92],
      len,
      w: 0.92 + peak * 0.36,
      gold: i === mid || Math.abs(i - mid) === 5 || Math.abs(i - mid) === 10
    });
  }

  // Mid Jagged Sword Arc
  const midCount = isMobile ? 17 : 25;
  for (let i = 0; i < midCount; i++) {
    const centered = (i / (midCount - 1) - 0.5) * 2;
    const angle = centered * 0.9;
    const peak = 1 - Math.abs(centered) * 0.82;
    const len = 1.68 + peak * 1.68 + Math.cos(i * 4.3) * 0.18;
    swordSpecs.push({
      pos: [Math.sin(angle) * 0.76, 0.96 + peak * 0.24, -0.4 - Math.abs(centered) * 0.14],
      rot: [-0.07, -centered * 0.26, -angle * 0.84],
      len,
      w: 0.88,
      gold: i % 5 === 0
    });
  }

  // Side Flanks
  for (let side = -1; side <= 1; side += 2) {
    const flankCount = isMobile ? 7 : 11;
    for (let j = 0; j < flankCount; j++) {
      const frac = j / (flankCount - 1);
      swordSpecs.push({
        pos: [side * (0.98 + frac * 0.3), 0.5 + frac * 0.52, 0.56 - frac * 1.0],
        rot: [0.22 - frac * 0.44, 0, -side * (0.34 + frac * 0.42)],
        len: 1.24 + (1 - frac) * 0.9,
        w: 0.82,
        gold: j === 0 || j === 5
      });
    }
  }

  // Upper Crown Spires
  for (let k = -4; k <= 4; k++) {
    swordSpecs.push({
      pos: [k * 0.21, 1.78, -0.72],
      rot: [-0.18, 0, -k * 0.14],
      len: 3.28 - Math.abs(k) * 0.26,
      w: 1.05,
      gold: k === 0 || Math.abs(k) === 3
    });
  }

  const totalSwords = swordSpecs.length;
  const goldCount = swordSpecs.filter((s) => s.gold).length;
  const ironCount = totalSwords - goldCount;

  const bladeGeo = new THREE.ConeGeometry(0.072, 1.0, 4);
  bladeGeo.scale(1.0, 1.0, 0.28);
  const tangGeo = new THREE.BoxGeometry(0.078, 0.45, 0.026);
  const guardGeo = new THREE.BoxGeometry(0.34, 0.044, 0.068);
  const gripGeo = new THREE.CylinderGeometry(0.025, 0.029, 0.25, 6);
  const pommelGeo = new THREE.OctahedronGeometry(0.048, 0);

  const instBlades = new THREE.InstancedMesh(bladeGeo, mats.forgedSteel, totalSwords);
  const instTangs = new THREE.InstancedMesh(tangGeo, mats.darkIron, totalSwords);
  const instGrips = new THREE.InstancedMesh(gripGeo, mats.darkIron, totalSwords);
  const instGoldGuards = new THREE.InstancedMesh(guardGeo, mats.royalGold, Math.max(1, goldCount));
  const instIronGuards = new THREE.InstancedMesh(guardGeo, mats.darkIron, Math.max(1, ironCount));
  const instGoldPommels = new THREE.InstancedMesh(pommelGeo, mats.royalGold, Math.max(1, goldCount));
  const instIronPommels = new THREE.InstancedMesh(pommelGeo, mats.forgedSteel, Math.max(1, ironCount));

  instBlades.castShadow = shadowsOn;

  const parentMat = new THREE.Matrix4();
  const childMat = new THREE.Matrix4();
  const finalMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyEuler = new THREE.Euler();
  const dummyScale = new THREE.Vector3();
  const identityQuat = new THREE.Quaternion();

  let gIdx = 0;
  let iIdx = 0;

  swordSpecs.forEach((sw, idx) => {
    dummyPos.set(sw.pos[0], sw.pos[1], sw.pos[2]);
    dummyEuler.set(sw.rot[0], sw.rot[1], sw.rot[2]);
    dummyQuat.setFromEuler(dummyEuler);
    parentMat.compose(dummyPos, dummyQuat, dummyScale.set(1, 1, 1));

    // Blade
    childMat.compose(dummyPos.set(0, sw.len * 0.5, 0), identityQuat, dummyScale.set(sw.w, sw.len, sw.w));
    instBlades.setMatrixAt(idx, finalMat.multiplyMatrices(parentMat, childMat));

    // Tang
    childMat.compose(dummyPos.set(0, sw.len * 0.22, 0), identityQuat, dummyScale.set(sw.w, sw.len, 1));
    instTangs.setMatrixAt(idx, finalMat.multiplyMatrices(parentMat, childMat));

    // Grip
    childMat.compose(dummyPos.set(0, -0.11, 0), identityQuat, dummyScale.set(1, 1, 1));
    instGrips.setMatrixAt(idx, finalMat.multiplyMatrices(parentMat, childMat));

    // Guard & Pommel (Royal Gold vs Dark Iron/Steel)
    if (sw.gold) {
      childMat.compose(dummyPos.set(0, 0.02, 0), identityQuat, dummyScale.set(sw.w, 1, 1));
      instGoldGuards.setMatrixAt(gIdx, finalMat.multiplyMatrices(parentMat, childMat));
      childMat.compose(dummyPos.set(0, -0.24, 0), identityQuat, dummyScale.set(1, 1, 1));
      instGoldPommels.setMatrixAt(gIdx, finalMat.multiplyMatrices(parentMat, childMat));
      gIdx++;
    } else {
      childMat.compose(dummyPos.set(0, 0.02, 0), identityQuat, dummyScale.set(sw.w, 1, 1));
      instIronGuards.setMatrixAt(iIdx, finalMat.multiplyMatrices(parentMat, childMat));
      childMat.compose(dummyPos.set(0, -0.24, 0), identityQuat, dummyScale.set(1, 1, 1));
      instIronPommels.setMatrixAt(iIdx, finalMat.multiplyMatrices(parentMat, childMat));
      iIdx++;
    }
  });

  [instBlades, instTangs, instGrips, instGoldGuards, instIronGuards, instGoldPommels, instIronPommels].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    proceduralThrone.add(m);
  });

  // Optional custom high-detail GLB Iron Throne swap when configured in src/scene/modelLoader.js
  if (CUSTOM_MODELS.ironThrone) {
    loadOptionalGLB(CUSTOM_MODELS.ironThrone, 5.2).then((customThrone) => {
      if (customThrone) {
        proceduralThrone.visible = false;
        throneHolder.add(customThrone);
      }
    });
  }

  // Dramatic Shadow-Casting Cathedral Lighting
  root.add(new THREE.AmbientLight(0x283244, 1.25));

  const moonLight = new THREE.DirectionalLight(PALETTE.ice, 2.9);
  moonLight.position.set(4.5, 13.5, 6.2);
  if (shadowsOn) {
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.near = 1;
    moonLight.shadow.camera.far = 32;
    moonLight.shadow.camera.left = -10;
    moonLight.shadow.camera.right = 10;
    moonLight.shadow.camera.top = 10;
    moonLight.shadow.camera.bottom = -10;
    moonLight.shadow.bias = -0.0008;
  }
  root.add(moonLight);

  const goldTorchLeft = new THREE.PointLight(0xe4b85e, 34, 26, 1.48);
  goldTorchLeft.position.set(-4.2, 3.0, 2.5);
  root.add(goldTorchLeft);

  const iceLightRight = new THREE.PointLight(PALETTE.ice, 26, 26, 1.5);
  iceLightRight.position.set(4.2, 3.0, 2.5);
  root.add(iceLightRight);

  const throneBackGlow = new THREE.PointLight(0xd4ad5a, 44, 22, 1.45);
  throneBackGlow.position.set(0, 4.6, -2.9);
  root.add(throneBackGlow);

  // Floating Dust & Ember Particles
  const goldEmbers = createParticleField(isMobile ? 65 : 155, 'gold', 0.16, 17, 10, 15);
  const iceDust = createParticleField(isMobile ? 55 : 130, 'ice', 0.14, 19, 11, 16);
  root.add(goldEmbers.points, iceDust.points);

  return {
    root,
    fogColor: PALETTE.obsidian,
    fogDensity: 0.043,
    defaultCam: { pos: [0, 3.65, 9.2], lookAt: [0, 3.0, -0.55] },
    introStartCam: { pos: [0, 4.6, 13.8], lookAt: [0, 3.1, -0.55] },
    update(dt, t, reducedMotion) {
      if (reducedMotion) return;
      goldTorchLeft.intensity = 33 + Math.sin(t * 5.2) * 3.2 + Math.cos(t * 8.4) * 1.4;
      iceLightRight.intensity = 25 + Math.sin(t * 2.4 + 1.4) * 2.4;
      throneBackGlow.intensity = 42 + Math.sin(t * 1.6) * 5.2;
      moonBeam.material.opacity = 0.044 + Math.sin(t * 1.1) * 0.01;
      crestCore.rotation.y = t * 0.5;

      flames.forEach((f, idx) => {
        const wave = Math.sin(t * 7.2 + idx * 1.9) * 0.14 + Math.cos(t * 11.4 + idx) * 0.06;
        f.outer.scale.set(1 - wave * 0.35, 1 + wave, 1 - wave * 0.35);
        f.core.scale.set(1, 1 + wave * 0.85, 1);
        const hs = f.baseHaloScale * (1 + wave * 0.45);
        f.halo.scale.set(hs, hs * 1.2, 1);
      });

      banners.forEach((b) => {
        b.group.rotation.z = Math.sin(t * 1.1 + b.phase) * 0.025;
      });

      const gPos = goldEmbers.positions;
      for (let i = 0; i < goldEmbers.count; i++) {
        gPos[i * 3 + 1] += goldEmbers.speeds[i] * dt * 1.3;
        gPos[i * 3] += Math.sin(t * 0.8 + goldEmbers.phases[i]) * dt * 0.14;
        if (gPos[i * 3 + 1] > goldEmbers.spreadY) {
          gPos[i * 3 + 1] = 0.15;
          gPos[i * 3] = (Math.random() - 0.5) * goldEmbers.spreadX;
        }
      }
      goldEmbers.points.geometry.attributes.position.needsUpdate = true;

      const iPos = iceDust.positions;
      for (let i = 0; i < iceDust.count; i++) {
        iPos[i * 3 + 1] -= iceDust.speeds[i] * dt * 0.55;
        iPos[i * 3] += Math.cos(t * 0.6 + iceDust.phases[i]) * dt * 0.16;
        if (iPos[i * 3 + 1] < 0.1) {
          iPos[i * 3 + 1] = iceDust.spreadY;
          iPos[i * 3] = (Math.random() - 0.5) * iceDust.spreadX;
        }
      }
      iceDust.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
