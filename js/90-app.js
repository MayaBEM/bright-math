'use strict';
/* Start screen, teacher mode, start-up */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
const THUMBS = {};
async function craftThumb(k) {
  if (THUMBS[k]) return THUMBS[k];
  await loadCraft(k);
  const c = renderCraft(k, { w: 360, h: 400 }, a => exampleCanvas(k, a), { pad: 10, shadow: 8 });
  return THUMBS[k] = c.toDataURL();
}
function showStart() {
  const s = $('#start'); s.innerHTML = '';
  const left = el('div', 'st-left');
  left.innerHTML = `<img class="st-logo" src="${LOGO}" alt="Bright EngMath"><div class="sign"><h1>Christmas<br>Paper Craft Studio</h1><p>Color it. Cut it. Glue it. Print it.</p></div><div class="st-steps"><span><b>1</b>Color</span><span><b>2</b>Cut</span><span><b>3</b>Glue</span><span><b>4</b>Write</span><span><b>5</b>Print</span></div>`;
  const row = el('div', 'st-btns');
  row.append(btn('Class Gallery', 'gallery', '', showGallery), btn('Print pages', 'print', '', () => openPrint()), btn('Teacher', 'key', '', askPin), btn('Full screen', 'full', '', toggleFull), soundBtn());
  left.appendChild(row);
  const right = el('div', 'st-right');
  right.appendChild(el('h2', 'pick', 'Pick a craft'));
  const grid = el('div', 'crafts');
  SET.crafts.forEach((k, i) => {
    const c = el('button', 'craftcard', `<span class="tape"></span><span class="thumb"></span><span class="cname">${CRAFT_CFG[k].title}</span>`); c.type = 'button';
    c.style.setProperty('--r', ((i % 3) - 1) * 1.2 + 'deg'); c.dataset.k = k;
    c.addEventListener('click', () => { SFX.unlock(); SFX.tap(); openCraft(k); });
    craftThumb(k).then(u => { const t = $('.thumb', c); t.innerHTML = `<img src="${u}" alt="">`; });
    grid.appendChild(c);
  });
  grid.dataset.n = SET.crafts.length;
  right.appendChild(grid);
  s.append(left, right);
  show('start');
}

