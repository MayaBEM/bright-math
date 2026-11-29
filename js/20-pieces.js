'use strict';
/* Piece assets (line art, region maps, cut paths), crayon textures, and canvas renderers. */
const ASSETS = {};
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

async function loadCraft(key) {
  if (ASSETS[key]) return ASSETS[key];
  const data = CRAFT_DATA[key];
  const pieces = await Promise.all(data.pieces.map(async p => {
    const [line, mapImg] = await Promise.all([loadImg(p.line), loadImg(p.map)]);
    const mc = canvas(p.w, p.h), mx = mc.getContext('2d', { willReadFrequently: true });
    mx.drawImage(mapImg, 0, 0);
    const id = mx.getImageData(0, 0, p.w, p.h).data, labels = new Uint8Array(p.w * p.h);
    for (let i = 0; i < labels.length; i++) labels[i] = id[i * 4];
    const a = { def: p, id: p.id, name: p.name, w: p.w, h: p.h, line, labels, path: p.path, regions: p.regions, col: p.col, masks: {} };
    a.paperMask = maskCanvas(a, l => l > 0);
    a.poly = 'polygon(' + p.path.map(q => `${q[0]}px ${q[1]}px`).join(',') + ')';
    a.path2d = new Path2D('M' + p.path.map(q => q.join(' ')).join('L') + 'Z');
    return a;
  }));
  const byId = {}; pieces.forEach(p => byId[p.id] = p);
  ASSETS[key] = { key, cfg: CRAFT_CFG[key], data, pieces, byId };
  return ASSETS[key];
}
/* mask canvas: opaque where test(label) is true. Region masks grow 2px into the black line so no white gap shows. */
function maskCanvas(a, test, grow = 0) {
  const c = canvas(a.w, a.h), x = c.getContext('2d'), im = x.createImageData(a.w, a.h), d = im.data, L = a.labels, W = a.w;
  for (let i = 0; i < L.length; i++) if (test(L[i])) d[i * 4 + 3] = 255;
  if (grow) {
    for (let g = 0; g < grow; g++) {
      const add = [];
      for (let i = 0; i < L.length; i++) if (!d[i * 4 + 3] && L[i] === 2) {
        if ((i % W > 0 && d[(i - 1) * 4 + 3] === 255) || (i % W < W - 1 && d[(i + 1) * 4 + 3] === 255) || d[(i - W) * 4 + 3] === 255 || d[(i + W) * 4 + 3] === 255) add.push(i);
      }
      add.forEach(i => d[i * 4 + 3] = 255);
    }
  }
  x.putImageData(im, 0, 0); return c;
}
function regionMask(a, rid) {
  if (!a.masks[rid]) a.masks[rid] = rid === 1 ? maskCanvas(a, l => l === 1) : maskCanvas(a, l => l === rid, 3);
  return a.masks[rid];
}
const labelAt = (a, x, y) => { x = Math.floor(x); y = Math.floor(y); return (x < 0 || y < 0 || x >= a.w || y >= a.h) ? 0 : a.labels[y * a.w + x]; };
/* the colour area under a point; on a black line, the nearest area */
function regionAt(a, x, y) {
  const l = labelAt(a, x, y); if (l !== 2) return l;
  for (let r = 1; r <= 8; r++) for (let k = 0; k < 16; k++) { const t = k / 16 * 6.283, v = labelAt(a, x + Math.cos(t) * r, y + Math.sin(t) * r); if (v >= 3) return v; }
  return 2;
}

/* ---------- crayon, pencil and marker textures (paper tooth shows through) ---------- */
const GRAIN = {};
function grain(kind) {
  if (GRAIN[kind]) return GRAIN[kind];
  const S = 128, c = canvas(S, S), x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data;
  for (let i = 0; i < S * S; i++) {
    const px = i % S, py = (i / S) | 0; let a;
    if (kind === 'crayon') {
      const streak = Math.sin(py * 1.9 + Math.sin(px * 0.21) * 2.2) * 0.5 + 0.5;
      a = Math.random() < 0.16 + streak * 0.12 ? 0.08 + Math.random() * 0.3 : 0.72 + Math.random() * 0.28;
    } else if (kind === 'pencil') {
      const hatch = Math.sin((px + py) * 1.3) * 0.5 + 0.5;
      a = Math.random() < 0.35 ? Math.random() * 0.2 : 0.32 + hatch * 0.35 + Math.random() * 0.2;
    } else a = 0.86 + Math.random() * 0.14;
    d[i * 4 + 3] = a * 255;
  }
  x.putImageData(im, 0, 0);
  const big = canvas(S * 2, S * 2), bx = big.getContext('2d'); bx.imageSmoothingEnabled = kind !== 'pencil'; bx.drawImage(c, 0, 0, S * 2, S * 2);
  return GRAIN[kind] = big;
}
const PAT = {};
function pattern(ctx, kind, hex) {
  const k = kind + hex;
  if (!PAT[k]) { const g = grain(kind), c = canvas(g.width, g.height), x = c.getContext('2d'); x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(g, 0, 0); PAT[k] = c; }
  return ctx.createPattern(PAT[k], 'repeat');
}

