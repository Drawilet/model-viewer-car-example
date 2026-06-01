import { VIEW_ANGLES } from '../data/components.js';

/** @type {{ angle: number, label: string }[]} */
export const VIEW_LABELS = [
  { angle: 0, label: 'Frente' },
  { angle: 90, label: 'Lado' },
  { angle: 180, label: 'Atrás' },
  { angle: 270, label: 'Otro lado' },
];

/**
 * @param {HTMLElement} viewer
 * @param {HTMLElement} bottomBar
 */
export function initCameraControls(viewer, bottomBar) {
  const viewButtons = bottomBar.querySelectorAll('.view-btn');

  viewer.addEventListener('camera-change', () => {
    const orbit = viewer.getCameraOrbit();
    const theta = ((orbit.theta * 180) / Math.PI % 360 + 360) % 360;

    let closest = 0;
    let minDiff = Infinity;

    VIEW_ANGLES.forEach((angle, index) => {
      const diff = Math.min(
        Math.abs(theta - angle),
        360 - Math.abs(theta - angle)
      );
      if (diff < minDiff) {
        minDiff = diff;
        closest = index;
      }
    });

    viewButtons.forEach((button, index) => {
      button.classList.toggle('active', index === closest);
    });
  });

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const angle = parseFloat(button.dataset.angle);
      const orbit = viewer.getCameraOrbit();
      viewer.cameraOrbit = `${angle}deg ${(orbit.phi * 180) / Math.PI}deg ${orbit.radius}m`;
    });
  });
}

/**
 * @param {HTMLElement} bottomBar
 */
export function renderViewDots(bottomBar) {
  bottomBar.innerHTML = VIEW_LABELS.map(
    ({ angle, label }, index) =>
      `<button type="button" class="view-btn${index === 0 ? ' active' : ''}" data-angle="${angle}" aria-label="Ver ${label.toLowerCase()}">${label}</button>`
  ).join('');
}
