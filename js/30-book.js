'use strict';
/* The book: pages, what is under each flap, sentence frames for each book type and level, captions, guesses and Find It! clues. */
let BOOK = null;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function newBook() {
  const b = { id: uid(), type: SET.type, rooms: SET.rooms.slice(0, 6), friend: SET.friend, name: (SET.name || 'Mochi').trim() || 'Mochi', level: +SET.levelB || 1, title: '', author: '', cover: { bg: 'tomato', stickers: [] }, pages: [], created: Date.now() };
  if (b.rooms.length < 4) b.rooms = ROOM_ORDER.slice(0, 4);
  setupPages(b); return b;
}
function defaultTitle(b) { return b.type === 'A' ? `Where Is ${b.name}?` : 'What Are They Doing?'; }

/* fill every flap (keeps the room order; Book A: the friend hides on the last page) */
function setupPages(b, keep = false) {
  const old = {}; if (keep) b.pages.forEach(p => old[p.room] = p);
  if (b.type === 'A' && SET.hideRoom !== 'auto' && b.rooms.includes(SET.hideRoom)) b.rooms = b.rooms.filter(r => r !== SET.hideRoom).concat(SET.hideRoom);
  const usedThings = new Set(), usedActs = new Set();
  b.pages = b.rooms.map((r, i) => {
    const o = old[r], p = o || { room: r, under: {}, focus: null, cut: {}, glued: {}, picGlued: {}, answers: {}, own: '' };
    const spots = spotList(r), last = i === b.rooms.length - 1;
    if (b.type === 'A') {
      let fr = null;
      if (last) { fr = (SET.hideRoom === r && ROOMS[r].spots[SET.hideSpot]) ? SET.hideSpot : (spots.find(s => p.under[s.id] && p.under[s.id].k === 'friend') || pick(spots.filter(s => !s.small))).id; }
      spots.forEach(s => {
        if (s.id === fr) { p.under[s.id] = { k: 'friend' }; return; }
        const cur = p.under[s.id]; if (keep && cur && cur.k === 'thing') { usedThings.add(cur.v); return; }
        const opts = s.things.filter(t => !usedThings.has(t)); const t = pick(opts.length ? opts : s.things); usedThings.add(t); p.under[s.id] = { k: 'thing', v: t };
      });
      p.focus = last ? fr : (p.focus && p.under[p.focus] && p.under[p.focus].k === 'thing' ? p.focus : pick(spots.filter(s => !s.small)).id);
    } else {
      const pool = ROOMS[r].acts.slice();
      spots.forEach((s, j) => {
        const cur = p.under[s.id]; if (keep && cur && cur.k === 'act') { usedActs.add(cur.v); return; }
        const local = pool.filter(a => !usedActs.has(a) && !spots.some(t => p.under[t.id] && p.under[t.id].v === a));
        const a = local.length ? local[0] : pool.filter(a => !spots.some(t => p.under[t.id] && p.under[t.id].k === 'act' && p.under[t.id].v === a))[0] || pool[j % pool.length];
        usedActs.add(a); p.under[s.id] = { k: 'act', v: a, pl: b.level === 3 && !s.small && j % 2 === 0 };
      });
      p.focus = p.focus && ROOMS[r].spots[p.focus] ? p.focus : pick(spots.filter(s => !s.small)).id;
      if (!p.ask) p.ask = { kind: i % 2 ? 'wh' : 'yn', yes: Math.random() < 0.5, other: null };
    }
    return p;
  });
  b.pages.forEach(p => { if (b.type === 'B') { const truth = p.under[p.focus].v; const others = spotList(p.room).map(s => p.under[s.id].v).filter(a => !guessRight(a, truth) && !guessRight(truth, a)); p.ask.other = others[0] || ACT_ORDER.find(a => a !== truth && !guessRight(a, truth)); } });
}
/* the picture key under a flap */
function underPics(b, p, sid) {
  const u = p.under[sid]; if (!u) return [];
  if (u.k === 'thing') return ['thing:' + u.v];
  if (u.k === 'friend') return [FRIENDS[b.friend].happy]; // found: the happy picture straight away
  return u.pl ? [ACTS[u.v].img, ACTS[u.v].img] : [ACTS[u.v].img];
}
function bookPicKeys(b) { const s = new Set(); b.pages.forEach(p => Object.keys(p.under).forEach(sid => underPics(b, p, sid).forEach(k => s.add(k)))); if (b.type === 'A') s.add(FRIENDS[b.friend].happy); return [...s]; }

