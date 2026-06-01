import { COMPONENTS, MODEL_SRC } from './data/components.js';
import { VEHICLE_SPECS } from './data/vehicle-specs.js';
import { initAutoRotate } from './app/auto-rotate.js';
import { initLoader } from './app/loader.js';
import { initHotspots } from './app/hotspots.js';
import { initCameraControls, renderViewDots } from './app/camera.js';
import { initXRay } from './app/xray.js';
import { initOverlay } from './app/overlay.js';
import { initShowcase } from './app/showcase.js';
import { mountHotspots } from './ui/hotspot.js';
import { initPartsSheet } from './ui/component-list.js';
import { initSpecsPanel, renderSpecsPanel } from './ui/specs-panel.js';
import { initDetailSheet, initImageLightbox } from './ui/detail-sheet.js';
import { initWelcome } from './ui/welcome.js';
import { initOverview } from './ui/overview.js';

function init() {
  const viewer      = document.getElementById('carViewer');
  const loader      = document.getElementById('loaderOverlay');
  const specsPanel  = document.getElementById('specsPanel');
  const specsToggle = document.getElementById('specsToggle');
  const specsGrid   = document.getElementById('specsGrid');
  const bottomBar       = document.getElementById('bottomBar');
  const viewGroup       = document.getElementById('viewGroup');
  const partsToggle     = document.getElementById('partsToggle');
  const partsSheet = document.getElementById('partsSheet');
  const partsBackdrop = document.getElementById('partsBackdrop');
  const partsClose = document.getElementById('partsClose');
  const partsList = document.getElementById('partsList');
  const partsSearch = document.getElementById('partsSearch');
  const detailSheet = document.getElementById('detailSheet');
  const detailTitle = document.getElementById('detailTitle');
  const detailDesc = document.getElementById('detailDesc');
  const detailFigure = document.getElementById('detailFigure');
  const detailImage = document.getElementById('detailImage');
  const detailImageBtn = document.getElementById('detailImageBtn');
  const detailClose = document.getElementById('detailClose');
  const imageLightbox = document.getElementById('imageLightbox');
  const imageLightboxBackdrop = document.getElementById('imageLightboxBackdrop');
  const imageLightboxClose = document.getElementById('imageLightboxClose');
  const imageLightboxImage = document.getElementById('imageLightboxImage');
  const imageLightboxCaption = document.getElementById('imageLightboxCaption');
  const welcome = document.getElementById('welcome');
  const welcomeDismiss = document.getElementById('welcomeDismiss');
  const showcaseToggle = document.getElementById('showcaseToggle');
  const overviewToggle = document.getElementById('overviewToggle');
  const overviewModal = document.getElementById('overviewModal');
  const overviewBackdrop = document.getElementById('overviewBackdrop');
  const overviewClose = document.getElementById('overviewClose');
  const headerSubtitle = document.getElementById('headerSubtitle');

  viewer.src = MODEL_SRC;
  mountHotspots(COMPONENTS, viewer);
  renderSpecsPanel(VEHICLE_SPECS, specsGrid);
  renderViewDots(viewGroup);

  initLoader(viewer, loader);
  initAutoRotate(viewer);
  initSpecsPanel(specsPanel, specsToggle);
  initXRay(viewer);
  initOverlay(viewer);
  initWelcome(welcome, welcomeDismiss);
  initOverview(overviewModal, overviewBackdrop, overviewClose, overviewToggle);

  const imageLightboxApi = initImageLightbox(
    imageLightbox,
    imageLightboxBackdrop,
    imageLightboxClose,
    imageLightboxImage,
    imageLightboxCaption
  );

  /** @type {ReturnType<typeof initHotspots>} */
  let hotspots;

  /** @type {ReturnType<typeof initPartsSheet>} */
  let partsSheetApi;

  /** @type {ReturnType<typeof initShowcase>} */
  let showcase;

  const detail = initDetailSheet(
    detailSheet,
    detailTitle,
    detailDesc,
    detailClose,
    detailFigure,
    detailImage,
    detailImageBtn,
    imageLightboxApi,
    () => {
      if (showcase?.isActive()) {
        showcase.pause();
        detail.hide();
        return;
      }
      if (showcase?.isPaused()) {
        detail.hide();
        return;
      }
      hotspots.closeAll();
    }
  );

  hotspots = initHotspots(COMPONENTS, viewer, detail);

  partsSheetApi = initPartsSheet(
    COMPONENTS,
    partsToggle,
    partsSheet,
    partsBackdrop,
    partsClose,
    partsList,
    partsSearch,
    (component) => {
      if (showcase?.isActive()) showcase.stop();
      hotspots.activateComponent(component.id);
    }
  );

  showcase = initShowcase(COMPONENTS, viewer, {
    selectComponent: (component) => hotspots.selectComponentDirect(component),
    clearSelection: () => hotspots.closeAll(),
    ui: {
      overlay: document.getElementById('showcaseOverlay'),
      chapter: document.getElementById('showcaseChapter'),
      chapterNum: document.getElementById('showcaseChapterNum'),
      chapterTitle: document.getElementById('showcaseChapterTitle'),
      progressFill: document.getElementById('showcaseProgressFill'),
      viewerStage: document.querySelector('.viewer-stage'),
    },
    onIndexChange: (index, total, component, state = { paused: false }) => {
      const label = showcaseToggle.querySelector('.showcase-label');
      const icon = showcaseToggle.querySelector('.showcase-icon');
      const engaged = index >= 0 || state.paused === true;
      const isPaused = state.paused === true;

      showcaseToggle.setAttribute('aria-pressed', String(engaged));
      showcaseToggle.classList.toggle('active', engaged && !isPaused);
      showcaseToggle.classList.toggle('paused', isPaused);

      if (isPaused) {
        showcaseToggle.setAttribute('aria-label', 'Continuar recorrido automático');
        if (label) label.textContent = 'Continuar';
        if (icon) icon.innerHTML = '<path d="M3 2.5v11l9-5.5-9-5.5z"/>';
      } else if (engaged) {
        showcaseToggle.setAttribute('aria-label', 'Pausar recorrido automático');
        if (label) label.textContent = 'Pausar';
        if (icon) icon.innerHTML = '<path d="M4 2.5h2.5v11H4V2.5zm5 0H11.5v11H9V2.5z"/>';
      } else {
        showcaseToggle.setAttribute('aria-label', 'Iniciar recorrido automático');
        if (label) label.textContent = 'Recorrido';
        if (icon) icon.innerHTML = '<path d="M3 2.5v11l9-5.5-9-5.5z"/>';
      }

      if (component && headerSubtitle) {
        const prefix = isPaused ? 'Recorrido en pausa' : 'Recorrido';
        headerSubtitle.textContent = `${prefix} · ${component.num}/${String(total).padStart(2, '0')} — ${component.label}`;
      } else if (headerSubtitle) {
        headerSubtitle.textContent = 'Matamoros · Toca un punto rojo o el botón Piezas';
      }
    },
  });

  showcaseToggle.addEventListener('click', () => {
    if (showcase.isActive()) {
      showcase.pause();
      return;
    }
    if (showcase.isPaused()) {
      partsSheetApi.closeSheet();
      showcase.resume();
      return;
    }
    partsSheetApi.closeSheet();
    showcase.start();
  });

  partsToggle.addEventListener('click', () => {
    if (showcase.isActive()) showcase.pause();
  }, true);

  viewer.addEventListener('pointerdown', () => {
    if (showcase.isActive()) showcase.pause();
  });

  viewer.addEventListener('click', (event) => {
    if (showcase.isActive() && event.target.closest('.hotspot')) {
      showcase.pause();
    }
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && showcase.isActive()) {
      event.stopImmediatePropagation();
      showcase.pause();
    } else if (event.key === 'Escape' && showcase.isPaused()) {
      event.stopImmediatePropagation();
      showcase.stop();
    }
  }, true);

  initCameraControls(viewer, viewGroup);
}

init();
