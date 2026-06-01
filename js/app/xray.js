import { COMPONENT_XRAY, SHELL_MATERIALS } from '../data/component-xray.js';
import { XRAY } from '../data/xray-config.js';
import { findSceneRoot, resetSceneRoot } from './scene-access.js';

/** @type {boolean} */
let xrayActive = false;

/** @type {boolean} */
let cacheReady = false;

/** @type {boolean} */
let cacheBuilding = false;

/** @type {HTMLElement | null} */
let viewerStage = null;

/** @type {HTMLElement | null} */
let pendingViewer = null;

/** @type {import('../data/components.js').Component | null} */
let pendingComponent = null;

/**
 * @typedef {{
 *   mesh: import('three').Mesh,
 *   materialName: string,
 *   meshName: string,
 *   origMat: import('three').Material,
 *   isShell: boolean,
 * }} MeshEntry
 */

/** @typedef {{
 *   materialUuids: Set<string>,
 *   meshNames: Set<string>,
 *   shellVisible: boolean[],
 * }} ComponentPlan
 */

/** @type {MeshEntry[]} */
let meshCache = [];

/** @type {MeshEntry[]} */
let shellMeshes = [];

/** @type {Map<string, MeshEntry[]>} */
const entriesByMaterialUuid = new Map();

/** @type {Map<string, Set<string>>} */
const materialUuidsByName = new Map();

/** @type {Map<string, string>} */
const materialUuidByMeshName = new Map();

/** @type {Map<string, import('three').Material>} */
const highlightMatByMeshUuid = new Map();

/** @type {Map<number, ComponentPlan>} */
const highlightPlans = new Map();

/** @type {Set<MeshEntry>} */
const highlightedEntries = new Set();

/** @type {number | null} */
let activeComponentId = null;

/**
 * @param {MeshEntry} entry
 */
function getHighlightMaterial(entry) {
  let highlightMat = highlightMatByMeshUuid.get(entry.mesh.uuid);
  if (highlightMat) return highlightMat;

  highlightMat = entry.origMat.clone();
  highlightMat.transparent = false;
  highlightMat.opacity = 1;
  highlightMat.depthWrite = true;
  highlightMat.color?.setRGB?.(...XRAY.mechanicalColor.slice(0, 3));
  highlightMat.emissive?.setRGB?.(0.28, 0.04, 0.04);
  highlightMatByMeshUuid.set(entry.mesh.uuid, highlightMat);
  return highlightMat;
}

/**
 * @param {string} meshName
 */
function normalizeMeshName(meshName) {
  return meshName.trim();
}

/**
 * @param {import('three').Object3D} root
 */
function buildMeshCache(root) {
  meshCache = [];
  shellMeshes = [];
  entriesByMaterialUuid.clear();
  materialUuidsByName.clear();
  materialUuidByMeshName.clear();

  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;

    const origMat = node.material;
    const materialName = origMat.name ?? '';
    const meshName = node.name ?? '';
    const isShell = SHELL_MATERIALS.has(materialName);

    const entry = { mesh: node, materialName, meshName, origMat, isShell };
    meshCache.push(entry);
    if (isShell) shellMeshes.push(entry);

    const uuid = origMat.uuid;
    if (!entriesByMaterialUuid.has(uuid)) {
      entriesByMaterialUuid.set(uuid, []);
    }
    entriesByMaterialUuid.get(uuid).push(entry);

    if (materialName) {
      if (!materialUuidsByName.has(materialName)) {
        materialUuidsByName.set(materialName, new Set());
      }
      materialUuidsByName.get(materialName).add(uuid);
    }

    if (meshName) materialUuidByMeshName.set(meshName, uuid);
  });
}

/**
 * @param {import('../data/component-xray.js').XRayRule} rule
 * @returns {{ materialUuids: Set<string>, meshNames: Set<string> }}
 */
function targetsForRule(rule) {
  const materialUuids = new Set();
  const meshNames = new Set((rule.highlightMeshes ?? []).map(normalizeMeshName));

  for (const name of rule.highlight) {
    for (const uuid of materialUuidsByName.get(name) ?? []) materialUuids.add(uuid);
  }

  return { materialUuids, meshNames };
}

/**
 * @param {MeshEntry} entry
 * @param {ComponentPlan} plan
 */
function shouldHighlight(entry, plan) {
  const meshName = normalizeMeshName(entry.meshName);
  if (plan.meshNames.has(meshName)) return true;

  // Shared shell materials (e.g. Glass) must never light up every mesh in the car.
  if (SHELL_MATERIALS.has(entry.materialName) && !plan.materialUuids.has(entry.origMat.uuid)) {
    return false;
  }

  return plan.materialUuids.has(entry.origMat.uuid);
}

/**
 * @param {number} componentId
 * @returns {ComponentPlan | null}
 */
function getPlan(componentId) {
  if (highlightPlans.has(componentId)) {
    return highlightPlans.get(componentId) ?? null;
  }

  const rule = COMPONENT_XRAY[componentId];
  if (!rule) return null;

  const { materialUuids, meshNames } = targetsForRule(rule);
  const shellVisible = shellMeshes.map((entry) => shouldHighlight(entry, { materialUuids, meshNames, shellVisible: [] }));
  const plan = { materialUuids, meshNames, shellVisible };
  highlightPlans.set(componentId, plan);
  return plan;
}

