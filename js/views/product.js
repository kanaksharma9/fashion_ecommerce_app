import { PRODUCTS, imagePath } from '../data/products.js';
import { STUDY_ITEMS } from '../data/content.js';
import { el } from '../core/dom.js';
import { productCard } from '../components/productCard.js';
import { variantPicker } from '../components/variantPicker.js';
import { createZoom } from '../components/zoom.js';

export function renderProduct(container, product) {
  const defaultColour = product.colours[0];
  const img = el('img', {
    src: imagePath(product, defaultColour, 'front'),
    alt: `${product.name} in ${defaultColour}`,
    width: 1200,
    height: 1200,
  });

  const zoomFrame = el(
    'div',
    { className: 'zoom-frame', 'aria-label': `${product.name} image zoom area` },
    img
  );

  const picker = variantPicker(product, (colour) => {
    delete img.dataset.fallbackApplied;
    img.src = imagePath(product, colour, 'front');
    img.alt = `${product.name} in ${colour}`;
  });

  const topSection = el(
    'section',
    { className: 'pdp-top' },
    zoomFrame,
    el(
      'div',
      { className: 'pdp-info' },
      el('a', { className: 'back-link', href: '#home' }, '\u2190 Back to the rail'),
      picker
    )
  );

  const studySection = el(
    'section',
    { className: 'study' },
    el('h2', {}, 'Closer study'),
    ...STUDY_ITEMS.map((item, idx) =>
      el(
        'details',
        { open: idx === 0 },
        el('summary', {}, item.title),
        el('p', {}, item.body)
      )
    )
  );

  const related = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 4);
  const relatedSection = el(
    'section',
    { className: 'pdp-related' },
    el('h2', {}, 'You may also like'),
    el('div', { className: 'product-grid' }, ...related.map((item) => productCard(item)))
  );

  container.replaceChildren(
    el('article', { className: 'pdp' }, topSection, studySection, relatedSection)
  );

  const destroyZoom = createZoom(zoomFrame);
  return destroyZoom;
}
