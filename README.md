# Loom & Line

A responsive fashion storefront built with plain HTML, CSS, and vanilla JavaScript ES modules. No UI frameworks, component libraries, animation libraries, or npm runtime packages are used.

## Run locally

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## File structure

```text
index.html
README.md
RFD.md
reference/Maison Rail.html
tools/prepare-images.py
assets/images/<slug>/<colour>-<view>.webp
assets/images/placeholder.svg
css/
  tokens.css
  base.css
  components.css
  views.css
  motion.css
js/
  main.js
  data/
    products.js
    content.js
  core/
    router.js
    store.js
    dom.js
  components/
    productCard.js
    variantPicker.js
    rail.js
    flyer.js
    carousel.js
    tabs.js
    zoom.js
  views/
    home.js
    product.js
    bag.js
    info.js
```

## Key decisions

- **Hash routing:** Single `index.html` with `#home`, `#p-<id>`, `#c-<Category>`, `#bag`, and `#i-<page>` routes so it works cleanly on any static host (including GitHub Pages).
- **One data file:** `js/data/products.js` is the single source of truth for colours, categories, stock tables, products, and image paths.
- **One reusable variant picker:** `js/components/variantPicker.js` powers both the Home Featured Product section and the Product Detail page.
- **Native scroll carousel:** The "You may also like" carousel uses native `overflow-x: auto` so touch swipe works everywhere, paired with translucent arrow buttons and autoplay (paused on hover, focus, touch, and reduced motion).
- **No backend:** The shopping bag is persisted in `localStorage` under the key `bag` with `try/catch` guards. Stock limits are enforced inside `js/core/store.js`.
- **Clean styling:** Zero inline `style="..."` attributes in HTML or templates; dynamic colours and animation transforms use `element.style.setProperty()`.
- **System theme:** Respects `prefers-color-scheme: dark` and `prefers-reduced-motion: reduce`.

## Images

Product images are AI-generated studio photos. Original PNGs remain untouched in `assets/images/`; the site loads only the transparent 1200×1200 `.webp` copies created by `tools/prepare-images.py` (development only). Missing images fall back to `assets/images/placeholder.svg`.

Note: `assets/images/heavyweight-hoodieforest-front.png` has a missing hyphen in its source filename; `tools/prepare-images.py` maps it cleanly to `assets/images/heavyweight-hoodie/forest-front.webp` without altering the original PNG.

## With more time

- Customer reviews section with star ratings, fit feedback, and customer photos
- Wishlist / saved items and a recently viewed products row
- Interactive size guide modal with garment measurements
- Quick-view drawer from category cards and multi-angle product gallery with swipe
- Slide-over mini-cart drawer with order summary and promo code field
- Inline search bar and attribute filters (size, colour, price range, sort)
- Manual light/dark theme toggle alongside the system preference
- Skeleton loading states and smoother view-transition animations
- Real 360° photo sets for smoother rail and flight turns
