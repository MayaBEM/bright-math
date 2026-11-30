'use strict';
/* Step 5: write the sentence for each page with frames and a word bank, then "Check my page". */
const WR = { active: null };
/* -ing word with the rule shown in colour */
function ingHTML(base) {
  const v = VERBS[base]; if (!v) return esc(base);
  const [ing, rule] = v;
  if (rule === 'add') return `${base}<u class="r-add">ing</u>`;
  if (rule === 'drop') return `${base.slice(0, -1)}<u class="r-drop">ing</u>`; // the e is dropped: dance -> danc + ing
  return `${base}<u class="r-double">${base.slice(-1)}ing</u>`;
}
function ingPlain(base) { const v = VERBS[base]; if (!v) return esc(base); const [ing, rule] = v; return rule === 'add' ? `${base}<u class="r-add">ing</u>` : rule === 'drop' ? `${base.slice(0, -1)}<u class="r-drop">ing</u>` : `${base}<u class="r-double">${base.slice(-1)}ing</u>`; }
const ruleTip = rule => `<span class="rtag r-${rule}">${ING_RULES[rule].name}</span>`;

function bankFor(cat, p) {
  const out = []; // {text, html, pic}
  const r = p.room;
  if (cat === 'name') out.push({ text: BOOK.name, pic: FRIENDS[BOOK.friend].happy });
  if (cat === 'prep') PREPS.forEach(w => out.push({ text: w, prep: w }));
  if (cat === 'place') { BOOK.rooms.forEach(rr => spotList(rr).forEach(s => { if (!out.some(o => o.text === s.word)) out.push({ text: s.word, spot: [rr, s] }); })); out.sort((a, b) => (b.spot[0] === r) - (a.spot[0] === r)); }
  if (cat === 'thing') { const here = spotList(r).map(s => p.under[s.id]).filter(u => u.k === 'thing').map(u => u.v); Object.keys(THINGS).sort((a, b) => here.includes(b) - here.includes(a)).slice(0, 14).forEach(k => out.push({ text: THINGS[k], pic: 'thing:' + k })); }
  if (cat === 'animal') { const here = spotList(r).map(s => p.under[s.id].v); ACT_ORDER.slice().sort((a, b) => here.includes(b) - here.includes(a)).forEach(a => { out.push({ text: ACTS[a].animal, pic: ACTS[a].img }); if (BOOK.level === 3) out.push({ text: ACTS[a].pl, pic: ACTS[a].img, two: true }); }); }
  if (cat === 'action') { const here = spotList(r).map(s => p.under[s.id].v); [...new Set(here.concat(ACT_ORDER).map(a => ACTS[a].base))].forEach(b => { const a = ACT_ORDER.find(k => ACTS[k].base === b); out.push({ text: b, pic: ACTS[a].img, base: true }); out.push({ text: VERBS[b][0], html: ingHTML(b), pic: ACTS[a].img }); }); }
  if (cat === 'phrase') { const u = p.under[p.focus]; spotList(r).map(s => p.under[s.id].v).concat(ACT_ORDER).filter((a, i, arr) => arr.indexOf(a) === i).forEach(a => out.push({ text: actIng(a, u.pl), pic: ACTS[a].img })); }
  if (cat === 'answer') { const pl = p.under[p.focus].pl; (pl ? ['Yes, they are.', 'No, they aren\'t.'] : ['Yes, it is.', 'No, it isn\'t.']).forEach(t => out.push({ text: t })); }
  return out;
}
function prepPic(w) { // a small picture for each preposition: a ball and a box
  const c = canvas(90, 70), x = c.getContext('2d'); pen(x, 3); x.fillStyle = '#fff';
  const box = () => rr(x, 28, 26, 34, 34, 2);
  const ball = (bx, by) => { x.fillStyle = '#E4572E'; circ(x, bx, by, 9); x.fillStyle = '#fff'; };
  if (w === 'in') { box(); ball(45, 46); x.fillStyle = 'rgba(255,255,255,.0)'; }
  if (w === 'on') { box(); ball(45, 16); }
  if (w === 'under') { rr(x, 22, 8, 46, 8, 2); ln(x, 26, 16, 26, 60); ln(x, 64, 16, 64, 60); ball(45, 50); }
  if (w === 'behind') { ball(52, 30); box(); }
  if (w === 'next to') { box(); ball(76, 50); }
  return c.toDataURL();
}

