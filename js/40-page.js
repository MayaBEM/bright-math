'use strict';
/* A room page on screen: the page under the flaps, the hidden pictures, and paper flaps that bend along the fold,
   peek on hover and flop back. Used by Read, Find It! and the glue step. */
const pc = (v, t) => (v / t * 100).toFixed(3) + '%';
function place(node, [x, y, w, h]) { Object.assign(node.style, { left: pc(x, W0), top: pc(y, H0), width: pc(w, W0), height: pc(h, H0) }); }

function makePics(book, p, sid) {
  const s = ROOMS[p.room].spots[sid], keys = underPics(book, p, sid), out = [];
  const boxes = keys.length === 2 ? [[s.hide[0], s.hide[1] + s.hide[3] * 0.08, s.hide[2] * 0.52, s.hide[3] * 0.92], [s.hide[0] + s.hide[2] * 0.48, s.hide[1], s.hide[2] * 0.52, s.hide[3]]] : [s.hide];
  keys.forEach((k, i) => {
    const c = picCanvas(book, k, { m: 6 }), f = fitBox(c.width, c.height, boxes[i], 0.03);
    const d = el('div', 'hp'); d.appendChild(c); place(d, [f.x, f.y, f.w, f.h]); d.dataset.key = k; d.dataset.sid = sid;
    if (keys.length === 2 && i === 1) c.style.transform = 'scaleX(-1)';
    out.push(d);
  });
  return out;
}

/* a flap leaf with two bending segments */
function makeLeaf(book, r, leaf, opt = {}) {
  const horiz = leaf.hinge === 'left' || leaf.hinge === 'right';
  const node = el('div', `leaf h-${leaf.hinge} k-${leaf.kind}`); place(node, leaf.box);
  const front = leafCanvas(book, r, leaf, { colour: opt.colour !== false }), back = leafCanvas(book, r, leaf, { back: true });
  const [, , bw, bh] = leaf.box;
  if (leaf.kind === 'slide') {
    const f = el('div', 'face front'); f.appendChild(front); node.appendChild(f); node.appendChild(el('div', 'gathers'));
    return node;
  }
  const near = leaf.hinge === 'left' || leaf.hinge === 'top';
  const half = (cv, part, mirror) => { // part 0 = near the hinge, 1 = far
    const w = horiz ? bw / 2 : bw, h = horiz ? bh : bh / 2, c = canvas(w, h), x = c.getContext('2d');
    let sx = 0, sy = 0; const first = near ? part === 0 : part === 1; // first = left/top half
    if (horiz) sx = (first !== mirror) ? 0 : bw / 2; else sy = (first !== mirror) ? 0 : bh / 2;
    x.drawImage(cv, sx, sy, w, h, 0, 0, w, h); return c;
  };
  const seg = part => {
    const s = el('div', 'seg s' + part), f = el('div', 'face front'), b = el('div', 'face back');
    f.appendChild(half(front, part, false)); b.appendChild(half(back, part, true)); f.appendChild(el('div', 'shade')); s.append(f, b); return s;
  };
  const s0 = seg(0), s1 = seg(1); s0.appendChild(s1); node.appendChild(s0);
  return node;
}

