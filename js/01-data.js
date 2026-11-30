'use strict';
/* Content: rooms, hiding spots, things, friends, actions, -ing rules, settings. All English is checked by hand. */
const W0 = 1408, H0 = 768; // room page size (px)

const ROOM_ORDER = ['bedroom', 'kitchen', 'livingroom', 'bathroom', 'garden', 'playroom'];
const ROOMS = {
  bedroom: {
    label: 'bedroom', title: 'Bedroom', acts: ['sleeping', 'reading', 'guitar', 'writing'], spots: {
      wardrobe: { word: 'wardrobe', prep: 'in', attrs: ['wooden', 'tall', 'doors'], things: ['sock', 'hat', 'scarf', 'boot'], leafNames: ['left door', 'right door'] },
      bed: { word: 'bed', prep: 'under', attrs: ['soft', 'big'], things: ['ball', 'book', 'shoe', 'cookie'], leafNames: ['blanket'] },
      curtains: { word: 'curtains', prep: 'behind', attrs: ['soft', 'high'], things: ['kite', 'broom'], leafNames: ['left curtain', 'right curtain'], small: true },
      toybox: { word: 'toy box', prep: 'in', attrs: ['wooden', 'lid'], things: ['robot', 'drum', 'car', 'ball'], leafNames: ['lid'] }
    }
  },
  kitchen: {
    label: 'kitchen', title: 'Kitchen', acts: ['cooking', 'eating', 'drinking', 'cake'], spots: {
      cupboard: { word: 'cupboard', prep: 'in', attrs: ['wooden', 'tall', 'doors'], things: ['cup', 'teapot', 'spoon'], leafNames: ['left door', 'right door'] },
      oven: { word: 'oven', prep: 'in', attrs: ['hot'], things: ['cake', 'pie', 'pizza'], leafNames: ['oven door'] },
      fridge: { word: 'fridge', prep: 'in', attrs: ['cold', 'tall', 'doors'], things: ['carrot', 'apple', 'fish'], leafNames: ['top door', 'bottom door'] },
      table: { word: 'table', prep: 'under', attrs: ['soft', 'big'], things: ['shoe', 'sock', 'spoon'], leafNames: ['tablecloth'] }
    }
  },
  livingroom: {
    label: 'living room', title: 'Living Room', acts: ['tv', 'guitar', 'dancing'], spots: {
      sofa: { word: 'sofa', prep: 'under', attrs: ['soft', 'big'], things: ['sock', 'book', 'car', 'cookie'], leafNames: ['sofa cover'] },
      basket: { word: 'basket', prep: 'in', attrs: ['small', 'lid'], things: ['yarn', 'sock', 'hat'], leafNames: ['basket lid'] },
      cabinet: { word: 'cabinet', prep: 'in', attrs: ['tall', 'wooden'], things: ['lamp', 'vase', 'book', 'drum'], leafNames: ['door'] }
    }
  },
  bathroom: {
    label: 'bathroom', title: 'Bathroom', acts: ['bath', 'brushing', 'washing'], spots: {
      shower: { word: 'shower curtain', prep: 'behind', attrs: ['soft', 'big'], things: ['duck', 'towel'], leafNames: ['shower curtain'] },
      basket: { word: 'basket', prep: 'in', attrs: ['small', 'lid'], things: ['towel', 'tshirt', 'sock'], leafNames: ['basket lid'] },
      cabinet: { word: 'cabinet', prep: 'in', attrs: ['tall', 'wooden'], things: ['toothbrush', 'cup', 'duck'], leafNames: ['door'] }
    }
  },
  garden: {
    label: 'garden', title: 'Garden', acts: ['ball', 'running', 'singing', 'dancing'], spots: {
      doghouse: { word: 'doghouse', prep: 'in', attrs: ['wooden', 'small'], things: ['bone', 'bowl', 'ball'], leafNames: ['door'] },
      shed: { word: 'shed', prep: 'in', attrs: ['wooden', 'tall', 'big'], things: ['bucket', 'spade', 'wateringcan'], leafNames: ['shed door'] },
      bush: { word: 'bush', prep: 'behind', attrs: ['green'], things: ['ball', 'kite'], leafNames: ['bush'] },
      wheelbarrow: { word: 'wheelbarrow', prep: 'under', attrs: ['wheel'], things: ['boot', 'spade', 'flowerpot'], leafNames: ['wheelbarrow'] }
    }
  },
  playroom: {
    label: 'playroom', title: 'Playroom', acts: ['painting', 'drawing', 'writing'], spots: {
      tent: { word: 'tent', prep: 'in', attrs: ['soft', 'doors'], things: ['pillow', 'flashlight', 'book'], leafNames: ['left door', 'right door'] },
      toybox: { word: 'toy box', prep: 'in', attrs: ['wooden', 'lid'], things: ['robot', 'drum', 'car'], leafNames: ['lid'] },
      box: { word: 'box', prep: 'in', attrs: ['small'], things: ['car', 'ball', 'book'], leafNames: ['box'], small: true }
    }
  }
};
// attach the flap geometry made in build/flaps.py
ROOM_ORDER.forEach(r => FLAPS[r].forEach(f => Object.assign(ROOMS[r].spots[f.id], { id: f.id, room: r, leaves: f.leaves, hide: f.hide, box: f.box, hole: f.hole })));
const spotList = r => FLAPS[r].map(f => ROOMS[r].spots[f.id]);
const phrase = s => `${s.prep} the ${s.word}`;
const ATTR_TEXT = { soft: 'something soft', wooden: 'something wooden', tall: 'something tall', doors: 'something with two doors', cold: 'something cold', hot: 'something hot', small: 'something small', big: 'something big', lid: 'something with a lid', high: 'something high up', green: 'something green', wheel: 'something with a wheel' };