/**
 * @param {ComponentPlan} plan
 */
function syncHighlights(plan) {
  for (const entry of highlightedEntries) {
    if (shouldHighlight(entry, plan)) continue;
    entry.mesh.material = entry.origMat;
    highlightedEntries.delete(entry);
  }

  for (const entry of meshCache) {
    if (!shouldHighlight(entry, plan)) continue;
    if (highlightedEntries.has(entry)) continue;
    entry.mesh.material = getHighlightMaterial(entry);
    highlightedEntries.add(entry);
  }
}

/**
 * @param {ComponentPlan} plan
 */
function applyPlan(plan) {
  for (let i = 0; i < shellMeshes.length; i++) {
    const visible = plan.shellVisible[i];
    if (shellMeshes[i].mesh.visible !== visible) {
      shellMeshes[i].mesh.visible = visible;
    }
  }
  syncHighlights(plan);
}

function restoreHighlights() {
  for (const entry of highlightedEntries) {
    entry.mesh.material = entry.origMat;
  }
  highlightedEntries.clear();
}

function showAllShells() {
  for (let i = 0; i < shellMeshes.length; i++) {
    shellMeshes[i].mesh.visible = true;
  }
}

export function hideAllShells() {
  for (let i = 0; i < shellMeshes.length; i++) {
    shellMeshes[i].mesh.visible = false;
  }
}

export function setVisualActive(viewer, active) {
  viewer.classList.toggle('xray-active', active);
  viewerStage?.classList.toggle('xray-active', active);
}

function resetState() {
  resetSceneRoot();
  cacheReady = false;
  cacheBuilding = false;
  meshCache = [];
  shellMeshes = [];
  entriesByMaterialUuid.clear();
  materialUuidsByName.clear();
  materialUuidByMeshName.clear();
  highlightMatByMeshUuid.clear();
  highlightPlans.clear();
  highlightedEntries.clear();
  activeComponentId = null;
  xrayActive = false;
  pendingViewer = null;
  pendingComponent = null;
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
function buildCache(viewer) {
  const root = findSceneRoot(viewer);
  if (!root) return false;

  buildMeshCache(root);
  cacheReady = true;
  return true;
}

function scheduleIdle(task) {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(task, { timeout: 1500 });
  } else {
    setTimeout(task, 0);
  }
}

function prebuildAllPlans() {
  for (const id of Object.keys(COMPONENT_XRAY)) {
    getPlan(Number(id));
  }
}

function prewarmHighlightMaterials() {
  for (const plan of highlightPlans.values()) {
    for (const entry of meshCache) {
      if (!shouldHighlight(entry, plan)) continue;
      getHighlightMaterial(entry);
    }
  }
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 * @returns {Promise<boolean>}
 */
export function ensureXRayCache(viewer) {
  if (cacheReady) return Promise.resolve(true);

  return new Promise((resolve) => {
    const finish = () => resolve(cacheReady);

    if (buildCache(viewer)) {
      prebuildAllPlans();
      prewarmHighlightMaterials();
      finish();
      return;
    }

    warmCache(viewer);

    const poll = () => {
      if (cacheReady) {
        finish();
        return;
      }
      requestAnimationFrame(poll);
    };
    requestAnimationFrame(poll);
  });
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
function warmCache(viewer) {
  if (cacheReady || cacheBuilding) return;
  cacheBuilding = true;

  scheduleIdle(() => {
    if (!buildCache(viewer)) {
      cacheBuilding = false;
      return;
    }

    prebuildAllPlans();
    prewarmHighlightMaterials();
    cacheBuilding = false;

    if (pendingViewer && pendingComponent) {
      const v = pendingViewer;
      const c = pendingComponent;
      pendingViewer = null;
      pendingComponent = null;
      applyPlanNow(v, c);
    }
  });
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 * @param {import('../data/components.js').Component} component
 */
function applyPlanNow(viewer, component) {
  const plan = getPlan(component.id);
  if (!plan) return;

  applyPlan(plan);
  activeComponentId = component.id;
  xrayActive = true;
  setVisualActive(viewer, true);
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
export function clearXRay(viewer) {
  pendingViewer = null;
  pendingComponent = null;

  restoreHighlights();
  showAllShells();
  activeComponentId = null;
  xrayActive = false;
  setVisualActive(viewer, false);
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 * @param {import('../data/components.js').Component} component
 */
export function applyXRay(viewer, component) {
  if (!COMPONENT_XRAY[component.id]) return;

  setVisualActive(viewer, true);

  if (!cacheReady) {
    pendingViewer = viewer;
    pendingComponent = component;
    warmCache(viewer);
    return;
  }

  if (activeComponentId === component.id && xrayActive) return;

  applyPlanNow(viewer, component);
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
export function initXRay(viewer) {
  viewerStage = viewer.closest('.viewer-stage');

  viewer.addEventListener('load', () => {
    resetState();
    warmCache(viewer);
  });
}
