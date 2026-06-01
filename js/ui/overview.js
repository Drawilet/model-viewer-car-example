/**
 * @param {HTMLElement} modal
 * @param {HTMLElement} backdrop
 * @param {HTMLElement} closeBtn
 * @param {HTMLElement} toggleBtn
 */
export function initOverview(modal, backdrop, closeBtn, toggleBtn) {
  function open() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  function close() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', () => {
    if (modal.classList.contains('open')) close();
    else open();
  });
  backdrop.addEventListener('click', close);
  closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('open')) {
      close();
    }
  });

  return { open, close };
}