/* ---------- Teacher mode ---------- */
function askPin() {
  let code = '';
  const m = modal(`<h2>Teacher</h2><p>Enter the PIN.</p><div class="pinshow"><i></i><i></i><i></i><i></i></div><div class="keypad"></div><div class="mrow"></div>`, 'small pin');
  const kp = $('.keypad', m);
  const upd = () => $$('.pinshow i', m).forEach((d, i) => d.classList.toggle('on', i < code.length));
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].forEach(k => {
    const b = el('button', 'key', k); b.type = 'button';
    b.addEventListener('click', () => {
      SFX.tap();
      if (k === 'C') code = ''; else if (k === 'OK') { check(); return; } else if (code.length < 4) code += k;
      upd(); if (code.length === 4) setTimeout(check, 120);
    });
    kp.appendChild(b);
  });
  function check() { if (code === String(SET.pin)) { closeModal(); teacherPanel(); } else { SFX.oops(); code = ''; upd(); $('.pinshow', m).classList.add('shake'); setTimeout(() => $('.pinshow', m).classList.remove('shake'), 400); } }
  $('.mrow', m).append(btn('Close', 'close', 'ghost', closeModal));
}
function seg(name, opts, val, onSet) {
  const d = el('div', 'seg2');
  opts.forEach(([v, l]) => { const b = el('button', String(v) === String(val) ? 'on' : '', l); b.type = 'button'; b.addEventListener('click', () => { SFX.tap(); $$('button', d).forEach(x => x.classList.toggle('on', x === b)); onSet(v); saveSettings(); }); d.appendChild(b); });
  const r = el('div', 'prow'); r.append(el('span', '', name), d); return r;
}
function teacherPanel() {
  const m = modal(`<h2>Teacher settings</h2><div class="tbody"></div><div class="mrow"></div>`, 'teacher');
  const b = $('.tbody', m);
  const cr = el('div', 'prow'); cr.appendChild(el('span', '', 'Crafts'));
  const cg = el('div', 'seg2 multi');
  CRAFT_ORDER.forEach(k => {
    const t = el('button', SET.crafts.includes(k) ? 'on' : '', CRAFT_CFG[k].title); t.type = 'button';
    t.addEventListener('click', () => {
      SFX.tap(); const on = SET.crafts.includes(k);
      if (on && SET.crafts.length === 1) return hint('Keep at least one craft.');
      SET.crafts = on ? SET.crafts.filter(x => x !== k) : CRAFT_ORDER.filter(x => x === k || SET.crafts.includes(x));
      t.classList.toggle('on', !on); saveSettings();
    });
    cg.appendChild(t);
  });
  cr.appendChild(cg); b.appendChild(cr);
  b.appendChild(seg('Stay in the lines', [[true, 'On'], [false, 'Off']], SET.stayIn, v => SET.stayIn = v));
  b.appendChild(seg('Auto color button', [[true, 'On'], [false, 'Off']], SET.autoColour !== false, v => SET.autoColour = v));
  b.appendChild(seg('Auto cut button', [[true, 'On'], [false, 'Off']], SET.autoCut, v => SET.autoCut = v));
  b.appendChild(seg('Building', [[true, 'Snap into place'], [false, 'Free design']], SET.snap, v => SET.snap = v));
  b.appendChild(seg('Writing step', [[true, 'On'], [false, 'Off']], SET.write, v => SET.write = v));
  b.appendChild(seg('Writing lines', [['primary', 'Primary (K–1)'], ['regular', 'Regular (Grades 2–3)']], SET.lines, v => { SET.lines = v; PR.lines = v; }));
  b.appendChild(seg('Learning add-on', ADDON_TYPES, SET.addon, v => SET.addon = v));
  b.appendChild(seg('Add-on level', [[1, 'Level 1'], [2, 'Level 2'], [3, 'Level 3']], SET.level, v => SET.level = +v));
  b.appendChild(el('p', 'small th', 'กิจกรรมเสริมจะขึ้นบนลูกบอลของต้นคริสต์มาส เขากวาง และกระดุมสโนว์แมน เด็กต้องตอบให้ถูกก่อนจึงจะกาวชิ้นนั้นได้ · Level 1 = อนุบาล, Level 2 = ป.1–2, Level 3 = ป.2–3'));
  // teacher tips in Thai
  const tip = el('div', 'tips'); const tabs = el('div', 'seg2'); const txt = el('p', 'tiptxt th');
  CRAFT_ORDER.forEach((k, i) => { const t = el('button', i ? '' : 'on', CRAFT_CFG[k].title); t.type = 'button'; t.addEventListener('click', () => { $$('button', tabs).forEach(x => x.classList.toggle('on', x === t)); txt.textContent = CRAFT_CFG[k].tip; }); tabs.appendChild(t); });
  txt.textContent = CRAFT_CFG[CRAFT_ORDER[0]].tip;
  tip.append(el('h3', '', 'Teacher tip'), tabs, txt); b.appendChild(tip);
  const pinRow = el('label', 'prow', `<span>Change PIN</span><input type="text" inputmode="numeric" maxlength="4" pattern="[0-9]*" value="${SET.pin}" aria-label="New PIN">`);
  $('input', pinRow).addEventListener('change', e => { const v = e.target.value.replace(/\D/g, ''); if (v.length === 4) { SET.pin = v; saveSettings(); hint('PIN saved.'); } else { e.target.value = SET.pin; hint('The PIN needs 4 numbers.'); } });
  b.appendChild(pinRow);
  const danger = el('div', 'mrow left');
  danger.append(btn('Clear class gallery', 'clear', 'red', () => confirmBox('Delete every craft in the class gallery?', 'Delete', () => { store.del('gallery'); hint('The gallery is empty now.'); })),
    btn('Reset everything', 'undo', 'ghost', () => confirmBox('Reset all settings and the gallery?', 'Reset', () => { store.del('gallery'); store.del('settings'); SET = Object.assign({}, DEFAULT_SETTINGS); SET.crafts = CRAFT_ORDER.slice(); saveSettings(); showStart(); hint('Everything is reset.'); })));
  b.appendChild(danger);
  $('.mrow', m).append(btn('Done', 'check', 'green', () => { closeModal(); showStart(); }));
  m.classList.add('sticky');
}

/* ---------- start ---------- */
window.addEventListener('DOMContentLoaded', async () => {
  makeTextures();
  document.addEventListener('pointerdown', () => SFX.unlock(), { once: true });
  showStart();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.body.classList.add('fonts'));
});
