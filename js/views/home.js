import {
  CAROUSEL_IDS,
  CATEGORIES,
  FEATURED_ID,
  PRODUCTS,
  imagePath,
} from '../data/products.js';
import { STORY_COPY } from '../data/content.js';
import { el } from '../core/dom.js';
import { productCard } from '../components/productCard.js';
import { variantPicker } from '../components/variantPicker.js';
import { createRail } from '../components/rail.js';
import { createTabs } from '../components/tabs.js';
import { createCarousel } from '../components/carousel.js';
import { createFlyer } from '../components/flyer.js';

export function renderHome(container, options = {}) {
  const { category = CATEGORIES[0], scrollToShop = false, scrollToId = null } = options;

  // 1. Hanging rail hero
  const railComp = createRail(PRODUCTS.slice(0, 9));
  const heroSection = el(
    'section',
    { className: 'hero', id: 'home' },
    el('p', { className: 'eyebrow' }, 'Autumn / Winter'),
    el('h1', {}, 'Hung with intention.'),
    railComp.element,
    el('p', { className: 'hero-hint' }, 'Hover or focus to turn a piece, tap to preview, click to open.')
  );

  // 2. Brand story with 3-photo collage + empty centre slot for the flying tee
  const storySlot = el('div', { className: 'collage-tile collage-slot', id: 'story-slot', 'aria-hidden': 'true' });
  const storySection = el(
    'section',
    { className: 'story' },
    el(
      'div',
      { className: 'story-copy' },
      el('h2', {}, 'More than', el('br'), 'a T-shirt'),
      el('p', {}, STORY_COPY),
      el('a', { className: 'btn', href: '#i-about' }, 'Our story \u2192')
    ),
    el(
      'div',
      { className: 'collage' },
      el(
        'div',
        { className: 'collage-tile collage-a' },
        el('img', { src: 'assets/images/editorial/story-1.webp', alt: 'Forest overshirt over ivory tee', loading: 'lazy' })
      ),
      storySlot,
      el(
        'div',
        { className: 'collage-tile collage-b' },
        el('img', { src: 'assets/images/editorial/story-2.webp', alt: 'Loom & Line editorial look', loading: 'lazy' })
      ),
      el(
        'div',
        { className: 'collage-tile collage-c' },
        el('img', { src: 'assets/images/editorial/story-3.webp', alt: 'Fabric and garment detail', loading: 'lazy' })
      )
    )
  );

  // 3. Featured Product (Signature Tee, id 4)
  const featured = PRODUCTS[FEATURED_ID];
  const featuredImg = el('img', {
    src: imagePath(featured, featured.colours[0], 'front'),
    alt: `${featured.name} in ${featured.colours[0]}`,
    width: 900,
    height: 900,
  });
  const featuredPicker = variantPicker(featured, (colour) => {
    delete featuredImg.dataset.fallbackApplied;
    featuredImg.src = imagePath(featured, colour, 'front');
    featuredImg.alt = `${featured.name} in ${colour}`;
  });
  const featuredSection = el(
    'section',
    { className: 'featured', 'aria-label': 'Featured product' },
    el('div', { className: 'featured-media' }, featuredImg),
    el(
      'div',
      { className: 'featured-body' },
      el('p', { className: 'eyebrow' }, 'Featured Product'),
      featuredPicker
    )
  );

  // 4. You may also like carousel (3 copies: decorative, real, decorative)
  const carouselProducts = CAROUSEL_IDS.map((id) => PRODUCTS[id]);
  const track = el(
    'div',
    { className: 'carousel-track' },
    ...carouselProducts.map((product) => productCard(product, { decorative: true })),
    ...carouselProducts.map((product) => productCard(product)),
    ...carouselProducts.map((product) => productCard(product, { decorative: true }))
  );
  const carouselViewport = el(
    'div',
    { className: 'carousel-viewport', role: 'region', 'aria-label': 'You may also like carousel' },
    track
  );
  const carouselWrap = el(
    'div',
    { className: 'carousel-wrap' },
    carouselViewport,
    el('button', { type: 'button', className: 'carousel-arrow carousel-prev', 'aria-label': 'Previous products' }, '\u2039'),
    el('button', { type: 'button', className: 'carousel-arrow carousel-next', 'aria-label': 'Next products' }, '\u203A')
  );
  const relatedSection = el(
    'section',
    { className: 'related-section' },
    el('h2', {}, 'You may also like'),
    carouselWrap
  );

  // 5. Shop by category
  const grid = el('div', { className: 'product-grid' });
  const renderGrid = (catName) => {
    const items = PRODUCTS.filter((product) => product.category === catName);
    grid.replaceChildren(...items.map((product) => productCard(product)));
  };
  const tabs = createTabs(CATEGORIES, renderGrid, category);
  renderGrid(tabs.getActive());

  const shopSection = el(
    'section',
    { className: 'shop-section', id: 'shop' },
    el('h2', {}, 'Shop by category'),
    tabs.element,
    grid
  );

  container.replaceChildren(heroSection, storySection, featuredSection, relatedSection, shopSection);

  // Activate interactive components after mount
  const carousel = createCarousel(carouselWrap);
  const railSlot = railComp.rail.querySelector(`[data-rail-id="${FEATURED_ID}"]`);
  const targetCard = carousel.getTargetCard(FEATURED_ID);
  const targetCardImg = targetCard ? targetCard.querySelector('img') : null;

  carousel.setAutoplay(false);
  const flyer = railSlot
    ? createFlyer({
        frontSrc: imagePath(featured, featured.colours[0], 'front'),
        backSrc: imagePath(featured, featured.colours[0], 'back'),
        alt: featured.name,
        railSlot,
        storySlot,
        featuredSection,
        targetCardImg,
        carouselViewport,
        onArrive: (landed) => carousel.setAutoplay(landed),
      })
    : { destroy: () => carousel.setAutoplay(true) };

  const targetScrollId = scrollToShop ? 'shop' : scrollToId;
  if (targetScrollId) {
    const target = document.getElementById(targetScrollId);
    if (target) {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  return () => {
    flyer.destroy();
    carousel.destroy();
    railComp.destroy();
  };
}
