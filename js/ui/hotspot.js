/**
 * @param {import('../data/components.js').Component} component
 * @returns {HTMLDivElement}
 */
export function createHotspot(component) {
  const hotspot = document.createElement('div');
  hotspot.className = 'hotspot';
  hotspot.slot = `hotspot-${component.id}`;
  hotspot.dataset.position = component.position;
  hotspot.dataset.normal = component.normal;
  hotspot.dataset.componentId = String(component.id);
  hotspot.setAttribute('role', 'button');
  hotspot.setAttribute('tabindex', '0');
  hotspot.setAttribute('aria-label', component.label);

  hotspot.innerHTML = `
    <div class="hotspot-dot" aria-hidden="true"></div>
    <div class="hotspot-tooltip" aria-hidden="true">
      <span class="hotspot-tooltip-text">${component.label}</span>
      <span class="hotspot-tooltip-arrow"></span>
    </div>
  `;

  return hotspot;
}

/**
 * @param {import('../data/components.js').Component[]} components
 * @param {HTMLElement} viewer
 */
export function mountHotspots(components, viewer) {
  const fragment = document.createDocumentFragment();
  components.forEach((component) => {
    fragment.appendChild(createHotspot(component));
  });
  viewer.appendChild(fragment);
}
