'use strict';
/* Art engine: room line art, the insides drawn under the flaps, hidden pictures, colour areas (label maps),
   crayon texture, and the canvases for page bases, flaps and pictures. */
const ART = { room: {}, pic: {}, ready: false };

/* white-filled drawing -> pure black line art on transparent */
function toLine(src) {
  const c = canvas(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, lum = (d[i] + d[i + 1] + d[i + 2]) / 765; const ink = clamp((1 - lum) * a * 1.25, 0, 1); d[i] = d[i + 1] = d[i + 2] = 17; d[i + 3] = ink < 0.12 ? 0 : ink * 255; }
  x.putImageData(im, 0, 0); return c;
}
function polyPath(ctx, polys, dx = 0, dy = 0, s = 1) { ctx.beginPath(); polys.forEach(p => { p.forEach(([x, y], i) => i ? ctx.lineTo((x + dx) * s, (y + dy) * s) : ctx.moveTo((x + dx) * s, (y + dy) * s)); ctx.closePath(); }); }

async function loadArt() {
  for (const r of ROOM_ORDER) {
    const img = await loadImg(ROOM_ART[r]);
    const line = canvas(W0, H0); line.getContext('2d').drawImage(img, 0, 0);
    const holes = canvas(W0, H0), hx = holes.getContext('2d'); hx.fillStyle = '#000';
    spotList(r).forEach(s => { polyPath(hx, s.hole); hx.fill(); });
    // the page under the flaps: room art outside, the insides drawn in code inside each hole
    const raw = canvas(W0, H0), rx = raw.getContext('2d');
    spotList(r).forEach(s => {
      rx.save(); polyPath(rx, s.hole); rx.clip(); pen(rx, 4.5); rx.fillStyle = '#fff'; rx.fillRect(0, 0, W0, H0);
      (INSIDE[r + '.' + s.id] || (() => { }))(rx, s.box, s); rx.restore();
      pen(rx, 5); polyPath(rx, s.hole); rx.stroke();
    });
    const inLine = canvas(W0, H0), ix = inLine.getContext('2d');
    ix.drawImage(line, 0, 0); ix.globalCompositeOperation = 'destination-out'; ix.drawImage(holes, 0, 0);
    ix.globalCompositeOperation = 'source-over'; ix.drawImage(toLine(raw), 0, 0);
    ART.room[r] = { line, holes, inLine };
  }
  const ALL = Object.assign({}, CHAR_ART); Object.keys(STICKER_ART).forEach(k => ALL['stk:' + k] = STICKER_ART[k]);
  for (const k of Object.keys(ALL)) {
    const a = ALL[k], img = await loadImg(a.src), src = canvas(a.w, a.h), sx = src.getContext('2d'); sx.drawImage(img, 0, 0);
    const d = sx.getImageData(0, 0, a.w, a.h).data, line = canvas(a.w, a.h), sil = canvas(a.w, a.h);
    const li = line.getContext('2d').createImageData(a.w, a.h), si = sil.getContext('2d').createImageData(a.w, a.h);
    for (let i = 0; i < d.length; i += 4) { li.data[i] = li.data[i + 1] = li.data[i + 2] = 17; li.data[i + 3] = d[i + 1]; si.data[i] = si.data[i + 1] = si.data[i + 2] = 255; si.data[i + 3] = Math.max(d[i], d[i + 1]); }
    line.getContext('2d').putImageData(li, 0, 0); sil.getContext('2d').putImageData(si, 0, 0);
    ART.pic[k] = { key: k, line, sil, w: a.w, h: a.h };
  }
  ART.ready = true;
}
function picArt(key) {
  if (ART.pic[key]) return ART.pic[key];
  if (key.startsWith('thing:')) {
    const raw = thingCanvas(key.slice(6), 10), sil = canvas(raw.width, raw.height), s = sil.getContext('2d');
    s.drawImage(raw, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, raw.width, raw.height);
    // crop to the drawing
    const d = s.getImageData(0, 0, raw.width, raw.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let y = 0; y < raw.height; y++) for (let x = 0; x < raw.width; x++) if (d[(y * raw.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    const p = 6, w = x1 - x0 + 1 + p * 2, h = y1 - y0 + 1 + p * 2, line = canvas(w, h), s2 = canvas(w, h);
    line.getContext('2d').drawImage(toLine(raw), -x0 + p, -y0 + p); s2.getContext('2d').drawImage(sil, -x0 + p, -y0 + p);
    return ART.pic[key] = { key, line, sil: s2, w, h };
  }
  return null;
}
/* the paper piece around a picture: silhouette grown by m px */
function paperOf(a, m = 8) {
  const k = 'paper' + m; if (a[k]) return a[k];
  const c = canvas(a.w + m * 2, a.h + m * 2), x = c.getContext('2d');
  for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; x.drawImage(a.sil, m + Math.cos(t) * m, m + Math.sin(t) * m); }
  x.drawImage(a.sil, m, m); return a[k] = c;
}

/* ---------- colour areas ---------- */
/* read pixels through a one-time canvas (keeps the browser happy and fast) */
function readPixels(cv) { const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, t.width, t.height).data; }
/* labels: 0 = cannot paint, 1 = black line, 2.. = an area inside the lines */
function makeLabels(line, mask) {
  const w = line.width, h = line.height, ld = readPixels(line);
  const md = mask ? readPixels(mask) : null;
  const lab = new Int32Array(w * h), N = w * h;
  for (let i = 0; i < N; i++) { if (md && md[i * 4 + 3] < 128) lab[i] = 0; else lab[i] = ld[i * 4 + 3] > 110 ? 1 : -1; }
  let id = 2; const q = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    if (lab[i] !== -1) continue;
    let qh = 0, qt = 0; q[qt++] = i; lab[i] = id;
    while (qh < qt) {
      const p = q[qh++], x = p % w;
      if (x > 0 && lab[p - 1] === -1) { lab[p - 1] = id; q[qt++] = p - 1; }
      if (x < w - 1 && lab[p + 1] === -1) { lab[p + 1] = id; q[qt++] = p + 1; }
      if (p >= w && lab[p - w] === -1) { lab[p - w] = id; q[qt++] = p - w; }
      if (p < N - w && lab[p + w] === -1) { lab[p + w] = id; q[qt++] = p + w; }
    }
    id++;
  }
  return { lab, w, h, n: id };
}
function regionAt(L, x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= L.w || y >= L.h) return 0; let v = L.lab[y * L.w + x]; if (v !== 1) return v; for (let r = 1; r <= 4; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < L.w && yy < L.h) { const u = L.lab[yy * L.w + xx]; if (u >= 2) return u; } } return 1; }
function regionMask(L, id) {
  const { w, h, lab } = L, c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  for (let i = 0; i < lab.length; i++) if (lab[i] === id) d[i * 4 + 3] = 255;
  for (let i = 0; i < lab.length; i++) if (lab[i] === 1) { const px = i % w; for (const o of [1, -1, w, -w, 2, -2, 2 * w, -2 * w]) { const j = i + o; if (j >= 0 && j < lab.length && lab[j] === id && Math.abs((j % w) - px) <= 2) { d[i * 4 + 3] = 255; break; } } }
  x.putImageData(im, 0, 0); return c;
}

