import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { findSceneRoot } from './scene-access.js';
import { XRAY } from '../data/xray-config.js';

/** @type {Map<string, THREE.Object3D>} */
const templateCache = new Map();

/** @type {THREE.Object3D | null} */
let activeOverlayRoot = null;

/** @type {Map<THREE.Mesh, THREE.Material | THREE.Material[]>} */
const overlayOrigMaterials = new Map();

/** @type {Map<string, THREE.Material>} */
const overlayHighlightMaterials = new Map();

const loader = new GLTFLoader();

/**
 * @param {string} str
 */
function parseVec3(str) {
  const [x, y, z] = str.split(' ').map(Number);
  return new THREE.Vector3(x, y, z);
}

/**
 * @param {string | undefined} str
 */
function parseRotation(str) {
  if (!str) return new THREE.Euler(0, 0, 0);
  const [x, y, z] = str.split(' ').map(Number);
  return new THREE.Euler(
    (x * Math.PI) / 180,
    (y * Math.PI) / 180,
    (z * Math.PI) / 180
  );
}

/**
 * @param {string | number | undefined} value
 */
function parseScale(value) {
  if (value === undefined || value === null || value === '') {
    return new THREE.Vector3(1, 1, 1);
  }
  if (typeof value === 'number') {
    return new THREE.Vector3(value, value, value);
  }
  const parts = String(value).split(' ').map(Number);
  if (parts.length === 1) {
    return new THREE.Vector3(parts[0], parts[0], parts[0]);
  }
  return new THREE.Vector3(parts[0], parts[1], parts[2]);
}

/**
 * @param {THREE.Material} origMat
 */
function getOverlayHighlightMaterial(origMat) {
  let highlightMat = overlayHighlightMaterials.get(origMat.uuid);
  if (highlightMat) return highlightMat;

  highlightMat = origMat.clone();
  highlightMat.transparent = false;
  highlightMat.opacity = 1;
  highlightMat.depthWrite = true;
  highlightMat.color?.setRGB?.(...XRAY.mechanicalColor.slice(0, 3));
  highlightMat.emissive?.setRGB?.(0.28, 0.04, 0.04);
  overlayHighlightMaterials.set(origMat.uuid, highlightMat);
  return highlightMat;
}

/**
 * @param {THREE.Object3D} root
 */
function highlightOverlayMeshes(root) {
  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;

    overlayOrigMaterials.set(node, node.material);

    if (Array.isArray(node.material)) {
      node.material = node.material.map((mat) => getOverlayHighlightMaterial(mat));
      return;
    }

    node.material = getOverlayHighlightMaterial(node.material);
  });
}

function restoreOverlayMaterials() {
  for (const [mesh, material] of overlayOrigMaterials) {
    mesh.material = material;
  }
  overlayOrigMaterials.clear();
}

/**
 * @param {string} src
 */
async function loadOverlayTemplate(src) {
  if (templateCache.has(src)) {
    return templateCache.get(src);
  }

  const gltf = await loader.loadAsync(src);
  templateCache.set(src, gltf.scene);
  return gltf.scene;
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
export function clearOverlay(viewer) {
  restoreOverlayMaterials();

  if (activeOverlayRoot) {
    const parent = activeOverlayRoot.parent;
    parent?.remove(activeOverlayRoot);
    activeOverlayRoot = null;
  }

  void viewer;
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 * @param {import('../data/components.js').Component} component
 */
export async function applyOverlay(viewer, component) {
  if (component.visualMode !== 'overlay' || !component.overlaySrc) {
    return false;
  }

  clearOverlay(viewer);

  const scene = findSceneRoot(viewer);
  if (!scene) return false;

  let template;
  try {
    template = await loadOverlayTemplate(component.overlaySrc);
  } catch {
    return false;
  }

  const instance = template.clone(true);
  const anchor = new THREE.Group();
  anchor.name = `component-overlay-${component.id}`;

  const position = parseVec3(component.overlayPosition ?? component.position);
  anchor.position.copy(position);
  anchor.rotation.copy(parseRotation(component.overlayRotation));
  anchor.scale.copy(parseScale(component.overlayScale));

  anchor.add(instance);
  scene.add(anchor);
  activeOverlayRoot = anchor;

  highlightOverlayMeshes(instance);
  return true;
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
export function initOverlay(viewer) {
  viewer.addEventListener('load', () => {
    clearOverlay(viewer);
    templateCache.clear();
    overlayHighlightMaterials.clear();
  });
}
