import { applyComponentVisual, clearComponentVisual } from './component-visual.js';
import { pauseAutoRotate, resumeAutoRotate } from './auto-rotate.js';
import { clearActiveComponentButtons, setActiveComponentButton } from '../ui/component-list.js';

/**
 * @param {import('../data/components.js').Component[]} components
 * @param {HTMLElement & { model?: object, autoRotate?: boolean }} viewer
 * @param {{ show: (c: import('../data/components.js').Component) => void, hide: () => void }} detailSheet
 */
export function initHotspots(components, viewer, detailSheet) {
  /** @type {import('../data/components.js').Component | null} */
  let selectedComponent = null;

  function componentById(id) {
    return components.find((c) => c.id === id) ?? null;
  }

  function pauseRotation() {
    pauseAutoRotate(viewer);
  }

  function clearSelectionUI() {
    document.querySelectorAll('.hotspot.active').forEach((h) => h.classList.remove('active'));
    clearActiveComponentButtons();
  }

  function closeAll() {
    selectedComponent = null;
    document.querySelectorAll('.hotspot.hovered').forEach((h) => h.classList.remove('hovered'));
    clearSelectionUI();
    detailSheet.hide();
    clearComponentVisual(viewer);
    resumeAutoRotate(viewer);
  }

  function selectComponent(component, hotspotEl) {
    selectedComponent = component;
    pauseRotation();
    document.querySelectorAll('.hotspot.hovered').forEach((h) => h.classList.remove('hovered'));
    clearSelectionUI();

    applyComponentVisual(viewer, component);
    hotspotEl.classList.add('active');
    setActiveComponentButton(component.id);
    detailSheet.show(component);
  }

  function toggleComponent(component, hotspotEl) {
    if (selectedComponent?.id === component.id) {
      closeAll();
      return;
    }
    selectComponent(component, hotspotEl);
  }

  function positionTooltip(hotspotEl) {
    const rect = hotspotEl.getBoundingClientRect();
    hotspotEl.classList.remove('flip-up', 'flip-left');
    if (rect.top < 80) hotspotEl.classList.add('flip-up');
    if (rect.right > window.innerWidth - 120) hotspotEl.classList.add('flip-left');
  }

  function showHoverPreview(hotspotEl) {
    if (hotspotEl.classList.contains('active')) return;
    document.querySelectorAll('.hotspot.hovered').forEach((h) => h.classList.remove('hovered'));
    positionTooltip(hotspotEl);
    hotspotEl.classList.add('hovered');
  }

  document.querySelectorAll('.hotspot').forEach((hotspotEl) => {
    const id = Number(hotspotEl.dataset.componentId);

    hotspotEl.addEventListener('mouseenter', () => showHoverPreview(hotspotEl));
    hotspotEl.addEventListener('mouseleave', () => hotspotEl.classList.remove('hovered'));
    hotspotEl.addEventListener('focus', () => showHoverPreview(hotspotEl));
    hotspotEl.addEventListener('blur', () => hotspotEl.classList.remove('hovered'));

    hotspotEl.addEventListener('click', (event) => {
      event.stopPropagation();
      pauseRotation();
      const component = componentById(id);
      if (component) toggleComponent(component, hotspotEl);
    });

    hotspotEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        pauseRotation();
        const component = componentById(id);
        if (component) toggleComponent(component, hotspotEl);
      }
    });
  });

  function activateComponent(componentId) {
    const component = componentById(componentId);
    const hotspotEl = document.querySelector(`[slot="hotspot-${componentId}"]`);
    if (!component || !hotspotEl) return;

    if (selectedComponent?.id === componentId) {
      closeAll();
      return;
    }

    selectComponent(component, hotspotEl);
  }

  function selectComponentDirect(component) {
    const hotspotEl = document.querySelector(`[slot="hotspot-${component.id}"]`);
    if (!hotspotEl) return;
    selectComponent(component, hotspotEl);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll();
  });

  return { activateComponent, closeAll, selectComponentDirect };
}