function stepWrite() {
  panelHead('Write', BOOK.type === 'A' ? 'Write the question and the answer for each page.' : `Write about the animal. Level ${BOOK.level}.`);
  pageTabs(() => drawWrite());
  nextBtn('Next: Cover', 'cover');
  drawWrite();
}
function drawWrite() {
  const p = BOOK.pages[M.page]; M.stage.innerHTML = ''; M.panel.innerHTML = '';
  const col = el('div', 'writecol'); M.stage.appendChild(col);
  const pw = el('div', 'fitbox wpic'), frame = el('div', 'wframe'); pw.appendChild(frame); col.appendChild(pw);
  const view = PageView(BOOK, p, { noPeek: true }); frame.appendChild(view.el); fitInto(pw, frame, W0 / H0);
  view.setOpen(p.focus, true, true); view.leafEls[p.focus].forEach(n => n.classList.add('nofx'));
  view.onTap = sid => { const on = !view.open.has(sid); view.setOpen(sid, on); if (on) view.surprise(sid); };
  const card = el('div', 'wcard'); col.appendChild(card);
  const lines = frameLines(BOOK, p); WR.inputs = [];
  lines.forEach((l, li) => {
    const row = el('div', 'wline');
    l.forEach((t, ti) => {
      if (typeof t === 'string') { row.appendChild(el('span', 'wt', esc(t))); return; }
      if (t.cat === 'free') {
        const ta = el('textarea', 'free'); ta.rows = 2; ta.placeholder = 'Write your own sentence about this page.'; ta.value = p.own || ''; ta.setAttribute('aria-label', 'Your own sentence');
        ta.addEventListener('input', () => { p.own = ta.value; ta.classList.remove('ok', 'bad'); }); ta.addEventListener('focus', () => setActive({ t, li, ti, inp: ta }, p));
        row.classList.add('ownrow'); row.appendChild(el('span', 'wt own', 'My sentence:')); row.appendChild(ta); WR.inputs.push({ t, li, ti, inp: ta }); return;
      }
      const inp = el('input', 'blank cat-' + t.cat); inp.value = p.answers[li + ':' + ti] || ''; inp.setAttribute('aria-label', t.cat); inp.autocapitalize = 'off'; inp.spellcheck = false; inp.setAttribute('autocomplete', 'off');
      const size = () => { inp.style.width = Math.max(4.5, (inp.value.length || 4) * 0.62 + 1.6) + 'em'; }; size();
      inp.addEventListener('input', () => { p.answers[li + ':' + ti] = inp.value; inp.classList.remove('ok', 'bad'); size(); });
      inp.addEventListener('focus', () => setActive({ t, li, ti, inp }, p));
      row.appendChild(inp); WR.inputs.push({ t, li, ti, inp, size });
    });
    card.appendChild(row);
  });
  const bank = el('div', 'bank'); WR.bank = bank;
  M.panel.appendChild(el('h3', 'bh', 'Word bank'));
  M.panel.appendChild(bank);
  const fb = el('div', 'feedback'); WR.fb = fb;
  M.foot.querySelectorAll('.chk').forEach(n => n.remove());
  const chk = btn('Check my page', 'check', 'chk wide', () => checkPage(p)); M.panel.appendChild(chk); M.panel.appendChild(fb);
  if (BOOK.type === 'B') M.panel.appendChild(btn('Make it -ing game', 'play', 'wide', () => ingGame({ verbs: spotList(p.room).map(s => ACTS[p.under[s.id].v].base), back: true })));
  M.panel.appendChild(btn('Fill it for me', 'eye', 'ghost wide', () => { WR.inputs.forEach(o => { if (o.t.cat === 'free') return; o.inp.value = blankAnswer(o.t, p); p.answers[o.li + ':' + o.ti] = o.inp.value; o.size && o.size(); }); SFX.tap(); }));
  const first = WR.inputs.find(o => !o.inp.value) || WR.inputs[0]; if (first) setActive(first, p);
}
function setActive(o, p) {
  WR.active = o; WR.inputs.forEach(x => x.inp.classList.toggle('act', x === o));
  const bank = WR.bank; bank.innerHTML = '';
  const cat = o.t.cat === 'free' ? null : o.t.cat;
  const items = cat ? bankFor(cat, p) : bankFor('animal', p).slice(0, 8).concat(bankFor('action', p).filter(x => !x.base).slice(0, 8)).concat(BOOK.rooms.map(r => ({ text: 'in the ' + ROOMS[r].label })));
  items.forEach(it => {
    const b = el('button', 'chip' + (it.base ? ' base' : '') + (it.two ? ' two' : ''), (it.pic ? `<img src="${picThumb(it.pic)}" alt="">` : it.prep ? `<img src="${prepPic(it.prep)}" alt="">` : it.spot ? `<img src="${spotThumb(it.spot[0], it.spot[1], 80)}" alt="">` : '') + `<span>${it.html || esc(it.text)}</span>`);
    b.type = 'button';
    b.addEventListener('pointerdown', e => e.preventDefault()); // keep the text box focused
    b.addEventListener('click', () => {
      SFX.pick(); const a = WR.active; if (!a) return;
      if (a.t.cat === 'free') { const v = a.inp.value; a.inp.value = (v && !/\s$/.test(v) ? v + ' ' : v) + it.text; p.own = a.inp.value; a.inp.focus(); return; }
      a.inp.value = it.text; p.answers[a.li + ':' + a.ti] = it.text; a.inp.classList.remove('ok', 'bad'); a.size && a.size();
      const i = WR.inputs.indexOf(a), nx = WR.inputs.slice(i + 1).find(x => !x.inp.value); if (nx) { nx.inp.focus(); setActive(nx, p); }
    });
    bank.appendChild(b);
  });
  if (!items.length) bank.appendChild(el('p', 'small', 'Type your words.'));
}

