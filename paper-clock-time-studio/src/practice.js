/* ===== PRACTICE ===== */
const LEVELS = [
  { n: 1, name: 'Level 1', sub: 'o\'clock and half past' },
  { n: 2, name: 'Level 2', sub: 'quarter past and quarter to' },
  { n: 3, name: 'Level 3', sub: '5-minute times' },
  { n: 4, name: 'Level 4', sub: '1-minute times' },
  { n: 5, name: 'Level 5', sub: 'a.m./p.m., 24-hour, elapsed time' }
];
function levelMinutes(level) {
  if (level === 0) return [0];
  if (level <= 1) return [0, 30];
  if (level === 2) return [0, 15, 30, 45];
  if (level === 3) return Array.from({ length: 12 }, (_, i) => i * 5);
  return Array.from({ length: 60 }, (_, i) => i);
}
function okMinute(m, level) { return levelMinutes(level).includes(m); }
function randTime(level, day) {
  const mins = S.set.hourOnly ? [0] : levelMinutes(level);
  const hr = 1 + rnd(12);
  let t = (hr % 12) * 60 + pick(mins);
  if (day) t += rnd(2) * 720;
  return t;
}
function answerStyle() {
  if (S.set.styles.includes('pastto')) return 'pastto';
  if (S.set.styles.includes('digital')) return 'digital';
  return 'num';
}
function timeText(t, style) {
  style = style || answerStyle();
  if (style === 'num') return TW.digital12(t);
  return TW.say(style, t, wordOpts());
}
function timeTextHTML(t, style) {
  style = style || answerStyle();
  if (style === 'num') return '<span class="wh">' + TW.h12(TW.hh(t)) + '</span>:<span class="wm">' + TW.pad(TW.mm(t)) + '</span>';
  return TW.html(TW.sayTokens(style, t, wordOpts()));
}
function normWords(s) {
  return String(s).toLowerCase().replace(/[’`]/g, '\'').replace(/^\s*(it's|it is|its)\s+/, '').replace(/[.!?,]/g, '').replace(/-/g, ' ')
    .replace(/\ba quarter\b/g, 'quarter').replace(/\bo clock\b/g, 'o\'clock').replace(/\s+/g, ' ').trim();
}
function acceptedWordAnswers(t) {
  const out = new Set();
  ['past', 'after'].forEach((p) => ['to', 'of', 'till'].forEach((to) => ['half past', 'thirty'].forEach((hf) => {
    const o = { past: p, to, half: hf, ohNine: false };
    const a = normWords(TW.say('pastto', t, o)); out.add(a); out.add(a.replace(/ minutes?\b/, ''));
  })));
  out.add(normWords(TW.say('digital', t)));
  if (TW.mm(t) === 0) out.add(normWords(TW.num(TW.h12(TW.hh(t)))));
  return out;
}
/* kid-friendly explanation of reading a clock */
function explainRead(t) {
  const hr = TW.h12(TW.hh(t)), nx = TW.h12(TW.hh(t) + 1), m = TW.mm(t);
  const o = wordOpts();
  let s = '<ol class="expl">';
  if (m === 0) s += '<li>The short <b class="wh">hour hand</b> points to <b class="wh">' + hr + '</b>.</li><li>The long <b class="wm">minute hand</b> points to <b>12</b>. So it is <b>o\'clock</b>.</li>';
  else {
    s += '<li>The short <b class="wh">hour hand</b> has passed <b class="wh">' + hr + '</b>' + (m >= 30 ? ' (it is nearly at ' + nx + ')' : '') + '. The hour is <b class="wh">' + hr + '</b>.</li>';
    if (m % 5 === 0) s += '<li>The long <b class="wm">minute hand</b> points to <b>' + (m / 5) + '</b>. ' + (m / 5) + ' × 5 = <b class="wm">' + m + ' minutes</b>.</li>';
    else { const base = Math.floor(m / 5); s += '<li>Count the <b class="wm">minutes</b> in fives' + (base ? ' to ' + base + ' (' + base * 5 + ')' : '') + ', then in ones: <b class="wm">' + m + ' minutes</b>.</li>'; }
    if (m > 30) s += '<li>' + m + ' minutes past ' + hr + ' is ' + (60 - m) + ' minutes <b class="to">' + o.to + '</b> <b class="wh">' + nx + '</b>.</li>';
  }
  s += '<li>Digital: <b><span class="wh">' + hr + '</span>:<span class="wm">' + TW.pad(m) + '</span></b></li></ol>';
  return s;
}
function wordsFeedback(t) {
  let st = S.set.styles.filter((x) => x !== 'military' && x !== 'h24' && x !== 'ampm' && x !== 'special');
  if (!st.length) st = ['pastto'];
  return '<div class="fbwords">' + wordsHTML(t, st) + '</div>';
}
function miniClock(host, t, extra) {
  const c = new PaperClock(host, clockOpts(Object.assign({ mini: true }, extra || {})));
  c.setTime(t);
  return c;
}

/* --- daily activities --- */
const ACTS = [
  { k: 'wake', who: 'Mia', s: 'gets up at', lo: 330, hi: 450, why: 'People get up in the morning.' },
  { k: 'breakfast', who: 'Leo', s: 'eats breakfast at', lo: 390, hi: 510, why: 'Breakfast is in the morning.' },
  { k: 'school', who: 'Ava', s: 'goes to school at', lo: 420, hi: 510, why: 'Children go to school in the morning.' },
  { k: 'garden', who: 'Grandma', s: 'waters the garden at', lo: 540, hi: 660, why: 'This is in the morning, before lunch.' },
  { k: 'lunch', who: 'Sam', s: 'has lunch at', lo: 720, hi: 795, why: 'Lunch is in the middle of the day, after 12 noon.' },
  { k: 'play', who: 'Zoe', s: 'plays in the park at', lo: 900, hi: 1050, why: 'Playing after school is in the afternoon.' },
  { k: 'homework', who: 'Ben', s: 'starts homework at', lo: 960, hi: 1080, why: 'Homework after school is in the afternoon.' },
  { k: 'dinner', who: 'Lily', s: 'has dinner at', lo: 1080, hi: 1170, why: 'Dinner is in the evening.' },
  { k: 'bath', who: 'Noah', s: 'has a bath at', lo: 1140, hi: 1200, why: 'A bath before bed is in the evening.' },
  { k: 'read', who: 'Emma', s: 'reads a bedtime story at', lo: 1170, hi: 1230, why: 'A bedtime story is in the evening.' },
  { k: 'sleep', who: 'Jack', s: 'is fast asleep at', lo: 60, hi: 240, why: 'Being fast asleep at this time means the middle of the night, after midnight.' }
];
const ROUTINE = [
  { k: 'wake', s: 'I get up at', lo: 360, hi: 450 },
  { k: 'breakfast', s: 'I have breakfast at', lo: 420, hi: 480 },
  { k: 'school', s: 'I go to school at', lo: 480, hi: 525 },
  { k: 'lunch', s: 'I have lunch at', lo: 720, hi: 780 },
  { k: 'play', s: 'I play in the park at', lo: 930, hi: 1020 },
  { k: 'homework', s: 'I do my homework at', lo: 1020, hi: 1080 },
  { k: 'dinner', s: 'I have dinner at', lo: 1080, hi: 1140 },
  { k: 'bath', s: 'I have a bath at', lo: 1140, hi: 1185 },
  { k: 'read', s: 'I read a story at', lo: 1185, hi: 1230 },
  { k: 'sleep', s: 'I go to bed at', lo: 1230, hi: 1290 }
];
const ECTX = [
  { k: 'film', dur: 'The film starts at {s} and ends at {e}. How long is the film?', end: 'The film starts at {s}. It lasts {d}. What time does it end?', start: 'The film ends at {e}. It lasts {d}. What time does it start?' },
  { k: 'bus', dur: 'The bus leaves at {s} and arrives at {e}. How long is the bus ride?', end: 'The bus leaves at {s}. The ride takes {d}. What time does it arrive?', start: 'The bus arrives at {e}. The ride takes {d}. What time did it leave?' },
  { k: 'swim', dur: 'The swimming lesson starts at {s} and finishes at {e}. How long is the lesson?', end: 'The swimming lesson starts at {s}. It lasts {d}. What time does it finish?', start: 'The swimming lesson finishes at {e}. It lasts {d}. What time does it start?' },
  { k: 'piano', dur: 'Piano practice starts at {s} and finishes at {e}. How long is the practice?', end: 'Piano practice starts at {s}. It lasts {d}. What time does it finish?', start: 'Piano practice finishes at {e}. It lasts {d}. What time does it start?' },
  { k: 'cake', dur: 'The cake goes into the oven at {s} and comes out at {e}. How long does it bake?', end: 'The cake goes into the oven at {s}. It bakes for {d}. What time does it come out?', start: 'The cake comes out of the oven at {e}. It baked for {d}. What time did it go in?' },
  { k: 'picnic', dur: 'The picnic starts at {s} and ends at {e}. How long is the picnic?', end: 'The picnic starts at {s}. It lasts {d}. What time does it end?', start: 'The picnic ends at {e}. It lasts {d}. What time does it start?' }
];
function elapsedDurations(level) {
  if (level <= 1) return [30, 60, 90, 120, 150, 180];
  if (level === 2) return Array.from({ length: 12 }, (_, i) => (i + 1) * 15);
  if (level === 3) return Array.from({ length: 36 }, (_, i) => (i + 1) * 5).filter((d) => d >= 15);
  if (level === 4) return Array.from({ length: 161 }, (_, i) => i + 20);
  return Array.from({ length: 181 }, (_, i) => i + 60);
}
function elapsedParts(s, e) {
  const pts = [s];
  for (let hh = Math.floor(s / 60) + 1; hh * 60 < e; hh++) pts.push(hh * 60);
  pts.push(e);
  const parts = [];
  for (let i = 0; i < pts.length - 1; i++) if (pts[i + 1] > pts[i]) parts.push([pts[i], pts[i + 1]]);
  return parts;
}
function explainElapsed(s, e, ampm) {
  const lab = (t) => TW.digital12(t) + (ampm ? ' ' + TW.ampm(t) : '');
  const parts = elapsedParts(s, e);
  let li = parts.map(([a, b]) => '<li>' + lab(a) + ' → ' + lab(b) + ' is <b class="wm">' + ((b - a) === 60 ? '1 hour' : (b - a) + ' minutes') + '</b></li>').join('');
  const mins = parts.filter(([a, b]) => b - a !== 60).map(([a, b]) => b - a);
  const hours = parts.filter(([a, b]) => b - a === 60).length;
  const mt = mins.reduce((x, y) => x + y, 0);
  let sum = '';
  if (mins.length > 1) sum = mins.join(' + ') + ' = ' + mt + ' minutes' + (mt >= 60 ? ' = 1 hour ' + (mt - 60) + ' minutes' : '') + '. ';
  li += '<li>' + sum + (hours ? 'Add ' + hours + (hours === 1 ? ' hour' : ' hours') + '. ' : '') + 'Total: <b>' + TW.dur(e - s) + '</b></li>';
  return '<ol class="expl">' + li + '</ol>' + timelineHTML(s, e, 3, { ampm });
}

/* ===== QUESTION TYPES ===== */
const QT = {
  read: { name: 'Read the clock', desc: 'Look at the clock. What time is it?', icon: 'read' },
  set: { name: 'Set the clock', desc: 'Drag the hands to show the time.', icon: 'set' },
  match: { name: 'Match', desc: 'Match each clock to its digital time and words.', icon: 'match' },
  words: { name: 'Write it in words', desc: 'Build the time in words.', icon: 'words' },
  ampm: { name: 'a.m. or p.m.?', desc: 'Is it a.m. or p.m.? Think about the activity.', icon: 'ampm' },
  convert: { name: '12-hour and 24-hour', desc: 'Change the time to the other clock.', icon: 'convert' },
  elapsed: { name: 'Elapsed time', desc: 'How long does it take?', icon: 'elapsed' },
  myday: { name: 'My day', desc: 'Put the day in order and set the clock.', icon: 'myday' }
};
const QT_ICON = {
  read: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#FFD84D"/><circle cx="50" cy="50" r="32" fill="#FFF8E4"/><path d="M50 50V24" stroke="#2C6FD1" stroke-width="6" stroke-linecap="round"/><path d="M50 50l14 10" stroke="#E0412F" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#D9A21B"/></svg>',
  set: '<svg viewBox="0 0 100 100"><circle cx="46" cy="50" r="38" fill="#8ED6A8"/><circle cx="46" cy="50" r="30" fill="#F3FBF2"/><path d="M46 50l20 -14" stroke="#2C6FD1" stroke-width="6" stroke-linecap="round"/><path d="M46 50l-8 14" stroke="#E0412F" stroke-width="8" stroke-linecap="round"/><path d="M70 66 l0 24 l7 -7 l6 12 l5 -3 l-6 -11 l10 0z" fill="#fff" stroke="#2E2622" stroke-width="3" stroke-linejoin="round"/></svg>',
  match: '<svg viewBox="0 0 100 100"><circle cx="24" cy="30" r="16" fill="#FFB38F"/><circle cx="24" cy="30" r="11" fill="#FFF3EA"/><rect x="58" y="16" width="34" height="26" fill="#2E2622"/><text x="75" y="35" font-size="14" text-anchor="middle" fill="#fff" font-weight="700">3:00</text><rect x="20" y="62" width="70" height="24" fill="#fff"/><path d="M28 74h54" stroke="#C9B8A8" stroke-width="4"/><path d="M40 30 H56 M24 46 V60" stroke="#E0412F" stroke-width="3" stroke-dasharray="4 3"/></svg>',
  words: '<svg viewBox="0 0 100 100"><rect x="6" y="20" width="26" height="20" fill="#FFD84D"/><rect x="36" y="20" width="28" height="20" fill="#9AD2F2"/><rect x="68" y="20" width="26" height="20" fill="#FFB38F"/><rect x="14" y="56" width="34" height="20" fill="#8ED6A8"/><rect x="52" y="56" width="34" height="20" fill="#FF9EB5"/><path d="M10 30h18M40 30h20M72 30h18M18 66h26M56 66h26" stroke="#5B4A3A" stroke-width="3"/></svg>',
  ampm: '<svg viewBox="0 0 100 100"><rect x="4" y="20" width="46" height="60" fill="#8FD0F2"/><circle cx="27" cy="46" r="12" fill="#FFC93C"/><rect x="50" y="20" width="46" height="60" fill="#22334D"/><path d="M78 34 a12 12 0 1 0 8 18 a9 9 0 1 1 -8 -18z" fill="#F6E27A"/><text x="27" y="74" font-size="12" text-anchor="middle" fill="#2E2622" font-weight="700">a.m.</text><text x="73" y="74" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">p.m.</text></svg>',
  convert: '<svg viewBox="0 0 100 100"><rect x="6" y="18" width="52" height="28" fill="#2E2622"/><text x="32" y="38" font-size="16" text-anchor="middle" fill="#FFD84D" font-weight="700">3 p.m.</text><rect x="42" y="56" width="52" height="28" fill="#2E2622"/><text x="68" y="76" font-size="16" text-anchor="middle" fill="#7FD3C8" font-weight="700">15:00</text><path d="M30 50 q0 20 10 20" stroke="#E0412F" stroke-width="4" fill="none"/><path d="M36 64 l6 6 -8 3z" fill="#E0412F"/></svg>',
  elapsed: '<svg viewBox="0 0 100 100"><rect x="6" y="56" width="88" height="14" fill="#FFF8E4"/><path d="M14 56v14M38 56v14M62 56v14M86 56v14" stroke="#5B4A3A" stroke-width="2"/><path d="M14 54 Q26 30 38 54" stroke="#2C6FD1" stroke-width="4" fill="none"/><path d="M38 54 Q50 30 62 54" stroke="#2C6FD1" stroke-width="4" fill="none"/><path d="M62 54 Q74 30 86 54" stroke="#E0412F" stroke-width="4" fill="none"/></svg>',
  myday: '<svg viewBox="0 0 100 100"><rect x="6" y="12" width="40" height="34" fill="#FFE7A8"/><circle cx="26" cy="30" r="9" fill="#FFC93C"/><rect x="54" y="12" width="40" height="34" fill="#FFE0CC"/><ellipse cx="74" cy="32" rx="12" ry="6" fill="#F6B93B"/><rect x="6" y="54" width="40" height="34" fill="#E6F6DD"/><rect x="54" y="54" width="40" height="34" fill="#22334D"/><path d="M78 62 a7 7 0 1 0 5 10 a5 5 0 1 1 -5 -10z" fill="#F6E27A"/><text x="12" y="26" font-size="10" fill="#2E2622" font-weight="700">1</text><text x="60" y="26" font-size="10" fill="#2E2622" font-weight="700">2</text></svg>'
};

/* ---- generators ---- */
function genQ(type, level) {
  switch (type) {
    case 'read': return { type, t: randTime(level) };
    case 'set': return { type, t: randTime(level), show: rnd(3) ? 'words' : 'digital' };
    case 'match': {
      const n = (innerWidth < 560 || innerHeight < 820) ? 3 : 4, ts = [];
      let guard = 0;
      while (ts.length < n && guard++ < 200) { const t = randTime(Math.max(level, ts.length < 2 && level === 1 ? 1 : level)); if (!ts.some((x) => x % 720 === t % 720)) ts.push(t); }
      return { type, ts };
    }
    case 'words': return { type, t: randTime(level), show: rnd(2) ? 'analog' : 'digital' };
    case 'ampm': {
      const a = pick(ACTS);
      const mins = levelMinutes(Math.max(level, 2));
      const cands = []; for (let t = a.lo; t <= a.hi; t++) if (mins.includes(t % 60)) cands.push(t);
      return { type, k: a.k, t: pick(cands) };
    }
    case 'convert': {
      const mins = levelMinutes(level);
      let hr = rnd(24); if (rnd(6) === 0) hr = pick([0, 12]);
      return { type, t: hr * 60 + pick(mins), dir: rnd(2) ? 'to24' : 'to12' };
    }
    case 'elapsed': {
      const mins = levelMinutes(Math.min(level, 4));
      const durs = elapsedDurations(level);
      let s, d, guard = 0;
      do { s = (8 + rnd(9)) * 60 + pick(mins); d = pick(durs); guard++; } while ((s + d > 21 * 60 || !mins.includes((s + d) % 60)) && guard < 300);
      const kinds = level >= 4 ? ['dur', 'dur', 'end', 'start'] : ['dur', 'dur', 'end'];
      return { type, s, d, kind: pick(kinds), ctx: rnd(ECTX.length) };
    }
    case 'myday': {
      const idx = shuffle(ROUTINE.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b);
      const mins = levelMinutes(level);
      let prev = 0; const items = [];
      idx.forEach((i) => {
        const r = ROUTINE[i]; const c = [];
        for (let t = Math.max(r.lo, prev + 1); t <= r.hi; t++) if (mins.includes(t % 60)) c.push(t);
        let t = c.length ? pick(c) : (() => { let x = prev + 1; while (!mins.includes(x % 60)) x++; return x; })();
        items.push({ i, t }); prev = t;
      });
      return { type, items, setIdx: rnd(4) };
    }
  }
}

/* ---- distractors ---- */
function readDistractors(t, level) {
  const t12 = t % 720, hr = Math.floor(t12 / 60), m = t12 % 60;
  const n12 = (x) => ((x % 720) + 720) % 720;
  const pri = [n12(t12 + 60), n12(t12 - 60)];
  if (m !== 0 && m !== 30) pri.push(hr * 60 + (60 - m));
  if (m % 5 === 0) { const sh = (m / 5) % 12, sm = ((hr || 12) * 5) % 60; pri.push(sh * 60 + sm); }
  const near = level <= 1 ? [30, -30] : level === 2 ? [15, -15, 30] : level === 3 ? [5, -5, 10, -10] : [1, -1, 2, 5, -5, 10];
  const sec = near.map((d) => n12(t12 + d));
  const valid = (x) => x !== t12 && (S.set.hourOnly ? x % 60 === 0 : okMinute(x % 60, level));
  const out = [];
  shuffle(pri).forEach((x) => { if (out.length < 2 && valid(x) && !out.includes(x)) out.push(x); });
  shuffle(sec).forEach((x) => { if (out.length < 3 && valid(x) && !out.includes(x)) out.push(x); });
  let g = 0; while (out.length < 3 && g++ < 100) { const x = randTime(level) % 720; if (valid(x) && !out.includes(x)) out.push(x); }
  return out;
}
function convertOptions(q) {
  const t = q.t, hr = TW.hh(t), m = TW.mm(t);
  const f24 = (x) => TW.digital24(TW.norm(x)), f12 = (x) => TW.digital12(TW.norm(x)) + ' ' + TW.ampm(TW.norm(x));
  const correct = q.dir === 'to24' ? f24(t) : f12(t);
  const c = new Set([correct]);
  const add = (s) => { if (s && c.size < 4) c.add(s); };
  if (q.dir === 'to24') {
    add(f24(t + 720)); add(TW.pad((hr + 10) % 24) + ':' + TW.pad(m)); add(f24(t + 60)); add(f24(t - 60)); add(TW.pad(hr % 12 + 2) + ':' + TW.pad(m));
  } else {
    add(f12(t + 720)); add(TW.h12(hr >= 10 ? hr - 10 : hr) + ':' + TW.pad(m) + ' ' + TW.ampm(t)); add(f12(t + 60)); add(f12(t - 60)); add(f12(t + 120));
  }
  return { correct, opts: shuffle(Array.from(c)) };
}
function explainConvert(q) {
  const t = q.t, hr = TW.hh(t), m = TW.pad(TW.mm(t)), p = TW.h12(hr);
  const d24 = '<b><span class="wh">' + TW.pad(hr) + '</span>:<span class="wm">' + m + '</span></b>';
  const d12 = '<b><span class="wh">' + p + '</span>:<span class="wm">' + m + '</span> ' + TW.ampm(t) + '</b>';
  if (q.dir === 'to24') {
    if (hr === 0) return '<p>12 a.m. is the hour just after <b>midnight</b>. In 24-hour time it is hour <b class="wh">00</b>. So ' + d12 + ' = ' + d24 + '.</p>';
    if (hr === 12) return '<p>12 p.m. is the hour just after <b>noon</b>. Do not add 12. So ' + d12 + ' = ' + d24 + '.</p>';
    if (hr < 12) return '<p>a.m. times keep the same hour. Write a 0 in front if needed. So ' + d12 + ' = ' + d24 + '.</p>';
    return '<p>p.m. time: <b>add 12</b> to the hour. ' + p + ' + 12 = ' + hr + '. So ' + d12 + ' = ' + d24 + '.</p>';
  }
  if (hr === 0) return '<p>Hour <b class="wh">00</b> is the hour just after <b>midnight</b>: 12 a.m. So ' + d24 + ' = ' + d12 + '.</p>';
  if (hr === 12) return '<p>Hour <b class="wh">12</b> is the hour just after <b>noon</b>: 12 p.m. So ' + d24 + ' = ' + d12 + '.</p>';
  if (hr < 12) return '<p>Hours 01 to 11 are a.m. Keep the hour. So ' + d24 + ' = ' + d12 + '.</p>';
  return '<p>Hours 13 to 23 are p.m. <b>Take away 12</b>: ' + hr + ' − 12 = ' + p + '. So ' + d24 + ' = ' + d12 + '.</p>';
}

/* ===== MINI TESTS (one for each lesson) ===== */
const CORE4 = [['read', 3], ['set', 3], ['words', 2], ['match', 2]];
const TESTS = {
  oclock: { lv: 0, mix: CORE4 }, half: { lv: 1, mix: CORE4 }, quarters: { lv: 2, mix: CORE4 },
  five: { lv: 3, mix: CORE4 }, one: { lv: 4, mix: CORE4 },
  ampm: { lv: 5, mix: [['ampm', 7], ['myday', 3]] },
  h24: { lv: 5, mix: [['convert', 8], ['ampm', 2]] },
  elapsed: { lv: 5, mix: [['elapsed', 4, 3], ['elapsed', 6, 5]] }
};
function buildTest(id) {
  const T = TESTS[id], qs = [];
  T.mix.forEach(([type, n, lv]) => {
    for (let i = 0; i < n; i++) {
      let q, g = 0; const L = lv != null ? lv : T.lv;
      do { q = genQ(type, L); g++; } while (g < 30 && qs.some((x) => JSON.stringify(x) === JSON.stringify(Object.assign({}, q, { lv: L }))));
      q.lv = L; qs.push(q);
    }
  });
  return shuffle(qs);
}
let QUIZ_TEST = false;

/* ===== PRACTICE MENU ===== */
SCREENS.practice = (root, p) => {
  if (p.autostart) { S.set.level = p.level || S.set.level; save(); setTimeout(() => go('quiz', { type: p.autostart, level: p.level || S.set.level, lesson: p.lesson }), 0); return {}; }
  const types = Object.keys(QT).filter((k) => S.set.types[k]);
  const mist = S.prog.mistakes.length;
  root.innerHTML = '<div class="practice"><div class="pagehead"><h2 class="ptitle">Practice</h2><p>Choose a level, then choose a kind of question. ' + S.set.qCount + ' questions in each round.</p></div>' +
    '<div class="levels">' + LEVELS.map((l) => '<button class="lvl' + (S.set.level === l.n ? ' on' : '') + '" data-l="' + l.n + '"><b>' + l.name + '</b><small>' + l.sub + '</small></button>').join('') + '</div>' +
    '<div class="qgrid">' + types.map((k) => '<button class="qcard paper" data-t="' + k + '"><span class="qic">' + QT_ICON[k] + '</span><b>' + QT[k].name + '</b><small>' + QT[k].desc + '</small></button>').join('') +
    '<button class="qcard paper mixed" data-t="mixed"><span class="qic">' + QT_ICON.read + '</span><b>Mixed round</b><small>A bit of everything.</small></button></div>' +
    (mist ? '<div class="fixrow"><button class="btn orange" id="fixBtn">Fix my mistakes (' + mist + ')</button></div>' : '') +
    '<div class="testsec"><h3 class="ptitle small2">Mini tests</h3><p>One short test for each lesson. The answers come at the end.</p><div class="testgrid">' +
    LESSONS.map((l, i) => { const b = S.prog.tests[l.id]; return '<button class="testbtn" data-test="' + l.id + '"><span class="tnum">' + (i + 1) + '</span><b>' + l.title + '</b>' + (b ? '<em>Best: ' + b.best + ' / ' + b.total + '</em>' : '<em>Not taken yet</em>') + '</button>'; }).join('') +
    '</div></div></div>';
  $$('.lvl', root).forEach((b) => b.onclick = () => { S.set.level = +b.dataset.l; save(); $$('.lvl', root).forEach((x) => x.classList.toggle('on', x === b)); SFX.play('tap'); });
  $$('.qcard', root).forEach((b) => b.onclick = () => { SFX.play('tap'); go('quiz', { type: b.dataset.t, level: S.set.level }); });
  $$('.testbtn', root).forEach((b) => b.onclick = () => { SFX.play('tap'); go('quiz', { test: b.dataset.test }); });
  if ($('#fixBtn', root)) $('#fixBtn', root).onclick = () => { SFX.play('tap'); go('quiz', { fix: true, level: S.set.level }); };
};

/* ===== QUIZ RUNNER ===== */
SCREENS.quiz = (root, p) => {
  const level = p.level || S.set.level;
  const enabled = Object.keys(QT).filter((k) => S.set.types[k]);
  let queue = [];
  const isTest = !!p.test;
  const lessonOf = (id) => LESSONS.find((l) => l.id === id);
  QUIZ_TEST = isTest;
  if (isTest) queue = buildTest(p.test);
  else if (p.fix) queue = S.prog.mistakes.slice(0, S.set.qCount).map((x) => Object.assign({}, x, { fixing: true }));
  else for (let i = 0; i < S.set.qCount; i++) {
    const type = p.type === 'mixed' ? pick(enabled.length ? enabled : Object.keys(QT)) : p.type;
    let q, g = 0;
    do { q = genQ(type, level); g++; } while (g < 20 && queue.some((x) => JSON.stringify(x) === JSON.stringify(q)));
    queue.push(q);
  }
  const total = queue.length;
  let idx = 0, score = 0, wrongs = [], timers = [], record = [];
  $('#tbTitle').textContent = isTest ? 'Mini test: ' + lessonOf(p.test).title : p.fix ? 'Fix my mistakes' : (p.type === 'mixed' ? 'Mixed round' : QT[p.type].name) + ' · Level ' + level;
  root.innerHTML = '<div class="quiz' + (isTest ? ' testmode' : '') + '"><div class="qtop"><div class="qprog">' + queue.map(() => '<i></i>').join('') + '</div><div class="qcount"></div></div>' +
    '<div class="qbody"><div class="qmain card paper"></div><div class="qside">' + helperHTML('Let\'s go!', 'happy') + '</div></div></div>';
  const main = $('.qmain', root);
  const prog = $$('.qprog i', root);
  const finishQ = (ok, explain, extraHTML) => {
    const q = queue[idx];
    if (isTest) {
      record.push({ q, ok, explain, extra: extraHTML || '' });
      if (ok) score++;
      else { const clean = Object.assign({}, q); delete clean.lv; if (!S.prog.mistakes.some((x) => JSON.stringify(x) === JSON.stringify(clean))) { S.prog.mistakes.unshift(clean); S.prog.mistakes = S.prog.mistakes.slice(0, 40); } }
      prog[idx].classList.add('done'); const pd = prog[idx]; pd.classList.add('popd');
      main.dataset.locked = '1'; SFX.play('pop');
      setHelper(root, pick(['Answer saved!', 'Got it! Next one.', 'Saved! Keep going.']), 'idle');
      const saved = h('div', { class: 'savedtag' }, 'Answer saved');
      ($('.qwork', main) || main).appendChild(saved);
      timers.push(setTimeout(() => { idx++; if (idx < total) show(); else endTest(); }, 750));
      return;
    }
    prog[idx].classList.add(ok ? 'ok' : 'no');
    if (ok) {
      score++; SFX.play('correct');
      const praise = pick(['Great job!', 'Brilliant!', 'You got it!', 'Super!', 'Well done!', 'Fantastic!']);
      setHelper(root, praise, 'happy'); cheer(praise);
      if (q.fixing) S.prog.mistakes = S.prog.mistakes.filter((x) => JSON.stringify(Object.assign({}, x, { fixing: true })) !== JSON.stringify(q));
    } else {
      SFX.play('wrong');
      setHelper(root, pick(['Good try! Let\'s look together.', 'Almost! Look at the clock.', 'Hmm, not this time. Let\'s check.']), 'think');
      const clean = Object.assign({}, q); delete clean.fixing;
      if (!S.prog.mistakes.some((x) => JSON.stringify(x) === JSON.stringify(clean))) { S.prog.mistakes.unshift(clean); S.prog.mistakes = S.prog.mistakes.slice(0, 40); }
      wrongs.push(q);
    }
    save();
    const fb = h('div', { class: 'feedback ' + (ok ? 'ok' : 'no') },
      '<div class="fbhead">' + (ok ? '<span class="mark okm"><svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b>CORRECT</b>' : '<span class="mark nom"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg></span><b>NOT QUITE</b>') + '</div>' +
      '<div class="fbbody">' + (extraHTML || '') + '<div class="fbexpl">' + (explain || '') + '</div></div>' +
      '<div class="fbnext"><button class="btn yellow" id="nextQ">' + (idx < total - 1 ? 'Next question' : 'See my score') + '</button></div>');
    ($('.qwork', main) || main).appendChild(fb);
    main.dataset.locked = '1';
    $$('.fbclock', fb).forEach((hst) => miniClock(hst, +hst.dataset.t, { minuteNums: true }));
    if (ok) setTimeout(() => sparkle($('.mark', fb), 10), 30);
    const pd = prog[idx]; pd.classList.remove('popd'); void pd.offsetWidth; pd.classList.add('popd');
    setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    $('#nextQ', fb).onclick = () => { SFX.play('tap'); idx++; if (idx < total) show(); else end(); };
    $('#nextQ', fb).focus({ preventScroll: true });
  };
  const show = () => {
    main.innerHTML = ''; delete main.dataset.locked;
    $('.qcount', root).textContent = 'Question ' + (idx + 1) + ' of ' + total;
    prog.forEach((x, i) => x.classList.toggle('cur', i === idx));
    const q = queue[idx];
    setHelper(root, isTest ? 'Mini test: do your best! The answers come at the end.' : QT[q.type].desc, 'idle');
    RENDER[q.type](q, main, finishQ, q.lv != null ? q.lv : level);
  };
  const end = () => {
    const pct = total ? score / total : 0;
    const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
    S.prog.results.unshift({ type: p.fix ? 'fix' : p.type, level, score, total, date: new Date().toISOString() });
    S.prog.results = S.prog.results.slice(0, 300);
    save();
    SFX.play('fanfare'); confetti(50);
    main.innerHTML = '<div class="endcard"><h2>' + (pct >= 0.9 ? 'Amazing work!' : pct >= 0.6 ? 'Great job!' : 'Good effort!') + '</h2>' +
      '<div class="endstars">' + [1, 2, 3].map((i) => '<svg viewBox="0 0 100 100" class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z"/></svg>').join('') + '</div>' +
      '<p class="endscore"><b>' + score + '</b> out of <b>' + total + '</b> correct</p>' +
      '<div class="endbtns">' + (p.lesson && TESTS[p.lesson] ? '<button class="btn green" id="toTest">Take the mini test</button>' : '') + '<button class="btn yellow" id="again">Play again</button>' + (S.prog.mistakes.length ? '<button class="btn orange" id="fixNow">Fix my mistakes (' + S.prog.mistakes.length + ')</button>' : '') + '<button class="btn white" id="menu">Practice menu</button></div></div>';
    setHelper(root, 'You earned ' + stars + (stars === 1 ? ' star' : ' stars') + '!', 'happy');
    setTimeout(() => { starBurst($('.endstars', main), stars); addStars(stars); }, 600);
    $('#again', main).onclick = () => { SFX.play('tap'); go('quiz', p); };
    if ($('#toTest', main)) $('#toTest', main).onclick = () => { SFX.play('tap'); go('quiz', { test: p.lesson }); };
    if ($('#fixNow', main)) $('#fixNow', main).onclick = () => { SFX.play('tap'); go('quiz', { fix: true, level }); };
    $('#menu', main).onclick = () => { SFX.play('tap'); go('practice'); };
  };
  const endTest = () => {
    const L = lessonOf(p.test);
    const pct = total ? score / total : 0;
    const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
    const prev = S.prog.tests[p.test];
    S.prog.tests[p.test] = { best: Math.max(score, prev ? prev.best : 0), total, last: score };
    S.prog.results.unshift({ type: 'test:' + p.test, level: TESTS[p.test].lv, score, total, date: new Date().toISOString() });
    S.prog.results = S.prog.results.slice(0, 300); save();
    SFX.play('fanfare'); confetti(50);
    prog.forEach((x, i) => { x.classList.remove('done', 'cur'); x.classList.add(record[i] && record[i].ok ? 'ok' : 'no'); });
    $('.qcount', root).textContent = 'Results';
    let rev = '<div class="review"><h3>Check your answers</h3>';
    record.forEach((r, i) => {
      rev += '<details class="rv ' + (r.ok ? 'ok' : 'no') + '"' + (r.ok ? '' : ' open') + '><summary><span class="rvn">' + (i + 1) + '</span><span class="rvt">' + QT[r.q.type].name + '</span><span class="rvm">' + (r.ok ? 'CORRECT' : 'NOT QUITE') + '</span></summary><div class="rvb">' + r.extra + r.explain + '</div></details>';
    });
    rev += '</div>';
    main.innerHTML = '<div class="endcard"><h2>' + (pct >= 0.9 ? 'Test star!' : pct >= 0.6 ? 'Well done!' : 'Good try!') + '</h2><p class="tsub">Mini test: ' + L.title + '</p>' +
      '<div class="endstars">' + [1, 2, 3].map((i) => '<svg viewBox="0 0 100 100" class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z"/></svg>').join('') + '</div>' +
      '<p class="endscore"><b>' + score + '</b> out of <b>' + total + '</b> correct</p>' +
      (score < total ? '<p class="tsub">Practise again: <b>' + Array.from(new Set(record.filter((r) => !r.ok).map((r) => QT[r.q.type].name))).join(', ') + '</b></p>' : '') +
      '<div class="endbtns"><button class="btn green" id="prac">Practise this lesson</button><button class="btn yellow" id="retest">Try the test again</button><button class="btn white" id="les">Lessons</button></div></div>' + rev;
    $$('.fbclock', main).forEach((hst) => miniClock(hst, +hst.dataset.t, { minuteNums: true }));
    $$('.rv', main).forEach((el, i) => { if (record[i] && el.querySelector('.daystrip')) updateDayStrip(el, record[i].q.t); });
    setHelper(root, 'You earned ' + stars + (stars === 1 ? ' star' : ' stars') + '!', 'happy');
    setTimeout(() => { starBurst($('.endstars', main), stars); addStars(stars); }, 600);
    $('#prac', main).onclick = () => { SFX.play('tap'); go('quiz', { type: L.practice, level: L.level, lesson: L.id }); };
    $('#retest', main).onclick = () => { SFX.play('tap'); go('quiz', { test: p.test }); };
    $('#les', main).onclick = () => { SFX.play('tap'); go('lessons'); };
  };
  if (!total) { main.innerHTML = '<div class="endcard"><h2>No mistakes to fix!</h2><button class="btn yellow" onclick="go(\'practice\')">Practice menu</button></div>'; return {}; }
  show();
  return { q: () => queue[idx], isTest, destroy() { timers.forEach(clearTimeout); QUIZ_TEST = false; }, onOptions() { /* options apply from next question */ } };
};

/* ===== RENDERERS ===== */
function optionButtons(area, opts, correct, onPick) {
  const wrap = h('div', { class: 'opts' + (opts.some((o) => o.length > 18) ? ' long' : '') });
  opts.forEach((o) => {
    const b = h('button', { class: 'opt' }, TW.esc(o));
    b.onclick = () => {
      if (wrap.dataset.done) return; wrap.dataset.done = '1';
      $$('.opt', wrap).forEach((x) => { x.disabled = true; if (x.textContent === correct) x.classList.add('right'); });
      if (o !== correct) b.classList.add('wrong');
      b.classList.add('picked');
      onPick(o === correct, o);
    };
    wrap.appendChild(b);
  });
  area.appendChild(wrap);
  return wrap;
}
function typeBox(area, placeholder, onCheck) {
  const w = h('form', { class: 'typebox', autocomplete: 'off' }, '<input class="tin big" placeholder="' + placeholder + '" aria-label="Your answer" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn green">Check</button>');
  const inp = $('input', w), b = $('button', w);
  const go2 = () => { if (!inp.value.trim() || w.dataset.done) return; w.dataset.done = '1'; onCheck(inp.value); inp.disabled = b.disabled = true; };
  w.addEventListener('submit', (e) => { e.preventDefault(); go2(); });
  area.appendChild(w); setTimeout(() => inp.focus({ preventScroll: true }), 80);
  return w;
}
const yourAns = (txt, ok) => '<p class="yours ' + (ok ? 'ok' : 'no') + '">' + (ok ? '<b>YOUR ANSWER</b> ' : '<b>YOUR ANSWER</b> ') + TW.esc(txt) + '</p>';

const RENDER = {
  read(q, area, done, level) {
    area.innerHTML = '<div class="qsplit"><div class="qvis"><div class="qclock"></div></div><div class="qwork"><h2 class="qq">What time is it?</h2></div></div>';
    miniClock($('.qclock', area), q.t, { mini: false });
    const work = $('.qwork', area);
    const style = answerStyle();
    const correct = timeText(q.t, style);
    const after = (ok, ans) => done(ok, explainRead(q.t) + wordsFeedback(q.t), (ans != null ? yourAns(ans, ok) : '') + '<p class="right"><b>CORRECT ANSWER</b> It\'s ' + timeTextHTML(q.t, style) + '.</p>');
    if (S.set.answerMode === 'type') {
      typeBox(work, 'Type the time, e.g. 2:10 or ten past two', (v) => {
        const pz = TW.parse(v);
        const ok = pz ? (pz.t % 720) === (q.t % 720) : acceptedWordAnswers(q.t).has(normWords(v));
        after(ok, v);
      });
    } else {
      const opts = shuffle([correct].concat(readDistractors(q.t, level).map((x) => timeText(x, style))));
      optionButtons(work, opts, correct, (ok, o) => after(ok, ok ? null : 'It\'s ' + o + '.'));
    }
  },
  set(q, area, done, level) {
    const style = answerStyle();
    const target = q.show === 'digital' || style === 'num' ? '<span class="digitext"><span class="wh">' + TW.h12(TW.hh(q.t)) + '</span>:<span class="wm">' + TW.pad(TW.mm(q.t)) + '</span></span>' : timeTextHTML(q.t, style);
    area.innerHTML = '<div class="qsplit"><div class="qvis"><div class="qclock big"></div></div><div class="qwork"><h2 class="qq">Show <b class="target">' + target + '</b> on the clock.</h2><div class="qhint">Drag the hands. Then press Check.</div><div class="qbtns"><button class="btn green big" id="chk">Check</button></div></div></div>';
    let start = (q.t + 180 + rnd(5) * 60 + (S.set.hourOnly ? 0 : 20)) % 720; if (start === q.t % 720) start = (start + 60) % 720;
    const c = new PaperClock($('.qclock', area), clockOpts({ interactive: true, snap: level <= 3 ? 5 : 1 }));
    c.setTime(start);
    $('#chk', area).onclick = () => {
      if (area.dataset.locked) return;
      c.o.locked = true; $('#chk', area).disabled = true;
      const got = c.getTime();
      const ok = (got % 720) === (q.t % 720) && (S.set.geared || c.hourHandOK(q.t));
      let extra = '';
      if (!ok) extra = '<div class="twoclocks"><div><span class="cap no">YOUR CLOCK</span><div class="fbclock" data-t="' + got + '"></div></div><div><span class="cap ok">CORRECT</span><div class="fbclock" data-t="' + q.t + '"></div></div></div>';
      done(ok, explainRead(q.t) + wordsFeedback(q.t), extra);
    };
  },
  match(q, area, done) {
    const style = answerStyle() === 'num' ? 'pastto' : answerStyle();
    area.innerHTML = '<h2 class="qq">Match each clock to its digital time and its words.</h2><div class="mrows"></div><div class="mbank"></div><div class="qbtns"><button class="btn green" id="chk" disabled>Check</button></div>';
    const rows = $('.mrows', area), bank = $('.mbank', area);
    q.ts.forEach((t, i) => {
      const r = h('div', { class: 'mrow' }, '<div class="mclock"></div><div class="dslot" data-kind="d" data-row="' + i + '"><span class="ph">digital</span></div><div class="dslot wide" data-kind="w" data-row="' + i + '"><span class="ph">words</span></div>');
      rows.appendChild(r); miniClock($('.mclock', r), t);
    });
    const cards = [];
    q.ts.forEach((t, i) => { cards.push({ kind: 'd', i, html: '<span class="dcard digicard2" data-kind="d" data-i="' + i + '">' + TW.digital12(t) + '</span>' }); cards.push({ kind: 'w', i, html: '<span class="dcard wordcard2" data-kind="w" data-i="' + i + '">' + TW.esc(timeText(t, style)) + '</span>' }); });
    shuffle(cards).forEach((c) => bank.insertAdjacentHTML('beforeend', c.html));
    const check = () => { $('#chk', area).disabled = $$('.dslot', area).some((s) => !s.querySelector('.dcard')); };
    makeDnD(area, {
      accepts: (card, slot) => card.dataset.kind === slot.dataset.kind,
      onPlace: (card, slot) => { const old = slot.querySelector('.dcard'); if (old) bank.appendChild(old); slot.querySelector('.ph') && (slot.querySelector('.ph').style.display = 'none'); slot.appendChild(card); SFX.play('pop'); check(); $$('.dslot', area).forEach((s) => { const ph = s.querySelector('.ph'); if (ph) ph.style.display = s.querySelector('.dcard') ? 'none' : ''; }); },
      onReturn: (card) => { bank.appendChild(card); SFX.play('tap'); check(); $$('.dslot', area).forEach((s) => { const ph = s.querySelector('.ph'); if (ph) ph.style.display = s.querySelector('.dcard') ? 'none' : ''; }); }
    });
    $('#chk', area).onclick = () => {
      if (area.dataset.locked) return; $('#chk', area).disabled = true;
      let all = true;
      $$('.dslot', area).forEach((s) => { const c = s.querySelector('.dcard'); const ok = c && c.dataset.i === s.dataset.row; s.classList.add(ok ? 'right' : 'wrong'); if (!ok) all = false; });
      const key = '<table class="mkey">' + q.ts.map((t) => '<tr><td>' + TW.digital12(t) + '</td><td>' + timeTextHTML(t, style) + '</td></tr>').join('') + '</table>';
      done(all, all ? '<p>Every clock is matched. Well done!</p>' : '<p>Here are the right matches (top to bottom):</p>' + key);
    };
  },
  words(q, area, done) {
    const styles = ['pastto', 'digital'].filter((s) => S.set.styles.includes(s));
    const style = styles.length ? styles[q.t % styles.length] : 'pastto';
    const answer = TW.say(style, q.t, wordOpts());
    area.innerHTML = '<div class="qsplit"><div class="qvis"><div class="wshow"></div></div><div class="qwork"><h2 class="qq">Write the time in words.</h2></div></div>';
    const work = $('.qwork', area);
    if (q.show === 'analog') miniClock($('.wshow', area), q.t, { mini: false });
    else $('.wshow', area).innerHTML = digitalHTML(q.t, false, true).replace(/<span class="dap">[^<]*<\/span>/, '');
    const fin = (ok, given) => done(ok, (q.show === 'analog' ? explainRead(q.t) : '') + wordsFeedback(q.t), yourAns('It\'s ' + given + '.', ok) + '<p class="right"><b>CORRECT ANSWER</b> It\'s ' + timeTextHTML(q.t, style) + '.</p>');
    if (S.set.answerMode === 'type') {
      typeBox(work, 'It\'s ...', (v) => fin(acceptedWordAnswers(q.t).has(normWords(v)), v.replace(/^\s*it'?s\s*/i, '').replace(/\.$/, '')));
      return;
    }
    const words = answer.split(' ');
    const hr = TW.h12(TW.hh(q.t)), mm = TW.mm(q.t);
    const extras = new Set();
    extras.add(TW.num(TW.h12(TW.hh(q.t) + (mm >= 30 ? -1 : 1))));
    if (style === 'pastto') { extras.add(words.includes(wordOpts().past) ? wordOpts().to : wordOpts().past); extras.add(mm === 0 ? 'half' : (mm === 30 ? 'quarter' : TW.num(Math.max(1, (mm % 30) || 5)))); }
    else { extras.add(mm === 0 ? 'thirty' : 'o\'clock'); extras.add(TW.num(hr === 12 ? 1 : hr + 1)); extras.add('oh'); }
    const tiles = words.map((w, i) => ({ w, id: 'a' + i })).concat(Array.from(extras).filter((w) => !words.includes(w)).slice(0, 3).map((w, i) => ({ w, id: 'x' + i })));
    const build = h('div', { class: 'wbuild' }, '<span class="fixed">It\'s</span><span class="wline2"></span><span class="fixed">.</span>');
    const tray = h('div', { class: 'wtray' });
    shuffle(tiles).forEach((tl) => { const b = h('button', { class: 'tile', 'data-id': tl.id }, TW.esc(tl.w)); tray.appendChild(b); });
    work.appendChild(build); work.appendChild(tray);
    const qb = h('div', { class: 'qbtns' }, '<button class="btn white" id="clr">Clear</button><button class="btn green" id="chk" disabled>Check</button>'); work.appendChild(qb);
    const line = $('.wline2', build);
    const upd = () => { $('#chk', area).disabled = !line.children.length; };
    area.addEventListener('click', (e) => {
      const b = e.target.closest('.tile'); if (!b || area.dataset.locked) return;
      SFX.play('pop'); (b.parentNode === line ? tray : line).appendChild(b); upd();
    });
    $('#clr', area).onclick = () => { $$('.tile', line).forEach((b) => tray.appendChild(b)); upd(); };
    $('#chk', area).onclick = () => {
      if (area.dataset.locked) return;
      const given = $$('.tile', line).map((b) => b.textContent).join(' ');
      fin(normWords(given) === normWords(answer), given);
    };
  },
  ampm(q, area, done) {
    const a = ACTS.find((x) => x.k === q.k);
    const tx = TW.digital12(q.t);
    area.innerHTML = '<div class="ampmq"><div class="apic">' + ART.icon(a.k) + '</div><div class="aclock"></div></div><h2 class="qq"><b>' + a.who + '</b> ' + a.s + ' <b>' + tx + '</b>.<br>Is it <b>' + tx + ' a.m.</b> or <b>' + tx + ' p.m.</b>?</h2>';
    miniClock($('.aclock', area), q.t);
    const hintB = h('div', { class: 'qbtns' }, '<button class="btn small white" id="skyHint">Hint: show the sky</button>');
    area.appendChild(hintB);
    $('#skyHint', area).onclick = () => {
      SFX.play('pop');
      const sk = h('div', { class: 'skyhint' }, skyHTML());
      $('.ampmq', area).appendChild(sk); updateSky(sk, q.t); hintB.remove();
    };
    const correct = TW.ampm(q.t);
    const w = h('div', { class: 'opts two' });
    ['a.m.', 'p.m.'].forEach((o) => {
      const b = h('button', { class: 'opt big ' + (o === 'a.m.' ? 'amb' : 'pmb') }, '<b>' + tx + ' ' + o + '</b><small>' + (o === 'a.m.' ? 'midnight to noon' : 'noon to midnight') + '</small>');
      b.onclick = () => {
        if (w.dataset.done) return; w.dataset.done = '1';
        $$('.opt', w).forEach((x) => x.disabled = true);
        b.classList.add(o === correct ? 'right' : 'wrong');
        if (o !== correct) $$('.opt', w).find((x) => x !== b).classList.add('right');
        done(o === correct, '<p>' + a.why + ' ' + (correct === 'a.m.' ? 'Times from midnight to noon are <b>a.m.</b>' : 'Times from noon to midnight are <b>p.m.</b>') + '</p><p>So it is <b>' + tx + ' ' + correct + '</b>. In 24-hour time: <b>' + TW.digital24(q.t) + '</b>.</p>' + dayStripHTML());
        const fb = $('.feedback', area); if (fb) updateDayStrip(fb, q.t);
      };
      w.appendChild(b);
    });
    area.appendChild(w);
  },
  convert(q, area, done) {
    const from = q.dir === 'to24' ? TW.digital12(q.t) + ' ' + TW.ampm(q.t) : TW.digital24(q.t);
    area.innerHTML = '<h2 class="qq">Write <b class="big2">' + from + '</b> in <b>' + (q.dir === 'to24' ? '24-hour' : '12-hour') + '</b> time.</h2><div class="convpic">' + digitalHTML(q.t, q.dir !== 'to24', true) + '</div>';
    const { correct, opts } = convertOptions(q);
    const after = (ok, ans) => done(ok, explainConvert(q) + dayStripHTML(), (ans ? yourAns(ans, ok) : '') + '<p class="right"><b>CORRECT ANSWER</b> ' + correct + '</p>');
    const fixStrip = () => { const fb = $('.feedback', area); if (fb) updateDayStrip(fb, q.t); };
    if (S.set.answerMode === 'type') {
      typeBox(area, q.dir === 'to24' ? 'e.g. 15:45' : 'e.g. 3:45 pm', (v) => {
        const pz = TW.parse(v); let ok = false;
        if (pz) { if (q.dir === 'to24') ok = pz.t === q.t && /^\d{2}[:.]\d{2}$/.test(v.trim()); else ok = pz.t === q.t && /[ap]\.?\s?m/i.test(v); }
        after(ok, v); fixStrip();
      });
    } else optionButtons(area, opts, correct, (ok, o) => { after(ok, ok ? null : o); fixStrip(); });
  },
  elapsed(q, area, done, level) {
    const c = ECTX[q.ctx], s = q.s, e = q.s + q.d;
    const ampm = level >= 5;
    const lab = (t) => TW.digital12(t) + (ampm ? ' ' + TW.ampm(t) : '');
    const text = c[q.kind].replace('{s}', '<b>' + lab(s) + '</b>').replace('{e}', '<b>' + lab(e) + '</b>').replace('{d}', '<b>' + TW.dur(q.d) + '</b>').replace(/([ap]\.m\.)<\/b>\./g, '$1</b>');
    area.innerHTML = '<div class="elq"><div class="apic">' + ART.icon(c.k) + '</div><h2 class="qq">' + text + '</h2></div><div class="tlhelp"></div><div class="qbtns"><button class="btn white small" id="tlBtn">Show the timeline</button></div>';
    $('#tlBtn', area).onclick = () => {
      SFX.play('tap');
      $('.tlhelp', area).innerHTML = q.kind === 'dur' ? timelineHTML(s, e, 0, { ampm }) : (q.kind === 'end' ? timelineHTML(s, s + 1, 0, { ampm }).replace(/<span class="tlpin end"[^]*?<\/span>/, '') : timelineHTML(e - 1, e, 0, { ampm }).replace(/<span class="tlpin start"[^]*?<\/span>/, ''));
      $('#tlBtn', area).remove();
    };
    let correct, opts;
    if (q.kind === 'dur') {
      correct = TW.dur(q.d);
      const set = new Set([correct]);
      const near = shuffle([q.d + 60, q.d - 60, q.d + 10, q.d - 10, q.d + 15, q.d - 15, q.d + 5, q.d + 30, q.d - 30, q.d + 100 - 60 * 0]);
      const sd = Math.floor(s / 60) * 100 + s % 60, ed = Math.floor(e / 60) * 100 + e % 60, naive = ed - sd;
      if (naive % 100 < 60 && naive > 0) { const nv = Math.floor(naive / 100) * 60 + naive % 100; if (nv !== q.d) set.add(TW.dur(nv)); }
      near.forEach((d) => { if (set.size < 4 && d > 0 && (level >= 4 || d % 5 === 0)) set.add(TW.dur(d)); });
      opts = shuffle(Array.from(set));
    } else {
      const ans = q.kind === 'end' ? e : s;
      correct = lab(ans);
      const set = new Set([correct]);
      shuffle([60, -60, 10, -10, 15, -15, 30, 5, -5, 100]).forEach((d) => { if (set.size < 4) set.add(lab(ans + (d === 100 ? (q.kind === 'end' ? -2 * q.d : 2 * q.d) : d))); });
      opts = shuffle(Array.from(set));
    }
    optionButtons(area, opts, correct, (ok, o) => done(ok, explainElapsed(s, e, ampm), (ok ? '' : yourAns(o, false)) + '<p class="right"><b>CORRECT ANSWER</b> ' + correct + '</p>'));
  },
  myday(q, area, done, level) {
    const style = answerStyle();
    const say = (t) => style === 'num' ? TW.digital12(t) + ' ' + TW.ampm(t) : (TW.say(style, t, wordOpts()) + ' ' + TW.periodPhrase(t)).trim();
    const sent = (it) => (ROUTINE[it.i].s + ' ' + say(it.t) + '.').replace(/\.\.$/, '.');
    area.innerHTML = '<h2 class="qq">Put my day in order. Drag or tap the cards.</h2><div class="dayslots">' + q.items.map((_, i) => '<div class="dslot dayslot" data-pos="' + i + '"><span class="ph">' + ['1st', '2nd', '3rd', '4th'][i] + '</span></div>').join('') + '</div><div class="daybank"></div><div class="qbtns"><button class="btn green" id="chk" disabled>Check the order</button></div>';
    const bank = $('.daybank', area);
    shuffle(q.items.map((it, i) => ({ it, i }))).forEach(({ it, i }) => bank.insertAdjacentHTML('beforeend', '<div class="dcard daycard" data-i="' + i + '">' + ART.icon(ROUTINE[it.i].k) + '<span>' + TW.esc(sent(it)) + '</span></div>'));
    const upd = () => { $('#chk', area).disabled = $$('.dayslot', area).some((s) => !s.querySelector('.dcard')); $$('.dayslot', area).forEach((s) => { s.querySelector('.ph').style.display = s.querySelector('.dcard') ? 'none' : ''; }); };
    makeDnD(area, {
      onPlace: (card, slot) => { const old = slot.querySelector('.dcard'); if (old) { const from = card.closest('.dslot'); (from || bank).appendChild(old); } slot.appendChild(card); SFX.play('pop'); upd(); },
      onReturn: (card) => { bank.appendChild(card); SFX.play('tap'); upd(); }
    });
    $('#chk', area).onclick = () => {
      area.dataset.locked = '1'; $('#chk', area).disabled = true;
      let orderOK = true;
      $$('.dayslot', area).forEach((s) => { const ok = s.querySelector('.dcard').dataset.i === s.dataset.pos; s.classList.add(ok ? 'right' : 'wrong'); if (!ok) orderOK = false; });
      if (!QUIZ_TEST) {
        SFX.play(orderOK ? 'correct' : 'wrong');
        setHelper(area.closest('.quiz'), orderOK ? 'Yes! That is the right order.' : 'Not quite. Look at the times. Morning comes first!', orderOK ? 'happy' : 'think');
      }
      const it = q.items[q.setIdx];
      const part2 = h('div', { class: 'daypart2' }, (orderOK || QUIZ_TEST ? '' : '<p class="small"><b>The right order:</b> ' + q.items.map((x) => TW.esc(sent(x))).join(' → ') + '</p>') +
        '<h2 class="qq">Now set the clock: <b class="target">' + TW.esc(sent(it)) + '</b></h2><div class="qclock"></div><div class="qbtns"><button class="btn green" id="chk2">Check the clock</button></div>');
      area.appendChild(part2);
      const c = new PaperClock($('.qclock', part2), clockOpts({ interactive: true, snap: level <= 3 ? 5 : 1 }));
      c.setTime((it.t + 240) % 720);
      setTimeout(() => part2.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
      $('#chk2', part2).onclick = () => {
        c.o.locked = true; $('#chk2', part2).disabled = true;
        const got = c.getTime();
        const clockOK = (got % 720) === (it.t % 720) && (S.set.geared || c.hourHandOK(it.t));
        let extra = '<p>' + (orderOK ? '<b class="okmark">Order: correct</b>' : '<b class="nomark">Order: not correct</b>') + ' · ' + (clockOK ? '<b class="okmark">Clock: correct</b>' : '<b class="nomark">Clock: not correct</b>') + '</p>';
        if (!clockOK) extra += '<div class="twoclocks"><div><span class="cap no">YOUR CLOCK</span><div class="fbclock" data-t="' + got + '"></div></div><div><span class="cap ok">CORRECT</span><div class="fbclock" data-t="' + it.t + '"></div></div></div>';
        done(orderOK && clockOK, explainRead(it.t), extra);
      };
    };
  }
};
