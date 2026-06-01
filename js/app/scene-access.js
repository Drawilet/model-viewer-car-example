/** @type {import('three').Object3D | null} */
let sceneRoot = null;

/**
 * @param {HTMLElement & { model?: object }} viewer
 * @returns {import('three').Object3D | null}
 */
export function findSceneRoot(viewer) {
  if (sceneRoot) return sceneRoot;

  const sceneSym = Object.getOwnPropertySymbols(viewer).find(
    (s) => s.description === 'scene'
  );
  if (sceneSym) {
    const obj = viewer[sceneSym];
    sceneRoot = obj?.model ?? obj ?? null;
  }
  if (!sceneRoot && viewer.model?.traverse) {
    sceneRoot = viewer.model;
  }
  return sceneRoot;
}

export function resetSceneRoot() {
  sceneRoot = null;
}