function PageView(book, p, opt = {}) {
  const r = p.room, root = el('div', 'sheet room-sheet');
  const base = renderBase(book, r, { colour: opt.colour !== false }); base.className = 'base'; root.appendChild(base);
  const pics = el('div', 'pics'), leaves = el('div', 'leaves'); root.append(pics, leaves);
  const view = { el: root, open: new Set(), leafEls: {}, picEls: {}, onTap: null };
  spotList(r).forEach(s => {
    const show = !opt.glue || true;
    view.picEls[s.id] = [];
    if (!opt.noPics) { const ps = makePics(book, p, s.id); ps.forEach(d => { if (opt.glue && !p.picGlued[s.id]) d.classList.add('hidden'); pics.appendChild(d); }); view.picEls[s.id] = ps; }
    view.leafEls[s.id] = s.leaves.map((l, i) => {
      const n = makeLeaf(book, r, l, opt); n.dataset.sid = s.id; n.dataset.li = i; n.style.zIndex = 10 + i;
      if (opt.glue && !p.glued[s.id + ':' + i]) n.classList.add('hidden');
      n.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !view.open.has(s.id) && !opt.noPeek) view.leafEls[s.id].forEach(x => x.classList.add('peek')); });
      n.addEventListener('pointerleave', () => view.leafEls[s.id].forEach(x => x.classList.remove('peek')));
      n.addEventListener('click', e => { e.stopPropagation(); SFX.unlock(); if (view._suppress) { view._suppress = false; return; } if (view.onTap) view.onTap(s.id, {}); });
      if (!opt.noDrag) pullFlap(view, s, n);
      leaves.appendChild(n); return n;
    });
  });
  view.setOpen = (sid, on, quiet) => {
    const s = ROOMS[r].spots[sid]; view.leafEls[sid].forEach(clearPull); if (on === view.open.has(sid)) return;
    if (on) view.open.add(sid); else view.open.delete(sid);
    view.leafEls[sid].forEach(n => { n.classList.remove('peek'); n.classList.toggle('open', on); n.classList.toggle('closing', !on); setTimeout(() => n.classList.remove('closing'), 800); });
    if (quiet) return;
    const kind = s.leaves[0].kind;
    if (on) { if (kind === 'slide') SFX.swish(); else if (kind === 'door') { SFX.creak(); SFX.lift(); } else SFX.lift(); }
    else setTimeout(() => SFX.flop(), 380);
  };
  view.surprise = (sid, cb) => {
    const u = p.under[sid]; const ps = view.picEls[sid]; if (!ps) return;
    let anim = 'wiggle', snd = 'pop';
    if (u.k === 'friend') { anim = FRIENDS[book.friend].anim; snd = FRIENDS[book.friend].sound; }
    else if (u.k === 'act') { anim = ACTS[u.v].anim; snd = ACTS[u.v].sound; }
    setTimeout(() => {
      SFX.peekaboo(); ps.forEach((d, i) => { d.classList.remove('a-jump', 'a-wave', 'a-wiggle', 'a-dance'); void d.offsetWidth; d.classList.add('a-' + anim); d.style.animationDelay = (i * 0.12) + 's'; });
      SFX.animal(snd); if (cb) cb();
    }, 420);
  };
  /* Book A ending: the happy friend is right there and jumps for joy */
  view.friendJump = sid => {
    const ps = view.picEls[sid]; if (!ps || !ps[0]) return;
    const d = ps[0];
    setTimeout(() => {
      d.classList.toggle('a-wave', false); d.classList.toggle('a-jump', false); d.classList.toggle('a-wiggle', false); void d.offsetWidth; d.classList.add('a-bigjump');
      SFX.jingle(); confetti(root);
    }, 500);
  };
  return view;
}

/* pull a flap open with a finger: the paper follows the finger; past halfway it stays open, otherwise it flops back */
const ANG = { left: [-148, -24], right: [148, 24], top: [150, 22], bottom: [-150, -22] };
function pullProgress(n, leaf, p) {
  if (leaf.kind === 'slide') { n.style.transform = `scaleX(${1 - 0.7 * p})`; const g = n.querySelector('.gathers'); if (g) g.style.opacity = Math.min(1, p * 1.5); return; }
  const [a0, a1] = ANG[leaf.hinge], rot = leaf.hinge === 'left' || leaf.hinge === 'right' ? 'rotateY' : 'rotateX';
  n.querySelector('.s0').style.transform = `${rot}(${a0 * p}deg)`;
  n.querySelector('.s1').style.transform = `${rot}(${a1 * p + Math.sign(a1) * 26 * Math.sin(Math.PI * p)}deg)`;
  n.querySelectorAll('.shade').forEach(x => x.style.opacity = Math.min(1, p * 2));
}
function clearPull(n) { n.classList.remove('dragging'); n.style.transform = ''; n.querySelectorAll('.seg,.shade,.gathers').forEach(x => { x.style.transform = ''; x.style.opacity = ''; }); }
function pullFlap(view, s, n) {
  let st = null;
  n.addEventListener('pointerdown', e => {
    if (e.button > 0 || view.open.has(s.id)) return;
    if (view.canPull && !view.canPull(s.id)) { e.stopPropagation(); view._suppress = true; setTimeout(() => { view._suppress = false; }, 500); if (view.onTap) view.onTap(s.id, {}); return; }
    if (!Pointer.accept(e)) return;
    e.stopPropagation(); SFX.unlock(); try { n.setPointerCapture(e.pointerId); } catch (_) { }
    const r = n.getBoundingClientRect(); st = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, p: 0, moved: false };
  });
  n.addEventListener('pointermove', e => {
    if (!st || !Pointer.is(e)) return; e.preventDefault();
    const dx = e.clientX - st.x, dy = e.clientY - st.y, leaf = s.leaves[+n.dataset.li];
    if (!st.moved) { if (Math.hypot(dx, dy) < 8) return; st.moved = true; view.leafEls[s.id].forEach(x => { x.classList.remove('peek'); x.classList.add('dragging'); }); if (leaf.kind === 'slide') SFX.swish(); else if (leaf.kind === 'door') SFX.creak(); else SFX.lift(); }
    const horiz = leaf.hinge === 'left' || leaf.hinge === 'right';
    st.p = clamp(horiz ? Math.abs(dx) / (st.w * (leaf.kind === 'slide' ? 0.75 : 1.05)) : Math.abs(dy) / (st.h * 1.05), 0, 1);
    view.leafEls[s.id].forEach((x, i) => pullProgress(x, s.leaves[i], st.p));
  });
  const end = e => {
    if (!st || !Pointer.is(e)) return; Pointer.release(e); const d = st; st = null;
    if (!d.moved) return; // a tap: the click handler opens it
    view._suppress = true; setTimeout(() => { view._suppress = false; }, 400);
    view.leafEls[s.id].forEach(x => x.classList.remove('dragging'));
    if (d.p > 0.4 && view.onTap) view.onTap(s.id, { pulled: true });
    else { view.leafEls[s.id].forEach(clearPull); setTimeout(() => SFX.flop(), 250); if (d.p > 0.05) hint('Pull a bit more!'); }
  };
  n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
}

