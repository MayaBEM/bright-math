'use strict';
/* Step 4: the character holds a writing card with a sentence frame. Type, or tap words in the word bank. */
function frameParts() { let i = 0; return W.cfg.frame.map(s => s === B ? { blank: i++ } : { text: s }); }
function ensureCard() {
  if (W.card) return;
  const [hx, hy] = W.cfg.hand; const w = 470, h = 330;
  W.cardBox = { x: hx, y: hy, w, h };
  const c = el('div', 'wcard'); c.style.cssText = `left:${W.cardBox.x}px;top:${W.cardBox.y}px;width:${w}px;height:${h}px`;
  const body = el('div', 'wc-body');
  W.written = W.written.length ? W.written : frameParts().filter(p => 'blank' in p).map(() => '');
  frameParts().forEach(p => {
    if (p.text) body.appendChild(document.createTextNode(p.text));
    else {
      const inp = el('input', 'blank'); inp.type = 'text'; inp.value = W.written[p.blank] || ''; inp.dataset.i = p.blank; inp.setAttribute('aria-label', 'Blank ' + (p.blank + 1));
      inp.autocomplete = 'off'; inp.spellcheck = true; inp.maxLength = 60;
      const fit = () => { inp.style.width = Math.max(90, Math.min(400, (inp.value.length + 2) * 15)) + 'px'; };
      inp.fit = fit; inp.addEventListener('input', () => setBlank(p.blank, inp.value, inp));
      inp.addEventListener('focus', () => focusBlank(p.blank));
      fit(); body.appendChild(inp);
    }
  });
  c.append(el('div', 'wc-pin'), body);
  $('.pieces', W.world).appendChild(c); W.card = c;
  c.style.zIndex = 5;
}
function setBlank(i, v, from) {
  W.written[i] = v;
  $$('.blank').forEach(b => { if (+b.dataset.i === i) { if (b !== from) b.value = v; b.fit && b.fit(); } });
}
function focusBlank(i) { W.focusBlank = i; $$('.blank').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); }
/* the same sentence frame in the panel, big enough to read on a phone */
function panelEditor() {
  const d = el('div', 'wedit');
  frameParts().forEach(p => {
    if (p.text) d.appendChild(document.createTextNode(p.text));
    else {
      const inp = el('input', 'blank'); inp.type = 'text'; inp.dataset.i = p.blank; inp.value = W.written[p.blank] || ''; inp.maxLength = 60; inp.autocomplete = 'off';
      inp.setAttribute('aria-label', 'Blank ' + (p.blank + 1));
      inp.fit = () => { inp.style.width = Math.max(70, Math.min(260, (inp.value.length + 2) * 10)) + 'px'; }; inp.fit();
      inp.addEventListener('input', () => setBlank(p.blank, inp.value, inp)); inp.addEventListener('focus', () => focusBlank(p.blank));
      d.appendChild(inp);
    }
  });
  return d;
}
function enterWrite() {
  ensureCard(); W.mode = 'build'; layoutBuild(true);
  panelHead('Write about it', 'Type in the card, or tap a word.');
  W.panel.appendChild(panelEditor());
  const bank = el('div', 'wbank');
  const blanks = W.written.length;
  for (let b = 0; b < blanks; b++) {
    const items = W.cfg.bank.filter(x => x[2] === b); if (!items.length) continue;
    if (blanks > 1) bank.appendChild(el('div', 'wb-h', `Blank ${b + 1}`));
    const row = el('div', 'wb-row');
    items.forEach(([word, ic, bi]) => {
      const chip = el('button', 'wchip', (ic ? `<span class="wpic">${pic(ic)}</span>` : '') + `<span>${word}</span>`); chip.type = 'button';
      chip.addEventListener('click', () => { SFX.tap(); putWord(word, bi); });
      row.appendChild(chip);
    });
    bank.appendChild(row);
  }
  W.panel.appendChild(bank);
  W.panel.appendChild(btn('Clear the card', 'clear', 'wide', () => { W.written.forEach((_, i) => setBlank(i, '')); focusBlank(0); }));
  nextBtn('Next: Save and Print');
  W.h = { down() { select(null); } };
}
function putWord(word, bi) {
  const n = W.written.length, empty = i => !W.written[i];
  let t = [W.focusBlank, bi].find(i => i != null && i < n && empty(i));
  if (t == null) { t = W.written.findIndex((_, i) => empty(i)); if (t < 0) t = W.focusBlank != null ? W.focusBlank : bi; }
  setBlank(t, word); $$('.blank').forEach(b => { if (+b.dataset.i === t) { b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 500); } });
  const next = W.written.findIndex((_, i) => empty(i)); focusBlank(next >= 0 ? next : null);
}
/* the sentence with the child's words (for PNG and print) */
function cardSentence() {
  return frameParts().map(p => p.text != null ? { t: p.text } : { t: (W.written[p.blank] || '').trim() || '______', w: true });
}
