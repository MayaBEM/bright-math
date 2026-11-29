'use strict';
/* Touch lock for tablets: the page never zooms, slides left or right, or bounces.
   Only the areas that really need to scroll (tool list, dialogs, word lists) can scroll. */
(function () {
  const meta = document.querySelector('meta[name=viewport]');
  const LOCK = 'width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover';
  if (meta) meta.setAttribute('content', LOCK);
  const SCROLLERS = '.panel-scroll,.mcard,.gal-scroll,.tbody,textarea,.guide,#start';
  const inScroller = el => !!(el && el.closest && el.closest(SCROLLERS));
  // 1. no pinch zoom (Safari gesture events), no two-finger moves, no page drag outside the scroll areas
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if ((e.touches && e.touches.length > 1) || !inScroller(e.target)) e.preventDefault(); }, { passive: false });
  // 2. long-press menus and text selection stay off the game
  document.addEventListener('contextmenu', e => { if (!(e.target.closest && e.target.closest('textarea,input'))) e.preventDefault(); });
  // 3. if anything still moves the page, put it straight back
  const home = () => {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    const se = document.scrollingElement; if (se) { se.scrollLeft = 0; se.scrollTop = 0; }
    document.body.scrollLeft = 0; document.body.scrollTop = 0; const app = document.getElementById('app'); if (app) { app.scrollLeft = 0; app.scrollTop = 0; }
  };
  window.addEventListener('scroll', home, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(home, 200));
  document.addEventListener('focusout', () => setTimeout(home, 60));
  const vv = window.visualViewport;
  if (vv) {
    const fix = () => { if (vv.scale > 1.001 && meta) { meta.setAttribute('content', LOCK + ', shrink-to-fit=no'); meta.setAttribute('content', LOCK); } home(); };
    vv.addEventListener('resize', fix); vv.addEventListener('scroll', fix);
  }
  window.__touchLock = { home, LOCK };
})();
