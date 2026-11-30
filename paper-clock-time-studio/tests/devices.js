/* Touch dragging on emulated iPad / phone, sound output, full screen, Hide answers.
   Run: node tests/devices.js */
const { chromium, devices } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../../Paper-Clock-Time-Studio.html');
let fails = 0, passes = 0;
const ok = (c, w) => { if (c) passes++; else { fails++; console.log('FAIL:', w); } };

async function touchDrag(page, client, pts) {
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
  for (const [x, y] of pts.slice(1)) { await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); await page.waitForTimeout(16); }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

(async () => {
  const b = await chromium.launch();
  for (const dev of ['iPad (gen 7)', 'iPad (gen 7) landscape', 'iPhone 13']) {
    const ctx = await b.newContext(devices[dev]);
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(400);
    await p.evaluate(() => { S.set.geared = true; go('teach'); CUR.board.clock.setTime(120); CUR.board.update(120, true); });
    await p.waitForTimeout(500);
    const client = await ctx.newCDPSession(p);
    const box = await p.locator('.clockhost svg').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, R = box.width / 2 * (70 / 118);
    // finger drags the minute hand from 12 round to 9 (45 min)
    const pts = []; for (let a = 0; a <= 270; a += 10) { const r = a * Math.PI / 180; pts.push([cx + Math.sin(r) * R, cy - Math.cos(r) * R]); }
    await touchDrag(p, client, pts);
    await p.waitForTimeout(200);
    const t = await p.evaluate(() => CUR.board.clock.getTime());
    ok(t === 165, dev + ': finger drag minute hand 12 -> 9 gives 2:45 (got ' + t + ')');
    const words = await p.evaluate(() => document.querySelector('.wordhost').textContent);
    ok(words.includes('quarter to three'), dev + ': words follow the finger drag');
    // finger drag on the hour hand
    await p.evaluate(() => { CUR.board.clock.setTime(120); CUR.board.update(120, true); });
    const hR = box.width / 2 * (40 / 118);
    const hp = []; for (let a = 60; a <= 150; a += 6) { const r = a * Math.PI / 180; hp.push([cx + Math.sin(r) * hR, cy - Math.cos(r) * hR]); }
    await touchDrag(p, client, hp);
    await p.waitForTimeout(200);
    const t2 = await p.evaluate(() => CUR.board.clock.getTime());
    ok(t2 === 300, dev + ': finger drag hour hand 2 -> 5 gives 5:00 (got ' + t2 + ')');
    // page must not scroll while dragging the clock
    const sc = await p.evaluate(() => document.querySelector('#main').scrollTop);
    ok(sc === 0, dev + ': page does not scroll during a clock drag (scrollTop ' + sc + ')');
    // no horizontal scrolling on any screen
    for (const scr of ['home', 'teach', 'lessons', 'practice', 'games', 'rewards']) {
      await p.evaluate((s) => go(s), scr); await p.waitForTimeout(1500);
      const over = await p.evaluate(() => { const m = document.querySelector('#main'); return Math.max(document.documentElement.scrollWidth - innerWidth, m.scrollWidth - m.clientWidth); });
      ok(over <= 1, dev + ': no sideways scrolling on ' + scr + ' (' + over + 'px)');
    }
    ok(errs.length === 0, dev + ': no errors ' + errs.join('|'));
    await ctx.close();
  }

  /* sound: every effect makes real audio */
  {
    const p = await b.newPage();
    await p.goto(URL); await p.waitForTimeout(300);
    const res = await p.evaluate(async () => {
      const out = {};
      const C = window.AudioContext; let an = null;
      const origConnect = AudioNode.prototype.connect;
      // tap the master output with an analyser
      AudioNode.prototype.connect = function (dest, ...r) {
        if (dest instanceof AudioDestinationNode && !an) { an = this.context.createAnalyser(); an.fftSize = 2048; origConnect.call(this, an); }
        return origConnect.call(this, dest, ...r);
      };
      for (const name of ['tick', 'tock', 'click', 'tap', 'cuckoo', 'chime', 'correct', 'wrong', 'pop', 'whoosh', 'star', 'fanfare', 'unlock']) {
        await new Promise((r) => setTimeout(r, 200));
        SFX.play(name);
        let peak = 0;
        for (let i = 0; i < 12; i++) {
          await new Promise((r) => setTimeout(r, 25));
          if (!an) continue;
          const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d);
          for (const v of d) peak = Math.max(peak, Math.abs(v));
        }
        out[name] = +peak.toFixed(3);
      }
      SFX.setMuted(true);
      let made = 0; const oc = AudioContext.prototype.createOscillator;
      AudioContext.prototype.createOscillator = function () { made++; return oc.call(this); };
      ['fanfare', 'correct', 'cuckoo', 'tick'].forEach((n) => SFX.play(n));
      AudioContext.prototype.createOscillator = oc;
      out.mutedPeak = made;
      return out;
    });
    console.log('sound peaks:', JSON.stringify(res));
    Object.keys(res).forEach((k) => { if (k !== 'mutedPeak') ok(res[k] > 0.01 && res[k] < 1, 'sound ' + k + ' plays (peak ' + res[k] + ')'); });
    ok(res.mutedPeak === 0, 'mute: no sound is made while muted (' + res.mutedPeak + ' tones)');

    /* full screen */
    await p.evaluate(() => { SFX.setMuted(false); go('teach'); });
    await p.waitForTimeout(300);
    await p.click('#tbFull'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !!document.fullscreenElement), 'Full screen button enters full screen');
    await p.click('#tbFull'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.fullscreenElement), 'Full screen button exits full screen');

    /* hide answers */
    await p.click('#hideA'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.wordhost')).visibility === 'hidden' && getComputedStyle(document.querySelector('.digihost')).visibility === 'hidden'), 'Hide answers hides the words and digital time');
    await p.click('[data-step="5"]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelector('.board').classList.contains('covered')), 'answers stay hidden while the clock moves');
    await p.click('#hideA'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.wordhost')).visibility === 'visible'), 'Show answers shows them again');
    
  }
  console.log(fails ? 'FAILED ' + fails + ' (passed ' + passes + ')' : 'ALL ' + passes + ' DEVICE CHECKS PASSED');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
