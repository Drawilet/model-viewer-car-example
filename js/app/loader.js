/**
 * @param {HTMLElement} loader
 */
export function initLoader(viewer, loader) {
  viewer.addEventListener('load', () => {
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 700);
  });

  setTimeout(() => loader.classList.add('hidden'), 8000);
}