/* paper confetti (cut paper bits, no glow) */
function confetti(host, n = 26) {
  const cols = ['#E4572E', '#F3B33D', '#2A9D8F', '#4D8FD6', '#6BA368', '#F28BB0'];
  for (let i = 0; i < n; i++) {
    const s = el('i', 'bit'); s.style.left = (10 + Math.random() * 80) + '%'; s.style.background = pick(cols);
    s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); s.style.animationDelay = Math.random() * 0.4 + 's';
    host.appendChild(s); setTimeout(() => s.remove(), 2600);
  }
}

/* keep a sheet at its aspect ratio inside a box */
function fitInto(box, node, aspect, maxScale = 1) {
  const fit = () => { const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; let w = W, h = W / aspect; if (h > H) { h = H; w = H * aspect; } node.style.width = Math.floor(w) + 'px'; node.style.height = Math.floor(h) + 'px'; };
  fit(); const ro = new ResizeObserver(fit); ro.observe(box); node._ro = ro; return fit;
}

/* realistic page curl: the corner lifts and folds over to the left */
function pageCurl(host, under, over, back, dir = 1, ms = 900) {
  // host: page frame; over: the page that turns (clip), back: element showing the back of the turning paper
  return new Promise(res => {
    const W = host.clientWidth, H = host.clientHeight, t0 = performance.now();
    SFX.page();
    const step = now => {
      let t = clamp((now - t0) / ms, 0, 1); if (dir < 0) t = 1 - t;
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      // the corner moves from bottom-right to bottom-left, lifting in an arc
      const cx = W - e * 2 * W, cy = H - Math.sin(e * Math.PI) * H * 0.22;
      const ox = W, oy = H, mx = (ox + cx) / 2, my = (oy + cy) / 2, nx = ox - cx, ny = oy - cy; // fold line: through m, normal n
      const side = (x, y) => (x - mx) * nx + (y - my) * ny; // >0 = the part that turned over
      const corners = [[0, 0], [W, 0], [W, H], [0, H]]; const keep = [], turned = [];
      for (let i = 0; i < 4; i++) {
        const a = corners[i], b = corners[(i + 1) % 4], sa = side(...a), sb = side(...b);
        if (sa <= 0) keep.push(a); else turned.push(a);
        if ((sa > 0) !== (sb > 0)) { const k = sa / (sa - sb), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; keep.push(p); turned.push(p); }
      }
      const L = nx * nx + ny * ny || 1, refl = ([x, y]) => { const d = 2 * side(x, y) / L; return [x - d * nx, y - d * ny]; };
      const poly = pts => pts.length > 2 ? 'polygon(' + pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',') + ')' : 'polygon(0 0,0 0,0 0)';
      over.style.clipPath = poly(keep);
      back.style.clipPath = poly(turned.map(refl));
      const ang = Math.atan2(ny, nx) * 180 / Math.PI;
      back.style.setProperty('--ang', ang + 'deg'); back.style.opacity = t > 0.995 || t < 0.005 ? 0 : 1;
      if ((dir > 0 && t < 1) || (dir < 0 && t > 0)) requestAnimationFrame(step); else { over.style.clipPath = ''; back.style.opacity = 0; res(); }
    };
    requestAnimationFrame(step);
  });
}
