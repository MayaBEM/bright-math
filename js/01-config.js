'use strict';
/* Craft settings: build steps, writing frames, word banks, add-on pieces, life animation, teacher tips (Thai). */
const CRAFT_ORDER = ['santa', 'reindeer', 'tree', 'snowman', 'elf', 'ginger'];
const B = '___'; // a blank in a sentence frame

const CRAFT_CFG = {
  santa: {
    title: 'Santa Claus', base: 'coat', hand: [770, 700], life: 'santa', bubble: 'Ho ho ho!',
    steps: [
      [['bootL', 'bootR'], 'Glue the boots under the coat.'],
      [['belt'], 'Glue the belt on the coat.'],
      [['face'], 'Glue the face on the coat.'],
      [['eyeL', 'eyeR'], 'Glue the eyes on the face.'],
      [['cheekL', 'cheekR'], 'Glue the cheeks on the face.'],
      [['beard'], 'Glue the beard under the face.'],
      [['mous'], 'Glue the mustache on the beard.'],
      [['nose'], 'Glue the nose above the mustache.'],
      [['hat'], 'Glue the hat on the head.'],
      [['ball'], "Glue the snowball in Santa's hand."]
    ],
    frame: ['Dear Santa, I would like ', B, ' because ', B, '.'],
    bank: [
      ['a teddy bear', 'teddy', 0], ['a bike', 'bike', 0], ['a ball', 'ball', 0], ['a book', 'book', 0],
      ['a puppy', 'puppy', 0], ['a robot', 'robot', 0], ['a kite', 'kite', 0], ['a train', 'train', 0],
      ['it is fun', null, 1], ['I love to read', null, 1], ['I can play with it', null, 1], ['it is cool', null, 1], ['I can share it', null, 1]
    ],
    tip: 'คำศัพท์: coat, boots, belt, face, beard, mustache, hat. เริ่มจากตัวโค้ทเป็นฐาน ให้เด็กบอกตำแหน่งด้วย on / under / above ก่อนกาว ตอนจบซานต้าจะพูด "Ho ho ho!" ให้เด็กพูดตาม แล้วเขียนจดหมาย Dear Santa, I would like ___ because ___. (ใน Zoom ให้เด็กสั่งครู: "Glue the hat on the head!")'
  },
  reindeer: {
    title: 'Reindeer', base: 'coat', hand: [770, 700], life: 'reindeer', bubble: 'Jingle, jingle!',
    addon: ['antL', 'antR'],
    steps: [
      [['bootL', 'bootR'], 'Glue the boots under the coat.'],
      [['head'], 'Glue the head on the coat.'],
      [['antL', 'antR'], 'Glue the antlers on top of the head.'],
      [['earL', 'earR'], 'Glue the ears on the sides of the head.'],
      [['eyeL', 'eyeR'], 'Glue the eyes on the head.'],
      [['muzzle'], 'Glue the muzzle under the eyes.'],
      [['nose'], 'Glue the nose on the muzzle.'],
      [['bell'], 'Glue the bell on the coat.']
    ],
    frame: ["My reindeer's name is ", B, '. It can ', B, '.'],
    bank: [
      ['Sparkle', 'star', 0], ['Twinkle', 'star', 0], ['Snowy', 'snowflake', 0], ['Jingle', 'bell', 0], ['Cocoa', 'cookie', 0], ['Pepper', null, 0],
      ['fly', 'wing', 1], ['jump', null, 1], ['run fast', null, 1], ['pull a sleigh', 'sleigh', 1], ['dance', 'note', 1], ['play in the snow', 'snowflake', 1]
    ],
    tip: 'คำศัพท์: antlers, ears, eyes, muzzle, nose, bell. กิจกรรมเสริมที่เขาของกวาง: แนะนำ Multiplication (ป.2–3) หรือ Word families (อนุบาล–ป.1) เด็กต้องตอบโจทย์บนเขาก่อนจึงจะกาวได้ ตอนจบหูกวางจะกระดิก ให้เด็กตั้งชื่อกวางและบอกว่า It can ___.'
  },
  tree: {
    title: 'Christmas Tree', base: 'big', hand: [610, 860], life: 'tree', bubble: null,
    addon: ['b1', 'b2', 'b3', 'b4', 'b5'],
    steps: [
      [['trunk'], 'Glue the trunk under the tree.'],
      [['pot'], 'Glue the pot on the trunk.'],
      [['mid'], 'Glue the middle tree on the big tree.'],
      [['top'], 'Glue the small tree on the middle tree.'],
      [['garland'], 'Glue the garland across the tree.'],
      [['b1', 'b2', 'b3', 'b4', 'b5'], 'Glue the baubles on the tree.'],
      [['star'], 'Glue the star on the top.']
    ],
    frame: ['I love Christmas because ', B, '.'],
    bank: [
      ['I see my family', 'family', 0], ['I get presents', 'gift', 0], ['it snows', 'snowflake', 0], ['we bake cookies', 'cookie', 0],
      ['the lights are pretty', 'lights', 0], ['we sing songs', 'note', 0], ['I play with my friends', 'ball', 0]
    ],
    tip: 'คำศัพท์: trunk, pot, tree, garland, baubles, star. ต้นไม้ซ้อนเป็น 3 ชั้น (ใหญ่ กลาง เล็ก) ฝึก big / middle / small ลูกบอลประดับ 5 ลูกใส่กิจกรรมเสริมได้: แนะนำ Sight words หรือ Addition ตอนจบลูกบอลจะกระพริบ'
  },
  snowman: {
    title: 'Snowman', base: 'bottom', hand: [790, 470], life: 'snowman', bubble: 'Brrr! Hello!',
    addon: ['btn1', 'btn2', 'btn3'],
    steps: [
      [['middle'], 'Glue the middle snowball on the big snowball.'],
      [['head'], 'Glue the head on top.'],
      [['armL', 'armR'], 'Glue the stick arms on the sides.'],
      [['btn1', 'btn2', 'btn3'], 'Glue the buttons down the middle.'],
      [['scarf'], 'Glue the scarf under the head.'],
      [['eyeL', 'eyeR'], 'Glue the eyes on the head.'],
      [['nose'], 'Glue the carrot nose under the eyes.'],
      [['mouth'], 'Glue the smile under the nose.'],
      [['hat'], 'Glue the hat on the head.']
    ],
    frame: ['First, ', B, '. Next, ', B, '. Then, ', B, '. Finally, ', B, '.'],
    bank: [
      ['I roll a big snowball', 'snowball', 0], ['I make a smaller snowball', 'snowball', 1], ['I put on the head', 'snowball', 2],
      ['I add the eyes and a carrot nose', 'carrot', 2], ['I add a hat and a scarf', 'hat', 3], ['I add two stick arms', 'stick', 3]
    ],
    tip: 'ฝึกเรียงลำดับ First, Next, Then, Finally ตามขั้นตอนที่เพิ่งทำจริง คำศัพท์: snowball, scarf, carrot, hat, buttons, stick arms. กระดุม 3 เม็ดใส่กิจกรรมเสริมได้: แนะนำ Number bonds หรือ CVC words ตอนจบผ้าพันคอจะปลิวลม (สโนว์แมนประกอบจากชิ้นในภาพของครู + หมวก แครอท แขน ที่วาดด้วยโค้ด)'
  },
  elf: {
    title: 'Elf', base: 'body', hand: [770, 700], life: 'elf', bubble: 'Hooray!',
    steps: [
      [['shoeL', 'shoeR'], 'Glue the shoes under the body.'],
      [['belt'], 'Glue the belt on the body.'],
      [['head'], 'Glue the head on the body.'],
      [['earL', 'earR'], 'Glue the ears on the sides of the head.'],
      [['collar'], 'Glue the collar under the head.'],
      [['eyeL', 'eyeR'], 'Glue the eyes on the face.'],
      [['face'], 'Glue the nose and smile under the eyes.'],
      [['hair'], 'Glue the hair on the head.'],
      [['hat'], 'Glue the hat on top of the hair.']
    ],
    frame: ['If I were an elf, I would make ', B, '.'],
    bank: [
      ['a teddy bear', 'teddy', 0], ['a robot', 'robot', 0], ['a train', 'train', 0], ['a kite', 'kite', 0], ['a ball', 'ball', 0],
      ['a bike', 'bike', 0], ['a toy car', 'car', 0], ['a book', 'book', 0], ['a doll house', 'house', 0]
    ],
    tip: 'คำศัพท์: hat, hair, ears, collar, belt, shoes. ถามเด็กว่า What would you make? ให้ตอบเป็นประโยคเต็ม If I were an elf, I would make ___. ตอนจบเอลฟ์จะกระโดด'
  },
  ginger: {
    title: 'Gingerbread Person', base: 'body', hand: [640, 400], life: 'ginger', bubble: 'Catch me!',
    steps: [
      [['eyeL', 'eyeR'], 'Glue the eyes on the head.'],
      [['cheekL', 'cheekR'], 'Glue the cheeks under the eyes.'],
      [['mouth'], 'Glue the smile between the cheeks.'],
      [['bow'], 'Glue the bow tie under the head.'],
      [['btn1', 'btn2', 'btn3'], 'Glue the buttons down the middle.'],
      [['candy'], 'Glue the candy on one hand.']
    ],
    frame: ['Run, run, as fast as you can! My gingerbread person ', B, '.'],
    bank: [
      ['runs very fast', null, 0], ['jumps up high', null, 0], ['hides behind a tree', 'tree', 0], ['waves hello', null, 0],
      ['sings a song', 'note', 0], ['plays in the snow', 'snowflake', 0], ['dances in the kitchen', 'note', 0]
    ],
    tip: 'ใช้คำว่า Gingerbread Person (ไม่ระบุเพศ) เล่านิทาน Run, run, as fast as you can! ก่อนเริ่ม คำศัพท์: eyes, cheeks, smile, bow tie, buttons, candy. ตอนจบตัวขนมปังขิงจะวิ่งไปมา'
  }
};

/* Which add-on goes on which craft (teacher picks one type; it shows on the craft that has add-on pieces). */
const ADDON_TYPES = [
  ['none', 'None'], ['sight', 'Sight words'], ['add', 'Addition'], ['mult', 'Multiplication'],
  ['family', 'Word families'], ['bonds', 'Number bonds'], ['cvc', 'CVC words']
];
const DEFAULT_SETTINGS = {
  crafts: CRAFT_ORDER.slice(), stayIn: true, autoColour: true, autoCut: true, snap: true, write: true,
  addon: 'none', level: 1, lines: 'primary', pin: '1234'
};
