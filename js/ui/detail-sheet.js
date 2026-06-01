/**
 * @param {HTMLElement} lightbox
 * @param {HTMLElement} backdrop
 * @param {HTMLElement} closeBtn
 * @param {HTMLImageElement} imageEl
 * @param {HTMLElement} captionEl
 */
export function initImageLightbox(lightbox, backdrop, closeBtn, imageEl, captionEl) {
  function close() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    imageEl.removeAttribute('src');
    captionEl.textContent = '';
  }

  function open(src, alt, caption) {
    imageEl.src = src;
    imageEl.alt = alt;
    captionEl.textContent = caption;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  backdrop.addEventListener('click', close);
  closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('open')) {
      close();
    }
  });

  return { open, close };
}

/**
 * @param {HTMLElement} sheet
 * @param {HTMLElement} titleEl
 * @param {HTMLElement} descEl
 * @param {HTMLElement} closeBtn
 * @param {HTMLElement} figureEl
 * @param {HTMLImageElement} imageEl
 * @param {HTMLButtonElement} imageBtn
 * @param {ReturnType<typeof initImageLightbox>} lightbox
 * @param {() => void} onClose
 */
export function initDetailSheet(
  sheet,
  titleEl,
  descEl,
  closeBtn,
  figureEl,
  imageEl,
  imageBtn,
  lightbox,
  onClose
) {
  closeBtn.addEventListener('click', onClose);

  imageBtn.addEventListener('click', () => {
    if (!imageEl.src) return;
    lightbox.open(imageEl.src, imageEl.alt, titleEl.textContent);
  });

  return {
    /** @param {import('../data/components.js').Component} component */
    show(component) {
      titleEl.textContent = component.title;
      descEl.textContent = component.description;

      if (component.image) {
        imageEl.src = component.image;
        imageEl.alt = component.title;
        figureEl.hidden = false;
        imageBtn.disabled = false;
        sheet.classList.add('has-image');
      } else {
        imageEl.removeAttribute('src');
        figureEl.hidden = true;
        imageBtn.disabled = true;
        sheet.classList.remove('has-image');
      }

      sheet.classList.add('open');
      sheet.setAttribute('aria-hidden', 'false');

      if (document.body.classList.contains('showcase-active')) {
        sheet.classList.remove('showcase-beat');
        void sheet.offsetWidth;
        sheet.classList.add('showcase-beat');
      }
    },
    hide() {
      lightbox.close();
      sheet.classList.remove('open');
      sheet.setAttribute('aria-hidden', 'true');
    },
  };
}
