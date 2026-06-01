import { pauseAutoRotate, resumeAutoRotate } from './auto-rotate.js';

/** @typedef {{ x: number, y: number, z: number }} Vec3 */

/** @typedef {{ theta: number, phi: number, radius: number }} OrbitState */

const TRANSITION_MS = 1800;
const DWELL_MS = 6000;
const INTRO_MS = 2400;
const SPIN_DEG_TOTAL = 108;
const BASE_EXPOSURE = 1.85;
const SHOWCASE_EXPOSURE = 2.05;

/**
 * @param {string} str
 * @returns {Vec3}
 */
function parseVec3(str) {
  const [x, y, z] = str.split(' ').map(Number);
  return { x, y, z };
}

/**
 * @param {number} t
 */
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * @param {number} t
 */
function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * @param {number} a
 * @param {number} b
 * @param {number} t
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * @param {number} fromRad
 * @param {number} toRad
 * @param {number} t
 */
function lerpAngleRad(fromRad, toRad, t) {
  let delta = toRad - fromRad;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return fromRad + delta * t;
}

/**
 * @param {HTMLElement & { getCameraOrbit: () => { theta: number, phi: number, radius: number } }} viewer
 * @returns {OrbitState}
 */
function getOrbitState(viewer) {
  const orbit = viewer.getCameraOrbit();
  return { theta: orbit.theta, phi: orbit.phi, radius: orbit.radius };
}

/**
 * @param {OrbitState} orbit
 */
function formatOrbit(orbit) {
  const thetaDeg = ((orbit.theta * 180) / Math.PI + 360) % 360;
  const phiDeg = (orbit.phi * 180) / Math.PI;
  return `${thetaDeg}deg ${phiDeg}deg ${orbit.radius}m`;
}

/**
 * @param {Vec3} target
 */
function formatTarget(target) {
  return `${target.x}m ${target.y}m ${target.z}m`;
}

/**
 * @param {HTMLElement & { getCameraTarget: () => { x: number, y: number, z: number } }} viewer
 * @returns {Vec3}
 */
function getTargetState(viewer) {
  const target = viewer.getCameraTarget();
  return { x: target.x, y: target.y, z: target.z };
}

/**
 * @param {string} normalStr
 * @param {string} positionStr
 * @returns {OrbitState}
 */
function orbitFromNormal(normalStr, positionStr) {
  const { x: nx, y: ny, z: nz } = parseVec3(normalStr);
  const pos = parseVec3(positionStr);
  const len = Math.hypot(nx, ny, nz) || 1;
  const dx = -nx / len;
  const dy = -ny / len;
  const dz = -nz / len;

  const theta = Math.atan2(dx, dz);
  const phi = Math.acos(Math.max(-1, Math.min(1, -dy)));
  const phiClamped = Math.min((82 * Math.PI) / 180, Math.max((38 * Math.PI) / 180, phi));
  const radius = 3.45 + Math.min(1.1, Math.abs(pos.y - 0.72) * 1.4 + Math.abs(pos.x) * 0.15);

  return { theta, phi: phiClamped, radius };
}

/**
 * @param {HTMLElement & {
 *   cameraOrbit: string,
 *   cameraTarget: string,
 *   getCameraOrbit: () => { theta: number, phi: number, radius: number },
 *   getCameraTarget: () => { x: number, y: number, z: number },
 * }} viewer
 * @param {Vec3} toTarget
 * @param {OrbitState} toOrbit
 * @param {number} durationMs
 * @param {() => boolean} isActive
 * @param {(t: number) => void} [onProgress]
 */
