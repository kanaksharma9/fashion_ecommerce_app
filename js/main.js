import { CATEGORIES, PRODUCTS } from './data/products.js';
import { CONTACT, INFO_PAGES } from './data/content.js';
import { el } from './core/dom.js';
import { getCount, subscribe } from './core/store.js';
import { startRouter } from './core/router.js';
import { renderHome } from './views/home.js';
import { renderProduct } from './views/product.js';
import { renderBag } from './views/bag.js';
import { renderInfo } from './views/info.js';

const app = document.getElementById('app');
const bagCountEl = document.getElementById('bag-count');
const footerCategories = document.getElementById('footer-categories');
const footerVisit = document.getElementById('footer-visit');

function syncBagCount() {
  bagCountEl.textContent = String(getCount());
}

function initFooter() {
  footerCategories.append(
    ...CATEGORIES.map((category) => el('a', { href: `#c-${category}` }, category))
  );
  footerVisit.append(
    CONTACT.address,
    el('br'),
    CONTACT.email,
    el('br'),
    CONTACT.phone
  );
}

function resolveRoute(hash) {
  const productMatch = hash.match(/^p-(\d+)$/);
  if (productMatch) {
    const product = PRODUCTS[Number(productMatch[1])];
    if (product) {
      window.scrollTo(0, 0);
      return renderProduct(app, product);
    }
  }

  if (hash === 'bag') {
    window.scrollTo(0, 0);
    return renderBag(app);
  }

  if (hash.startsWith('i-')) {
    const key = hash.slice(2);
    if (INFO_PAGES[key]) {
      window.scrollTo(0, 0);
      return renderInfo(app, INFO_PAGES[key]);
    }
  }

  if (hash.startsWith('c-')) {
    const category = hash.slice(2);
    if (CATEGORIES.includes(category)) {
      return renderHome(app, { category, scrollToShop: true });
    }
  }

  if (hash === 'shop' || hash === 'about') {
    return renderHome(app, { scrollToId: hash });
  }

  if (hash === 'home' || hash === '') {
    window.scrollTo(0, 0);
  }

  return renderHome(app);
}

initFooter();
syncBagCount();
subscribe(syncBagCount);
startRouter(resolveRoute);
