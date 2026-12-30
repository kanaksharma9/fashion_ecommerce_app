import { el } from '../core/dom.js';

const smoothstep = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

export function createFlyer(waypoints) {
  const {
    frontSrc,
    backSrc,
    alt = '',
    railSlot,
    storySlot,
    featuredSection,
    targetCardImg,
    carouselViewport,
    onArrive,
  } = waypoints;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) {
    if (typeof onArrive === 'function') onArrive(true);
    return { destroy: () => {} };
  }

  const flyer = el(
    'div',
    { className: 'flyer', 'aria-hidden': 'true' },
    el(
      'div',
      { className: 'flyer-inner' },
      el('img', { className: 'flyer-face flyer-front', src: frontSrc, alt }),
      el('img', { className: 'flyer-face flyer-back', src: backSrc, alt })
    )
  );
  document.body.append(flyer);

  const railGarment = railSlot.querySelector('.rail-garment');
  const boxCenter = (node) => {
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  };
  const docMid = (node) => node.getBoundingClientRect().top + window.scrollY + node.offsetHeight / 2;

  let rafId = 0;
  let lastLanded = null;
  const flyerSize = 240;

  function frame() {
    rafId = window.requestAnimationFrame(frame);

    const vh = window.innerHeight;
    const y = window.scrollY;
    const k1 = Math.max(1, docMid(storySlot) - vh / 2);
    // Land once the carousel enters the lower-middle of the viewport so autoplay starts right as it comes into view
    const k2 = Math.max(k1 + 1, docMid(carouselViewport) - vh * 0.7);
    const started = y > 20;
    const landed = y >= k2 - 2;

    if (landed !== lastLanded) {
      lastLanded = landed;
      if (typeof onArrive === 'function') onArrive(landed);
    }

    if (railGarment) railGarment.classList.toggle('is-flying-hidden', started);
    if (targetCardImg) targetCardImg.classList.toggle('is-flying-hidden', !landed);

    if (!started || landed) {
      flyer.style.visibility = 'hidden';
      return;
    }

    const pRail = boxCenter(railSlot);
    const pStory = boxCenter(storySlot);
    const targetFrame = targetCardImg ? targetCardImg.parentElement : carouselViewport;
    const pTarget = boxCenter(targetFrame);

    const pts = [
      { x: pRail.x, y: pRail.y, s: Math.min(1, pRail.h / flyerSize) },
      { x: pStory.x, y: pStory.y, s: Math.min(pStory.w, pStory.h) / flyerSize },
      { x: pTarget.x, y: pTarget.y, s: Math.min(pTarget.w, pTarget.h) / flyerSize * 0.9 },
    ];
    const angles = [0, 360, 720];

    const leg = y > k1 ? 1 : 0;
    const rawT = leg === 0 ? y / k1 : (y - k1) / (k2 - k1);
    const t = smoothstep(clamp01(rawT));

    const from = pts[leg];
    const to = pts[leg + 1];
    const x = from.x + (to.x - from.x) * t - flyerSize / 2;
    const cy = from.y + (to.y - from.y) * t - flyerSize / 2;
    const s = from.s + (to.s - from.s) * t;
    const ry = angles[leg] + (angles[leg + 1] - angles[leg]) * t;

    // Fade out while the Featured Product section crosses the vertical middle of the viewport
    let opacity = 1;
    if (featuredSection) {
      const fr = featuredSection.getBoundingClientRect();
      const mid = vh / 2;
      const distOut = fr.top - mid;
      const distPast = mid - fr.bottom;
      if (fr.top <= mid && fr.bottom >= mid) {
        opacity = 0;
      } else if (distOut > 0 && distOut < 110) {
        opacity = distOut / 110;
      } else if (distPast > 0 && distPast < 110) {
        opacity = distPast / 110;
      }
    }

    flyer.style.visibility = 'visible';
    flyer.style.setProperty('--fly-x', `${x.toFixed(1)}px`);
    flyer.style.setProperty('--fly-y', `${cy.toFixed(1)}px`);
    flyer.style.setProperty('--fly-s', s.toFixed(3));
    flyer.style.setProperty('--fly-ry', `${ry.toFixed(1)}deg`);
    flyer.style.setProperty('--fly-op', opacity.toFixed(2));
  }

  rafId = window.requestAnimationFrame(frame);

  return {
    destroy: () => {
      window.cancelAnimationFrame(rafId);
      if (railGarment) railGarment.classList.remove('is-flying-hidden');
      if (targetCardImg) targetCardImg.classList.remove('is-flying-hidden');
      flyer.remove();
    },
  };
}
