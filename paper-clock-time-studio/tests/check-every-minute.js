/* Checks every minute of the day (00:00-23:59) against an independent reference.
   Run: node tests/check-every-minute.js */
const TW = require('../src/time.js');
let fails = 0, checks = 0;
const eq = (a, b, what) => { checks++; if (a !== b) { fails++; if (fails < 40) console.log('FAIL', what, '\n  got:', JSON.stringify(a), '\n  want:', JSON.stringify(b)); } };

/* --- independent reference (written separately, plain if/else) --- */
const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
function n2w(n) {
  if (n <= 20) return W[n];
  const tens = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty' }[Math.floor(n / 10)];
  return n % 10 ? tens + '-' + W[n % 10] : tens;
}
function refPastTo(H, M, o) {
  const h12 = H % 12 === 0 ? 12 : H % 12;
  const n12 = (H + 1) % 12 === 0 ? 12 : (H + 1) % 12;
  if (M === 0) return n2w(h12) + ' o\'clock';
  if (M === 15) return 'quarter ' + o.past + ' ' + n2w(h12);
  if (M === 30) return o.half === 'thirty' ? n2w(h12) + ' thirty' : 'half past ' + n2w(h12);
  if (M === 45) return 'quarter ' + o.to + ' ' + n2w(n12);
  if (M < 30) return n2w(M) + (M % 5 === 0 ? '' : M === 1 ? ' minute' : ' minutes') + ' ' + o.past + ' ' + n2w(h12);
  const r = 60 - M;
  return n2w(r) + (r % 5 === 0 ? '' : r === 1 ? ' minute' : ' minutes') + ' ' + o.to + ' ' + n2w(n12);
}
function refDigital(H, M) {
  const h12 = H % 12 === 0 ? 12 : H % 12;
  if (M === 0) return n2w(h12) + ' o\'clock';
  if (M < 10) return n2w(h12) + ' oh ' + n2w(M);
  return n2w(h12) + ' ' + n2w(M);
}
function ref24(H, M, oh) {
  if (M === 0) return (H === 0 ? 'zero' : H < 10 ? 'oh ' + n2w(H) : n2w(H)) + ' hundred';
  const hw = H === 0 ? (oh ? 'zero zero' : 'zero') : H < 10 ? (oh ? 'oh ' : '') + n2w(H) : n2w(H);
  return hw + ' ' + (M < 10 ? 'oh ' + n2w(M) : n2w(M));
}
function refMil(H, M) {
  const hw = H === 0 ? 'zero' : H < 10 ? 'oh ' + n2w(H) : n2w(H);
  return hw + ' ' + (M === 0 ? 'hundred' : M < 10 ? 'oh ' + n2w(M) : n2w(M)) + ' hours';
}
function refPeriod(t) {
  if (t === 0 || t === 720) return '';
  if (t < 720) return 'in the morning';
  if (t < 18 * 60) return 'in the afternoon';
  if (t < 21 * 60) return 'in the evening';
  return 'at night';
}
const pad = (n) => (n < 10 ? '0' : '') + n;
const OPTS = [
  { past: 'past', to: 'to', half: 'half past', ohNine: false },
  { past: 'after', to: 'of', half: 'thirty', ohNine: true }
];

for (let t = 0; t < 1440; t++) {
  const H = Math.floor(t / 60), M = t % 60, h12 = H % 12 === 0 ? 12 : H % 12;
  // digital
  eq(TW.digital12(t), h12 + ':' + pad(M), 'digital12 ' + t);
  eq(TW.digital24(t), pad(H) + ':' + pad(M), 'digital24 ' + t);
  eq(TW.ampm(t), H < 12 ? 'a.m.' : 'p.m.', 'ampm ' + t);
  for (const o of OPTS) {
    eq(TW.say('pastto', t, o), refPastTo(H, M, o), 'pastto ' + t + ' ' + o.past);
    eq(TW.text(TW.lines('pastto', t, o)[0]), 'It\'s ' + refPastTo(H, M, o) + '.', 'pastto line ' + t);
    eq(TW.say('h24', t, o), ref24(H, M, o.ohNine), 'h24 ' + t + ' oh=' + o.ohNine);
    const l12 = TW.lines('ampm', t, o).map(TW.text);
    eq(l12[0], 'It\'s ' + h12 + ':' + pad(M) + ' ' + (H < 12 ? 'a.m.' : 'p.m.'), 'ampm line ' + t);
    if (t === 0) eq(l12[1], 'It\'s twelve o\'clock midnight.', 'midnight');
    else if (t === 720) eq(l12[1], 'It\'s twelve o\'clock noon.', 'noon');
    else eq(l12[1], 'It\'s ' + refPastTo(H, M, o) + ' ' + refPeriod(t) + '.', 'ampm words ' + t);
  }
  eq(TW.say('digital', t), refDigital(H, M), 'digital words ' + t);
  eq(TW.say('military', t), refMil(H, M), 'military ' + t);
  eq(TW.text(TW.lines('h24', t)[0]), pad(H) + ':' + pad(M) + ' is ' + ref24(H, M, false) + '.', 'h24 line ' + t);
  // special
  const sp = TW.text(TW.lines('special', t)[0]);
  if (t === 0) eq(sp, 'It\'s midnight.', 'special midnight');
  else if (t === 720) eq(sp, 'It\'s noon. It\'s midday.', 'special noon');
  else {
    checks++;
    const ok = /^It's (just after |nearly |about )?.+\.$/.test(sp) && !/\s\s/.test(sp) && !/ \./.test(sp);
    if (!ok) { fails++; console.log('FAIL special format', t, sp); }
    if (M >= 1 && M <= 7) { const base = t - M; eq(sp, 'It\'s just after ' + (base === 0 ? 'midnight' : base === 720 ? 'noon' : n2w(h12) + ' o\'clock ' + refPeriod(base)) + '.', 'just after ' + t); }
    if (M >= 53) { const nx = (t - M + 60) % 1440; const nh = Math.floor(nx / 60), nh12 = nh % 12 === 0 ? 12 : nh % 12; eq(sp, 'It\'s nearly ' + (nx === 0 ? 'midnight' : nx === 720 ? 'noon' : n2w(nh12) + ' o\'clock ' + refPeriod(nx)) + '.', 'nearly ' + t); }
    if (M > 7 && M < 53 && M % 5 !== 0) { const r = t - M + Math.round(M / 5) * 5; eq(sp, 'It\'s about ' + refPastTo(Math.floor(r / 60), r % 60, OPTS[0]) + ' ' + refPeriod(r) + '.', 'about ' + t); }
  }
  // o'clock style
  const oc = TW.text(TW.lines('oclock', t)[0]);
  if (M === 0) eq(oc, 'It\'s ' + n2w(h12) + ' o\'clock.', 'oclock ' + t);
  // period & band consistency with a.m./p.m.
  if (t !== 0 && t !== 720) { checks++; const p = TW.periodPhrase(t); if ((H < 12) !== (p === 'in the morning')) { fails++; console.log('FAIL period vs ampm', t, p); } }
  // parse round trip
  eq(TW.parse(pad(H) + ':' + pad(M)).t, t, 'parse 24h ' + t);
  eq(TW.parse(h12 + ':' + pad(M) + (H < 12 ? ' am' : ' pm')).t, t, 'parse 12h ' + t);
  eq(TW.parse(h12 + ':' + pad(M) + (H < 12 ? ' a.m.' : ' p.m.')).t, t, 'parse 12h dots ' + t);
}

