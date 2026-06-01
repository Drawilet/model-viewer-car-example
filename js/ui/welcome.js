const STORAGE_KEY = 'volvo-s90-welcome-seen';

/**
 * @param {HTMLElement} welcome
 * @param {HTMLElement} dismissBtn
 */
export function initWelcome(welcome, dismissBtn) {
  if (sessionStorage.getItem(STORAGE_KEY)) {
    welcome.remove();
    return;
  }

  dismissBtn.addEventListener('click', () => {
    sessionStorage.setItem(STORAGE_KEY, '1');
    welcome.classList.add('hidden');
    setTimeout(() => welcome.remove(), 400);
  });
}
