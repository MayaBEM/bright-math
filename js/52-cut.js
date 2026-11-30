'use strict';
/* Step 4: cut the flaps out with the scissors along the dashed line, then glue the hidden pictures and the flaps onto the page. */
const CG = { view: 'cut' };
const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (t, a = {}) => { const e = document.createElementNS(SVGNS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const lkey = (sid, i) => sid + ':' + i;
const cutBox = leaf => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; leaf.cut.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); return [x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8]; };
/* the paper piece for one flap: the flap plus its glue strip, with the room picture on it */
function pieceCanvas(book, r, leaf, { colour = true, scale = 1, marks = true } = {}) {
  const [bx, by, bw, bh] = cutBox(leaf), c = canvas(bw * scale, bh * scale), x = c.getContext('2d');
  x.save(); x.scale(scale, scale); polyPath(x, [leaf.cut], -bx, -by); x.clip();
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, bw, bh); x.fillStyle = paperFill(x); x.fillRect(0, 0, bw, bh);
  if (colour && book) x.drawImage(roomCol(book, r), bx, by, bw, bh, 0, 0, bw, bh);
  x.drawImage(ART.room[r].line, bx, by, bw, bh, 0, 0, bw, bh);
  if (marks) {
    const [tx, ty, tw, th] = leaf.tab; x.save(); x.beginPath(); x.rect(tx - bx, ty - by, tw, th); x.clip();
    x.strokeStyle = 'rgba(42,36,32,.28)'; x.lineWidth = 2; for (let k = -th; k < tw + th; k += 10) { x.beginPath(); x.moveTo(tx - bx + k, ty - by); x.lineTo(tx - bx + k - th, ty - by + th); x.stroke(); }
    x.restore();
    x.setLineDash([6, 6]); x.lineWidth = 2.5; x.strokeStyle = '#2a2420'; const [[ax, ay], [cx, cy]] = leaf.fold; x.beginPath(); x.moveTo(ax - bx, ay - by); x.lineTo(cx - bx, cy - by); x.stroke(); x.setLineDash([]);
  }
  x.restore(); return c;
}
function resample(poly, step) {
  const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  return out;
}
function pageCutDone(p) { return spotList(p.room).every(s => s.leaves.every((l, i) => p.cut[lkey(s.id, i)])); }
function pageGlueDone(p) { return spotList(p.room).every(s => p.picGlued[s.id] && s.leaves.every((l, i) => p.glued[lkey(s.id, i)])); }

function stepCut() {
  panelHead('Cut & Glue', 'Cut out the flaps, then glue them on the page.');
  pageTabs(() => drawCG());
  const vt = el('div', 'seg3 two');
  [['cut', 'Cut'], ['glue', 'Glue']].forEach(([k, l]) => { const b = el('button', 'segb' + (CG.view === k ? ' on' : ''), `${icon(k === 'cut' ? 'scissors' : 'glue')} ${l}`); b.type = 'button'; b.dataset.k = k; b.addEventListener('click', () => { SFX.tap(); CG.view = k; $$('.segb', vt).forEach(x => x.classList.toggle('on', x.dataset.k === k)); drawCG(); }); vt.appendChild(b); });
  M.top.appendChild(vt); CG.vt = vt;
  nextBtn('Next: Write', 'write');
  drawCG();
}
function setCGView(k) { CG.view = k; $$('.segb', CG.vt).forEach(x => x.classList.toggle('on', x.dataset.k === k)); drawCG(); }
function drawCG() { M.stage.innerHTML = ''; M.panel.innerHTML = ''; if (CG.view === 'cut') drawCut(); else drawGlue(); }

