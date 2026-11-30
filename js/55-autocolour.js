'use strict';
/* Auto color: fills every area inside the lines with crayon colours from a random colour set.
   Big areas (walls, floors) get soft colours, small details take the colour of the area around them. */
const SCHEMES = {
  'Minimal': { light: ['#FAF7F2', '#F2EEE8', '#ECE7DF', '#F7F4EF'], main: ['#E3DBCF', '#CFC4B5', '#B8AC9C', '#FFFFFF', '#9E958A', '#D9C7AE', '#EFE9E0'] },
  'Black & Gray': { light: ['#F2F2F2', '#E4E4E4', '#EBEBEB', '#F7F7F7'], main: ['#2F2F2F', '#555555', '#7D7D7D', '#A6A6A6', '#C8C8C8', '#3F3F3F', '#909090'] },
  'Green Leaf': { light: ['#EEF6E6', '#E3F0DA', '#F2F7EC', '#E8F1E3'], main: ['#2E6B3A', '#4E9F4A', '#7DBB5C', '#A7CF4A', '#C9E3A1', '#3E7F67', '#8BAF7A'] },
  'Pastel Dream': { light: ['#FDF1F5', '#EFF4FD', '#F4F0FB', '#FFF8E8'], main: ['#F7C6D9', '#C8DDF6', '#D8C9F0', '#C9EBD9', '#FFE7A8', '#FAD4C0', '#B9E3E8'] },
  'Ocean Blue': { light: ['#E6F2FA', '#DDEEF4', '#EEF6FB', '#E2F1EE'], main: ['#1F4E8C', '#3C74C9', '#7CC3EC', '#2A9D8F', '#9ED9E0', '#5A8FB8', '#F3E2B3'] },
  'Sunset': { light: ['#FFF0E3', '#FDE7E4', '#FFF5DC', '#F9E8EE'], main: ['#F58A1F', '#E4572E', '#F7C948', '#D9466F', '#8E4C9E', '#F8B68A', '#B5463A'] },
  'Rainbow Bright': { light: ['#FFF7E0', '#EAF6FF', '#F1FBEA', '#FFEDE6'], main: ['#E03A2F', '#F58A1F', '#F7D23E', '#4E9F4A', '#3C74C9', '#7C4DA8', '#F28BB0'] },
  'Café Brown': { light: ['#F6EDE2', '#EFE3D3', '#FAF3EA', '#F1E6DA'], main: ['#5A3A22', '#8B5A34', '#B07D52', '#C99A6B', '#E2C7A4', '#7A5C47', '#D8B48C'] },
  'Navy & Gold': { light: ['#F4F1E8', '#EDEFF5', '#F8F4E6', '#EEEAF0'], main: ['#1E2E5A', '#2B3F7A', '#C9A227', '#E3C65A', '#FFFFFF', '#4F6496', '#B08A1E'] },
  'Retro Pop': { light: ['#FFF3D9', '#EAF5F2', '#FDE9DC', '#F7F0DE'], main: ['#E9A31B', '#2A9D8F', '#E4572E', '#264653', '#F4A261', '#8AB17D', '#E76F51'] }
};
const hexToRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/* paint all areas of one surface into the canvas `col` */
function autoPaint(L, col, scheme, { bigShare = 0.035, keepOld = false, fixed = null } = {}) {
  const { lab, w, h } = L, N = lab.length, area = new Int32Array(L.n + 1), first = new Int32Array(L.n + 1).fill(-1);
  let total = 0;
  for (let i = 0; i < N; i++) { const v = lab[i]; if (v >= 2) { area[v]++; total++; if (first[v] < 0) first[v] = i; } }
  const S = fixed ? { light: fixed, main: fixed } : SCHEMES[scheme], colOf = new Array(L.n + 1).fill(null);
  if (fixed) bigShare = 2;
  const lights = fixed ? fixed : shuffle(S.light), mains = fixed ? fixed : shuffle(S.main); let li = 0, mi = 0, lastMain = null;
  const ids = []; for (let v = 2; v < L.n; v++) if (area[v]) ids.push(v);
  ids.sort((a, b) => area[b] - area[a]);
  const tiny = Math.max(40, total * 0.0006);
  // big and medium areas first
  ids.forEach(v => {
    if (area[v] < tiny) return;
    if (area[v] > total * bigShare) colOf[v] = lights[li++ % lights.length];
    else if (fixed) colOf[v] = mains[mi++ % mains.length];
    else { let c; do { c = mains[mi++ % mains.length]; } while (c === lastMain && mains.length > 1); colOf[v] = lastMain = c; }
  });
  // small details: walk left (then right) across the black line to the area around them
  const around = (v, dir) => { let i = first[v]; const y = (i / w) | 0; for (let k = 1; k < 40; k++) { const x = (i % w) + dir * k; if (x < 0 || x >= w) return null; const u = lab[y * w + x]; if (u >= 2 && u !== v) return u; } return null; };
  ids.forEach(v => { if (colOf[v]) return; const u = around(v, -1) || around(v, 1); colOf[v] = u && colOf[u] ? colOf[u] : pick(S.light); });
  // crayon grain
  const g = grain('crayon'), GW = g.width, gd = g._px || (g._px = readPixels(g));
  const x = col.getContext('2d'), im = x.createImageData(w, h), d = im.data, rgb = {};
  for (let i = 0; i < N; i++) {
    let v = lab[i];
    if (v === 1) { for (const o of [1, -1, w, -w, 2, -2]) { const u = lab[i + o]; if (u >= 2) { v = u; break; } } } // under the line
    if (v < 2 || !colOf[v]) continue;
    const c = rgb[colOf[v]] || (rgb[colOf[v]] = hexToRgb(colOf[v])), px = i % w, py = (i / w) | 0, ga = gd[((py % GW) * GW + (px % GW)) * 4 + 3] / 255;
    d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = (0.62 + ga * 0.38) * 255;
  }
  if (keepOld) { const t = canvas(w, h); t.getContext('2d').putImageData(im, 0, 0); x.drawImage(t, 0, 0); }
  else { x.clearRect(0, 0, w, h); x.putImageData(im, 0, 0); }
}
const roomLabels = r => ART.room[r].labR || (ART.room[r].labR = makeLabels(ART.room[r].line));
const insideLabels = r => ART.room[r].labI || (ART.room[r].labI = makeLabels(ART.room[r].inLine, ART.room[r].holes));
const picLabels = k => { const a = picArt(k); return a.lab || (a.lab = makeLabels(a.line, a.sil)); };
const BRIGHT = ['Rainbow Bright', 'Sunset', 'Retro Pop'];
const pickScheme = (not) => pick(BRIGHT.filter(k => k !== not));