/* Colour every area of a piece (example colours, or a colour-by-code answer) with crayon texture */
function paintRegions(a, colourOf, target) {
  const c = target || canvas(a.w, a.h), x = c.getContext('2d');
  const g = grain('crayon'), gx = g.getContext('2d').getImageData(0, 0, g.width, g.height).data, GW = g.width;
  const im = x.createImageData(a.w, a.h), d = im.data, L = a.labels, W = a.w;
  const rgb = {};
  for (let i = 0; i < L.length; i++) {
    let l = L[i];
    if (l === 2) { // under the line: borrow the colour of a near area
      const px = i % W, py = (i / W) | 0;
      for (let r = 1; r <= 3 && l === 2; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const v = labelAt(a, px + dx, py + dy); if (v >= 3) { l = v; break; } }
    }
    if (l < 3) continue;
    const name = colourOf(l); if (!name || name === 'white') continue;
    const h = rgb[name] || (rgb[name] = hexRgb(PAL[name]));
    const px = i % W, py = (i / W) | 0, ga = gx[((py % GW) * GW + (px % GW)) * 4 + 3] / 255;
    const alpha = 0.55 + ga * 0.45;
    d[i * 4] = h[0]; d[i * 4 + 1] = h[1]; d[i * 4 + 2] = h[2]; d[i * 4 + 3] = alpha * 255;
  }
  x.putImageData(im, 0, 0); return c;
}
const EXAMPLE = {};
function exampleCanvas(craft, a) { const k = craft + a.id; return EXAMPLE[k] || (EXAMPLE[k] = paintRegions(a, l => a.col[l])); }

/* ---------- drawing pieces onto a 2D canvas (thumbnails, PNG, print) ---------- */
function drawPiece(x, a, colour, pl, o = {}) {
  x.save();
  x.translate(pl.x, pl.y); if (pl.rot) x.rotate(pl.rot * Math.PI / 180); const sc = pl.scale || 1; x.scale((pl.flip ? -1 : 1) * sc, sc); x.translate(-a.w / 2, -a.h / 2);
  if (o.shadow) {
    x.save(); x.shadowColor = 'rgba(40,25,10,.32)'; x.shadowBlur = o.shadow; x.shadowOffsetY = o.shadow * 0.45; x.fillStyle = '#e9dfcd'; x.fill(a.path2d); x.restore();
    x.save(); x.translate(0, 2.5); x.fillStyle = '#d8ccb6'; x.fill(a.path2d); x.restore();
  }
  x.save(); x.clip(a.path2d);
  x.fillStyle = o.paper || '#fffdf8'; x.fillRect(0, 0, a.w, a.h);
  if (colour) x.drawImage(colour, 0, 0, a.w, a.h);
  if (o.fade) { x.fillStyle = `rgba(255,253,248,${o.fade})`; x.fillRect(0, 0, a.w, a.h); }
  x.drawImage(a.line, 0, 0, a.w, a.h);
  x.restore();
  if (o.cut) { x.setLineDash(o.cut.dash); x.lineWidth = o.cut.width; x.strokeStyle = o.cut.color || '#333'; x.stroke(a.path2d); x.setLineDash([]); }
  x.restore();
}
/* bounding box of placed pieces */
function placedBounds(assets, list) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  list.forEach(({ a, pl }) => {
    const r = (pl.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)), sc = pl.scale || 1;
    const hw = (a.w * c + a.h * s) / 2 * sc, hh = (a.w * s + a.h * c) / 2 * sc;
    x0 = Math.min(x0, pl.x - hw); y0 = Math.min(y0, pl.y - hh); x1 = Math.max(x1, pl.x + hw); y1 = Math.max(y1, pl.y + hh);
  });
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}
const targetOf = a => ({ x: a.def.x, y: a.def.y, rot: a.def.rot, flip: a.def.flip, z: a.def.z });
/* Render a whole craft into a canvas of the given size. colourOf(a) returns a colour canvas or null. */
function renderCraft(craft, size, colourOf, o = {}) {
  const C = ASSETS[craft];
  const list = (o.list || C.pieces.map(a => ({ a, pl: targetOf(a) }))).slice().sort((p, q) => (p.pl.z || 0) - (q.pl.z || 0));
  const b = placedBounds(C, list); const pad = o.pad == null ? 24 : o.pad;
  const s = Math.min((size.w - pad * 2) / b.w, (size.h - pad * 2) / b.h);
  const c = o.canvas || canvas(size.w, size.h), x = c.getContext('2d');
  if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, c.width, c.height); }
  x.save(); x.translate(size.w / 2, size.h / 2); x.scale(s, s); x.translate(-(b.x0 + b.w / 2), -(b.y0 + b.h / 2));
  list.forEach(({ a, pl, fade }) => drawPiece(x, a, colourOf(a), pl, { shadow: o.shadow === 0 ? 0 : (o.shadow || 10), fade }));
  x.restore();
  return c;
}