/* Things under the flaps in Book A ("No! It's a sock.") — drawn in code in 02-draw.js */
const THINGS = {
  sock: 'a sock', hat: 'a hat', scarf: 'a scarf', boot: 'a boot', ball: 'a ball', book: 'a book', shoe: 'a shoe', cookie: 'a cookie',
  kite: 'a kite', broom: 'a broom', robot: 'a robot', drum: 'a drum', car: 'a toy car', cup: 'a cup', teapot: 'a teapot', spoon: 'a spoon',
  cake: 'a cake', pie: 'a pie', pizza: 'a pizza', carrot: 'a carrot', apple: 'an apple', fish: 'a fish', yarn: 'a ball of yarn', lamp: 'a lamp',
  vase: 'a vase', duck: 'a rubber duck', towel: 'a towel', tshirt: 'a T-shirt', toothbrush: 'a toothbrush', bone: 'a bone', bowl: 'a bowl',
  bucket: 'a bucket', spade: 'a spade', wateringcan: 'a watering can', flowerpot: 'a flowerpot', pillow: 'a pillow', flashlight: 'a flashlight'
};
const thingWord = k => THINGS[k].replace(/^an? /, '');

/* Book A: the lost friend */
const FRIENDS = {
  puppy: { word: 'puppy', peek: 'puppy_peek', happy: 'puppy_jump', sound: 'woof', anim: 'jump' },
  kitten: { word: 'kitten', peek: 'kitten_peek', happy: 'kitten_jump', sound: 'meow', anim: 'wave' },
  bunny: { word: 'bunny', peek: 'bunny_peek', happy: 'bunny_jump', sound: 'squeak', anim: 'jump' },
  teddy: { word: 'teddy bear', peek: 'teddy_peek', happy: 'teddy_wave', sound: 'squeak', anim: 'wave' }
};