/* examples from the brief */
const X = (t, style, want, o) => eq(TW.say(style, t, o || OPTS[0]), want, 'example ' + style + ' ' + t);
X(14 * 60 + 35, 'pastto', 'twenty-five to three');
X(14 * 60 + 10, 'pastto', 'ten past two');
X(14 * 60 + 15, 'pastto', 'quarter past two');
X(14 * 60 + 30, 'pastto', 'half past two');
X(14 * 60 + 45, 'pastto', 'quarter to three');
X(14 * 60 + 15, 'pastto', 'quarter after two', OPTS[1]);
X(14 * 60 + 35, 'pastto', 'twenty-five of three', OPTS[1]);
X(14 * 60 + 30, 'pastto', 'two thirty', OPTS[1]);
X(9 * 60 + 5, 'pastto', 'five past nine');
X(9 * 60 + 5, 'digital', 'nine oh five');
X(14 * 60 + 10, 'digital', 'two ten');
X(14 * 60 + 45, 'digital', 'two forty-five');
X(14 * 60 + 10, 'h24', 'fourteen ten');
X(9 * 60 + 5, 'h24', 'nine oh five');
X(9 * 60 + 5, 'h24', 'oh nine oh five', OPTS[1]);
X(14 * 60, 'military', 'fourteen hundred hours');
X(9 * 60, 'military', 'oh nine hundred hours');
eq(TW.text(TW.lines('ampm', 14 * 60 + 10)[0]), 'It\'s 2:10 p.m.', 'ampm example');
eq(TW.text(TW.lines('ampm', 14 * 60 + 10)[1]), 'It\'s ten past two in the afternoon.', 'ampm words example');
eq(TW.text(TW.lines('ampm', 13 * 60)[0]), 'It\'s 1:00 p.m.', '13:00 = 1 p.m.');
eq(TW.text(TW.lines('special', 720)[0]), 'It\'s noon. It\'s midday.', '12:00 noon');
eq(TW.text(TW.lines('pastto', 720)[0]), 'It\'s twelve o\'clock.', '12:00 twelve o\'clock');
eq(TW.text(TW.lines('special', 0)[0]), 'It\'s midnight.', '00:00 midnight');
eq(TW.text(TW.lines('oclock', 14 * 60)[0]), 'It\'s two o\'clock.', 'o\'clock example');

/* elapsed: every start/duration in the practice ranges */
let ec = 0;
for (let s = 8 * 60; s <= 17 * 60 + 59; s++) for (let d = 1; d <= 210; d++) {
  const e = s + d; if (e > 21 * 60) continue;
  // count-on method must equal the real difference
  const pts = [s]; for (let hh = Math.floor(s / 60) + 1; hh * 60 < e; hh++) pts.push(hh * 60); pts.push(e);
  let sum = 0; for (let i = 0; i < pts.length - 1; i++) sum += pts[i + 1] - pts[i];
  checks++; ec++; if (sum !== d) { fails++; console.log('FAIL elapsed', s, d); }
  const txt = TW.dur(d), hh = Math.floor(d / 60), mm = d % 60;
  const want = [hh ? hh + (hh === 1 ? ' hour' : ' hours') : '', mm || !hh ? mm + (mm === 1 ? ' minute' : ' minutes') : ''].filter(Boolean).join(' ');
  eq(txt, want, 'dur ' + d);
}
eq(TW.dur(85), '1 hour 25 minutes', 'film example');
console.log('elapsed combinations checked:', ec);
console.log(fails ? 'FAILED ' + fails + ' of ' + checks : 'ALL ' + checks + ' CHECKS PASSED');
process.exit(fails ? 1 : 0);