/* ---------- crayon, coloured pencil and marker textures ---------- */
const GRAIN = {}, PAT = {};
function grain(kind) {
  if (GRAIN[kind]) return GRAIN[kind];
  const S = 128, c = canvas(S, S), x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data;
  for (let i = 0; i < S * S; i++) {
    const px = i % S, py = (i / S) | 0; let a;
    if (kind === 'crayon') { const streak = Math.sin(py * 1.9 + Math.sin(px * 0.21) * 2.2) * 0.5 + 0.5; a = Math.random() < 0.16 + streak * 0.12 ? 0.08 + Math.random() * 0.3 : 0.72 + Math.random() * 0.28; }
    else if (kind === 'pencil') { const hatch = Math.sin((px + py) * 1.3) * 0.5 + 0.5; a = Math.random() < 0.35 ? Math.random() * 0.2 : 0.32 + hatch * 0.35 + Math.random() * 0.2; }
    else a = 0.86 + Math.random() * 0.14;
    d[i * 4 + 3] = a * 255;
  }
  x.putImageData(im, 0, 0);
  const big = canvas(S * 2, S * 2), bx = big.getContext('2d'); bx.imageSmoothingEnabled = kind !== 'pencil'; bx.drawImage(c, 0, 0, S * 2, S * 2);
  return GRAIN[kind] = big;
}
function pattern(ctx, kind, hex) {
  const k = kind + hex;
  if (!PAT[k]) { const g = grain(kind), c = canvas(g.width, g.height), x = c.getContext('2d'); x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(g, 0, 0); PAT[k] = c; }
  return ctx.createPattern(PAT[k], 'repeat');
}
let paperPat = null;
function paperFill(ctx) { return ctx.createPattern(TEX.paperCanvas, 'repeat'); }

/* ---------- book colour layers ---------- */
function colLayer(book, kind, key, w, h) {
  book.col = book.col || { room: {}, inside: {}, pics: {}, cover: {} };
  const g = book.col[kind] || (book.col[kind] = {}); if (!g[key]) g[key] = canvas(w, h); return g[key];
}
const roomCol = (b, r) => colLayer(b, 'room', r, W0, H0);
const inCol = (b, r) => colLayer(b, 'inside', r, W0, H0);
const picCol = (b, k) => { const a = picArt(k); return colLayer(b, 'pics', k, a.w, a.h); };