function animateCamera(viewer, toTarget, toOrbit, durationMs, isActive, onProgress) {
  const fromTarget = getTargetState(viewer);
  const fromOrbit = getOrbitState(viewer);

  return new Promise((resolve) => {
    const start = performance.now();

    function tick(now) {
      if (!isActive()) {
        resolve();
        return;
      }

      const t = Math.min((now - start) / durationMs, 1);
      const e = easeInOutCubic(t);
      onProgress?.(t);

      viewer.cameraTarget = formatTarget({
        x: lerp(fromTarget.x, toTarget.x, e),
        y: lerp(fromTarget.y, toTarget.y, e),
        z: lerp(fromTarget.z, toTarget.z, e),
      });

      viewer.cameraOrbit = formatOrbit({
        theta: lerpAngleRad(fromOrbit.theta, toOrbit.theta, e),
        phi: lerp(fromOrbit.phi, toOrbit.phi, e),
        radius: lerp(fromOrbit.radius, toOrbit.radius, e),
      });

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(tick);
  });
}

/**
 * @param {HTMLElement & {
 *   cameraOrbit: string,
 *   getCameraOrbit: () => { theta: number, phi: number, radius: number },
 * }} viewer
 * @param {number} durationMs
 * @param {(frameId: number) => void} registerFrame
 * @param {() => boolean} isActive
 * @param {(t: number) => void} [onProgress]
 */
function spinCamera(viewer, durationMs, registerFrame, isActive, onProgress) {
  const orbit = getOrbitState(viewer);
  const startTheta = orbit.theta;
  const startRadius = orbit.radius;
  const endRadius = startRadius * 0.86;
  const startPhi = orbit.phi;
  const phiSway = (5 * Math.PI) / 180;
  const start = performance.now();
  const totalRad = (SPIN_DEG_TOTAL * Math.PI) / 180;

  return new Promise((resolve) => {
    function tick(now) {
      if (!isActive()) {
        resolve();
        return;
      }

      const elapsed = now - start;
      const t = Math.min(elapsed / durationMs, 1);
      onProgress?.(t);

      if (t >= 1) {
        resolve();
        return;
      }

      const spinT = easeInOutSine(t);
      const dollyT = easeInOutCubic(t);
      const sway = Math.sin(t * Math.PI * 1.15) * phiSway;

      viewer.cameraOrbit = formatOrbit({
        theta: startTheta + totalRad * spinT,
        phi: startPhi + sway,
        radius: lerp(startRadius, endRadius, dollyT),
      });

      registerFrame(requestAnimationFrame(tick));
    }

    registerFrame(requestAnimationFrame(tick));
  });
}

/**
 * @param {HTMLElement | null} stage
 */
function pulseTransition(stage) {
  if (!stage) return;
  stage.classList.remove('showcase-pulse');
  void stage.offsetWidth;
  stage.classList.add('showcase-pulse');
}

/**
 * @param {{
 *   chapter?: HTMLElement | null,
 *   chapterNum?: HTMLElement | null,
 *   chapterTitle?: HTMLElement | null,
 *   progressFill?: HTMLElement | null,
 *   viewerStage?: HTMLElement | null,
 * }} ui
 * @param {import('../data/components.js').Component} component
 */
function updateChapter(ui, component) {
  if (ui.chapterNum) ui.chapterNum.textContent = component.num;
  if (ui.chapterTitle) ui.chapterTitle.textContent = component.label;
  if (!ui.chapter) return;
  ui.chapter.classList.remove('showcase-chapter--enter');
  void ui.chapter.offsetWidth;
  ui.chapter.classList.add('showcase-chapter--enter');
  pulseTransition(ui.viewerStage ?? null);
}

/**
 * @param {HTMLElement | null | undefined} fill
 * @param {number} index
 * @param {number} total
 * @param {number} localT
 */
function updateProgress(fill, index, total, localT) {
  if (!fill) return;
  const overall = ((index + localT) / total) * 100;
  fill.style.width = `${overall}%`;
}

/**
 * @param {import('../data/components.js').Component[]} components
 * @param {HTMLElement & {
 *   cameraControls?: boolean,
 *   autoRotate?: boolean,
 *   exposure?: number,
 *   cameraOrbit: string,
 *   cameraTarget: string,
 *   getCameraOrbit: () => { theta: number, phi: number, radius: number },
 *   getCameraTarget: () => { x: number, y: number, z: number },
 *   classList: DOMTokenList,
 * }} viewer
 * @param {{
 *   selectComponent: (component: import('../data/components.js').Component) => void,
 *   clearSelection: () => void,
 *   onIndexChange?: (index: number, total: number, component: import('../data/components.js').Component | null) => void,
 *   ui?: {
 *     overlay?: HTMLElement | null,
 *     chapter?: HTMLElement | null,
 *     chapterNum?: HTMLElement | null,
 *     chapterTitle?: HTMLElement | null,
 *     progressFill?: HTMLElement | null,
 *     viewerStage?: HTMLElement | null,
 *   },
 * }} callbacks
 */
export function initShowcase(components, viewer, callbacks) {
  /** @type {boolean} */
  let active = false;

  /** @type {boolean} */
  let paused = false;

  /** @type {boolean} */
  let introComplete = false;

  /** @type {number} */
  let currentIndex = 0;

  /** @type {number | null} */
  let spinFrameId = null;

  /** @type {boolean} */
  let cameraControlsWereEnabled = true;

  /** @type {number | undefined} */
  let savedExposure;

  const ui = callbacks.ui ?? {};

  function cancelSpinFrame() {
    if (spinFrameId !== null) {
      cancelAnimationFrame(spinFrameId);
      spinFrameId = null;
    }
  }

  function registerSpinFrame(frameId) {
    spinFrameId = frameId;
  }

  function setActiveUI(isActive) {
    document.body.classList.toggle('showcase-active', isActive);
    viewer.classList.toggle('showcase-active', isActive);
    ui.overlay?.setAttribute('aria-hidden', String(!isActive));
  }

  function setExposure(cinematic) {
    if (cinematic) {
      savedExposure = viewer.exposure ?? BASE_EXPOSURE;
      viewer.exposure = SHOWCASE_EXPOSURE;
    } else if (savedExposure !== undefined) {
      viewer.exposure = savedExposure;
      savedExposure = undefined;
    }
  }

  async function playIntro() {
    const target = { x: 0, y: 0.6, z: 0 };
    const orbit = {
      theta: (20 * Math.PI) / 180,
      phi: (68 * Math.PI) / 180,
      radius: 7.4,
    };

    await animateCamera(viewer, target, orbit, INTRO_MS, () => active, (t) => {
      updateProgress(ui.progressFill ?? null, 0, components.length, t * 0.08);
    });

    introComplete = active;
  }

  async function runLoop(skipIntro = false) {
    if (!skipIntro) {
      introComplete = false;
      await playIntro();
      if (!active) return;
    }

    while (active) {
      const component = components[currentIndex];
      const target = parseVec3(component.position);
      const orbit = orbitFromNormal(component.normal, component.position);

      callbacks.selectComponent(component);
      callbacks.onIndexChange?.(currentIndex, components.length, component, { paused: false });
      updateChapter(ui, component);

      const progressBase = currentIndex;

      await animateCamera(
        viewer,
        target,
        orbit,
        TRANSITION_MS,
        () => active,
        (t) => updateProgress(ui.progressFill ?? null, progressBase, components.length, 0.1 + t * 0.18)
      );
      if (!active) break;

      await spinCamera(
        viewer,
        DWELL_MS,
        registerSpinFrame,
        () => active,
        (t) => updateProgress(ui.progressFill ?? null, progressBase, components.length, 0.28 + t * 0.72)
      );
      if (!active) break;

      currentIndex = (currentIndex + 1) % components.length;

      if (currentIndex === 0) {
        callbacks.clearSelection();
        pauseAutoRotate(viewer);
        await playIntro();
        if (!active) break;
      }
    }
  }

  function enterShowcaseMode() {
    cameraControlsWereEnabled = viewer.cameraControls !== false;
    viewer.cameraControls = false;
    pauseAutoRotate(viewer);
    setExposure(true);
    setActiveUI(true);
  }

  function exitShowcaseMode(resetProgress = true) {
    viewer.cameraControls = cameraControlsWereEnabled;
    setExposure(false);
    setActiveUI(false);
    ui.viewerStage?.classList.remove('showcase-pulse');
    if (resetProgress && ui.progressFill) ui.progressFill.style.width = '0%';
  }

  function start() {
    if (active) return;
    if (paused) {
      resume();
      return;
    }

    active = true;
    paused = false;
    introComplete = false;
    currentIndex = 0;

    enterShowcaseMode();
    updateProgress(ui.progressFill ?? null, 0, components.length, 0);
    callbacks.onIndexChange?.(0, components.length, null, { paused: false });

    runLoop();
  }

  function pause() {
    if (!active) return;

    const component = components[currentIndex] ?? null;
    active = false;
    paused = true;
    cancelSpinFrame();

    exitShowcaseMode(false);
    callbacks.onIndexChange?.(currentIndex, components.length, component, { paused: true });
  }

  function resume() {
    if (!paused || active) return;

    paused = false;
    active = true;

    if (introComplete) {
      currentIndex = (currentIndex + 1) % components.length;
    }

    enterShowcaseMode();
    callbacks.onIndexChange?.(currentIndex, components.length, components[currentIndex] ?? null, {
      paused: false,
    });

    runLoop(true);
  }

  function stop(options = {}) {
    const { clearSelection = true } = options;
    if (!active && !paused) return;

    active = false;
    paused = false;
    introComplete = false;
    currentIndex = 0;
    cancelSpinFrame();

    if (clearSelection) {
      callbacks.clearSelection();
    }
    exitShowcaseMode(true);
    resumeAutoRotate(viewer);
    callbacks.onIndexChange?.(-1, components.length, null, { paused: false });
  }

  function toggle() {
    if (active) pause();
    else if (paused) resume();
    else start();
  }

  function isActive() {
    return active;
  }

  function isPaused() {
    return paused;
  }

  function isEngaged() {
    return active || paused;
  }

  return { start, pause, resume, stop, toggle, isActive, isPaused, isEngaged };
}