/* Book B: animals doing actions (one picture each, from Maya's two sheets) */
const ACTS = {
  sleeping: { img: 'cat_sleeping', animal: 'cat', pl: 'cats', base: 'sleep', ing: 'sleeping', rest: '', restPl: '', rule: 'add', sound: 'meow', anim: 'wiggle' },
  eating: { img: 'dog_eating', animal: 'dog', pl: 'dogs', base: 'eat', ing: 'eating', rest: '', restPl: '', rule: 'add', sound: 'woof', anim: 'wiggle' },
  reading: { img: 'bunny_reading', animal: 'bunny', pl: 'bunnies', base: 'read', ing: 'reading', rest: '', restPl: '', rule: 'add', sound: 'squeak', anim: 'wiggle' },
  singing: { img: 'bird_singing', animal: 'bird', pl: 'birds', base: 'sing', ing: 'singing', rest: '', restPl: '', rule: 'add', sound: 'tweet', anim: 'jump' },
  dancing: { img: 'monkey_dancing', animal: 'monkey', pl: 'monkeys', base: 'dance', ing: 'dancing', rest: '', restPl: '', rule: 'drop', sound: 'ooh', anim: 'dance' },
  bath: { img: 'frog_bath', animal: 'frog', pl: 'frogs', base: 'take', ing: 'taking', rest: 'a bath', restPl: 'a bath', rule: 'drop', sound: 'ribbit', anim: 'jump' },
  brushing: { img: 'bear_brushing', animal: 'bear', pl: 'bears', base: 'brush', ing: 'brushing', rest: 'its teeth', restPl: 'their teeth', rule: 'add', sound: 'pop', anim: 'wiggle' },
  cooking: { img: 'mouse_cooking', animal: 'mouse', pl: 'mice', base: 'cook', ing: 'cooking', rest: '', restPl: '', rule: 'add', sound: 'squeak', anim: 'jump' },
  drinking: { img: 'duck_drinking', animal: 'duck', pl: 'ducks', base: 'drink', ing: 'drinking', rest: '', restPl: '', rule: 'add', sound: 'quack', anim: 'wiggle' },
  tv: { img: 'turtle_tv', animal: 'turtle', pl: 'turtles', base: 'watch', ing: 'watching', rest: 'TV', restPl: 'TV', rule: 'add', sound: 'pop', anim: 'wiggle' },
  painting: { img: 'pig_painting', animal: 'pig', pl: 'pigs', base: 'paint', ing: 'painting', rest: '', restPl: '', rule: 'add', sound: 'oink', anim: 'wiggle' },
  guitar: { img: 'elephant_guitar', animal: 'elephant', pl: 'elephants', base: 'play', ing: 'playing', rest: 'the guitar', restPl: 'the guitar', rule: 'add', sound: 'trumpet', anim: 'dance' },
  drawing: { img: 'penguin_drawing', animal: 'penguin', pl: 'penguins', base: 'draw', ing: 'drawing', rest: '', restPl: '', rule: 'add', sound: 'tweet', anim: 'wiggle' },
  ball: { img: 'fox_ball', animal: 'fox', pl: 'foxes', base: 'play', ing: 'playing', rest: 'with a ball', restPl: 'with a ball', rule: 'add', sound: 'yip', anim: 'jump' },
  cake: { img: 'panda_cake', animal: 'panda', pl: 'pandas', base: 'eat', ing: 'eating', rest: 'cake', restPl: 'cake', rule: 'add', sound: 'pop', anim: 'wiggle' },
  running: { img: 'hamster_running', animal: 'hamster', pl: 'hamsters', base: 'run', ing: 'running', rest: '', restPl: '', rule: 'double', sound: 'squeak', anim: 'dance' },
  writing: { img: 'owl_writing', animal: 'owl', pl: 'owls', base: 'write', ing: 'writing', rest: '', restPl: '', rule: 'drop', sound: 'hoot', anim: 'wiggle' },
  washing: { img: 'lion_washing', animal: 'lion', pl: 'lions', base: 'wash', ing: 'washing', rest: 'its face', restPl: 'their faces', rule: 'add', sound: 'roar', anim: 'wiggle' }
};
const ACT_ORDER = Object.keys(ACTS);
// the full verb phrase: "taking a bath", "brushing its teeth"
const actIng = (k, pl) => { const a = ACTS[k]; const r = pl ? a.restPl : a.rest; return a.ing + (r ? ' ' + r : ''); };
const actBase = (k, pl) => { const a = ACTS[k]; const r = pl ? a.restPl : a.rest; return a.base + (r ? ' ' + r : ''); };
// a guess is right when it is the same action, or "eating" for the panda eating cake (it IS eating)
const guessRight = (guess, truth) => guess === truth || (guess === 'eating' && truth === 'cake');

/* -ing spelling: three rules */
const ING_RULES = {
  add: { name: 'Add -ing', tip: 'Just add -ing.', ex: ['sleep', 'sleeping'] },
  drop: { name: 'Drop the e, add -ing', tip: 'The word ends in e. Drop the e, then add -ing.', ex: ['dance', 'dancing'] },
  double: { name: 'Double the last letter, add -ing', tip: 'Short word: one vowel, then one consonant. Double the last letter, then add -ing.', ex: ['run', 'running'] }
};
const VERBS = { // base -> [ing, rule]
  sleep: ['sleeping', 'add'], eat: ['eating', 'add'], read: ['reading', 'add'], sing: ['singing', 'add'], dance: ['dancing', 'drop'], take: ['taking', 'drop'],
  brush: ['brushing', 'add'], cook: ['cooking', 'add'], drink: ['drinking', 'add'], watch: ['watching', 'add'], paint: ['painting', 'add'], play: ['playing', 'add'],
  draw: ['drawing', 'add'], run: ['running', 'double'], write: ['writing', 'drop'], wash: ['washing', 'add'], swim: ['swimming', 'double'], sit: ['sitting', 'double'],
  hop: ['hopping', 'double'], make: ['making', 'drop'], ride: ['riding', 'drop'], jump: ['jumping', 'add'], clap: ['clapping', 'double']
};
// typical spelling mistakes -> base verb (used by "Check my page")
function ingMistake(word) {
  const w = word.toLowerCase();
  for (const [b, [ing]] of Object.entries(VERBS)) {
    if (w === ing) return null;
    const wrong = new Set([b + 'ing', b + b.slice(-1) + 'ing', b.replace(/e$/, '') + 'ing', b + 'eing', b.replace(/e$/, '') + b.replace(/e$/, '').slice(-1) + 'ing']);
    wrong.delete(ing);
    if (wrong.has(w)) return { base: b, ing, rule: VERBS[b][1] };
  }
  return null;
}

