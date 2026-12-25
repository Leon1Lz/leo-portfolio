/**
 * PART 6 — THE ARMORY (Skills & Technologies 3D Weapons Chamber)
 * Dark stone weapons hall housing 6 sculpted 3D legendary artifacts on a carved
 * Obsidian & Royal Gold forge dais. Supports interactive weapon switching
 * (selectWeapon) and 360° pointer drag inspection directly in the live 3D world.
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
import { WEAPON_ARTIFACTS } from '../data/skills.js';

export function createArmory({ isMobile = false } = {}) {
  const root = new THREE.Group();
  const mats = createPaletteMaterials();
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.82, metalness: 0.12 });
  const useShadows = !isMobile;

  // Stone Forge Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), mats.stoneFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = useShadows;
  root.add(floor);

  // Encircling Forge Pillars & Glowing Wall Forge Sconces
  const pillarCount = isMobile ? 6 : 8;
  const wallFlames = [];
  for (let i = 0; i < pillarCount; i++) {
    const a = (i / pillarCount) * Math.PI * 2;
    const px = Math.cos(a) * 8.2;
    const pz = Math.sin(a) * 8.2 - 1.5;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 10, 8), mats.stoneWall);
    p.position.set(px, 5, pz);
    p.castShadow = useShadows;
    root.add(p);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.028, 6, 12), mats.royalGold);
    band.rotation.x = Math.PI / 2;
    band.position.set(px, 2.8, pz);
    root.add(band);

    // Mount flickering forge sconces on back/side pillars facing inward
    if (pz < 1.2 && (!isMobile || i % 2 === 0)) {
      const inwardX = -Math.cos(a) * 0.56;
      const inwardZ = -Math.sin(a) * 0.56;
      const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 0.22, 6), mats.darkIron);
      sconce.position.set(px + inwardX, 3.05, pz + inwardZ);
      root.add(sconce);

      const flameObj = createFlameGroup(i % 2 === 0 ? 'gold' : 'ice', 0.56);
      flameObj.group.position.set(px + inwardX, 3.16, pz + inwardZ);
      root.add(flameObj.group);
      wallFlames.push(flameObj);
    }
  }

  // Carved Obsidian & Royal Gold Forge Pedestal (positioned right-of-center on desktop so UI breathes)
  const daisPos = new THREE.Vector3(1.85, 0, -0.8);
  const pedestal = new THREE.Group();
  pedestal.position.copy(daisPos);
  root.add(pedestal);

  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 2.02, 0.36, 8), mats.darkIron);
  baseDisc.position.y = 0.18;
  baseDisc.receiveShadow = useShadows;
  baseDisc.castShadow = useShadows;
  pedestal.add(baseDisc);

  const goldRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.032, 8, 36), mats.royalGold);
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = 0.37;
  pedestal.add(goldRing);

  const runeRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.016, 6, 64),
    new THREE.MeshBasicMaterial({ color: PALETTE.ice, transparent: true, opacity: 0.42 })
  );
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 0.22;
  pedestal.add(runeRing);

  const forgeHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: getGlowSprite('gold'),
      color: PALETTE.gold,
      transparent: true,
      opacity: 0.46,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  forgeHalo.position.set(0, 1.85, -0.2);
  forgeHalo.scale.set(4.6, 4.6, 1);
  pedestal.add(forgeHalo);

  // Floating 3D Weapon Showcase Turntable
  const weaponStage = new THREE.Group();
  weaponStage.position.set(daisPos.x, 2.45, daisPos.z);
  root.add(weaponStage);

  function buildHTMLShield() {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.28);
    shape.lineTo(0.86, 0.94);
    shape.lineTo(0.78, -0.22);
    shape.quadraticCurveTo(0.45, -1.04, 0, -1.38);
    shape.quadraticCurveTo(-0.45, -1.04, -0.78, -0.22);
    shape.lineTo(-0.86, 0.94);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.045
    });
    geo.center();
    g.add(new THREE.Mesh(geo, mats.darkIron));

    const vSpine = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.38, 0.22), mats.royalGold);
    vSpine.position.y = -0.05;
    g.add(vSpine);

    const hSpine = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.11, 0.22), mats.royalGold);
    hSpine.position.y = 0.25;
    g.add(hSpine);

    const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 1), mats.royalGold);
    boss.scale.set(1, 1, 0.65);
    boss.position.set(0, 0.25, 0.14);
    g.add(boss);

    const iceGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mats.iceCrystal);
    iceGem.position.set(0, 0.25, 0.28);
    g.add(iceGem);

    const swordBlade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 2.6, 4), mats.forgedSteel);
    swordBlade.scale.set(1, 1, 0.3);
    swordBlade.position.set(0.35, 0.45, -0.22);
    swordBlade.rotation.z = -0.32;
    g.add(swordBlade);
    return g;
  }

  function buildCSSScepter() {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 2.45, 12), mats.darkIron);
    shaft.position.y = -0.45;
    g.add(shaft);

    [-1.4, -0.4, 0.55, 0.78].forEach((yPos, idx) => {
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.08 + (idx === 3 ? 0.05 : 0), 0.024, 8, 18),
        mats.royalGold
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.y = yPos;
      g.add(collar);
    });

    [-1, 1].forEach((dir) => {
      const prong = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 8, 22, Math.PI * 0.85), mats.royalGold);
      prong.position.set(dir * 0.08, 1.05, 0);
      prong.rotation.z = dir < 0 ? 1.8 : -0.5;
      g.add(prong);
    });

    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mats.iceCrystal);
    prism.scale.set(0.85, 1.38, 0.85);
    prism.position.y = 1.15;
    prism.name = 'floatingPrism';
    g.add(prism);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 8, 36), mats.silver);
    orbit.position.y = 1.15;
    orbit.rotation.set(1.08, 0.4, 0);
    orbit.name = 'orbitRing';
    g.add(orbit);
    return g;
  }

  function buildJSRuneblade() {
    const g = new THREE.Group();
    const lowerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.65, 0.052), mats.forgedSteel);
    lowerBlade.position.y = 0.35;
    g.add(lowerBlade);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.85, 4), mats.silver);
    tip.rotation.y = Math.PI / 4;
    tip.scale.set(1, 1, 0.31);
    tip.position.y = 1.58;
    g.add(tip);

    const runeCore = new THREE.Mesh(new THREE.BoxGeometry(0.038, 1.52, 0.064), mats.iceCrystal);
    runeCore.position.y = 0.42;
    g.add(runeCore);

    const guardCenter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.13), mats.royalGold);
    guardCenter.position.y = -0.48;
    g.add(guardCenter);

    [-0.5, 0.5].forEach((gx) => {
      const tipGuard = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 4), mats.royalGold);
      tipGuard.position.set(gx, -0.43, 0);
      tipGuard.rotation.z = gx < 0 ? 1.18 : -1.18;
      g.add(tipGuard);
    });

    const guardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mats.iceCrystal);
    guardGem.position.set(0, -0.48, 0.09);
    g.add(guardGem);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.72, 10), leatherMat);
    grip.position.y = -0.88;
    g.add(grip);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), mats.royalGold);
    pommel.position.y = -1.32;
    g.add(pommel);

    g.rotation.z = -0.18;
    return g;
  }

  function buildPythonHalberd() {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 2.95, 10), mats.darkIron);
    shaft.position.y = -0.15;
    g.add(shaft);

    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.72, 4), mats.silver);
    spear.scale.set(1, 1, 0.35);
    spear.position.y = 1.62;
    g.add(spear);

    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 4, 18, Math.PI * 0.92), mats.forgedSteel);
    crescent.scale.set(1, 1.18, 0.25);
    crescent.position.set(0.32, 0.85, 0);
    crescent.rotation.z = -Math.PI * 0.45;
    g.add(crescent);

    const hook = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.52, 4), mats.royalGold);
    hook.rotation.z = 1.32;
    hook.position.set(-0.28, 0.88, 0);
    g.add(hook);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.16), mats.royalGold);
    collar.position.set(0, 0.86, 0);
    g.add(collar);

    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), mats.iceCrystal);
    jewel.position.set(0, 0.86, 0.11);
    g.add(jewel);

    g.rotation.z = -0.16;
    return g;
  }

  function buildCSharpWarhammer() {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.065, 2.65, 10), leatherMat);
    handle.position.y = -0.25;
    g.add(handle);

    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.22, 8), mats.royalGold);
    pommel.position.y = -1.62;
    g.add(pommel);

    const headCore = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.46), mats.darkIron);
    headCore.position.y = 0.82;
    g.add(headCore);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const flange = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.34), mats.forgedSteel);
      flange.position.set(Math.cos(a) * 0.26, 0.82, Math.sin(a) * 0.26);
      flange.rotation.y = -a;
      g.add(flange);
    }

    const topBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 8, 16), mats.royalGold);
    topBand.rotation.x = Math.PI / 2;
    topBand.position.y = 1.12;
    g.add(topBand);

    const botBand = topBand.clone();
    botBand.position.y = 0.52;
    g.add(botBand);

    const crownSpike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 4), mats.silver);
    crownSpike.position.y = 1.4;
    g.add(crownSpike);

    g.rotation.z = -0.18;
    return g;
  }

  function buildSystemsBattleaxe() {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.056, 2.8, 10), mats.darkIron);
    shaft.position.y = -0.2;
    g.add(shaft);

    [-1, 1].forEach((dir) => {
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0.14);
      bladeShape.quadraticCurveTo(dir * 0.48, 0.36, dir * 0.72, 0.56);
      bladeShape.quadraticCurveTo(dir * 0.86, 0, dir * 0.72, -0.56);
      bladeShape.quadraticCurveTo(dir * 0.48, -0.36, 0, -0.14);
      bladeShape.closePath();

      const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.02,
        bevelThickness: 0.02
      });
      bladeGeo.translate(0, 0, -0.025);
      const axeBlade = new THREE.Mesh(bladeGeo, mats.forgedSteel);
      axeBlade.position.set(0, 0.82, 0);
      g.add(axeBlade);

      const frostTrim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.018, 6, 16, Math.PI * 0.55), mats.iceCrystal);
      frostTrim.position.set(dir * 0.25, 0.82, 0);
      frostTrim.rotation.z = dir > 0 ? -0.85 : 2.28;
      g.add(frostTrim);
    });

    const centerSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 8), mats.royalGold);
    centerSocket.position.y = 0.82;
    g.add(centerSocket);

    const topSpike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 4), mats.silver);
    topSpike.position.y = 1.44;
    g.add(topSpike);

    g.rotation.z = -0.15;
    return g;
  }

  const weaponMeshes = {
    html: buildHTMLShield(),
    css: buildCSSScepter(),
    js: buildJSRuneblade(),
    python: buildPythonHalberd(),
    csharp: buildCSharpWarhammer(),
    systems: buildSystemsBattleaxe()
  };

  Object.entries(weaponMeshes).forEach(([key, mesh]) => {
    mesh.visible = key === 'js';
    if (useShadows) {
      mesh.traverse((child) => {
        if (child.isMesh) child.castShadow = true;
      });
    }
    weaponStage.add(mesh);
  });

  // Dramatic Armory Spotlight Rig with Crisp Desktop Weapon Shadows
  root.add(new THREE.AmbientLight(0x2d3748, 1.45));

  const keyGold = new THREE.PointLight(0xeac87c, 42, 20, 1.45);
  keyGold.position.set(daisPos.x - 3.2, 4.6, daisPos.z + 3.4);
  root.add(keyGold);

  const rimIce = new THREE.PointLight(PALETTE.ice, 34, 20, 1.45);
  rimIce.position.set(daisPos.x + 3.4, 3.8, daisPos.z + 2.4);
  root.add(rimIce);

  const topSpot = new THREE.DirectionalLight(PALETTE.silver, 2.35);
  topSpot.position.set(daisPos.x + 1.5, 9.2, daisPos.z + 3.8);
  topSpot.target.position.copy(daisPos);
  root.add(topSpot.target);
  if (useShadows) {
    topSpot.castShadow = true;
    topSpot.shadow.mapSize.set(1024, 1024);
    topSpot.shadow.camera.left = -5.5;
    topSpot.shadow.camera.right = 5.5;
    topSpot.shadow.camera.top = 5.5;
    topSpot.shadow.camera.bottom = -5.5;
    topSpot.shadow.camera.near = 2;
    topSpot.shadow.camera.far = 20;
    topSpot.shadow.bias = -0.0005;
  }
  root.add(topSpot);

  const underAccent = new THREE.PointLight(PALETTE.gold, 18, 10, 1.5);
  underAccent.position.set(daisPos.x, 0.8, daisPos.z + 0.7);
  root.add(underAccent);

  const embers = createParticleField(isMobile ? 45 : 100, 'gold', 0.13, 10, 7, 10);
  root.add(embers.points);

  let spinImpulse = 0;
  let userRotY = 0;
  let userRotX = 0;

  return {
    root,
    fogColor: PALETTE.obsidian,
    fogDensity: 0.055,
    defaultCam: { pos: [-0.2, 2.95, 5.95], lookAt: [1.15, 2.35, -0.8] },
    selectWeapon(key) {
      const valid = weaponMeshes[key] ? key : 'js';
      Object.entries(weaponMeshes).forEach(([k, mesh]) => {
        mesh.visible = k === valid;
      });
      const spec = WEAPON_ARTIFACTS[valid];
      if (spec) {
        underAccent.color.setHex(spec.accent);
        forgeHalo.material.color.setHex(spec.accent);
      }
      spinImpulse = 2.6;
    },
    onDragDelta(dx, dy) {
      userRotY += dx * 0.011;
      userRotX = Math.max(-0.55, Math.min(0.55, userRotX + dy * 0.008));
    },
    update(dt, t, reducedMotion, isDragging) {
      if (reducedMotion) return;
      if (!isDragging) {
        userRotY += dt * (0.55 + spinImpulse);
        userRotX *= Math.exp(-dt * 3.0);
      }
      spinImpulse *= Math.exp(-dt * 4.2);

      weaponStage.rotation.y = userRotY;
      weaponStage.rotation.x = userRotX;
      weaponStage.position.y = 2.45 + Math.sin(t * 1.9) * 0.09;
      runeRing.rotation.z = t * 0.35;
      forgeHalo.material.opacity = 0.4 + Math.sin(t * 2.4) * 0.08;

      wallFlames.forEach((f, idx) => {
        const flick = 0.86 + Math.sin(t * 8.1 + idx * 1.7) * 0.16;
        f.outer.scale.set(0.95, flick, 0.95);
        f.core.scale.set(1, 0.92 + Math.cos(t * 10.5 + idx) * 0.12, 1);
      });

      if (weaponMeshes.css.visible) {
        const prism = weaponMeshes.css.getObjectByName('floatingPrism');
        const orbit = weaponMeshes.css.getObjectByName('orbitRing');
        if (prism) prism.rotation.y = t * 1.4;
        if (orbit) orbit.rotation.z = -t * 1.1;
      }

      const pos = embers.positions;
      for (let i = 0; i < embers.count; i++) {
        pos[i * 3 + 1] += embers.speeds[i] * dt * 1.2;
        if (pos[i * 3 + 1] > embers.spreadY) pos[i * 3 + 1] = 0.25;
      }
      embers.points.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      disposeGroup(root);
    }
  };
}
