export function createCarousel(root) {
  const viewport = root.querySelector('.carousel-viewport');
  const track = root.querySelector('.carousel-track');
  const prevBtn = root.querySelector('.carousel-prev');
  const nextBtn = root.querySelector('.carousel-next');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hovered = false;
  let keyFocused = false;
  let touching = false;
  let arrowBusy = false;
  let autoplayEnabled = true;
  let rafId = 0;
  let lastTime = 0;
  let scrollAccum = 0;
  let initialized = false;
  let resumeTimer = 0;

  const getSetWidth = () => track.scrollWidth / 3;
  const getStep = () => {
    const first = track.firstElementChild;
    return first ? first.getBoundingClientRect().width + 18 : 260;
  };

  // Start positioned on the middle (real, accessible) copy of cards
  const recenter = () => {
    const setWidth = getSetWidth();
    if (setWidth > 0) {
      viewport.scrollLeft = setWidth;
      scrollAccum = setWidth;
      initialized = true;
    }
  };

  const wrapScroll = () => {
    const setWidth = getSetWidth();
    if (setWidth <= 0) return;
    if (viewport.scrollLeft < setWidth * 0.5) {
      viewport.scrollLeft += setWidth;
      scrollAccum = viewport.scrollLeft;
    } else if (viewport.scrollLeft >= setWidth * 1.5) {
      viewport.scrollLeft -= setWidth;
      scrollAccum = viewport.scrollLeft;
    }
  };

  const tick = (now) => {
    const dt = lastTime ? Math.min(48, now - lastTime) : 16.67;
    lastTime = now;

    if (!initialized) recenter();

    const isPaused = hovered || keyFocused || touching || arrowBusy;
    if (initialized && autoplayEnabled && !isPaused && !reducedMotion.matches) {
      const setWidth = getSetWidth();
      if (setWidth > 0) {
        if (Math.abs(viewport.scrollLeft - scrollAccum) > 6) {
          scrollAccum = viewport.scrollLeft;
        }
        // ~58px/sec independent of display refresh rate (60Hz / 120Hz / 144Hz)
        scrollAccum += (58 * dt) / 1000;
        if (scrollAccum >= setWidth * 1.5) scrollAccum -= setWidth;
        viewport.scrollLeft = scrollAccum;
      }
    }
    rafId = window.requestAnimationFrame(tick);
  };

  const scrollByCard = (dir) => {
    window.clearTimeout(resumeTimer);
    arrowBusy = true;
    viewport.scrollBy({ left: dir * getStep(), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    resumeTimer = window.setTimeout(() => {
      arrowBusy = false;
      scrollAccum = viewport.scrollLeft;
    }, 550);
  };

  const onPrev = () => scrollByCard(-1);
  const onNext = () => scrollByCard(1);
  const onEnter = () => {
    hovered = true;
  };
  const onLeave = () => {
    hovered = false;
    scrollAccum = viewport.scrollLeft;
  };
  const onFocusIn = (event) => {
    // Only pause on keyboard focus so clicking prev/next arrows doesn't freeze autoplay permanently
    if (event.target.matches(':focus-visible')) keyFocused = true;
  };
  const onFocusOut = () => {
    keyFocused = false;
    scrollAccum = viewport.scrollLeft;
  };
  const onTouchStart = () => {
    window.clearTimeout(resumeTimer);
    touching = true;
  };
  const onTouchEnd = () => {
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      touching = false;
      scrollAccum = viewport.scrollLeft;
    }, 1500);
  };

  prevBtn.addEventListener('click', onPrev);
  nextBtn.addEventListener('click', onNext);
  viewport.addEventListener('scroll', wrapScroll, { passive: true });
  root.addEventListener('pointerenter', onEnter);
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  viewport.addEventListener('touchstart', onTouchStart, { passive: true });
  viewport.addEventListener('touchend', onTouchEnd, { passive: true });

  window.requestAnimationFrame(recenter);
  rafId = window.requestAnimationFrame(tick);

  return {
    setAutoplay: (enabled) => {
      autoplayEnabled = Boolean(enabled);
      if (autoplayEnabled) scrollAccum = viewport.scrollLeft;
    },
    getTargetCard: (productId) => {
      const cards = Array.from(track.children);
      const third = Math.floor(cards.length / 3);
      return cards.slice(third, third * 2).find((card) => card.dataset.productId === String(productId)) || null;
    },
    destroy: () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resumeTimer);
      prevBtn.removeEventListener('click', onPrev);
      nextBtn.removeEventListener('click', onNext);
      viewport.removeEventListener('scroll', wrapScroll);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchend', onTouchEnd);
    },
  };
}
