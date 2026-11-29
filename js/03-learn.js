'use strict';
/* Learning add-ons: every answer is worked out in code. Each question: {kind, prompt, html, options[], answer, label} */
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Sight words: a short sentence with one missing sight word. Only one option makes a correct sentence. */
const SIGHT = {
  1: [['I ___ a big dog.', 'see', ['the', 'and']], ['Look at ___ cat.', 'the', ['go', 'see']], ['I can ___ up.', 'go', ['the', 'my']],
    ['The ball is ___.', 'red', ['and', 'to']], ['We ___ play.', 'can', ['the', 'my']], ['Come ___ me.', 'to', ['big', 'is']],
    ['This is ___ hat.', 'my', ['go', 'can']], ['I see ___ fish.', 'one', ['run', 'is']], ['The dog ___ big.', 'is', ['to', 'we']],
    ['Can you ___ me?', 'help', ['the', 'red']]],
  2: [['They ___ my friends.', 'are', ['was', 'he']], ['I ___ to eat cake.', 'like', ['she', 'on']], ['The cat is ___ the box.', 'under', ['ran', 'yes']],
    ['He ___ fast.', 'ran', ['they', 'that']], ['___ is my dog.', 'This', ['Went', 'Under']], ['We ___ to the park.', 'went', ['who', 'our']],
    ['Can I ___ your bike?', 'ride', ['she', 'was']], ['___ is at the door?', 'Who', ['Ate', 'Too']], ['I have a ___ hat.', 'new', ['with', 'they']],
    ['Can we go now? ___, we can.', 'Yes', ['Who', 'Under']]],
  3: [['Birds can ___ in the sky.', 'fly', ['were', 'them']], ['___ you for the gift.', 'Thank', ['Every', 'Once']], ['Please ___ the door.', 'open', ['were', 'of']],
    ['I ___ a big red ball.', 'had', ['has', 'him']], ['Can you ___ me a hug?', 'give', ['were', 'over']], ['We play ___ school.', 'after', ['them', 'could']],
    ['The dog jumped ___ the log.', 'over', ['were', 'thank']], ['She ___ a cat.', 'has', ['were', 'them']], ["Let's ___ to the park.", 'walk', ['were', 'every']],
    ['Do you ___ my name?', 'know', ['were', 'from']]]
};
const FAMILIES = {
  1: { at: ['cat', 'hat', 'bat', 'mat', 'rat'], an: ['can', 'fan', 'man', 'pan', 'van'], ig: ['pig', 'dig', 'big', 'wig'], op: ['hop', 'top', 'mop', 'pop'],
    ug: ['bug', 'hug', 'mug', 'rug', 'jug'], en: ['hen', 'ten', 'pen', 'men'], et: ['net', 'pet', 'wet', 'jet'], ot: ['hot', 'pot', 'dot', 'cot'] },
  2: { ake: ['cake', 'lake', 'bake', 'make', 'rake'], ing: ['king', 'ring', 'sing', 'wing'], ill: ['hill', 'fill', 'will', 'drill'],
    ock: ['sock', 'rock', 'lock', 'clock', 'block'], ell: ['bell', 'well', 'shell', 'yell', 'tell'], ack: ['back', 'pack', 'sack', 'snack', 'black'] },
  3: { ight: ['light', 'night', 'right', 'bright', 'might'], ain: ['rain', 'train', 'chain', 'brain'], ail: ['tail', 'mail', 'nail', 'sail', 'snail'],
    ook: ['book', 'look', 'cook', 'hook', 'took'], own: ['down', 'town', 'gown', 'crown', 'brown'], ink: ['pink', 'sink', 'wink', 'drink', 'think'] }
};
/* CVC words with pictures. Level 1: first sound, Level 2: middle vowel, Level 3: last sound. */
const CVC = ['cat', 'hat', 'fan', 'bag', 'map', 'van', 'dog', 'sun', 'pig', 'bed', 'fox', 'bus', 'cup', 'pen', 'box', 'bug'];
const CONS = 'bcdfghjlmnprstvw'.split('');

function opts3(correct, distract) { return shuffle([correct, ...distract.slice(0, 2)].map(String)); }
function numDistract(ans, min = 0) {
  const c = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter(v => v >= min && v !== ans));
  return c.slice(0, 2);
}