/* the page under the flaps (room outside, insides in the holes) */
function renderBase(book, r, { colour = true, shade = true, target = null, scale = 1 } = {}) {
  const R = ART.room[r], c = target || canvas(W0 * scale, H0 * scale), x = c.getContext('2d');
  x.save(); x.scale(scale, scale);
  if (colour) {
    x.drawImage(roomCol(book, r), 0, 0);
    x.save(); polyPath(x, spotList(r).flatMap(s => s.hole)); x.clip(); x.clearRect(0, 0, W0, H0);
    x.drawImage(inCol(book, r), 0, 0);
    x.restore();
  }
  if (shade) { x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.1; x.drawImage(R.holes, 0, 0); x.restore(); }
  x.drawImage(R.inLine, 0, 0); x.restore();
  return c;
}
/* the room as one picture with every flap closed */
function renderRoom(book, r, { colour = true, scale = 1, target = null } = {}) {
  const c = target || canvas(W0 * scale, H0 * scale), x = c.getContext('2d'); x.save(); x.scale(scale, scale);
  if (colour) x.drawImage(roomCol(book, r), 0, 0); x.drawImage(ART.room[r].line, 0, 0); x.restore(); return c;
}
/* one flap: the part of the room picture inside the leaf outline, on paper */
function leafCanvas(book, r, leaf, { colour = true, scale = 1, back = false } = {}) {
  const [bx, by, bw, bh] = leaf.box, c = canvas(bw * scale, bh * scale), x = c.getContext('2d');
  x.save(); x.scale(scale, scale);
  if (back) { // the back of the paper is a mirror of the front shape
    const m = leaf.poly.map(([px, py]) => leaf.hinge === 'left' || leaf.hinge === 'right' ? [bx + bw - (px - bx), py] : [px, by + bh - (py - by)]);
    polyPath(x, [m], -bx, -by); x.fillStyle = '#f4ead6'; x.fill(); x.fillStyle = paperFill(x); x.globalAlpha = 0.7; x.fill(); x.globalAlpha = 1;
    x.lineWidth = 3; x.strokeStyle = 'rgba(90,70,40,.35)'; x.stroke();
  } else {
    polyPath(x, [leaf.poly], -bx, -by); x.clip();
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, bw, bh); x.fillStyle = paperFill(x); x.fillRect(0, 0, bw, bh);
    if (colour) x.drawImage(roomCol(book, r), bx, by, bw, bh, 0, 0, bw, bh);
    x.drawImage(ART.room[r].line, bx, by, bw, bh, 0, 0, bw, bh);
  }
  x.restore(); return c;
}
/* a hidden picture with its colours, on a paper piece (margin m) */
function picCanvas(book, key, { colour = true, scale = 1, m = 8, paper = true } = {}) {
  const a = picArt(key), c = canvas((a.w + m * 2) * scale, (a.h + m * 2) * scale), x = c.getContext('2d');
  x.save(); x.scale(scale, scale);
  if (paper) { const p = paperOf(a, m); x.drawImage(p, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = paperFill(x); x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
  if (colour && book) { const col = picCol(book, key), t = canvas(a.w, a.h), tx = t.getContext('2d'); tx.drawImage(col, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(a.sil, 0, 0); x.drawImage(t, m, m); }
  x.drawImage(a.line, m, m); x.restore(); return c;
}
/* fit a picture (w,h) in a box [x,y,w,h]: bottom-centred, never larger than the box */
function fitBox(w, h, box, pad = 0.06) {
  const bw = box[2] * (1 - pad * 2), bh = box[3] * (1 - pad); const s = Math.min(bw / w, bh / h);
  return { x: box[0] + (box[2] - w * s) / 2, y: box[1] + box[3] - h * s - box[3] * 0.02, w: w * s, h: h * s, s };
}

/* outline of a silhouette (Moore neighbour tracing) for printed cut lines */
function traceOutline(cv) {
  const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 127;
  let sx = -1, sy = -1; for (let y = 0; y < h && sx < 0; y++) for (let x = 0; x < w; x++) if (on(x, y)) { sx = x; sy = y; break; }
  if (sx < 0) return [];
  const N = [[-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1]];
  const out = [[sx, sy]]; let cx = sx, cy = sy, dir = 0, guard = 0;
  do {
    let found = false;
    for (let k = 0; k < 8; k++) { const nd = (dir + 6 + k) % 8, nx = cx + N[nd][0], ny = cy + N[nd][1]; if (on(nx, ny)) { cx = nx; cy = ny; dir = nd; found = true; break; } }
    if (!found) break; out.push([cx, cy]);
  } while ((cx !== sx || cy !== sy) && ++guard < w * h);
  return rdp(out, 1.2);
}
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]]; let mx = 0, mi = 0;
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, dd = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / L; if (dd > mx) { mx = dd; mi = i; } }
  if (mx > eps) return rdp(pts.slice(0, mi + 1), eps).slice(0, -1).concat(rdp(pts.slice(mi), eps));
  return [a, b];
}
