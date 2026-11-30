'use strict';
/* Line icons for the buttons, and the craft props on the table (scissors, glue stick, crayons), drawn as SVG. */
const ICONS = {
  crayon: '<path d="M6 18l9-9 3 3-9 9H6z" fill="var(--c,#e4572e)"/><path d="M15 9l2-2 3 3-2 2"/><path d="M6 18v3h3"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z" fill="var(--c,#f3b33d)"/><path d="M14 7l3 3M4 20l4-1"/>',
  marker: '<path d="M7 14l7-9 5 4-7 9z" fill="var(--c,#2a9d8f)"/><path d="M7 14l-3 6 7-2"/>',
  fill: '<path d="M5 12l7-7 7 7-7 7z" fill="#fff"/><path d="M5 12h14" /><path d="M19 15c0 2 1 3 1 4a1 1 0 0 1-2 0c0-1 1-2 1-4z" fill="var(--c,#4d8fd6)"/>',
  eraser: '<path d="M4 15l8-8 7 7-5 5H8z" fill="#f6b49a"/><path d="M8 11l7 7M4 21h16"/>',
  undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a5 5 0 0 1 0 10h-3"/>',
  clear: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  scissors: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5L20 18M8.5 15.5L20 6"/>',
  glue: '<rect x="8" y="9" width="8" height="12"/><path d="M9 9V5h6v4"/><path d="M10 13h4"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  soundOn: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  soundOff: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8"/><path d="M7 14h10v7H7z"/>',
  save: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v4h16v-4"/>',
  book: '<path d="M3 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  shelf: '<path d="M3 20h18M3 13h18"/><path d="M5 13V6h3v7M9 13V4h3v9M14 13l2-7 3 1-2 6M5 20v-4h3v4M10 20v-5h4v5"/>',
  star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  shuffle: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  door: '<rect x="5" y="3" width="14" height="18"/><circle cx="15" cy="12" r="1"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M15 14c3 0 6 2 6 6"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  cover: '<rect x="4" y="3" width="16" height="18"/><path d="M8 8h8M8 12h5"/>',
  tip: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 1 4 10.5c-.8.8-1 1.5-1 2.5H9c0-1-.2-1.7-1-2.5A6 6 0 0 1 12 3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'
};
const icon = (k, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ''}</svg>`;

/* craft props lying on the wooden table */
const PROPS = {
  scissors: `<svg viewBox="0 0 220 120" class="prop"><g stroke="#2a2420" stroke-width="4" stroke-linejoin="round">
    <path d="M96 58L206 22l6 8-104 40z" fill="#d9dde2"/><path d="M96 66L206 98l4-9-104-30z" fill="#c7ccd2"/>
    <ellipse cx="52" cy="38" rx="34" ry="24" fill="#e4572e"/><ellipse cx="52" cy="38" rx="18" ry="11" fill="#c9a57a"/>
    <ellipse cx="52" cy="86" rx="34" ry="24" fill="#e4572e"/><ellipse cx="52" cy="86" rx="18" ry="11" fill="#c9a57a"/>
    <path d="M80 48l22 12M80 76l22-12" fill="none"/><circle cx="100" cy="62" r="6" fill="#8d939b"/></g></svg>`,
  glue: `<svg viewBox="0 0 70 190" class="prop"><g stroke="#2a2420" stroke-width="4" stroke-linejoin="round">
    <rect x="10" y="44" width="50" height="136" fill="#f3b33d"/><rect x="10" y="80" width="50" height="58" fill="#fff7e8"/>
    <path d="M18 100h34M18 116h24" stroke-width="3"/><rect x="14" y="18" width="42" height="28" fill="#fffdf6"/><path d="M18 18c0-12 34-12 34 0" fill="#fffdf6"/></g></svg>`,
  crayon: c => `<svg viewBox="0 0 40 170" class="prop crayon"><g stroke="#2a2420" stroke-width="3.5" stroke-linejoin="round">
    <path d="M8 40h24v122H8z" fill="${c}"/><path d="M8 40l12-30 12 30z" fill="${c}"/><path d="M8 62h24M8 140h24" stroke-width="3"/><path d="M8 70h24v62H8z" fill="#fff7e8" opacity=".55"/></g></svg>`
};