function makeQuestion(type, level, used) {
  level = Math.max(1, Math.min(3, level | 0));
  if (type === 'sight') {
    const pool = SIGHT[level].filter(s => !used.has(s[1]));
    const [sent, ans, dis] = pick(pool.length ? pool : SIGHT[level]); used.add(ans);
    return { kind: 'sight', prompt: 'Pick the word that fits.', html: `<p class="q-sent">${sent.replace('___', '<span class="q-gap"></span>')}</p>`, options: opts3(ans, dis), answer: ans, label: ans };
  }
  if (type === 'add') {
    const max = [5, 10, 20][level - 1]; let a, b, k;
    do { a = rnd(max) + (level === 3 ? 2 : 1); b = rnd(max - a + 1); k = a + '+' + b; } while (a + b > max || b < 1 || used.has(k));
    used.add(k); const ans = a + b;
    return { kind: 'add', prompt: 'Solve it.', html: `<p class="q-big">${a} + ${b} = <span class="q-gap"></span></p>`, options: opts3(ans, numDistract(ans)), answer: String(ans), label: `${a} + ${b} = ${ans}` };
  }
  if (type === 'mult') {
    const tables = [[2, 5, 10], [2, 3, 4, 5], [2, 3, 4, 5, 6, 7, 8, 9, 10]][level - 1]; let a, b, k;
    do { a = pick(tables); b = rnd(10) + 1; k = a + 'x' + b; } while (used.has(k));
    used.add(k); const ans = a * b;
    const dis = shuffle([...new Set([ans + a, ans - a, a + b, ans + 1, ans + 2].filter(v => v > 0 && v !== ans))]).slice(0, 2);
    return { kind: 'mult', prompt: 'Solve it.', html: `<p class="q-big">${a} × ${b} = <span class="q-gap"></span></p>`, options: opts3(ans, dis), answer: String(ans), label: `${a} × ${b} = ${ans}` };
  }
  if (type === 'family') {
    const fams = FAMILIES[level]; const keys = Object.keys(fams).filter(f => !used.has(f));
    const fam = pick(keys.length ? keys : Object.keys(fams)); used.add(fam);
    const ans = pick(fams[fam]);
    const others = shuffle(Object.keys(fams).filter(f => f !== fam)).slice(0, 2).map(f => pick(fams[f]));
    return { kind: 'family', prompt: `Which word is in the -${fam} family?`, html: `<p class="q-big">-${fam}</p>`, options: opts3(ans, others), answer: ans, label: `-${fam}: ${ans}` };
  }
  if (type === 'bonds') {
    const max = [5, 10, 20][level - 1]; let whole, part, k;
    do { whole = rnd(max - 2) + 3; part = rnd(whole - 1) + 1; k = whole + '-' + part; } while (used.has(k));
    used.add(k); const ans = whole - part; const left = Math.random() < 0.5;
    const html = `<div class="bond"><div class="b-whole">${whole}</div><svg viewBox="0 0 120 40"><path d="M60 2 L22 38 M60 2 L98 38" stroke="${INK}" stroke-width="4" fill="none"/></svg><div class="b-parts"><div class="b-part">${left ? '?' : part}</div><div class="b-part">${left ? part : '?'}</div></div></div>`;
    return { kind: 'bonds', prompt: 'Find the missing part.', html, options: opts3(ans, numDistract(ans, 0)), answer: String(ans), label: left ? `${whole} = ${ans} + ${part}` : `${whole} = ${part} + ${ans}` };
  }
  if (type === 'cvc') {
    const pool = CVC.filter(w => !used.has(w)); const w = pick(pool.length ? pool : CVC); used.add(w);
    const pos = level - 1; const ans = w[pos];
    let dis;
    if (pos === 1) dis = shuffle('aeiou'.split('').filter(v => v !== ans)).slice(0, 2);
    else dis = shuffle(CONS.filter(c => c !== ans)).slice(0, 2);
    const shown = w.split('').map((c, i) => i === pos ? '<span class="q-gap"></span>' : c).join('');
    return { kind: 'cvc', prompt: 'Pick the missing letter.', html: `<div class="q-pic">${pic(w)}</div><p class="q-big q-word">${shown}</p>`, options: opts3(ans, dis), answer: ans, label: w };
  }
  return null;
}
/* Self-check (used by the test script): every answer must be correct and appear exactly once in the options. */
function verifyQuestion(q) {
  if (!q || q.options.length !== 3 || new Set(q.options).size !== 3 || q.options.filter(o => o === q.answer).length !== 1) return false;
  if (q.kind === 'add') { const [a, b, c] = q.label.match(/\d+/g).map(Number); return a + b === c && String(c) === q.answer; }
  if (q.kind === 'mult') { const [a, b, c] = q.label.match(/\d+/g).map(Number); return a * b === c && String(c) === q.answer; }
  if (q.kind === 'bonds') { const [w, p, r] = q.label.match(/\d+/g).map(Number); return w === p + r && q.options.includes(q.answer); }
  if (q.kind === 'family') { const fam = q.label.split(':')[0].slice(1); return q.answer.endsWith(fam) && q.options.filter(o => o.endsWith(fam)).length === 1; }
  if (q.kind === 'cvc') return CVC.includes(q.label) && q.label.includes(q.answer);
  if (q.kind === 'sight') return true;
  return false;
}
