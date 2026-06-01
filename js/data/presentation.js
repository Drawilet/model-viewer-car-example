/** Presentation assets extracted from DOC-20260517-WA0027..pptx */

export const PRESENTATION = {
  introBrand: 'assets/presentation/intro-brand.jpeg',
  overview: 'assets/presentation/overview.jpg',
  orbital360: 'assets/presentation/orbital-360.jpeg',
  intro:
    'Impulsando la innovación automotriz en Matamoros, Tamaulipas — el primer clúster automotriz del estado. Juntos estamos redefiniendo el futuro del sector, elevando estándares en calidad y tecnología.',
};

/** @param {string} num Two-digit component number, e.g. "01" */
export function componentSlideImage(num) {
  return `assets/presentation/components/${num}.png`;
}
