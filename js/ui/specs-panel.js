/**
 * @param {import('../data/vehicle-specs.js').VehicleSpec[]} specs
 * @param {HTMLElement} container
 */
export function renderSpecsPanel(specs, container) {
  container.innerHTML = specs
    .map(
      (spec) => `
        <div class="spec-row">
          <span class="spec-label">${spec.label}</span>
          <span class="spec-value">${spec.value}</span>
        </div>
      `
    )
    .join('');
}

/**
 * @param {HTMLElement} panel
 * @param {HTMLElement} toggle
 */
export function initSpecsPanel(panel, toggle) {
  panel.classList.add('collapsed');

  toggle.addEventListener('click', () => {
    panel.classList.toggle('collapsed');
  });
}