/* colour one page of a book: the room, the insides and its pictures */
function autoColourPage(book, p, scheme) {
  autoPaint(roomLabels(p.room), roomCol(book, p.room), scheme);
  autoPaint(insideLabels(p.room), inCol(book, p.room), scheme, { bigShare: 0.5 });
  const keys = new Set(Object.keys(p.under).flatMap(sid => underPics(book, p, sid)));
  if (book.type === 'A') { keys.add(FRIENDS[book.friend].happy); keys.add('pet_bed'); }
  keys.forEach(k => autoPaint(picLabels(k), picCol(book, k), scheme, { bigShare: 0.9 }));
}
/* snapshots so one Undo brings the old colours back */
function snapPage(book, pages) {
  const list = [];
  pages.forEach(p => {
    const cols = [roomCol(book, p.room), inCol(book, p.room)].concat([...new Set(Object.keys(p.under).flatMap(sid => underPics(book, p, sid)))].map(k => picCol(book, k)));
    cols.forEach(c => { const s = canvas(c.width, c.height); s.getContext('2d').drawImage(c, 0, 0); list.push({ col: c, snap: s }); });
  });
  return list;
}
let lastScheme = null;
async function autoColour(all, chosen) {
  const pages = all ? BOOK.pages : [BOOK.pages[M.page]];
  CS.undo.push(snapPage(BOOK, pages)); if (CS.undo.length > 14) CS.undo.shift();
  const scheme = lastScheme = chosen || pickScheme(lastScheme);
  hint(`${scheme} colors!`, 'good');
  for (const p of pages) { autoColourPage(BOOK, p, scheme); SFX.fill(); await sleep(60); }
  SFX.star(); if (M.step === 'colour') drawColourStage();
}
