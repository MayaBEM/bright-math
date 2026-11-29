'use strict';
/* Word-bank and CVC pictures, drawn in code with soft shading (gradients, highlights, ground shadows)
   so they look like real little objects. Each picture is a function of a gradient helper g. */
let PICN = 0;
function makeG() {
  const u = 'pg' + (++PICN) + '_'; let n = 0; const defs = [];
  const id = () => u + (n++);
  const stops = cs => cs.map((c, i) => `<stop offset="${cs.length === 1 ? 0 : i / (cs.length - 1)}" stop-color="${c}"/>`).join('');
  return {
    defs,
    r: (...cs) => { const i = id(); defs.push(`<radialGradient id="${i}" cx=".36" cy=".3" r=".78">${stops(cs)}</radialGradient>`); return `url(#${i})`; },
    l: (...cs) => { const i = id(); defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1">${stops(cs)}</linearGradient>`); return `url(#${i})`; },
    h: (...cs) => { const i = id(); defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0">${stops(cs)}</linearGradient>`); return `url(#${i})`; },
    shade: () => { const i = id(); defs.push(`<radialGradient id="${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>`); return `url(#${i})`; }
  };
}
const SH = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${(rx * .17).toFixed(1)}" fill="#2a2118" opacity=".16" stroke="none"/>`;
const HL = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="#fff" opacity=".75" stroke="none"/>`;
const EYE = (x, y, r = 2.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .34}" fill="#fff" stroke="none"/>`;
const RED = g => g.r('#ff7a7a', '#D62839', '#8e1424'), GOLD = g => g.r('#fff1a8', '#f2c230', '#b98a0d');
const BROWN = g => g.r('#dba46a', '#b5773b', '#7d4c1f');
const SKIN = (g, k) => [g.r('#fde6d2', '#f3cba8', '#d9a47c'), g.r('#d9a07a', '#b07850', '#7a4a30'), g.r('#a0714f', '#7a5034', '#4f3220')][k];

function dogFace(g, fur, ear, patch) {
  return `${SH(32, 60, 17)}<path d="M17 20 c-9 1 -11 18 -6 26 c3 3 7 0 8 -4 c1 -6 1 -14 -2 -22z" fill="${ear}"/><path d="M47 20 c9 1 11 18 6 26 c-3 3 -7 0 -8 -4 c-1 -6 -1 -14 2 -22z" fill="${ear}"/>
  <ellipse cx="32" cy="33" rx="16.5" ry="16" fill="${fur}"/>${patch ? `<path d="M34 22 c5 -3 11 0 11 6 c0 4 -4 6 -8 5 c-3 -1 -5 -6 -3 -11z" fill="${patch}" stroke="none"/>` : ''}
  <ellipse cx="32" cy="41" rx="9" ry="7" fill="#f8e7cf"/>${EYE(25.5, 30, 2.6)}${EYE(38.5, 30, 2.6)}
  <ellipse cx="32" cy="37.5" rx="4" ry="3" fill="${INK}"/>${HL(30.8, 36.6, 1.3, .8)}<path d="M32 40.5 v2.5 M27.5 43 q4.5 3.5 9 0" fill="none" stroke-width="1.6"/><path d="M30 45 q2 6 4 0z" fill="#ef7f9c" stroke-width="1.4"/>
  <path d="M18.5 47 q13.5 7 27 0" fill="none" stroke="${INK}" stroke-width="4.2"/><path d="M18.5 47 q13.5 7 27 0" fill="none" stroke="#D62839" stroke-width="2.6"/><circle cx="32" cy="52.5" r="2.6" fill="${GOLD(g)}" stroke-width="1.3"/>`;
}
function starPts(cx, cy, R, r, n = 5) {
  const out = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R; out.push([cx + d * Math.cos(a), cy + d * Math.sin(a)]); }
  return out;
}
function starSVG(cx, cy, R, r, sw = 2) {
  const p = starPts(cx, cy, R, r), f = v => v.toFixed(1); let s = '';
  for (let i = 0; i < 10; i += 2) {
    const o = p[i], a = p[(i + 9) % 10], b = p[i + 1];
    s += `<path d="M${cx} ${cy} L${f(a[0])} ${f(a[1])} L${f(o[0])} ${f(o[1])}z" fill="#ffe27a" stroke="none"/><path d="M${cx} ${cy} L${f(o[0])} ${f(o[1])} L${f(b[0])} ${f(b[1])}z" fill="#e7ad1c" stroke="none"/>`;
  }
  return s + `<path d="M${p.map(q => f(q[0]) + ' ' + f(q[1])).join(' L')}z" fill="none" stroke-width="${sw}"/>`;
}

const PIC2 = {
  teddy: g => { const f = BROWN(g); return `${SH(32, 60, 18)}<circle cx="17" cy="14" r="7" fill="${f}"/><circle cx="17" cy="14" r="3.6" fill="#ecc095" stroke="none"/><circle cx="47" cy="14" r="7" fill="${f}"/><circle cx="47" cy="14" r="3.6" fill="#ecc095" stroke="none"/>
    <ellipse cx="22" cy="54" rx="7" ry="5.5" fill="${f}"/><ellipse cx="42" cy="54" rx="7" ry="5.5" fill="${f}"/><ellipse cx="22" cy="55" rx="3.6" ry="2.8" fill="#ecc095" stroke="none"/><ellipse cx="42" cy="55" rx="3.6" ry="2.8" fill="#ecc095" stroke="none"/>
    <ellipse cx="32" cy="44" rx="13" ry="12" fill="${f}"/><ellipse cx="32" cy="46" rx="7.5" ry="7" fill="#ecc095" stroke="none"/>
    <ellipse cx="18.5" cy="41" rx="4.8" ry="7.5" transform="rotate(32 18.5 41)" fill="${f}"/><ellipse cx="45.5" cy="41" rx="4.8" ry="7.5" transform="rotate(-32 45.5 41)" fill="${f}"/>
    <circle cx="32" cy="23" r="13" fill="${f}"/><ellipse cx="32" cy="28.5" rx="6.5" ry="5" fill="#f3d2ae"/>${EYE(26.5, 20.5, 2.1)}${EYE(37.5, 20.5, 2.1)}
    <ellipse cx="32" cy="26.6" rx="2.7" ry="2" fill="${INK}"/><path d="M32 28.5 v1.8 M29.6 31 q2.4 1.8 4.8 0" fill="none" stroke-width="1.4"/>
    <path d="M32 36 l-6.5 -3.8 v7.6z M32 36 l6.5 -3.8 v7.6z" fill="${RED(g)}" stroke-width="1.6"/><circle cx="32" cy="36" r="2" fill="#a51d2c" stroke-width="1.4"/>`; },
  bike: g => { const wheel = x => `<circle cx="${x}" cy="42" r="11" fill="none" stroke="${INK}" stroke-width="3.6"/><circle cx="${x}" cy="42" r="8.6" fill="none" stroke="#8d969d" stroke-width="1"/><path d="M${x - 8.6} 42 h17.2 M${x} 33.4 v17.2 M${x - 6.1} 35.9 l12.2 12.2 M${x + 6.1} 35.9 l-12.2 12.2" stroke="#b8c0c6" stroke-width=".8"/><circle cx="${x}" cy="42" r="2" fill="#d9dfe3" stroke-width="1.2"/>`;
    const fr = 'M15 42 L30 42 L26 25 Z M26 25 L44.5 24 L30 42 M44.5 24 L49 42';
    return `${SH(32, 56, 27)}${wheel(15)}${wheel(49)}<path d="${fr}" fill="none" stroke="${INK}" stroke-width="5.4"/><path d="${fr}" fill="none" stroke="#D62839" stroke-width="3.2"/><path d="M27 26.5 L43 25.6" stroke="#ff8c8c" stroke-width="1"/>
    <path d="M26 25 l-.7 -3" stroke-width="2.2"/><path d="M20.5 21 h9.5 c1.4 0 1.4 2.4 0 2.6 h-8.5z" fill="${g.l('#555', '#1a1a1a')}" stroke-width="1.4"/>
    <path d="M44.5 24 l-1.5 -6 h6" fill="none" stroke-width="2.4"/><path d="M48 18 h3" stroke="#333" stroke-width="3.4"/>
    <circle cx="30" cy="42" r="3.8" fill="${g.r('#f4f6f8', '#c9d0d5', '#8d969d')}" stroke-width="1.4"/><path d="M30 42 l3 5 h3" fill="none" stroke-width="1.8"/>`; },
  ball: g => `${SH(32, 58, 18)}<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M32 10 A22 22 0 0 0 32 54 C21 44 21 20 32 10z" fill="#D62839" stroke-width="1.6"/><path d="M32 10 A22 22 0 0 1 32 54 C43 44 43 20 32 10z" fill="#2861B8" stroke-width="1.6"/><path d="M32 10 C27.5 22 27.5 42 32 54 C36.5 42 36.5 22 32 10z" fill="#F7C934" stroke-width="1.6"/><ellipse cx="32" cy="11.5" rx="3.6" ry="2" fill="#fff" stroke-width="1.4"/><circle cx="32" cy="32" r="22" fill="${g.shade()}" stroke="none"/><circle cx="32" cy="32" r="22" fill="none" stroke-width="2.2"/>${HL(23, 21, 4.5, 2.6, -40)}`,
  book: g => { const pg = g.l('#ffffff', '#ece5d3'); return `${SH(32, 57, 27)}<path d="M5 18 L32 23 L59 18 V51 L32 56 L5 51z" fill="${g.l('#3c7fd6', '#1d4f99')}"/>
    <path d="M7 14 C16 11 26 12 32 18 V52 C26 47 16 46 7 48z" fill="${pg}"/><path d="M57 14 C48 11 38 12 32 18 V52 C38 47 48 46 57 48z" fill="${pg}"/>
    <path d="M28 16 C30 16.8 31 17.4 32 18 V52 C31 51 30 50.2 28 49.6z" fill="#000" opacity=".1" stroke="none"/>
    <path d="M11 21.5 c6 -1.4 11 -1 16 1.4 M11 26.5 c6 -1.4 11 -1 16 1.4 M11 31.5 c6 -1.4 11 -1 16 1.4 M11 36.5 c6 -1.4 11 -1 16 1.4 M11 41.5 c5 -1.2 9 -.9 12 .8" fill="none" stroke="#a3abb2" stroke-width="1.3"/>
    <path d="M37 22.2 c5 -2.4 10 -2.8 15 -1.6 v12 c-5 -1.2 -10 -.8 -15 1.6z" fill="${g.l('#bfe6ff', '#7fc8ec')}" stroke-width="1.2"/><path d="M38 33 l5 -5 l3 3 l3 -4 l3 4 v1.6 c-5 -1.2 -10 -.8 -14 1.6z" fill="#2E9150" stroke="none"/><circle cx="48" cy="25" r="1.8" fill="#F7C934" stroke="none"/>
    <path d="M37 39 c5 -2.2 10 -2.6 15 -1.4 M37 43.5 c5 -2.2 10 -2.6 13 -1.8" fill="none" stroke="#a3abb2" stroke-width="1.3"/>
    <path d="M44 48 v11 l2.2 -2.2 l2.2 2.2 v-11.5" fill="${RED(g)}" stroke-width="1.2"/>`; },
  puppy: g => dogFace(g, g.r('#f3d4a6', '#dcae74', '#b4834b'), g.r('#b07a45', '#8A5528', '#5c3716'), '#b98551'),
  dog: g => dogFace(g, g.r('#ffffff', '#f2ece4', '#cfc3b3'), g.r('#3a2a1e', '#2a1d14', '#120b06'), '#6b4a2e'),
  robot: g => { const m = g.l('#f0f3f5', '#b5bdc3', '#7c858c'); return `${SH(32, 61, 17)}<path d="M32 12 v-5" stroke-width="2.2"/><circle cx="32" cy="6" r="3" fill="${RED(g)}" stroke-width="1.6"/>
    <rect x="11.5" y="19" width="5" height="10" fill="${m}" stroke-width="1.6"/><rect x="47.5" y="19" width="5" height="10" fill="${m}" stroke-width="1.6"/><rect x="16" y="12" width="32" height="24" fill="${m}"/>
    <rect x="20" y="16" width="24" height="13" fill="${g.l('#24506a', '#0f2a3a')}" stroke-width="1.6"/><circle cx="26" cy="22.5" r="3.2" fill="${g.r('#c8f4ff', '#56d0f5', '#1d8fb8')}" stroke-width="1.3"/><circle cx="38" cy="22.5" r="3.2" fill="${g.r('#c8f4ff', '#56d0f5', '#1d8fb8')}" stroke-width="1.3"/>
    <path d="M25 32.5 h14" stroke-width="2.2"/><path d="M28 31 v3 M32 31 v3 M36 31 v3" stroke-width="1.1"/><rect x="28" y="36" width="8" height="4" fill="#7c858c" stroke-width="1.4"/>
    <path d="M18 44 h-5 v8 M46 44 h5 v8" fill="none" stroke="${INK}" stroke-width="4"/><path d="M18 44 h-5 v8 M46 44 h5 v8" fill="none" stroke="#b5bdc3" stroke-width="2"/><circle cx="13" cy="54" r="2.3" fill="#9aa2a8" stroke-width="1.3"/><circle cx="51" cy="54" r="2.3" fill="#9aa2a8" stroke-width="1.3"/>
    <rect x="18" y="40" width="28" height="17" fill="${g.l('#8fdaf7', '#3a9ed0', '#1f6f9c')}"/><rect x="22" y="44" width="11" height="8" fill="#eef4f8" stroke-width="1.4"/><path d="M24 47 h7 M24 49.5 h5" stroke="#3a9ed0" stroke-width="1.2"/>
    <circle cx="38.5" cy="46" r="2" fill="${RED(g)}" stroke-width="1.2"/><circle cx="38.5" cy="51.5" r="2" fill="${GOLD(g)}" stroke-width="1.2"/><rect x="21" y="57" width="7" height="4" fill="#4b5359" stroke-width="1.4"/><rect x="36" y="57" width="7" height="4" fill="#4b5359" stroke-width="1.4"/>${HL(21, 15, 3, 1.2)}`; },
  kite: g => `<path d="M32 46 q-5 5 0 9 q5 4 0 8" fill="none" stroke-width="1.4"/><path d="M32 51.3 l-4.5 -2.6 v5.2z M32 51.3 l4.5 -2.6 v5.2z M32 59 l-4.5 -2.6 v5.2z M32 59 l4.5 -2.6 v5.2z" fill="#F294B4" stroke-width="1.1"/>
    <path d="M32 4 L14 26 L32 26z" fill="${g.l('#ff6b6b', '#c41f30')}" stroke="none"/><path d="M32 4 L50 26 L32 26z" fill="${g.l('#ffe27a', '#e7ad1c')}" stroke="none"/><path d="M14 26 L32 46 L32 26z" fill="${g.l('#4a86d9', '#1d4f99')}" stroke="none"/><path d="M50 26 L32 46 L32 26z" fill="${g.l('#4cc47a', '#1d6b39')}" stroke="none"/>
    <path d="M32 4 V46 M14 26 H50" stroke="#8A5528" stroke-width="1.6"/><path d="M32 4 L50 26 L32 46 L14 26z" fill="none" stroke-width="2.2"/>${HL(25, 15, 3.4, 1.4, -50)}`,
  train: g => `${SH(32, 57, 28)}<circle cx="16" cy="10" r="4" fill="#f1f4f6" stroke-width="1.4"/><circle cx="22" cy="6" r="3" fill="#f1f4f6" stroke-width="1.4"/><circle cx="10" cy="5" r="2.4" fill="#f1f4f6" stroke-width="1.4"/>
    <path d="M12.5 14 h9 l-1.8 4 v8 h-5.4 v-8z" fill="${g.h('#555', '#1f1f1f')}" stroke-width="1.6"/><rect x="8" y="26" width="30" height="16" fill="${g.l('#ff7a7a', '#D62839', '#8e1424')}"/><path d="M18 26 v16 M28 26 v16" stroke="#F7C934" stroke-width="2"/>
    <path d="M24.5 26 q0 -5 4 -5 q4 0 4 5z" fill="${GOLD(g)}" stroke-width="1.5"/><rect x="36" y="13" width="22" height="4" fill="${INK}"/><rect x="38" y="17" width="18" height="25" fill="${g.l('#5ad488', '#2E9150', '#1d6b39')}"/>
    <rect x="42" y="20" width="10" height="9" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.5"/><rect x="4" y="30" width="4" height="6" fill="${GOLD(g)}" stroke-width="1.4"/><rect x="6" y="42" width="52" height="4" fill="${INK}"/><path d="M8 42 l-5 8 h8z" fill="#9aa2a8" stroke-width="1.5"/>
    <circle cx="16" cy="49" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="30" cy="49" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="47" cy="47.5" r="8" fill="${g.r('#777', '#333', '#111')}"/><circle cx="16" cy="49" r="2" fill="#d9dfe3" stroke="none"/><circle cx="30" cy="49" r="2" fill="#d9dfe3" stroke="none"/><circle cx="47" cy="47.5" r="2.6" fill="#d9dfe3" stroke="none"/>
    <path d="M16 49 L47 47.5" stroke="#c9d0d5" stroke-width="2"/>${HL(14, 29, 4, 1)}`,
  car: g => `${SH(32, 52, 28)}<path d="M5 44 v-9 c0 -3 2 -4 5 -4.5 l8 -1.5 l7 -9 c1 -1 2 -2 4 -2 h12 c2 0 3 1 4 2 l6 9 l5 1 c2 .5 3 2 3 4 v10z" fill="${g.l('#ff7a7a', '#D62839', '#8e1424')}"/>
    <path d="M21 29 l5.5 -7 h6.5 v7z" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.5"/><path d="M36 22 h5 c1 0 1.5 .5 2 1 l4.5 6 h-11.5z" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.5"/>
    <path d="M34.5 30 v12 M30 33 h3" stroke-width="1.3"/><path d="M10 33 h44" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><rect x="55" y="34" width="3" height="3" fill="${GOLD(g)}" stroke-width="1.2"/><rect x="5" y="34" width="2.4" height="3" fill="#ffdd57" stroke-width="1.2"/>
    <circle cx="17" cy="44" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="47" cy="44" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="17" cy="44" r="2.6" fill="#d9dfe3" stroke-width="1"/><circle cx="47" cy="44" r="2.6" fill="#d9dfe3" stroke-width="1"/>`,
  van: g => `${SH(32, 52, 28)}<path d="M5 45 V18 c0 -2 1 -3 3 -3 h31 c2 0 3 .6 4 1.6 l12 12 c1 1 1.5 2 1.5 3.4 V45z" fill="${g.l('#8fdaf7', '#3a9ed0', '#1f6f9c')}"/>
    <path d="M40 19 l11 11 h-11z" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.5"/><rect x="10" y="20" width="11" height="9" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.5"/><rect x="24" y="20" width="12" height="9" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.5"/>
    <path d="M5 36 h51" stroke="#fff" stroke-width="2.4"/><path d="M38 31 v13" stroke-width="1.3"/><rect x="53" y="38" width="3" height="3" fill="${GOLD(g)}" stroke-width="1.1"/>
    <circle cx="16" cy="45" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="46" cy="45" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="16" cy="45" r="2.6" fill="#d9dfe3" stroke-width="1"/><circle cx="46" cy="45" r="2.6" fill="#d9dfe3" stroke-width="1"/>`,
  bus: g => `${SH(32, 52, 28)}<path d="M5 46 V16 c0 -2 1 -3 3 -3 h46 c2 0 3 1 3 3 v30z" fill="${g.l('#ffe27a', '#f2c230', '#c99410')}"/>
    ${[9, 20, 31].map(x => `<rect x="${x}" y="17" width="9" height="9" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.4"/>`).join('')}<rect x="42" y="17" width="11" height="24" fill="${g.l('#e6f6ff', '#7fc8ec')}" stroke-width="1.4"/><path d="M47.5 17 v24" stroke-width="1.2"/>
    <path d="M5 31 h37 M5 35 h37" stroke="${INK}" stroke-width="1.6"/><rect x="5" y="38" width="3" height="4" fill="#D62839" stroke-width="1"/><rect x="55" y="39" width="2" height="4" fill="#fff" stroke-width="1"/>
    <circle cx="15" cy="46" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="46" cy="46" r="6" fill="${g.r('#777', '#333', '#111')}"/><circle cx="15" cy="46" r="2.6" fill="#d9dfe3" stroke-width="1"/><circle cx="46" cy="46" r="2.6" fill="#d9dfe3" stroke-width="1"/>`,
  house: g => `${SH(32, 58, 28)}<rect x="40" y="11" width="7" height="13" fill="${g.l('#c2654a', '#8c3f2a')}"/><path d="M39 11 h9 c0 -3 -2 -4 -4.5 -4 s-4.5 1 -4.5 4z" fill="#fff" stroke-width="1.5"/>
    <rect x="12" y="30" width="40" height="26" fill="${g.l('#fde9d2', '#e8c19a')}"/><path d="M5 32 L32 8 L59 32z" fill="${g.l('#ef5a50', '#a8231f')}"/><path d="M8.5 30 L32 9.5 L55.5 30 L51 30 L32 13.5 L13 30z" fill="#fff" stroke="none"/><path d="M5 32 L32 8 L59 32z" fill="none"/>
    <path d="M16 26 h32 M22 20.5 h20" stroke="#7d1a16" stroke-width="1" opacity=".6"/><rect x="27" y="40" width="10" height="16" fill="${g.l('#b07a45', '#6b4220')}"/><circle cx="34.5" cy="48.5" r="1.1" fill="#F7C934" stroke="none"/><circle cx="32" cy="44.5" r="2.6" fill="none" stroke="#2E9150" stroke-width="1.8"/>
    <rect x="15.5" y="36" width="8" height="8" fill="${g.r('#fff6c4', '#ffd95a', '#f2b51f')}" stroke-width="1.6"/><rect x="40.5" y="36" width="8" height="8" fill="${g.r('#fff6c4', '#ffd95a', '#f2b51f')}" stroke-width="1.6"/><path d="M19.5 36 v8 M15.5 40 h8 M44.5 36 v8 M40.5 40 h8" stroke-width="1.2"/>`,
  star: g => `${SH(32, 60, 16)}${starSVG(32, 32, 27, 11.5, 2.2)}${HL(25, 22, 2.6, 1.3, -30)}`,
  snowflake: g => { let s = ''; for (let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60} 32 32)"><path d="M32 32 V6 M32 15 l-6 -6 M32 15 l6 -6 M32 23 l-5 -4 M32 23 l5 -4"/></g>`;
    return `<g stroke="${INK}" stroke-width="5.2" fill="none">${s}</g><g stroke="${g.l('#d6f1ff', '#5fb6ea', '#2861B8')}" stroke-width="2.8" fill="none">${s}</g><g stroke="#56aee6" stroke-width="2.8" fill="none">${s}</g><path d="M32 25 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7z" fill="${g.r('#ffffff', '#bfe6ff', '#5fb6ea')}" stroke-width="1.8"/>`; },
  bell: g => `${SH(32, 59, 17)}<path d="M29 15 v-4 h6 v4" fill="none" stroke-width="2"/><path d="M14 46 c2 -4 3 -8 3 -16 c0 -9 6 -15 15 -15 s15 6 15 15 c0 8 1 12 3 16z" fill="${GOLD(g)}"/>
    <path d="M11 45 h42 v5 h-42z" fill="${g.l('#f7d25a', '#b98a0d')}"/><circle cx="32" cy="53.5" r="4" fill="${g.r('#fff1a8', '#d9a21b', '#8a6508')}"/>
    <path d="M22 40 c0 -10 2 -16 6 -19" stroke="#fff" stroke-opacity=".75" stroke-width="2.6" fill="none"/>
    <path d="M32 14 c-8 -7 -15 -3 -10.5 3z M32 14 c8 -7 15 -3 10.5 3z" fill="${RED(g)}" stroke-width="1.6"/><path d="M30 15 l-4 8 M34 15 l4 8" stroke="#D62839" stroke-width="2.6"/><circle cx="32" cy="14.5" r="2.2" fill="#a51d2c" stroke-width="1.3"/>`,
  cookie: g => { const chip = (x, y, r) => `<path d="M${x - r} ${y} l${r * .6} ${-r} l${r * 1.1} ${r * .2} l${r * .4} ${r} l${-r * .9} ${r * .7}z" fill="${g.r('#7a4a2a', '#4a2a14', '#2a160a')}" stroke-width=".8"/>`;
    return `${SH(32, 58, 22)}<path d="M32 9 c5 0 7 2 10 2 c4 1 6 4 9 6 c2 3 2 6 3 9 c1 4 0 7 0 10 c-1 4 -3 6 -5 9 c-3 3 -6 4 -9 5 c-4 1 -6 1 -9 1 c-4 0 -7 -2 -10 -3 c-3 -2 -6 -4 -7 -7 c-2 -4 -3 -6 -3 -10 c0 -4 1 -6 2 -9 c2 -4 4 -6 7 -8 c4 -3 7 -4 12 -4z" fill="${g.r('#f0bd7e', '#c98b4f', '#94602c')}"/>
    <path d="M17 26 l4 2 M45 41 l3 -3 M40 16 l-2 4 M22 44 l3 1" stroke="#8a5a28" stroke-width="1.2"/>${chip(23, 21, 3.4)}${chip(39, 22, 3)}${chip(42, 36, 3.6)}${chip(26, 40, 3.2)}${chip(32, 31, 2.6)}${chip(16, 32, 2.4)}${chip(34, 47, 2.6)}${HL(22, 15, 4, 1.4, -30)}`; },
  wing: g => `${SH(32, 56, 22)}<path d="M8 46 C12 24 32 10 58 9 C56 15 52 19 46 21 C52 23 54 27 52 31 C46 33 40 33 36 31 C40 35 40 40 36 44 C30 44 24 44 20 42 C16 46 12 48 8 46z" fill="${g.r('#ffffff', '#f2f5f9', '#c3d0dd')}"/>
    <path d="M46 21 C38 21 30 25 23 32 M52 31 C44 31 36 34 29 39 M36 44 C30 42 24 41 20 42 M20 28 C26 20 34 15 44 13" fill="none" stroke="#9aa8b6" stroke-width="1.3"/>${HL(26, 22, 6, 1.6, -35)}`,
  sleigh: g => `${SH(32, 58, 28)}<rect x="20" y="17" width="11" height="13" fill="${g.l('#5ad488', '#1d6b39')}" stroke-width="1.6"/><path d="M25.5 17 v13" stroke="#F7C934" stroke-width="2"/><rect x="31" y="21" width="9" height="9" fill="${g.l('#4a86d9', '#1d4f99')}" stroke-width="1.6"/><path d="M35.5 21 v9" stroke="#fff" stroke-width="1.6"/>
    <path d="M16 42 v8 M40 42 v8" stroke-width="2.6"/><path d="M5 50 h43 c6 0 10 -3 10 -8 c0 -4 -4 -5 -6 -3" fill="none" stroke="${INK}" stroke-width="4.6"/><path d="M5 50 h43 c6 0 10 -3 10 -8 c0 -4 -4 -5 -6 -3" fill="none" stroke="${g.h('#fff1a8', '#d9a21b')}" stroke-width="2.4"/>
    <path d="M7 19 c4 0 7 4 9 11 h25 c3 -6 7 -10 14 -10 c0 11 -4 22 -14 22 h-25 c-6 0 -9 -6 -9 -23z" fill="${g.l('#ff7a7a', '#D62839', '#8e1424')}"/><path d="M14 36 h28 c4 0 8 -3 9 -8" fill="none" stroke="#F7C934" stroke-width="2"/>${HL(11, 25, 1.4, 4)}`,
  note: g => `<path d="M22 46 V16 L50 10 V40" fill="none" stroke-width="3"/><path d="M22 15.5 L50 9.5 V16 L22 22z" fill="${INK}"/>
    <ellipse cx="16" cy="46" rx="7" ry="5" transform="rotate(-20 16 46)" fill="${g.r('#ff7a7a', '#D62839', '#8e1424')}"/><ellipse cx="44" cy="40" rx="7" ry="5" transform="rotate(-20 44 40)" fill="${g.r('#5ad488', '#2E9150', '#1d6b39')}"/>${HL(13.5, 44, 2.2, 1.1, -20)}${HL(41.5, 38, 2.2, 1.1, -20)}`,
  family: g => `${SH(32, 61, 28)}<path d="M5 59 c0 -15 5 -23 13 -23 s13 8 13 23z" fill="${g.l('#5a96e6', '#1d4f99')}"/><path d="M33 59 c0 -15 5 -23 13 -23 s13 8 13 23z" fill="${g.l('#ff7a7a', '#a51d2c')}"/>
    <circle cx="18" cy="24" r="8" fill="${SKIN(g, 0)}"/><path d="M10 23 c0 -7 4 -10 8 -10 s8 3 8 10 c-3 -3 -10 -4 -16 0z" fill="#5c3716" stroke-width="1.5"/>
    <path d="M37.5 27 c-2 -9 3 -13 8.5 -13 s10.5 4 8.5 13 l1.5 8 h-5 l-1 -6 c-3 -2 -5 -2 -8 0 l-1 6 h-5z" fill="#2a1a10" stroke-width="1.5"/><circle cx="46" cy="24" r="8" fill="${SKIN(g, 1)}"/><path d="M38.5 22 c1 -5 4 -7 7.5 -7 s6.5 2 7.5 7 c-4 -2 -11 -2 -15 0z" fill="#2a1a10" stroke="none"/>
    ${EYE(15.5, 24, 1.3)}${EYE(20.5, 24, 1.3)}<path d="M15.5 28 q2.5 2 5 0" fill="none" stroke-width="1.3"/>${EYE(43.5, 24, 1.3)}${EYE(48.5, 24, 1.3)}<path d="M43.5 28 q2.5 2 5 0" fill="none" stroke-width="1.3"/>
    <path d="M23 61 c0 -9 4 -14 9 -14 s9 5 9 14z" fill="${g.l('#ffe27a', '#e7ad1c')}"/><circle cx="32" cy="40" r="6" fill="${SKIN(g, 2)}"/><path d="M26.2 39 c.5 -4 3 -5.5 5.8 -5.5 s5.3 1.5 5.8 5.5 c-2 -1.4 -4 -2 -5.8 -2 s-3.8 .6 -5.8 2z" fill="#1d120a" stroke-width="1.2"/>${EYE(30, 40.5, 1.1)}${EYE(34, 40.5, 1.1)}<path d="M30.3 43 q1.7 1.4 3.4 0" fill="none" stroke-width="1.1"/>`,
  gift: g => `${SH(32, 58, 25)}<rect x="11" y="28" width="42" height="28" fill="${g.l('#5ad488', '#2E9150', '#1d6b39')}"/><rect x="28" y="28" width="8" height="28" fill="${g.h('#e7ad1c', '#ffe27a', '#e7ad1c')}" stroke-width="1.6"/>
    <rect x="8" y="20" width="48" height="10" fill="${g.l('#6fe09a', '#2E9150')}"/><rect x="28" y="20" width="8" height="10" fill="${g.h('#e7ad1c', '#ffe27a', '#e7ad1c')}" stroke-width="1.6"/><path d="M11 31.5 h42" stroke="#000" stroke-opacity=".22" stroke-width="2.4"/>
    <path d="M32 20 C24 7 11 9 17 18 C20 21 26 21 32 20z" fill="${GOLD(g)}"/><path d="M32 20 C40 7 53 9 47 18 C44 21 38 21 32 20z" fill="${GOLD(g)}"/><rect x="29" y="16" width="6" height="5" fill="#e0a516" stroke-width="1.5"/>${HL(16, 23, 4, 1)}`,
  lights: g => { const pts = [[10, 16.2, '#ff7a7a', '#D62839', '#8e1424'], [24, 20.4, '#fff1a8', '#f2c230', '#b98a0d'], [40, 20.4, '#6fe09a', '#2E9150', '#1d6b39'], [54, 16.2, '#8fc4ff', '#2861B8', '#123a7a']];
    return `<path d="M2 12 Q32 30 62 12" fill="none" stroke="#1f4d2c" stroke-width="2"/>` + pts.map(([x, y, a, b, c], i) => `<g transform="translate(${x} ${y}) rotate(${[-14, -5, 5, 14][i]})"><rect x="-2.6" y="0" width="5.2" height="4.6" fill="${g.l('#e3e8ec', '#7c858c')}" stroke-width="1.3"/><path d="M0 4.6 c-6 3 -7 13 0 18 c7 -5 6 -15 0 -18z" fill="${g.r(a, b, c)}" stroke-width="1.6"/>${HL(-2, 11, 1.2, 2.6)}</g>`).join(''); },
  snowball: g => `${SH(32, 58, 19)}<circle cx="32" cy="34" r="21" fill="${g.r('#ffffff', '#eef4fa', '#aac4dc')}"/><g fill="#c9dcec" stroke="none"><circle cx="40" cy="42" r="1.4"/><circle cx="24" cy="44" r="1.1"/><circle cx="44" cy="30" r="1"/><circle cx="30" cy="48" r="1.2"/><circle cx="36" cy="38" r=".9"/></g>${HL(24, 25, 5, 2.6, -35)}`,
  carrot: g => `${SH(30, 58, 20)}<path d="M46 18 c-3 -8 -1 -12 3 -14 c1 6 0 10 -1 14z M48 20 c6 -6 10 -6 14 -4 c-4 4 -8 5 -12 6z M47 19 c2 -8 6 -11 10 -11 c-2 5 -5 8 -8 11z" fill="${g.l('#6fe09a', '#2E9150', '#1d6b39')}" stroke-width="1.6"/>
    <path d="M9 56 C13 46 29 28 40 17 C44 13 51 18 48 23 C40 35 22 50 9 56z" fill="${g.l('#ffb066', '#F2811D', '#c25f0c')}"/><path d="M22 44 l4 3 M29 36 l4 3 M35 29 l3 3 M16 50 l3 2" stroke="#b5560c" stroke-width="1.3"/>${HL(36, 24, 4, 1.2, -45)}`,
  hat: g => `${SH(32, 58, 25)}<ellipse cx="32" cy="50" rx="25" ry="6.4" fill="${g.r('#5a5a5a', '#262626', '#000')}"/><path d="M18 50 V14 c0 -3 28 -3 28 0 V50 c0 2.4 -28 2.4 -28 0z" fill="${g.h('#141414', '#3d3d3d', '#1c1c1c', '#000')}"/>
    <ellipse cx="32" cy="14" rx="14" ry="3" fill="#3a3a3a"/><path d="M18 40 c0 2.4 28 2.4 28 0 v6.5 c0 2.4 -28 2.4 -28 0z" fill="${g.l('#ff6b6b', '#D62839', '#8e1424')}"/>
    <path d="M38 41 c3 -3 7 -3 9 0 c-3 2 -6 2 -9 0z" fill="#2E9150" stroke-width="1.2"/><circle cx="37" cy="43" r="1.8" fill="#D62839" stroke-width="1"/><circle cx="39.5" cy="44.2" r="1.8" fill="#D62839" stroke-width="1"/><path d="M23.5 17 v20" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`,
  stick: g => { const d = 'M6 55 C20 45 40 27 58 12 M30 36 C34 40 37 44 39 51 M41 27 C41 21 43 17 45 13 M18 46 C16 42 12 39 9 37';
    return `${SH(32, 59, 24)}<path d="${d}" fill="none" stroke="${INK}" stroke-width="6"/><path d="${d}" fill="none" stroke="#8A5528" stroke-width="3.8"/><path d="M10 51.5 C22 43 38 28 55 13.5" fill="none" stroke="#c08a52" stroke-width="1.2"/>`; },
  tree: g => { const t = g.l('#4cc47a', '#2E9150', '#165a2e'); return `${SH(32, 60, 18)}<rect x="28" y="49" width="8" height="10" fill="${g.h('#b07a45', '#6b4220')}"/>
    <path d="M7 51 L32 25 L57 51z" fill="${t}"/><path d="M11 39 L32 15 L53 39z" fill="${t}"/><path d="M16 27 L32 7 L48 27z" fill="${t}"/>
    <path d="M14 46 q18 -6 34 2 M18 34.5 q14 -5 28 1.5 M22 23 q10 -3 19 1" fill="none" stroke="${GOLD(g)}" stroke-width="1.7"/>
    ${[[20, 47, '#D62839'], [41, 44, '#2861B8'], [27, 36, '#F7C934'], [40, 31, '#D62839'], [31, 20, '#2861B8'], [50, 49, '#F7C934']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" stroke-width="1.2"/>${HL(x - .8, y - .9, .8, .5)}`).join('')}
    ${starSVG(32, 8, 6.5, 2.8, 1.4)}`; },
  reindeer: g => { const ant = 'M25 19 C21 12 17 9 13 5 M19 12 L12 13 M22 15 L21 7 M39 19 C43 12 47 9 51 5 M45 12 L52 13 M42 15 L43 7'; const fur = g.r('#cf9662', '#9b6431', '#6b4220');
    return `${SH(32, 61, 13)}<path d="${ant}" fill="none" stroke="${INK}" stroke-width="5"/><path d="${ant}" fill="none" stroke="#c49a6c" stroke-width="2.8"/>
    <ellipse cx="17" cy="26" rx="7" ry="3.4" transform="rotate(-25 17 26)" fill="${fur}"/><ellipse cx="47" cy="26" rx="7" ry="3.4" transform="rotate(25 47 26)" fill="${fur}"/>
    <path d="M20 27 c0 -8 6 -12 12 -12 s12 4 12 12 c0 8 -4 12 -5 20 c-1 7 -4 10 -7 10 s-6 -3 -7 -10 c-1 -8 -5 -12 -5 -20z" fill="${fur}"/><ellipse cx="32" cy="48" rx="7.5" ry="6.5" fill="#ecd2ad"/>
    ${EYE(26, 30, 2.4)}${EYE(38, 30, 2.4)}<circle cx="32" cy="48" r="4.8" fill="${RED(g)}"/>${HL(30.5, 46.4, 1.5, 1)}<path d="M29 54.5 q3 2 6 0" fill="none" stroke-width="1.3"/>`; },
  // CVC pictures
  cat: g => { const f = g.r('#ffb066', '#F2811D', '#b5560c'); return `${SH(32, 58, 18)}<path d="M12 26 L14 6 L28 16z" fill="${f}"/><path d="M52 26 L50 6 L36 16z" fill="${f}"/><path d="M15.5 20 L16.5 11 L23.5 16z M48.5 20 L47.5 11 L40.5 16z" fill="#f7a9be" stroke="none"/>
    <ellipse cx="32" cy="34" rx="21" ry="18" fill="${f}"/><path d="M28 17.5 l1 6 M32 16.5 v7 M36 17.5 l-1 6" stroke="#b5560c" stroke-width="2"/><ellipse cx="32" cy="43" rx="11" ry="7.5" fill="#fff3e3" stroke="none"/>
    <ellipse cx="24" cy="31" rx="4" ry="4.6" fill="#9be06a" stroke-width="1.5"/><ellipse cx="24" cy="31" rx="1.5" ry="3.6" fill="${INK}" stroke="none"/><ellipse cx="40" cy="31" rx="4" ry="4.6" fill="#9be06a" stroke-width="1.5"/><ellipse cx="40" cy="31" rx="1.5" ry="3.6" fill="${INK}" stroke="none"/>${HL(25.2, 29.3, .9, .9)}${HL(41.2, 29.3, .9, .9)}
    <path d="M29.5 37.5 h5 l-2.5 3z" fill="#ef7f9c" stroke-width="1.3"/><path d="M32 40.5 q-2 3 -5 2 M32 40.5 q2 3 5 2" fill="none" stroke-width="1.4"/><path d="M5 37 l13 1 M6 43 l12 -2 M59 37 l-13 1 M58 43 l-12 -2" stroke-width="1.1"/>`; },
  sun: g => { let r = ''; for (let i = 0; i < 12; i++) { const L = i % 2 ? 23 : 28; r += `<path d="M32 ${32 - L} l-3.4 10 h6.8z" transform="rotate(${i * 30} 32 32)" fill="${g.l('#ffb066', '#F2811D')}" stroke-width="1.4"/>`; }
    return `${r}<circle cx="32" cy="32" r="15" fill="${g.r('#fff6c4', '#F7C934', '#f29a1d')}"/>${EYE(27, 30, 1.7)}${EYE(37, 30, 1.7)}<path d="M26.5 35.5 q5.5 5 11 0" fill="none" stroke-width="1.6"/><circle cx="24" cy="35" r="2" fill="#f58b6b" opacity=".6" stroke="none"/><circle cx="40" cy="35" r="2" fill="#f58b6b" opacity=".6" stroke="none"/>`; },
  pig: g => { const f = g.r('#ffd3e0', '#f49ab6', '#d16a8b'); return `${SH(32, 59, 18)}<path d="M15 23 l-3 -13 l13 6z M49 23 l3 -13 l-13 6z" fill="${f}"/><circle cx="32" cy="34" r="19" fill="${f}"/>
    <ellipse cx="32" cy="40" rx="8.5" ry="6.2" fill="${g.r('#ffe3ec', '#f7b3c8', '#e08aa6')}"/><ellipse cx="29" cy="40" rx="1.5" ry="2.2" fill="#a2405f" stroke="none"/><ellipse cx="35" cy="40" rx="1.5" ry="2.2" fill="#a2405f" stroke="none"/>
    ${EYE(24, 29, 2.2)}${EYE(40, 29, 2.2)}<circle cx="20" cy="38" r="2.4" fill="#ef7f9c" opacity=".55" stroke="none"/><circle cx="44" cy="38" r="2.4" fill="#ef7f9c" opacity=".55" stroke="none"/><path d="M28.5 48 q3.5 2.5 7 0" fill="none" stroke-width="1.4"/>`; },
  bed: g => `${SH(32, 59, 28)}<rect x="5" y="15" width="8" height="42" fill="${g.h('#b07a45', '#6b4220')}"/><rect x="52" y="30" width="7" height="27" fill="${g.h('#b07a45', '#6b4220')}"/>
    <rect x="13" y="32" width="39" height="14" fill="${g.l('#8fdaf7', '#2861B8')}"/><path d="M20 32 v14 M27 32 v14 M34 32 v14 M41 32 v14 M48 32 v14" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/>
    <path d="M14 26 c0 -3 13 -3 14 0 v5 c-1 2 -14 2 -14 0z" fill="${g.l('#ffffff', '#dfe6ec')}"/><path d="M30 32 h22 v4 h-22z" fill="#fff" stroke-width="1.4"/><path d="M13 46 h39" stroke-width="2.4"/>`,
  fox: g => `${SH(32, 59, 18)}<path d="M9 13 L24 22 h16 L55 13 L51 34 L32 55 L13 34z" fill="${g.r('#ffb066', '#F2811D', '#b5560c')}"/><path d="M12.5 17 L21 22 L16 28z M51.5 17 L43 22 L48 28z" fill="#3a2a1e" stroke="none"/>
    <path d="M13 34 L32 55 L51 34 c-6 0 -12 2 -19 8 c-7 -6 -13 -8 -19 -8z" fill="${g.l('#ffffff', '#ebe4da')}"/>${EYE(24.5, 31, 2.3)}${EYE(39.5, 31, 2.3)}<ellipse cx="32" cy="50.5" rx="3" ry="2.3" fill="${INK}"/>${HL(31, 49.8, 1, .6)}`,
  cup: g => `${SH(30, 58, 18)}<path d="M43 25 c11 -1 12 15 -1 15" fill="none" stroke="${INK}" stroke-width="5"/><path d="M43 25 c11 -1 12 15 -1 15" fill="none" stroke="#D62839" stroke-width="2.6"/>
    <path d="M13 20 h32 l-3 34 c0 2 -2 3 -4 3 h-18 c-2 0 -4 -1 -4 -3z" fill="${g.h('#a51d2c', '#ff6b6b', '#D62839', '#8e1424')}"/><ellipse cx="29" cy="20" rx="16" ry="3.4" fill="${g.l('#8a5a35', '#5a3418')}"/>
    <rect x="23" y="16" width="5" height="4.6" fill="#fff" stroke-width="1.2"/><rect x="30" y="17.5" width="5" height="4" fill="#fff" stroke-width="1.2"/><path d="M15 33 h28" stroke="#fff" stroke-width="2.4"/>
    <path d="M22 12 q2.5 -3.5 0 -7 M30 12 q2.5 -3.5 0 -7" fill="none" stroke="#9aa2a8" stroke-width="1.6"/>`,
  pen: g => `${SH(32, 58, 20)}<path d="M11 53 L15 41 L44 12 L52 20 L23 49z" fill="${g.h('#5a96e6', '#2861B8', '#123a7a')}"/><path d="M11 53 L15 41 L23 49z" fill="${g.l('#f4f6f8', '#b5bdc3')}"/><path d="M11 53 l1.6 -4.8 l3.2 3.2z" fill="${INK}"/>
    <path d="M44 12 l3 -3 c1 -1 3 -1 4 0 l4 4 c1 1 1 3 0 4 l-3 3z" fill="${g.l('#5a96e6', '#123a7a')}"/><path d="M47.5 15.5 l-16 16" stroke="${INK}" stroke-width="4"/><path d="M47.5 15.5 l-16 16" stroke="#d9dfe3" stroke-width="2"/><path d="M18 42 L42 18" stroke="#fff" stroke-opacity=".4" stroke-width="1.6"/>`,
  box: g => `${SH(32, 58, 26)}<path d="M8 22 L32 12 L56 22 L32 32z" fill="${g.l('#f0c896', '#dcae74')}"/><path d="M8 22 v24 L32 57 V32z" fill="${g.l('#d9a466', '#b98551')}"/><path d="M56 22 v24 L32 57 V32z" fill="${g.l('#b07a45', '#8a5a2e')}"/>
    <path d="M20 17 L44 27" stroke="#c8a06a" stroke-width="5"/><path d="M20 17 L44 27" stroke="#e8d2a8" stroke-width="3" opacity=".9"/><path d="M8 22 L32 32 L56 22" fill="none"/><path d="M14 34 l8 4 M14 38 l5 2.4" stroke="#7d4c1f" stroke-width="1.2"/>`,
  bug: g => `${SH(32, 59, 17)}<path d="M18 30 l-7 -3 M17 40 l-8 1 M19 49 l-6 5 M46 30 l7 -3 M47 40 l8 1 M45 49 l6 5" stroke-width="2"/><path d="M28 12 l-4 -6 M36 12 l4 -6" stroke-width="1.8"/><circle cx="23.5" cy="5.5" r="1.6" fill="${INK}"/><circle cx="40.5" cy="5.5" r="1.6" fill="${INK}"/>
    <ellipse cx="32" cy="16.5" rx="8" ry="6.5" fill="${g.r('#555', '#222', '#000')}"/><circle cx="28.5" cy="15.5" r="1.8" fill="#fff" stroke="none"/><circle cx="35.5" cy="15.5" r="1.8" fill="#fff" stroke="none"/>
    <ellipse cx="32" cy="38" rx="17" ry="19" fill="${RED(g)}"/><path d="M32 20 v37" stroke-width="2"/><g fill="${INK}" stroke="none"><circle cx="24" cy="30" r="3.3"/><circle cx="40" cy="30" r="3.3"/><circle cx="22" cy="43" r="3.3"/><circle cx="42" cy="43" r="3.3"/><circle cx="27" cy="52" r="2.4"/><circle cx="37" cy="52" r="2.4"/></g>${HL(23, 24, 4, 1.6, -40)}`,
  fan: g => { let s = ''; for (let i = 0; i < 4; i++) s += `<path d="M32 26 c-2 -10 4 -15 9 -13 c2 5 -2 11 -9 13z" transform="rotate(${i * 90} 32 26)" fill="${g.l('#8fdaf7', '#2f8fc2')}" stroke-width="1.4"/>`;
    return `${SH(32, 59, 14)}<path d="M32 44 v11" stroke="${INK}" stroke-width="4.6"/><path d="M32 44 v11" stroke="#d9dfe3" stroke-width="2.4"/><path d="M20 59 c0 -3 5 -5 12 -5 s12 2 12 5z" fill="${g.l('#e3e8ec', '#7c858c')}"/>
    <circle cx="32" cy="26" r="19" fill="#fff" stroke-width="2.2"/>${s}<circle cx="32" cy="26" r="3.6" fill="${g.r('#f4f6f8', '#9aa2a8', '#5c656c')}" stroke-width="1.4"/>
    <g fill="none" stroke="#9aa2a8" stroke-width="1"><circle cx="32" cy="26" r="13"/><path d="M32 7 v38 M13 26 h38 M18.6 12.6 l26.8 26.8 M45.4 12.6 l-26.8 26.8"/></g><circle cx="32" cy="26" r="19" fill="none" stroke-width="2.2"/>`; },
  bag: g => `${SH(32, 59, 22)}<path d="M23 24 c0 -14 18 -14 18 0" fill="none" stroke="${INK}" stroke-width="4.6"/><path d="M23 24 c0 -14 18 -14 18 0" fill="none" stroke="#8A5528" stroke-width="2.4"/>
    <path d="M12 22 h40 l-3 33 c0 1.5 -1 2.5 -2.5 2.5 h-29 c-1.5 0 -2.5 -1 -2.5 -2.5z" fill="${g.h('#1d6b39', '#5ad488', '#2E9150', '#1d6b39')}"/><path d="M12 22 h40 l-.5 6 h-39z" fill="#1d6b39" opacity=".5" stroke="none"/>
    <circle cx="23" cy="25" r="1.6" fill="#F7C934" stroke-width="1"/><circle cx="41" cy="25" r="1.6" fill="#F7C934" stroke-width="1"/><path d="M26 38 l6 -6 l6 6 l-6 9z" fill="#F7C934" stroke-width="1.4"/>`,
  map: g => `${SH(32, 59, 26)}<path d="M7 14 l16 -6 v42 l-16 6z" fill="${g.h('#e8c99c', '#f8e3c2')}"/><path d="M23 8 l17 6 v42 l-17 -6z" fill="${g.h('#fbeacf', '#e8cba0')}"/><path d="M40 14 l17 -6 v42 l-17 6z" fill="${g.h('#e8c99c', '#f8e3c2')}"/>
    <path d="M9 20 c6 -2 10 2 14 0 v14 c-5 2 -9 -2 -14 2z" fill="#7fc8ec" stroke="none"/><path d="M27 18 c6 4 10 0 11 6 c-2 6 -8 4 -11 8z" fill="#6cbf7f" stroke="none"/><path d="M43 34 c5 -3 10 0 12 -4 v12 c-5 2 -9 -2 -12 2z" fill="#6cbf7f" stroke="none"/>
    <path d="M14 42 q8 -10 16 -2 t18 -10" fill="none" stroke="#D62839" stroke-width="1.8" stroke-dasharray="3 3"/><path d="M45 25 l5 5 M50 25 l-5 5" stroke="#D62839" stroke-width="2.2"/><path d="M7 14 l16 -6 l17 6 l17 -6 v42 l-17 6 l-17 -6 l-16 6z" fill="none"/>`,
};