/* ---------- sentences ---------- */
// a frame line = array of plain text and blanks {cat, ans}; ans:null + not = the blank may be any wrong action
function frameLines(b, p) {
  const s = ROOMS[p.room].spots[p.focus], u = p.under[p.focus], first = b.pages[0] === p;
  if (b.type === 'A') {
    const L = [];
    if (first) L.push(['Where is ', { cat: 'name', ans: b.name }, '?']);
    L.push(['Is it ', { cat: 'prep', ans: s.prep }, ' the ', { cat: 'place', ans: s.word }, '?']);
    if (u.k === 'friend') L.push(['Here it is! ', { cat: 'name', ans: b.name }, ' is ', { cat: 'prep', ans: s.prep }, ' the ', { cat: 'place', ans: s.word }, '.']);
    else L.push(['No! It\'s ', { cat: 'thing', ans: THINGS[u.v] }, '.']);
    return L;
  }
  const a = ACTS[u.v], pl = !!u.pl, rest = pl ? a.restPl : a.rest, R = rest ? ' ' + rest : '';
  if (b.level === 1) return [['The ', { cat: 'animal', ans: a.animal }, ' is ', { cat: 'action', ans: a.ing }, R + '.']];
  if (b.level === 2) {
    if (p.ask.kind === 'wh') return [['What is the ' + a.animal + ' doing?'], ['It\'s ', { cat: 'action', ans: a.ing }, R + '.']];
    const q = p.ask.yes ? u.v : p.ask.other, qa = ACTS[q], qR = qa.rest ? ' ' + qa.rest : '';
    if (p.ask.yes) return [[`Is the ${a.animal} ${qa.ing}${qR}?`], [{ cat: 'answer', ans: 'Yes, it is.' }]];
    return [[`Is the ${a.animal} ${qa.ing}${qR}?`], [{ cat: 'answer', ans: 'No, it isn\'t.' }, ' It\'s ', { cat: 'action', ans: a.ing }, R + '.']];
  }
  return [
    ['The ', { cat: 'animal', ans: pl ? a.pl : a.animal }, pl ? ' are ' : ' is ', { cat: 'action', ans: a.ing }, R + '.'],
    [pl ? 'They aren\'t ' : 'It isn\'t ', { cat: 'phrase', ans: null, not: u.v, pl }, '.'],
    [{ cat: 'free', ans: null }]
  ];
}
const blankAnswer = (t, p) => t.ans != null ? t.ans : (t.cat === 'phrase' ? actIng(p.ask.other, t.pl) : '');
function lineText(line, fill) { return line.map((t, i) => typeof t === 'string' ? t : (fill(t, i) || '____')).join(''); }
function autoText(b, p) { return frameLines(b, p).filter(l => !(l[0] && l[0].cat === 'free')).map(l => lineText(l, t => blankAnswer(t, p))); }
/* the text the reader sees: the child's words where written, the right words elsewhere */
function pageText(b, p) {
  const L = frameLines(b, p), out = [];
  L.forEach((l, li) => {
    if (l[0] && l[0].cat === 'free') { if ((p.own || '').trim()) out.push(p.own.trim()); return; }
    out.push(lineText(l, (t, i) => (p.answers[li + ':' + i] || '').trim() || blankAnswer(t, p)));
  });
  return out;
}
/* captions that appear when a flap opens */
function caption(b, p, sid) {
  const s = ROOMS[p.room].spots[sid], u = p.under[sid];
  if (u.k === 'friend') return `Here it is! ${b.name} is ${phrase(s)}.`;
  if (u.k === 'thing') return `No! It's ${THINGS[u.v]}.`;
  const a = ACTS[u.v];
  if (b.level === 3 && u.pl) return `The ${a.pl} are ${actIng(u.v, true)}.`;
  if (b.level === 2) return `What is the ${a.animal} doing? It's ${actIng(u.v)}.`;
  return `The ${a.animal} is ${actIng(u.v)}.`;
}
function question(b, sid, p) { const s = ROOMS[p.room].spots[sid]; return `Is it ${phrase(s)}?`; }

