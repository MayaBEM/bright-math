'use strict';
/* Step 2: cut along the dashed lines with the on-screen scissors. */
function enterCut() {
  W.mode = 'sheet';
  panelHead('Cut out the pieces', 'Put the scissors on the dashed line. Drag along the line.');
  const prog = el('div', 'cutprog'); W.panel.appendChild(prog); W.cutProg = prog; updateCutProg();
  const demo = el('div', 'cutdemo', `<svg viewBox="0 0 200 90"><path d="M20 70 C60 10 140 10 180 70" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/><path d="M20 70 C40 40 60 28 84 22" fill="none" stroke="${INK}" stroke-width="4"/></svg><span>Stay close to the line.</span>`);
  W.panel.appendChild(demo);
  if (SET.autoCut) W.panel.appendChild(btn('Auto cut', 'scissors', 'wide', () => autoCut()));
  W.cutNext = nextBtn('Next: Glue');
  W.h = { down: cutDown, move: cutMove, up: cutUp, hover: cutHover, leave() { if (!W.cutting) $('#scissors').classList.remove('on'); } };
}
function updateCutProg() {
  if (!W.cutProg) return; const n = W.ps.filter(p => p.cut).length, t = W.ps.length;
  W.cutProg.innerHTML = `<b>${n}</b> of <b>${t}</b> pieces cut<div class="bar"><i style="width:${n / t * 100}%"></i></div>`;
  if (W.cutNext) W.cutNext.classList.toggle('pulse', n === t);
}
const SC = { el: null, x: 0, y: 0, ang: 0, open: false, dist: 0 };
function moveScissors(sx, sy, ang) {
  const s = $('#scissors'); s.classList.add('on'); SC.x = sx; SC.y = sy; if (ang != null) SC.ang = ang;
  const ox = s.offsetWidth * .48, oy = s.offsetHeight * .5;
  s.style.transformOrigin = `${ox}px ${oy}px`; s.style.transform = `translate(${sx - ox}px,${sy - oy}px) rotate(${SC.ang}deg)`;
}
/* one snip: the blades close fast, then open again */
function snipShut() { const s = $('#scissors'); s.classList.add('shut'); clearTimeout(SC.t); SC.t = setTimeout(() => s.classList.remove('shut'), 110); }
function nearestSample(p, w, from, span) {
  const n = p.samples.length; let best = -1, bd = 1e9;
  const test = i => { i = (i + n) % n; const q = p.samples[i], d = Math.hypot(p.sx + q[0] - w.x, p.sy + q[1] - w.y); if (d < bd) { bd = d; best = i; } };
  if (from == null) for (let i = 0; i < n; i++) test(i); else for (let k = -span; k <= span; k++) test(from + k);
  return { i: best, d: bd };
}
function cutHover(w) { if (!W.cutting) moveScissors(w.sx, w.sy); }
function cutDown(w) {
  const T = Math.max(22, 30 / W.k);
  let best = null;
  W.ps.forEach(p => { if (p.cut) return; const r = nearestSample(p, w); if (r.d < T && (!best || r.d < best.r.d)) best = { p, r }; });
  moveScissors(w.sx, w.sy);
  if (!best) { hint('Start on a dashed line.'); return; }
  W.cutting = { p: best.p, i: best.r.i, off: 0 }; best.p.cov[best.r.i] = 1; SC.dist = 0;
}
let oopsT = 0;
function cutMove(w) {
  const c = W.cutting; if (!c) { moveScissors(w.sx, w.sy); return; }
  const p = c.p, n = p.samples.length, T = Math.max(22, 30 / W.k);
  const r = nearestSample(p, w, c.i, 24);
  const q = p.samples[r.i], q2 = p.samples[(r.i + 2) % n];
  const ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 180 / Math.PI;
  if (r.d <= T) {
    // mark the line from the last point to this one (the short way round)
    let d = r.i - c.i; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    const step = Math.sign(d); for (let k = 0; k !== d; k += step) p.cov[(c.i + k + n) % n] = 1; p.cov[r.i] = 1;
    SC.dist += Math.abs(d) * 5; c.i = r.i; c.off = 0;
    if (SC.dist > 24) { SC.dist = 0; SFX.snip(); snipShut(); }
    // the scissors sit on the line
    moveScissors(W.ox + (p.sx + q[0]) * W.k, W.oy + (p.sy + q[1]) * W.k, ang);
    drawDone(p);
    let cov = 0; for (let i = 0; i < n; i++) cov += p.cov[i];
    if (cov / n > 0.965) { W.cutting = null; finishCut(p); }
  } else {
    moveScissors(w.sx, w.sy);
    if (r.d > T * 1.6) { c.off++; if (c.off > 6 && performance.now() - oopsT > 2400) { oopsT = performance.now(); SFX.oops(); hint('Oops, follow the line!'); } }
  }
}
function cutUp() { W.cutting = null; if (!matchMedia('(hover:hover)').matches) setTimeout(() => !W.cutting && $('#scissors').classList.remove('on'), 400); }
function drawDone(p) {
  const n = p.samples.length; let d = '', inRun = false;
  let start = 0; while (start < n && p.cov[start]) start++; if (start === n) start = 0;
  for (let k = 0; k <= n; k++) {
    const i = (start + k) % n, q = p.samples[i];
    if (p.cov[i]) { d += (inRun ? 'L' : 'M') + (p.sx + q[0]).toFixed(1) + ' ' + (p.sy + q[1]).toFixed(1); inRun = true; } else inRun = false;
  }
  $('.done', p.cutG).setAttribute('d', d);
}
function finishCut(p) {
  p.cut = true; p.cov.fill(1); SFX.tear();
  if (p.cutG) p.cutG.remove();
  const h = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'); h.setAttribute('points', ptsStr(p.a.path, p.sx, p.sy)); h.setAttribute('class', 'hole');
  $('.holes', W.world).appendChild(h);
  $$(`.nums text[data-id^="${p.a.id}:"]`, W.svg).forEach(t => t.remove());
  p.el.classList.add('free', 'curl'); p.z = 100 + W.ps.filter(q => q.cut).length;
  p.y -= 10; p.x += 6; p.rot = (Math.random() - 0.5) * 8; placeEl(p);
  setTimeout(() => p.el.classList.remove('curl'), 900);
  updateCutProg();
  if (W.ps.every(q => q.cut)) { setTimeout(() => { SFX.sparkle(); hint('All the pieces are cut out!', 'good'); }, 500); $('#scissors').classList.remove('on'); }
}
let autoCutting = false;
async function autoCut() {
  if (autoCutting) return; autoCutting = true;
  for (const p of W.ps) {
    if (p.cut || !W) continue;
    const n = p.samples.length, steps = 14;
    for (let s = 1; s <= steps; s++) {
      const upto = Math.floor(n * s / steps); for (let i = 0; i < upto; i++) p.cov[i] = 1;
      const q = p.samples[upto % n], q2 = p.samples[(upto + 2) % n];
      moveScissors(W.ox + (p.sx + q[0]) * W.k, W.oy + (p.sy + q[1]) * W.k, Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 180 / Math.PI);
      drawDone(p); if (s % 4 === 0) { SFX.snip(); snipShut(); }
      await sleep(16);
    }
    if (!W) break; finishCut(p); await sleep(60);
  }
  autoCutting = false;
}
