import { imagePath } from '../data/products.js';
import { el, money } from '../core/dom.js';

export function createRail(products) {
  const isTouch = () => window.matchMedia('(hover: none)').matches;

  const rail = el(
    'div',
    { className: 'rail', role: 'list', 'aria-label': 'Hanging garment rail' },
    ...products.map((product) => {
      const colour = product.colours[0];
      const sideImg = el('img', {
        className: 'rail-face rail-face-side',
        src: imagePath(product, colour, 'side'),
        alt: '',
        'aria-hidden': 'true',
        width: 460,
        height: 460,
      });
      const frontImg = el('img', {
        className: 'rail-face rail-face-front',
        src: imagePath(product, colour, 'front'),
        alt: '',
        'aria-hidden': 'true',
        width: 460,
        height: 460,
      });

      const garment = el('div', { className: 'rail-garment' }, sideImg, frontImg);

      return el(
        'a',
        {
          className: 'rail-item',
          role: 'listitem',
          href: `#p-${product.id}`,
          dataset: { railId: String(product.id) },
          'aria-label': `${product.name}, ${money(product.price)}`,
          onClick: (event) => {
            if (!isTouch()) return;
            const item = event.currentTarget;
            if (!item.classList.contains('is-active')) {
              event.preventDefault();
              rail.querySelectorAll('.rail-item.is-active').forEach((other) => {
                other.classList.remove('is-active');
              });
              item.classList.add('is-active');
            }
          },
        },
        garment
      );
    })
  );

  const track = el('div', { className: 'rail-track' }, rail);

  const clearOnOutsideClick = (event) => {
    if (!track.contains(event.target)) {
      rail.querySelectorAll('.rail-item.is-active').forEach((item) => {
        item.classList.remove('is-active');
      });
    }
  };
  document.addEventListener('click', clearOnOutsideClick);

  return {
    element: track,
    rail,
    destroy: () => document.removeEventListener('click', clearOnOutsideClick),
  };
}