/* ---------- cutting ---------- */
function drawCut() {
  const p = BOOK.pages[M.page], r = p.room, items = [];
  spotList(r).forEach(s => s.leaves.forEach((l, i) => items.push({ s, l, i, k: lkey(s.id, i), b: cutBox(l) })));
  // lay the pieces out on a flap sheet (rows)
  const SW = 1408, G = 56; let x = G, y = G, rowH = 0;
  items.sort((a, b) => b.b[3] - a.b[3]).forEach(it => { if (x + it.b[2] > SW - G) { x = G; y += rowH + G; rowH = 0; } it.x = x; it.y = y; x += it.b[2] + G; rowH = Math.max(rowH, it.b[3]); });
  const SH = Math.max(600, y + rowH + G);
  const wrap = el('div', 'fitbox'), sheet = el('div', 'sheet paper cutsheet'); wrap.appendChild(sheet); M.stage.appendChild(wrap);
  const svg = svgEl('svg', { viewBox: `0 0 ${SW} ${SH}`, class: 'cutsvg' });
  items.forEach(it => {
    const done = !!p.cut[it.k], c = pieceCanvas(BOOK, r, it.l); c.className = 'piece' + (done ? ' free' : '');
    Object.assign(c.style, { left: pc(it.x, SW), top: pc(it.y, SH), width: pc(it.b[2], SW), height: pc(it.b[3], SH) }); sheet.appendChild(c); it.c = c;
    const pts = it.l.cut.map(([px, py]) => [px - it.b[0] + it.x, py - it.b[1] + it.y]);
    it.pts = resample(pts, 7); it.hit = new Uint8Array(it.pts.length); if (done) it.hit.fill(1);
    const d = 'M' + pts.map(q => q.join(',')).join('L') + 'Z';
    if (!done) { svg.appendChild(svgEl('path', { d, class: 'dash' })); it.prog = svgEl('path', { class: 'prog', d: '' }); svg.appendChild(it.prog); }
    const lab = svgEl('text', { x: it.x + 4, y: it.y - 12, class: 'plab' }); lab.textContent = (it.s.leafNames || [])[it.i] || it.s.word; svg.appendChild(lab);
    // the scissors symbol at the start of each cut line
    const g = svgEl('g', { transform: `translate(${pts[0][0] - 14},${pts[0][1] - 26}) scale(1.2)`, class: 'scis' }); g.innerHTML = ICONS.scissors; if (!done) svg.appendChild(g);
  });
  sheet.appendChild(svg);
  const sc = el('div', 'scissors', PROPS.scissors); sheet.appendChild(sc);
  fitInto(wrap, sheet, SW / SH);
  const toW = e => { const b = sheet.getBoundingClientRect(); return { x: (e.clientX - b.left) * SW / b.width, y: (e.clientY - b.top) * SH / b.height }; };
  const showSc = (w, ang = -30) => { sc.style.left = pc(w.x, SW); sc.style.top = pc(w.y, SH); sc.style.transform = `translate(-18%,-50%) rotate(${ang}deg)`; sc.classList.add('on'); };
  let last = null, travel = 0, warnT = 0;
  const mark = (a, b) => {
    let near = false;
    items.forEach(it => {
      if (p.cut[it.k]) return;
      const R = 26; let changed = false;
      for (let i = 0; i < it.pts.length; i++) {
        if (it.hit[i]) continue; const q = it.pts[i];
        const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, t = clamp(((q[0] - a.x) * dx + (q[1] - a.y) * dy) / L2, 0, 1);
        if (Math.hypot(a.x + dx * t - q[0], a.y + dy * t - q[1]) < R) { it.hit[i] = 1; changed = true; near = true; }
      }
      if (!near) for (let i = 0; i < it.pts.length; i += 3) if (Math.hypot(it.pts[i][0] - b.x, it.pts[i][1] - b.y) < 60) { near = true; break; }
      if (changed) {
        let d = ''; for (let i = 0; i < it.pts.length; i++) { const nx = (i + 1) % it.pts.length; if (it.hit[i] && it.hit[nx]) d += `M${it.pts[i].join(',')}L${it.pts[nx].join(',')}`; }
        it.prog.setAttribute('d', d);
        const f = it.hit.reduce((s, v) => s + v, 0) / it.hit.length; if (f >= 0.93) freePiece(it);
      }
    });
    return near;
  };
  const freePiece = it => { if (p.cut[it.k]) return; p.cut[it.k] = true; it.hit.fill(1); SFX.tear(); it.c.classList.add('free', 'popfree'); it.prog.remove(); svg.querySelectorAll('.dash').forEach(() => { }); setTimeout(() => { if (CG.view === 'cut') { if (pageCutDone(p)) { SFX.star(); hint('All cut out! Now glue them on the page.', 'good'); cutPanel(); } } }, 500); };
  drag(sheet, {
    down(e) { last = toW(e); showSc(last); sc.classList.add('snip'); },
    move(e) {
      const w = toW(e), d = Math.hypot(w.x - last.x, w.y - last.y); if (d < 3) return;
      const ang = Math.atan2(w.y - last.y, w.x - last.x) * 180 / Math.PI; showSc(w, ang);
      const near = mark(last, w); travel += d;
      if (near && travel > 26) { travel = 0; SFX.snip(); sc.classList.remove('snip'); void sc.offsetWidth; sc.classList.add('snip'); }
      if (!near && performance.now() - warnT > 2500) { warnT = performance.now(); hint('Oops, follow the dashed line!'); }
      last = w;
    },
    up() { sc.classList.remove('on'); }
  });
  CG.items = items; CG.autoCut = async () => {
    for (const it of items) {
      if (p.cut[it.k] || CG.view !== 'cut') continue;
      for (let i = 0; i < it.pts.length; i += 2) { if (CG.view !== 'cut' || !document.body.contains(sheet)) return; const a = it.pts[i], b = it.pts[(i + 2) % it.pts.length]; showSc({ x: b[0], y: b[1] }, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); mark({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }); if (i % 8 === 0) SFX.snip(); await sleep(8); }
      freePiece(it);
    }
    sc.classList.remove('on');
  };
  cutPanel();
}
function cutPanel() {
  const p = BOOK.pages[M.page]; M.panel.innerHTML = '';
  M.panel.appendChild(el('div', 'note', '<p>Drag the scissors along the <b>dashed line</b>. The striped strip is the <b>glue strip</b>: cut around it too.</p>'));
  if (SET.autoCut) M.panel.appendChild(btn('Auto cut', 'scissors', 'wide', () => CG.autoCut && CG.autoCut()));
  if (pageCutDone(p)) M.panel.appendChild(btn('Now glue them', 'glue', 'wide green', () => setCGView('glue')));
}

