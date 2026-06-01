import { applyXRay, clearXRay, ensureXRayCache, hideAllShells, setVisualActive } from './xray.js';
import { applyOverlay, clearOverlay } from './overlay.js';

/**
 * @param {HTMLElement & { model?: object }} viewer
 */
export function clearComponentVisual(viewer) {
  clearOverlay(viewer);
  clearXRay(viewer);
}

/**
 * @param {HTMLElement & { model?: object }} viewer
 * @param {import('../data/components.js').Component} component
 */
export async function applyComponentVisual(viewer, component) {
  clearComponentVisual(viewer);

  if (component.visualMode === 'overlay' && component.overlaySrc) {
    setVisualActive(viewer, true);

    const cacheReady = await ensureXRayCache(viewer);
    if (cacheReady) hideAllShells();

    const overlayApplied = await applyOverlay(viewer, component);
    if (overlayApplied) return;
  }

  applyXRay(viewer, component);
}
