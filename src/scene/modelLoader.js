/**
 * Optional GLB / GLTF 3D Model Loader (GLTFLoader + DRACOLoader)
 *
 * When you place a custom 3D model inside `public/models/` (for example
 * `public/models/iron-throne.glb` or `public/models/kingdom-keep.glb`),
 * set its path in CUSTOM_MODELS below. Leaving a path empty keeps the
 * built-in procedural 3D model active with zero 404 console errors.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export const CUSTOM_MODELS = {
  ironThrone: '', // EDIT: e.g. './models/iron-throne.glb'
  kingdomKeep: '' // EDIT: e.g. './models/kingdom-keep.glb'
};

let loaderInstance = null;

function getLoader() {
  if (!loaderInstance) {
    loaderInstance = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loaderInstance.setDRACOLoader(draco);
  }
  return loaderInstance;
}

export async function loadOptionalGLB(url, targetHeight = 4.6, onProgress = null) {
  if (!url) return null;
  try {
    const loader = getLoader();
    const gltf = await loader.loadAsync(url, (evt) => {
      if (onProgress && evt && evt.lengthComputable && evt.total > 0) {
        onProgress(Math.min(100, Math.round((evt.loaded / evt.total) * 100)));
      }
    });
    const model = gltf.scene;

    // Auto-normalize scale & ground pivot at y = 0
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.y, 0.001);
    const scale = targetHeight / maxDim;
    model.scale.setScalar(scale);

    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= scaledBox.min.y;

    return model;
  } catch {
    return null;
  }
}