/* ---------- Check my page ---------- */
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
function checkBlank(t, v, p) {
  const raw = v.trim(); if (!raw) return { ok: false, msg: 'Fill in the blank.' };
  const w = norm(raw);
  if (t.cat === 'name') { if (w !== norm(BOOK.name)) return { ok: false, msg: `The name is ${BOOK.name}.` }; if (raw[0] !== raw[0].toUpperCase()) return { ok: false, msg: `A name starts with a capital letter: ${BOOK.name}.` }; return { ok: true }; }
  if (t.cat === 'answer') {
    const want = t.ans; if (raw === want) return { ok: true };
    if (raw[0] !== raw[0].toUpperCase()) return { ok: false, msg: 'Start the sentence with a capital letter.' };
    if (norm(raw).replace(/[.,]/g, '') === norm(want).replace(/[.,]/g, '')) { if (!/\.$/.test(raw)) return { ok: false, msg: 'Put a full stop (.) at the end.' }; return { ok: false, msg: 'Put a comma (,) after Yes or No.' }; }
    return { ok: false, msg: 'Look at the picture again. Is it right? Choose Yes or No.' };
  }
  if (raw !== raw.toLowerCase() && t.cat !== 'name' && !/^(TV|I)\b/.test(raw)) return { ok: false, msg: 'This word does not need a capital letter.' };
  if (t.cat === 'action' || t.cat === 'phrase') {
    const first = w.split(' ')[0];
    if (VERBS[first]) { const [ing, rule] = VERBS[first]; return { ok: false, msg: `Add -ing: <b>${first}</b> → <b>${ingHTML(first)}</b> ${ruleTip(rule)}`, ing: true }; }
    const mis = ingMistake(first); if (mis) return { ok: false, msg: `Check the spelling: <b>${mis.base}</b> → <b>${ingHTML(mis.base)}</b> ${ruleTip(mis.rule)}<br><small>${ING_RULES[mis.rule].tip}</small>`, ing: true };
    if (t.cat === 'phrase') {
      const truth = t.not, act = ACT_ORDER.find(a => norm(actIng(a, t.pl)) === w);
      if (!act) return { ok: false, msg: 'Choose a doing word from the word bank.' };
      if (guessRight(act, truth)) return { ok: false, msg: `Look again: ${t.pl ? 'they ARE' : 'it IS'} ${actIng(truth, t.pl)}! Write something ${t.pl ? 'they aren\'t' : 'it isn\'t'} doing.` };
      return { ok: true };
    }
    if (w === norm(t.ans)) return { ok: true };
    return { ok: false, msg: `Look at the picture again. Is it ${esc(raw)}?` };
  }
  if (w === norm(t.ans)) return { ok: true };
  if (t.cat === 'thing' && norm(t.ans).replace(/^an? /, '') === w.replace(/^an? /, '')) return { ok: false, msg: `Use a or an: ${t.ans}.` };
  if (t.cat === 'animal' && BOOK.level === 3) { const A = Object.values(ACTS).find(a => a.animal === w || a.pl === w); const T = Object.values(ACTS).find(a => a.animal === norm(t.ans) || a.pl === norm(t.ans)); if (A && T && A === T) return { ok: false, msg: norm(t.ans) === T.pl ? `There are two. Write ${T.pl}.` : `There is one. Write ${T.animal}.` }; }
  return { ok: false, msg: 'Look at the picture again.' };
}
function checkOwn(text, p) {
  const s = text.trim(); if (!s) return { ok: false, msg: 'Write your own sentence.' };
  if (s[0] !== s[0].toUpperCase()) return { ok: false, msg: 'Start your sentence with a capital letter.' };
  if (!/[.!?]$/.test(s)) return { ok: false, msg: 'Put a full stop (.) at the end.' };
  if (/\bi\b/.test(s)) return { ok: false, msg: 'Write I as a capital letter.' };
  const words = s.toLowerCase().match(/[a-z']+/g) || [];
  for (const w of words) { const mis = ingMistake(w); if (mis) return { ok: false, msg: `Check the spelling: <b>${mis.base}</b> → <b>${ingHTML(mis.base)}</b> ${ruleTip(mis.rule)}`, ing: true }; }
  const here = spotList(p.room).map(t => ({ u: p.under[t.id], s: t }));
  const found = here.find(h => words.includes(ACTS[h.u.v].animal) || words.includes(ACTS[h.u.v].pl));
  if (!found) return { ok: false, msg: 'Write about an animal on this page.' };
  const A = ACTS[found.u.v], two = words.includes(A.pl);
  if (two && words.includes('is') && !words.includes('are')) return { ok: false, msg: `Two or more: use <b>are</b>. The ${A.pl} are ...` };
  if (!two && words.includes('are') && !words.includes('is')) return { ok: false, msg: `One animal: use <b>is</b>. The ${A.animal} is ...` };
  const ings = words.filter(w => /ing$/.test(w) && Object.values(VERBS).some(v => v[0] === w));
  if (!ings.length) return { ok: false, msg: 'Use an -ing word, like ' + A.ing + '.' };
  if (!ings.includes(A.ing) && !(found.u.v === 'cake' && ings.includes('eating'))) return { ok: false, msg: `Look again: is the ${A.animal} ${ings[0]}?` };
  return { ok: true };
}
function checkPage(p) {
  let bad = 0, msgs = [];
  WR.inputs.forEach(o => {
    const r = o.t.cat === 'free' ? checkOwn(o.inp.value, p) : checkBlank(o.t, o.inp.value, p);
    o.inp.classList.toggle('ok', r.ok); o.inp.classList.toggle('bad', !r.ok);
    if (!r.ok) { bad++; if (msgs.length < 3) msgs.push(r.msg); }
  });
  if (!bad) { SFX.star(); WR.fb.innerHTML = `<div class="good">${icon('star')} Great writing! Capital letters, full stops and spelling are all right.</div>`; p.checked = true; }
  else { SFX.oops(); WR.fb.innerHTML = `<div class="tips"><b>Almost! Look at the red boxes:</b>${msgs.map(m => `<p>${m}</p>`).join('')}</div>`; }
  return bad;
}