/* ---------- guessing (Book B) ---------- */
function guessSentence(b, animal, act, pl) {
  const A = ACTS[act], an = animal ? (pl ? plOf(animal) : animal) : '___', v = act ? actIng(act, pl) : '___';
  if (b.level >= 2) return pl ? `Are the ${an} ${v}?` : `Is the ${an} ${v}?`;
  return pl ? `I think the ${an} are ${v}.` : `I think the ${an} is ${v}.`;
}
const art = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const plOf = animal => (Object.values(ACTS).find(a => a.animal === animal) || {}).pl || animal + 's';
function judgeGuess(b, u, animal, act) {
  const truth = u.v, T = ACTS[truth], pl = !!u.pl, actOk = guessRight(act, truth), animalOk = animal === T.animal;
  let text;
  const rest = actIng(truth, pl);
  if (b.level >= 2) {
    if (actOk) text = (pl ? 'Yes, they are.' : 'Yes, it is.') + (act !== truth ? ` ${pl ? 'They\'re' : 'It\'s'} ${rest}.` : '');
    else text = pl ? `No, they aren't. They're ${rest}.` : `No, it isn't. It's ${rest}.`;
  } else {
    if (actOk) text = pl ? `Yes! The ${T.pl} are ${rest}.` : `Yes! The ${T.animal} is ${rest}.`;
    else text = pl ? `No, they aren't ${actIng(act, pl)}. They're ${rest}.` : `No, it isn't ${actIng(act)}. It's ${rest}.`;
  }
  if (!animalOk && animal) text += pl ? ` They're ${T.pl}, not ${plOf(animal)}.` : ` It's ${art(T.animal)}, not ${art(animal)}.`;
  return { actOk, animalOk, text, stars: (actOk ? 1 : 0) + (actOk && animalOk ? 1 : 0) };
}

/* ---------- Find It! clues (each clue is checked to have exactly one answer) ---------- */
function matches(s, prep, attr) { return (!prep || s.prep === prep) && (!attr || s.attrs.includes(attr)); }
function findClue(type, level, room, under, name) {
  const spots = spotList(room);
  const target = type === 'A' ? spots.find(s => under[s.id].k === 'friend') : pick(spots);
  const who = type === 'A' ? name : 'the animal';
  if (type === 'A') {
    if (level === 1) return { text: `${name} is ${phrase(target)}.`, answer: target.id };
    if (level === 2) {
      const same = spots.filter(s => s.prep === target.prep && s !== target);
      const nots = same.length ? same : [pick(spots.filter(s => s !== target))];
      const t = nots.map(s => `${name} is not ${phrase(s)}.`).join(' ') + ` ${name} is ${target.prep} something.`;
      // check: the only spot left with that preposition is the target
      const left = spots.filter(s => s.prep === target.prep && !nots.includes(s));
      if (left.length === 1 && left[0] === target) return { text: t, answer: target.id };
      return { text: `${name} is ${phrase(target)}.`, answer: target.id };
    }
    const opts = [];
    target.attrs.forEach(at => { if (spots.filter(s => matches(s, target.prep, at)).length === 1) opts.push(`${name} is ${target.prep} ${ATTR_TEXT[at]}.`); });
    target.attrs.forEach(at => { const c = spots.filter(s => matches(s, null, at)); if (c.length === 2) { const o = c.find(s => s !== target); opts.push(`${name} is not ${phrase(o)}. ${name} is ${target.prep} ${ATTR_TEXT[at]}.`); } });
    if (opts.length) return { text: pick(opts), answer: target.id };
    const o = spots.filter(s => s !== target); return { text: o.map(s => `${name} is not ${phrase(s)}.`).join(' '), answer: target.id };
  }
  const u = under[target.id], A = ACTS[u.v];
  if (level === 1) {
    const clash = spots.filter(s => s !== target && guessRight(u.v, under[s.id].v));
    if (clash.length) { const c = ACTS[under[clash[0].id].v]; return { text: `Find the animal that is ${actIng(u.v)}. It isn't ${actIng(under[clash[0].id].v)}.`, answer: target.id, act: u.v }; }
    return { text: `Find the animal that is ${actIng(u.v)}.`, answer: target.id, act: u.v };
  }
  if (level === 2) return { text: `Find the ${A.animal}. What is it doing?`, answer: target.id, act: u.v, ask: true };
  const opts = [];
  target.attrs.forEach(at => { if (spots.filter(s => matches(s, target.prep, at)).length === 1) opts.push(`The animal is ${target.prep} ${ATTR_TEXT[at]}. What is it doing?`); });
  if (!opts.length) opts.push(`The animal is ${phrase(target)}. What is it doing?`);
  return { text: pick(opts), answer: target.id, act: u.v, ask: true };
}
