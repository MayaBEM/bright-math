'use strict';
/* All pictures in the app are drawn here in code (one line style: dark ink, 3px stroke, flat crayon colours). */
const INK = '#2a2118';
const svgWrap = (inner, vb = '0 0 64 64') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

const PIC = {
  teddy: `<circle cx="18" cy="16" r="7" fill="#b9793f"/><circle cx="46" cy="16" r="7" fill="#b9793f"/><circle cx="32" cy="26" r="15" fill="#c98b4f"/><ellipse cx="32" cy="50" rx="15" ry="11" fill="#c98b4f"/><ellipse cx="32" cy="31" rx="6" ry="4.5" fill="#f3d3b0"/><circle cx="26" cy="23" r="1.6" fill="${INK}"/><circle cx="38" cy="23" r="1.6" fill="${INK}"/><circle cx="32" cy="29.5" r="1.6" fill="${INK}"/>`,
  bike: `<circle cx="15" cy="42" r="11"/><circle cx="49" cy="42" r="11"/><path d="M15 42 L26 24 L42 24 L49 42 M26 24 L32 42 L42 24 M32 42 L15 42 M23 19 h8 M42 24 l-3 -8 h7" stroke="#D62839"/><circle cx="32" cy="42" r="2" fill="${INK}"/>`,
  ball: `<circle cx="32" cy="32" r="22" fill="#F7C934"/><path d="M10 32 h44" stroke="#D62839" stroke-width="5"/><path d="M32 10 c-10 12 -10 32 0 44" /><path d="M32 10 c10 12 10 32 0 44"/>`,
  book: `<path d="M8 14 h20 c3 0 4 2 4 4 v34 c0 -3 -2 -4 -4 -4 h-20z" fill="#62C0E8"/><path d="M56 14 h-20 c-3 0 -4 2 -4 4 v34 c0 -3 2 -4 4 -4 h20z" fill="#2861B8"/><path d="M13 22 h12 M13 28 h12 M39 22 h12"/>`,
  puppy: `<ellipse cx="32" cy="34" rx="17" ry="16" fill="#e0b17f"/><path d="M15 22 c-8 4 -8 18 -2 22 c4 -6 6 -12 6 -18z" fill="#8A5528"/><path d="M49 22 c8 4 8 18 2 22 c-4 -6 -6 -12 -6 -18z" fill="#8A5528"/><circle cx="25" cy="31" r="2" fill="${INK}"/><circle cx="39" cy="31" r="2" fill="${INK}"/><ellipse cx="32" cy="39" rx="4" ry="3" fill="${INK}"/><path d="M28 45 q4 3 8 0"/>`,
  robot: `<rect x="16" y="14" width="32" height="24" fill="#9AA2A8"/><rect x="20" y="40" width="24" height="16" fill="#62C0E8"/><circle cx="26" cy="25" r="4" fill="#F7C934"/><circle cx="38" cy="25" r="4" fill="#F7C934"/><path d="M26 32 h12 M32 14 v-6"/><circle cx="32" cy="7" r="2.5" fill="#D62839"/><path d="M16 46 h-6 M48 46 h6"/>`,
  kite: `<path d="M32 6 L50 26 L32 46 L14 26z" fill="#F294B4"/><path d="M32 6 v40 M14 26 h36"/><path d="M32 46 q-4 6 0 9 q4 3 0 7" /><path d="M28 53 l4 2 l4 -2" stroke="#D62839"/>`,
  train: `<rect x="8" y="24" width="30" height="20" fill="#D62839"/><rect x="38" y="16" width="18" height="28" fill="#2E9150"/><rect x="42" y="21" width="10" height="9" fill="#fff"/><path d="M14 24 v-10 h8 v10"/><circle cx="16" cy="48" r="5" fill="${INK}"/><circle cx="32" cy="48" r="5" fill="${INK}"/><circle cx="48" cy="48" r="5" fill="${INK}"/>`,
  car: `<path d="M8 40 v-8 l8 -2 l6 -10 h20 l8 10 l6 2 v8z" fill="#2861B8"/><path d="M24 22 h16 l5 8 h-26z" fill="#fff"/><circle cx="20" cy="42" r="6" fill="${INK}"/><circle cx="44" cy="42" r="6" fill="${INK}"/>`,
  house: `<path d="M10 30 L32 10 L54 30" fill="#D62839"/><rect x="16" y="30" width="32" height="24" fill="#F8D5B8"/><rect x="28" y="40" width="8" height="14" fill="#8A5528"/><rect x="20" y="35" width="6" height="6" fill="#62C0E8"/><rect x="38" y="35" width="6" height="6" fill="#62C0E8"/>`,
  star: `<path d="M32 6 l7 15 l16 2 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -2z" fill="#F7C934"/>`,
  snowflake: `<g stroke="#2861B8"><path d="M32 6 v52 M9.5 19 l45 26 M9.5 45 l45 -26"/><path d="M26 10 l6 6 l6 -6 M26 54 l6 -6 l6 6 M10 27 l8 -2 l-2 -8 M54 37 l-8 2 l2 8 M10 37 l8 2 l-2 8 M54 27 l-8 -2 l2 -8"/></g>`,
  bell: `<path d="M18 44 c0 -18 4 -28 14 -28 s14 10 14 28z" fill="#F7C934"/><path d="M12 44 h40" stroke-width="4"/><circle cx="32" cy="50" r="4" fill="#D9A21B"/><path d="M32 16 v-6"/>`,
  cookie: `<circle cx="32" cy="32" r="22" fill="#C98B4F"/><circle cx="24" cy="24" r="3" fill="#55351B"/><circle cx="38" cy="22" r="2.5" fill="#55351B"/><circle cx="40" cy="38" r="3" fill="#55351B"/><circle cx="26" cy="40" r="2.5" fill="#55351B"/><circle cx="32" cy="31" r="2" fill="#55351B"/>`,
  wing: `<path d="M8 40 c10 -24 30 -30 48 -30 c-4 8 -10 12 -16 13 c6 2 9 6 9 10 c-8 2 -14 0 -18 -2 c2 6 0 10 -4 12 c-6 -4 -12 -4 -19 -3z" fill="#fff"/><path d="M24 30 c6 -6 14 -10 22 -12 M22 38 c6 -4 12 -6 18 -7"/>`,
  sleigh: `<path d="M12 22 h28 c6 0 10 6 10 14 v4 h-38z" fill="#D62839"/><path d="M8 50 h42 c6 0 8 -4 8 -8"/><path d="M18 40 v10 M42 40 v10"/>`,
  note: `<path d="M24 46 V14 L50 8 V40" /><ellipse cx="18" cy="46" rx="7" ry="5" fill="${INK}"/><ellipse cx="44" cy="40" rx="7" ry="5" fill="${INK}"/><path d="M24 22 L50 16"/>`,
  family: `<circle cx="20" cy="18" r="7" fill="#F8D5B8"/><circle cx="44" cy="18" r="7" fill="#A8694A"/><path d="M8 52 c0 -14 6 -22 12 -22 s12 8 12 22z" fill="#2861B8"/><path d="M32 52 c0 -14 6 -22 12 -22 s12 8 12 22z" fill="#D62839"/><circle cx="32" cy="36" r="5" fill="#E2AE84"/><path d="M25 56 c0 -8 3 -12 7 -12 s7 4 7 12z" fill="#F7C934"/>`,
  gift: `<rect x="10" y="26" width="44" height="28" fill="#2E9150"/><rect x="8" y="18" width="48" height="10" fill="#2E9150"/><path d="M32 18 v36" stroke="#F7C934" stroke-width="6"/><path d="M32 18 c-6 -12 -18 -8 -12 0z M32 18 c6 -12 18 -8 12 0z" fill="#F7C934"/>`,
  lights: `<path d="M4 14 q28 14 56 0"/><g><path d="M12 18 v4" /><ellipse cx="12" cy="29" rx="4.5" ry="7" fill="#D62839"/><path d="M26 22 v4"/><ellipse cx="26" cy="33" rx="4.5" ry="7" fill="#F7C934"/><path d="M40 22 v4"/><ellipse cx="40" cy="33" rx="4.5" ry="7" fill="#2E9150"/><path d="M53 18 v4"/><ellipse cx="53" cy="29" rx="4.5" ry="7" fill="#2861B8"/></g>`,
  snowball: `<circle cx="32" cy="34" r="20" fill="#fff"/><path d="M20 28 q4 -6 10 -6" stroke="#62C0E8"/>`,
  carrot: `<path d="M14 50 L44 20 c4 -4 10 2 6 6 z" fill="#F2811D"/><path d="M44 20 l4 -12 M48 22 l10 -6 M46 18 l6 -10" stroke="#2E9150"/><path d="M26 38 l4 4 M33 31 l4 4"/>`,
  hat: `<rect x="20" y="10" width="24" height="30" fill="#232323"/><rect x="20" y="32" width="24" height="7" fill="#D62839"/><path d="M8 44 h48" stroke-width="5"/>`,
  stick: `<path d="M8 50 L56 16 M36 30 l10 10 M44 24 l2 -12 M18 43 l-2 -10" stroke="#8A5528" stroke-width="5"/>`,
  tree: `<path d="M32 6 L50 30 h-8 L54 46 H10 L22 30 h-8z" fill="#2E9150"/><rect x="28" y="46" width="8" height="10" fill="#8A5528"/>`,
  // CVC pictures
  cat: `<path d="M14 26 L16 8 L28 18 h8 L48 8 L50 26 c0 14 -8 22 -18 22 s-18 -8 -18 -22z" fill="#F2811D"/><circle cx="25" cy="28" r="2" fill="${INK}"/><circle cx="39" cy="28" r="2" fill="${INK}"/><path d="M30 34 h4 l-2 3z" fill="${INK}"/><path d="M32 37 q-3 4 -6 2 M32 37 q3 4 6 2 M8 32 h10 M8 38 l10 -2 M56 32 h-10 M56 38 l-10 -2"/>`,
  dog: `<ellipse cx="32" cy="32" rx="16" ry="17" fill="#e0b17f"/><path d="M17 20 c-8 2 -9 20 -3 24 c4 -6 5 -12 5 -18z" fill="#8A5528"/><path d="M47 20 c8 2 9 20 3 24 c-4 -6 -5 -12 -5 -18z" fill="#8A5528"/><circle cx="26" cy="29" r="2" fill="${INK}"/><circle cx="38" cy="29" r="2" fill="${INK}"/><ellipse cx="32" cy="37" rx="4" ry="3" fill="${INK}"/><path d="M32 40 v4 M27 44 q5 4 10 0"/><path d="M30 46 q2 6 4 0" fill="#F294B4"/>`,
  sun: `<circle cx="32" cy="32" r="13" fill="#F7C934"/><path d="M32 6 v8 M32 50 v8 M6 32 h8 M50 32 h8 M13.6 13.6 l5.6 5.6 M44.8 44.8 l5.6 5.6 M13.6 50.4 l5.6 -5.6 M44.8 19.2 l5.6 -5.6" stroke="#F2811D"/>`,
  pig: `<circle cx="32" cy="34" r="19" fill="#F294B4"/><path d="M16 22 l-2 -12 l12 6z M48 22 l2 -12 l-12 6z" fill="#F294B4"/><ellipse cx="32" cy="39" rx="8" ry="6" fill="#f7b8cc"/><circle cx="29" cy="39" r="1.6" fill="${INK}"/><circle cx="35" cy="39" r="1.6" fill="${INK}"/><circle cx="24" cy="28" r="2" fill="${INK}"/><circle cx="40" cy="28" r="2" fill="${INK}"/>`,
  bed: `<rect x="8" y="30" width="48" height="14" fill="#62C0E8"/><rect x="12" y="24" width="14" height="8" fill="#fff"/><path d="M8 18 v34 M56 30 v22 M8 44 h48"/><path d="M26 30 c8 -4 20 -4 30 0" fill="#2861B8"/>`,
  fox: `<path d="M10 14 L24 22 h16 L54 14 L50 34 L32 54 L14 34z" fill="#F2811D"/><path d="M14 34 L32 54 L50 34 c-6 0 -12 2 -18 8 c-6 -6 -12 -8 -18 -8z" fill="#fff"/><circle cx="25" cy="31" r="2" fill="${INK}"/><circle cx="39" cy="31" r="2" fill="${INK}"/><circle cx="32" cy="50" r="2.5" fill="${INK}"/>`,
  bus: `<rect x="6" y="14" width="52" height="30" fill="#F7C934"/><rect x="11" y="19" width="10" height="9" fill="#62C0E8"/><rect x="25" y="19" width="10" height="9" fill="#62C0E8"/><rect x="39" y="19" width="14" height="9" fill="#62C0E8"/><circle cx="18" cy="46" r="5" fill="${INK}"/><circle cx="46" cy="46" r="5" fill="${INK}"/><path d="M6 34 h52"/>`,
  cup: `<path d="M14 18 h30 l-3 32 h-24z" fill="#D62839"/><path d="M43 24 c10 0 10 14 -2 14"/><path d="M22 12 q2 -4 0 -6 M30 12 q2 -4 0 -6"/>`,
  pen: `<path d="M12 52 L16 40 L44 12 L52 20 L24 48z" fill="#2861B8"/><path d="M12 52 L16 40 L24 48z" fill="#fff"/><path d="M40 16 l8 8"/>`,
  box: `<path d="M10 22 L32 12 L54 22 L32 32z" fill="#e0b17f"/><path d="M10 22 v24 L32 56 V32z" fill="#C98B4F"/><path d="M54 22 v24 L32 56 V32z" fill="#A86B3C"/>`,
  bug: `<ellipse cx="32" cy="36" rx="16" ry="18" fill="#D62839"/><path d="M32 18 v36"/><circle cx="32" cy="16" r="7" fill="${INK}"/><circle cx="25" cy="30" r="3" fill="${INK}"/><circle cx="39" cy="30" r="3" fill="${INK}"/><circle cx="25" cy="44" r="3" fill="${INK}"/><circle cx="39" cy="44" r="3" fill="${INK}"/><path d="M28 10 l-4 -5 M36 10 l4 -5"/>`,
  fan: `<circle cx="32" cy="26" r="18" fill="#fff"/><path d="M32 26 c-2 -10 4 -14 8 -12 c2 4 -2 10 -8 12z M32 26 c10 -2 14 4 12 8 c-4 2 -10 -2 -12 -8z M32 26 c2 10 -4 14 -8 12 c-2 -4 2 -10 8 -12z M32 26 c-10 2 -14 -4 -12 -8 c4 -2 10 2 12 8z" fill="#62C0E8"/><path d="M32 44 v12 M22 58 h20"/>`,
  bag: `<path d="M12 24 h40 l-4 32 h-32z" fill="#2E9150"/><path d="M22 24 c0 -14 20 -14 20 0"/>`,
  map: `<path d="M8 14 l16 -6 l16 6 l16 -6 v42 l-16 6 l-16 -6 l-16 6z" fill="#F8D5B8"/><path d="M24 8 v42 M40 14 v42"/><path d="M14 30 q8 -8 14 2 t16 -4" stroke="#D62839" stroke-dasharray="3 4"/>`,
  van: `<path d="M6 44 V18 h34 l14 12 v14z" fill="#62C0E8"/><path d="M40 18 v14 h14" /><rect x="12" y="23" width="10" height="8" fill="#fff"/><rect x="26" y="23" width="10" height="8" fill="#fff"/><circle cx="18" cy="46" r="5" fill="${INK}"/><circle cx="44" cy="46" r="5" fill="${INK}"/>`
};
function pic(k) {
  const f = typeof PIC2 !== 'undefined' && PIC2[k];
  if (!f) return svgWrap(PIC[k] || '');
  const g = makeG(), body = f(g);
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${g.defs.join('')}</defs><g stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

/* Toolbar icons (same line style) */
const ICON = {
  crayon: `<path d="M10 46 L38 18 l8 8 L18 54z" fill="currentColor"/><path d="M38 18 l6 -10 l12 12 l-10 6z" fill="currentColor"/><path d="M16 40 l8 8 M26 30 l8 8"/>`,
  pencil: `<path d="M12 52 l3 -11 L44 12 l8 8 L23 49z" fill="#F7C934"/><path d="M12 52 l3 -11 l8 8z" fill="#f3d3b0"/><path d="M12 52 l1.5 -5 l3.5 3.5z" fill="currentColor"/><path d="M40 16 l8 8"/>`,
  marker: `<path d="M14 50 L40 24 l10 10 L24 60z" fill="#fff"/><path d="M40 24 l8 -8 l10 10 l-8 8z" fill="currentColor"/><path d="M14 50 l-6 6 l4 4 l6 -6z" fill="currentColor"/>`,
  fill: `<path d="M14 30 L32 12 L50 30 L32 48z" fill="#fff"/><path d="M14 30 h36 L32 48z" fill="currentColor"/><path d="M52 34 c4 6 6 10 3 13 c-3 2 -6 0 -6 -3 c0 -3 2 -6 3 -10z" fill="currentColor"/><path d="M32 12 l-6 -6"/>`,
  eraser: `<path d="M8 40 L32 16 L52 36 L36 52 H20z" fill="#F294B4"/><path d="M8 40 L20 52 H36 L22 38z" fill="#fff"/><path d="M20 56 h36"/>`,
  undo: `<path d="M22 14 L10 26 L22 38"/><path d="M10 26 h28 c10 0 16 6 16 14 s-6 14 -16 14 h-10"/>`,
  clear: `<path d="M14 18 h36 M26 18 v-6 h12 v6 M18 18 l3 36 h22 l3 -36z" fill="#fff"/><path d="M28 26 v20 M36 26 v20"/>`,
  eye: `<path d="M6 32 c8 -12 16 -18 26 -18 s18 6 26 18 c-8 12 -16 18 -26 18 s-18 -6 -26 -18z" fill="#fff"/><circle cx="32" cy="32" r="8" fill="currentColor"/>`,
  scissors: `<circle cx="16" cy="46" r="8" fill="#D62839"/><circle cx="16" cy="18" r="8" fill="#D62839"/><path d="M22 41 L56 20 M22 23 L56 44"/>`,
  rotL: `<path d="M20 14 L8 22 L20 30"/><path d="M8 22 h24 c12 0 20 8 20 18 s-8 16 -18 16"/>`,
  rotR: `<path d="M44 14 L56 22 L44 30"/><path d="M56 22 h-24 c-12 0 -20 8 -20 18 s8 16 18 16"/>`,
  flip: `<path d="M32 6 v52" stroke-dasharray="4 4"/><path d="M26 14 L8 50 h18z" fill="currentColor"/><path d="M38 14 L56 50 h-18z" fill="#fff"/>`,
  front: `<rect x="8" y="8" width="30" height="30" fill="#fff"/><rect x="24" y="24" width="32" height="32" fill="currentColor"/>`,
  back: `<rect x="24" y="24" width="32" height="32" fill="#fff"/><rect x="8" y="8" width="30" height="30" fill="currentColor"/>`,
  soundOn: `<path d="M8 24 h10 l14 -12 v40 l-14 -12 h-10z" fill="#fff"/><path d="M40 22 c5 5 5 15 0 20 M46 16 c9 9 9 23 0 32"/>`,
  soundOff: `<path d="M8 24 h10 l14 -12 v40 l-14 -12 h-10z" fill="#fff"/><path d="M42 24 l14 16 M56 24 l-14 16"/>`,
  full: `<path d="M8 22 V8 h14 M42 8 h14 v14 M56 42 v14 H42 M22 56 H8 V42"/>`,
  home: `<path d="M8 30 L32 8 L56 30"/><path d="M14 26 v28 h36 v-28"/><rect x="27" y="38" width="10" height="16" fill="currentColor"/>`,
  print: `<rect x="16" y="8" width="32" height="14" fill="#fff"/><rect x="6" y="22" width="52" height="22" fill="currentColor"/><rect x="16" y="36" width="32" height="20" fill="#fff"/><path d="M22 44 h20 M22 50 h14"/>`,
  save: `<path d="M32 8 v32 M20 28 l12 12 l12 -12"/><path d="M8 44 v12 h48 v-12"/>`,
  gallery: `<rect x="6" y="10" width="52" height="40" fill="#fff"/><rect x="12" y="16" width="16" height="14" fill="currentColor"/><rect x="34" y="16" width="18" height="14" fill="currentColor"/><rect x="12" y="34" width="40" height="10" fill="currentColor"/><path d="M14 50 l-4 8 M50 50 l4 8"/>`,
  key: `<circle cx="20" cy="32" r="12" fill="#fff"/><path d="M32 32 h24 M48 32 v10 M56 32 v8"/>`,
  check: `<path d="M10 34 L26 50 L54 16" stroke-width="6"/>`,
  next: `<path d="M8 32 h42 M36 18 l14 14 l-14 14" stroke-width="5"/>`,
  back2: `<path d="M56 32 h-42 M28 18 l-14 14 l14 14" stroke-width="5"/>`,
  glue: `<rect x="22" y="22" width="20" height="34" fill="#F7C934"/><rect x="24" y="10" width="16" height="12" fill="#fff"/><path d="M22 30 h20"/>`,
  pen2: `<path d="M12 52 l3 -11 L44 12 l8 8 L23 49z" fill="#fff"/><path d="M40 16 l8 8"/>`,
  sparkle: `<path d="M32 6 C34 24 40 30 58 32 C40 34 34 40 32 58 C30 40 24 34 6 32 C24 30 30 24 32 6z" fill="#F7C934"/>`,
  close: `<path d="M14 14 L50 50 M50 14 L14 50" stroke-width="6"/>`,
  shuffle: `<path d="M8 20 h12 c10 0 14 24 24 24 h12 M8 44 h12 c10 0 14 -24 24 -24 h12 M48 12 l8 8 l-8 8 M48 36 l8 8 l-8 8"/>`
};
const icon = k => svgWrap(ICON[k] || '');

/* Real scissors, pointing right, screw at (84,50). Each half is one blade plus the handle on the opposite side. */
function scissorsArt(u, a1 = 0, a2 = 0, cls = true) {
  const half = (c, flip, ang) => `<g class="${cls ? 'half ' + c : ''}"${ang ? ` transform="rotate(${ang} 84 50)"` : ''}><g${flip ? ' transform="matrix(1 0 0 -1 0 100)"' : ''}>
    <path d="M88 52 C77 56 67 60 56 64" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M88 52 C77 56 67 60 56 64" fill="none" stroke="url(#${u}h)" stroke-width="6.5" stroke-linecap="round"/>
    <path fill-rule="evenodd" d="M59 69 a25.5 15 0 1 0 -51 0 a25.5 15 0 1 0 51 0z M51 69 a17.5 8.5 0 1 0 -35 0 a17.5 8.5 0 1 0 35 0z" fill="url(#${u}h)" stroke="${INK}" stroke-width="2.5"/>
    <path d="M16 63 c6 -4 16 -5 24 -4" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M77 50 L197 50 C183 46 152 42 112 40.5 L86 41.5 C80 42.5 76.5 46 77 50z" fill="url(#${u}b)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M92 47.6 L182 49" stroke="#fff" stroke-opacity=".85" stroke-width="1.4"/></g></g>`;
  return `<defs><linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7fafc"/><stop offset=".55" stop-color="#c3cbd2"/><stop offset="1" stop-color="#8a949c"/></linearGradient><linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".5" stop-color="#D62839"/><stop offset="1" stop-color="#8e1424"/></linearGradient></defs>`
    + half('h2', true, a2) + half('h1', false, a1)
    + `<circle cx="84" cy="50" r="5.8" fill="#dde3e7" stroke="${INK}" stroke-width="2"/><path d="M81.2 47.2 l5.6 5.6" stroke="${INK}" stroke-width="1.6"/>`;
}

/* Craft-table props seen from above */
const DECOR = {
  scissors: `<svg viewBox="-6 -40 212 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-16 100 50)">${scissorsArt('dsc', -9, 9, false)}</g></svg>`,
  glue: svgWrap(`<g transform="rotate(14 60 120)"><rect x="34" y="70" width="52" height="150" fill="#F7C934"/><rect x="34" y="70" width="52" height="24" fill="#D9A21B"/><rect x="34" y="200" width="52" height="20" fill="#D9A21B"/><rect x="40" y="110" width="40" height="70" fill="#fff"/><path d="M46 126 h28 M46 140 h20 M46 154 h26"/><rect x="38" y="16" width="44" height="54" fill="#fff"/><path d="M38 30 h44"/></g>`, '0 0 120 240'),
  cup: svgWrap(`<rect x="16" y="20" width="16" height="70" fill="#F7C934" transform="rotate(-10 24 55)"/><path d="M14 24 l10 -18 l10 16z" fill="#f3d3b0" transform="rotate(-10 24 55)"/><rect x="40" y="10" width="16" height="80" fill="#2861B8"/><path d="M40 12 l8 -16 l8 16z" fill="#f3d3b0"/><rect x="62" y="18" width="16" height="72" fill="#D62839" transform="rotate(12 70 55)"/><path d="M62 20 l8 -16 l8 16z" fill="#f3d3b0" transform="rotate(12 70 55)"/><path d="M8 60 h80 l-6 70 h-68z" fill="#2E9150"/><path d="M8 60 h80"/><path d="M14 76 h68 M16 92 h64" stroke="#1A5E3A"/>`, '0 -8 96 142'),
  crayons: svgWrap(['#D62839', '#2E9150', '#2861B8', '#F7C934', '#7A4AA0', '#F2811D'].map((c, i) =>
    `<g transform="translate(${10 + i * 22} ${8 + (i % 2) * 10}) rotate(${(i - 2.5) * 6} 9 60)"><rect x="0" y="16" width="18" height="96" fill="${c}"/><path d="M0 16 L9 0 L18 16z" fill="${c}"/><rect x="0" y="34" width="18" height="44" fill="#fff" opacity=".85"/><path d="M3 44 h12 M3 66 h12" stroke-width="2"/></g>`).join(''), '0 0 150 130'),
  ruler: svgWrap(`<rect x="4" y="8" width="232" height="34" fill="#f2e3b3"/>${Array.from({ length: 23 }, (_, i) => `<path d="M${14 + i * 10} 8 v${i % 5 ? 8 : 14}" stroke-width="2"/>`).join('')}`, '0 0 240 50')
};

/* A small Christmas sparkle (4-point star, flat colour, no glow) */
const SPARK = c => `<svg viewBox="0 0 64 64"><path d="M32 2 C34 24 40 30 62 32 C40 34 34 40 32 62 C30 40 24 34 2 32 C24 30 30 24 32 2z" fill="${c}" stroke="${INK}" stroke-width="3"/></svg>`;