const PREPS = ['in', 'on', 'under', 'behind', 'next to'];
const STICKERS = ['star', 'heart', 'paw', 'flower', 'sun', 'moon', 'cloud', 'rainbow', 'bone', 'fish', 'balloon', 'leaf', 'note', 'crown', 'shell', 'kite', 'icecream', 'butterfly'];
// Maya's Gemini stickers, coloured in crayon (biggest area first)
const STICKER_COLS = {
  star: ['#F7C948'], heart: ['#E4572E'], paw: ['#8B5A34', '#C99A6B'], flower: ['#F28BB0', '#F28BB0', '#F28BB0', '#F28BB0', '#F7D23E', '#4E9F4A', '#4E9F4A', '#4E9F4A', '#4E9F4A', '#4E9F4A', '#4E9F4A'],
  sun: ['#F7C948', '#F58A1F'], moon: ['#F7D23E'], cloud: ['#7CC3EC'], rainbow: ['#E03A2F', '#F58A1F', '#F7D23E', '#4E9F4A', '#3C74C9', '#FFFFFF', '#FFFFFF'],
  bone: ['#F1E3C8'], fish: ['#F58A1F', '#F7D23E'], balloon: ['#E03A2F', '#FFFFFF'], leaf: ['#4E9F4A', '#A7CF4A'], note: ['#2B3F7A', '#3C74C9'],
  crown: ['#F7C948', '#E03A2F', '#3C74C9'], shell: ['#F8B68A', '#F28BB0'], kite: ['#E4572E', '#F7C948', '#3C74C9', '#4E9F4A'],
  icecream: ['#F28BB0', '#C99A6B'], butterfly: ['#B79CD9', '#F28BB0', '#7CC3EC', '#F7D23E']
};
const STICKER_FREE = 6; // first 6 are open, the rest unlock with stars in Find It!

const DEFAULT_SETTINGS = {
  pin: '1234', type: 'A', rooms: ['bedroom', 'kitchen', 'livingroom', 'garden'], friend: 'puppy', name: 'Mochi',
  hideRoom: 'auto', hideSpot: 'auto', levelB: 1, findLevel: 1, stayIn: false, autoCut: true, autoColour: true, lines: 'primary'
};

const TEACHER_TIPS = {
  A: [
    'Before a flap opens, have the child ask the full question: "Is it in the wardrobe?" Answer "Let\'s look!" and let them pull the flap.',
    'When something else is under the flap, say it together with a big voice: "No! It\'s a sock." Point to the picture as you say it.',
    'Teach in, under and behind with hand signs: a hand going into a box (in), under the other hand (under), hiding behind it (behind).',
    'Swap roles: the child hides the friend in step 2, then you ask the questions and the child answers "Yes" or "No".',
    'Find It! levels 2 and 3 use "not" and words like "something soft" or "something wooden". Have the child read the clue aloud before lifting a flap.',
    'For the paper book: color, cut the flaps on the dashed line, glue the hidden picture in its box first, then put glue on the back of the striped strip and stick the flap next to its place.'
  ],
  B: [
    'Before a flap opens, the child guesses in a full sentence: "I think the cat is sleeping." At Level 2, ask the question: "Is the cat sleeping?"',
    'A right guess wins a star. After a wrong guess, practice the answer together: "No, it isn\'t sleeping. It\'s reading."',
    'Teach the three -ing rules with their colors: green = add -ing, orange = drop the e, blue = double the last letter. Play "Make it -ing" between pages.',
    'Level 3 has two animals under some flaps (look for the "2" tag). Change to are / They / They aren\'t together.',
    'Ask children to write their own sentence for every page, then tap "Check my page" to check capital letters, full stops, question marks and -ing spelling.',
    'For the paper book: hand out the -ing cut-and-paste page. Children glue each verb under its rule and write the -ing word. The answer key is included.'
  ]
};
