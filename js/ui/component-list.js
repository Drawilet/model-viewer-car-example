/**
 * @param {import('../data/components.js').Component[]} components
 * @param {HTMLElement} container
 * @param {(component: import('../data/components.js').Component) => void} onSelect
 * @param {HTMLInputElement | null} [searchInput]
 */
export function renderComponentList(components, container, onSelect, searchInput = null) {
  container.innerHTML = '';

  components.forEach((component) => {
    const button = document.createElement('button');
    button.className = 'comp-btn';
    button.type = 'button';
    button.dataset.idx = String(component.id);
    button.dataset.search = `${component.num} ${component.label} ${component.title}`.toLowerCase();
    button.innerHTML = `
      <span class="comp-btn-num">${component.num}</span>
      <span class="comp-btn-label">${component.label}</span>
    `;
    button.addEventListener('click', () => onSelect(component));
    container.appendChild(button);
  });

  if (searchInput) {
    searchInput.value = '';
    searchInput.oninput = () => {
      const query = searchInput.value.trim().toLowerCase();
      container.querySelectorAll('.comp-btn').forEach((button) => {
        const match = !query || button.dataset.search.includes(query);
        button.hidden = !match;
      });
    };
  }
}

/**
 * @param {number} componentId
 */
export function setActiveComponentButton(componentId) {
  document.querySelectorAll('.comp-btn').forEach((button) => {
    button.classList.toggle(
      'active',
      button.dataset.idx === String(componentId)
    );
  });
}

export function clearActiveComponentButtons() {
  document.querySelectorAll('.comp-btn.active').forEach((button) => {
    button.classList.remove('active');
  });
}

/**
 * @param {import('../data/components.js').Component[]} components
 * @param {HTMLElement} toggle
 * @param {HTMLElement} sheet
 * @param {HTMLElement} backdrop
 * @param {HTMLElement} closeBtn
 * @param {HTMLElement} list
 * @param {HTMLInputElement} searchInput
 * @param {(component: import('../data/components.js').Component) => void} onSelect
 */
export function initPartsSheet(
  components,
  toggle,
  sheet,
  backdrop,
  closeBtn,
  list,
  searchInput,
  onSelect
) {
  renderComponentList(components, list, (component) => {
    onSelect(component);
    closeSheet();
  }, searchInput);

  function openSheet() {
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    searchInput.focus();
  }

  function closeSheet() {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () => {
    if (sheet.classList.contains('open')) {
      closeSheet();
    } else {
      openSheet();
    }
  });
  backdrop.addEventListener('click', closeSheet);
  closeBtn.addEventListener('click', closeSheet);

  return { closeSheet };
}