/* ---------- gluing ---------- */
function drawGlue() {
  const p = BOOK.pages[M.page], r = p.room;
  if (!pageCutDone(p)) { M.stage.appendChild(el('div', 'empty', `<p>Cut out the flaps for this page first.</p>`)); M.panel.appendChild(btn('Go to Cut', 'scissors', 'wide', () => setCGView('cut'))); return; }
  const wrap = el('div', 'fitbox'), frame = el('div', 'gluepage'); wrap.appendChild(frame); M.stage.appendChild(wrap);
  const view = PageView(BOOK, p, { glue: true, noPeek: true }); frame.appendChild(view.el); fitInto(wrap, frame, W0 / H0);
  const svg = svgEl('svg', { viewBox: `0 0 ${W0} ${H0}`, class: 'gluesvg' }); view.el.appendChild(svg);
  const strips = {};
  spotList(r).forEach(s => {
    if (!p.picGlued[s.id]) { const g = svgEl('rect', { x: s.hide[0], y: s.hide[1], width: s.hide[2], height: s.hide[3], class: 'ghost' }); svg.appendChild(g); }
    s.leaves.forEach((l, i) => {
      const k = lkey(s.id, i); if (p.glued[k]) return;
      const [tx, ty, tw, th] = l.tab, g = svgEl('g', { class: 'strip' + (p.glueOn && p.glueOn[k] ? ' wet' : '') });
      g.appendChild(svgEl('rect', { x: tx, y: ty, width: tw, height: th, class: 'sr' }));
      const t = svgEl('text', { x: tx + tw / 2, y: ty + th / 2 + 6, class: 'stxt' }); t.textContent = 'glue'; if (tw < th) t.setAttribute('transform', `rotate(-90 ${tx + tw / 2} ${ty + th / 2})`); g.appendChild(t);
      g.appendChild(svgEl('polygon', { points: l.poly.map(q => q.join(',')).join(' '), class: 'lghost' }));
      svg.appendChild(g); strips[k] = { g, l, s, i, dots: 0, need: Math.max(6, Math.round(Math.max(tw, th) / 34)) };
    });
  });
  // rubbing glue: drag the glue stick over a strip
  const gs = el('div', 'gluestick', PROPS.glue); view.el.appendChild(gs);
  const toW = e => { const b = view.el.getBoundingClientRect(); return { x: (e.clientX - b.left) * W0 / b.width, y: (e.clientY - b.top) * H0 / b.height }; };
  p.glueOn = p.glueOn || {};
  drag(view.el, {
    down(e) { const w = toW(e); gs.classList.add('on'); gs.style.left = pc(w.x, W0); gs.style.top = pc(w.y, H0); },
    move(e) {
      const w = toW(e); gs.style.left = pc(w.x, W0); gs.style.top = pc(w.y, H0);
      for (const k in strips) {
        const S = strips[k], [tx, ty, tw, th] = S.l.tab; if (p.glueOn[k]) continue;
        if (w.x > tx - 14 && w.x < tx + tw + 14 && w.y > ty - 14 && w.y < ty + th + 14) {
          SFX.glueRub(); if (Math.random() < 0.45) { S.g.appendChild(svgEl('circle', { cx: clamp(w.x, tx + 4, tx + tw - 4), cy: clamp(w.y, ty + 4, ty + th - 4), r: 7 + Math.random() * 5, class: 'gdot' })); S.dots++; }
          if (S.dots >= S.need) { p.glueOn[k] = true; S.g.classList.add('wet'); SFX.squish(); hint('Glue on! Now drag the flap onto it.', 'good'); }
        }
      }
    },
    up() { gs.classList.remove('on'); }
  });
  // the tray with pieces to glue
  M.panel.appendChild(el('div', 'note', '<p>1. Drag each <b>hidden picture</b> into its dashed box.<br>2. Rub the <b>glue stick</b> on a glue strip.<br>3. Drag the <b>flap</b> onto its place.</p>'));
  const tray = el('div', 'tray'); M.panel.appendChild(tray);
  const items = [];
  spotList(r).forEach(s => {
    if (!p.picGlued[s.id]) { const keys = underPics(BOOK, p, s.id); const c = picCanvas(BOOK, keys[0], { m: 6 }); items.push({ type: 'pic', s, c, label: keys.length === 2 ? '2 animals' : 'hidden picture' }); }
    s.leaves.forEach((l, i) => { if (!p.glued[lkey(s.id, i)]) items.push({ type: 'leaf', s, l, i, c: pieceCanvas(BOOK, r, l), label: (s.leafNames || [])[i] || s.word }); });
  });
  items.forEach(it => {
    const card = el('div', 'titem ' + it.type); card.appendChild(it.c); card.appendChild(el('span', '', `${it.s.word}: ${it.label}`)); tray.appendChild(card);
    let ghost = null;
    drag(card, {
      down(e) { SFX.pick(); ghost = it.c.cloneNode(); ghost.getContext('2d').drawImage(it.c, 0, 0); ghost.className = 'dragghost'; const b = view.el.getBoundingClientRect(), sc = b.width / W0; const bw = it.type === 'leaf' ? cutBox(it.l)[2] : it.s.hide[2]; const w = Math.max(60, bw * sc); ghost.style.width = w + 'px'; $('#app').appendChild(ghost); this.move(e); },
      move(e) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; },
      up(e) {
        ghost.remove(); const b = view.el.getBoundingClientRect(); const w = { x: (e.clientX - b.left) * W0 / b.width, y: (e.clientY - b.top) * H0 / b.height };
        if (it.type === 'pic') {
          const [hx, hy, hw, hh] = it.s.hide;
          if (Math.hypot(w.x - (hx + hw / 2), w.y - (hy + hh / 2)) < Math.max(140, hw * 0.7)) { p.picGlued[it.s.id] = true; SFX.squish(); drawCG(); afterGlue(p); }
          else { SFX.oops(); hint(`This picture goes ${phrase(it.s)}.`); }
          return;
        }
        const [bx, by, bw, bh] = it.l.box, k = lkey(it.s.id, it.i);
        if (Math.hypot(w.x - (bx + bw / 2), w.y - (by + bh / 2)) < Math.max(150, Math.max(bw, bh) * 0.6)) {
          if (!p.picGlued[it.s.id]) { SFX.oops(); hint('Glue the hidden picture first!'); return; }
          if (!p.glueOn[k]) { SFX.oops(); hint('Put glue on the glue strip first.'); return; }
          p.glued[k] = true; SFX.squish(); drawCG(); const n = $(`.leaf[data-sid="${it.s.id}"][data-li="${it.i}"]`, M.stage); if (n) n.classList.add('pressin'); afterGlue(p);
        } else { SFX.oops(); hint(`This flap goes on the ${it.s.word}.`); }
      }
    });
  });
  M.panel.appendChild(btn('Glue it all for me', 'glue', 'wide', () => { spotList(r).forEach(s => { p.picGlued[s.id] = true; s.leaves.forEach((l, i) => { p.glued[lkey(s.id, i)] = true; p.glueOn[lkey(s.id, i)] = true; }); }); SFX.squish(); drawCG(); afterGlue(p); }));
  if (pageGlueDone(p)) { view.onTap = sid => { const on = !view.open.has(sid); view.setOpen(sid, on); if (on) view.surprise(sid); }; M.panel.appendChild(el('p', 'small', 'Done! Tap a flap to try it.')); }
}
function afterGlue(p) {
  if (!pageGlueDone(p)) return;
  SFX.star(); hint('This page is finished! Tap a flap to try it.', 'good');
  const nextP = BOOK.pages.findIndex(q => !pageGlueDone(q));
  if (nextP >= 0) { const b = btn(`Go to page ${nextP + 1}`, 'next', 'wide', () => { M.page = nextP; enterStep('cut'); }); M.panel.appendChild(b); }
}
