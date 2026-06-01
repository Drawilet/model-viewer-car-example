/** Idle time before rotation starts (initial) or resumes (after interaction). */
export const AUTO_ROTATE_DELAY_MS = 5000;

/**
 * @param {HTMLElement & { autoRotate?: boolean, autoRotateDelay?: number }} viewer
 */
export function initAutoRotate(viewer) {
  viewer.autoRotateDelay = AUTO_ROTATE_DELAY_MS;
  viewer.autoRotate = true;
}

/**
 * @param {HTMLElement & { autoRotate?: boolean }} viewer
 */
export function pauseAutoRotate(viewer) {
  viewer.autoRotate = false;
}

/**
 * @param {HTMLElement & { autoRotate?: boolean }} viewer
 */
export function resumeAutoRotate(viewer) {
  viewer.autoRotate = true;
}
