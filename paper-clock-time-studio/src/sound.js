/* ===== SOUND EFFECTS (Web Audio, made in code) ===== */
const SFX = (() => {
  let ctx = null, master = null, muted = false, lastClick = 0;
  function ac() {
    if (muted) return null;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination); } catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(freq, start, dur, opt) {
    const c = ac(); if (!c) return;
    opt = opt || {};
    const t0 = c.currentTime + (start || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t0 + dur);
    const v = opt.vol == null ? 0.3 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (opt.att || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = o;
    if (opt.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lp; o.connect(f); node = f; }
    node.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(start, dur, opt) {
    const c = ac(); if (!c) return;
    opt = opt || {};
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = c.currentTime + (start || 0);
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = opt.ft || 'bandpass'; f.frequency.value = opt.f || 2500; f.Q.value = opt.q || 1.2;
    const g = c.createGain();
    g.gain.setValueAtTime(opt.vol || 0.25, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0); s.stop(t0 + dur + 0.02);
  }
  const fx = {
    tick() { noise(0, 0.05, { f: 3200, q: 4, vol: 0.18 }); tone(1800, 0, 0.04, { vol: 0.05, type: 'triangle' }); },
    tock() { noise(0, 0.06, { f: 1700, q: 4, vol: 0.18 }); tone(1100, 0, 0.05, { vol: 0.05, type: 'triangle' }); },
    click() {
      const now = performance.now(); if (now - lastClick < 35) return; lastClick = now;
      noise(0, 0.035, { f: 2600, q: 2.5, vol: 0.16 });
    },
    tap() { noise(0, 0.05, { f: 1500, q: 1.5, vol: 0.2 }); tone(520, 0, 0.06, { vol: 0.06, type: 'triangle' }); },
    cuckoo() {
      tone(659, 0, 0.28, { vol: 0.32, type: 'triangle', lp: 1800, att: 0.03 });
      tone(523, 0.32, 0.42, { vol: 0.3, type: 'triangle', lp: 1600, att: 0.03 });
    },
    chime() {
      const base = 784;
      tone(base, 0, 1.4, { vol: 0.18 }); tone(base * 2.01, 0, 0.9, { vol: 0.06 }); tone(base * 3.0, 0, 0.5, { vol: 0.03 });
      tone(base * 1.25, 0.18, 1.2, { vol: 0.12 });
    },
    correct() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.075, 0.28, { vol: 0.2, type: 'triangle' })); },
    wrong() { tone(220, 0, 0.32, { vol: 0.22, to: 180, type: 'sine', att: 0.04 }); tone(196, 0.28, 0.4, { vol: 0.18, to: 165, att: 0.04 }); },
    pop() { tone(420, 0, 0.12, { to: 1200, vol: 0.22 }); noise(0, 0.04, { f: 3000, vol: 0.1 }); },
    whoosh() { noise(0, 0.25, { ft: 'bandpass', f: 900, q: 0.7, vol: 0.12 }); },
    star() { [988, 1319, 1568].forEach((f, i) => tone(f, i * 0.06, 0.25, { vol: 0.14, type: 'triangle' })); },
    fanfare() {
      const n = [[523, 0, .16], [659, .16, .16], [784, .32, .16], [1047, .48, .5], [784, .72, .14], [1047, .86, .7]];
      n.forEach(([f, s, d]) => { tone(f, s, d, { vol: 0.18, type: 'square', lp: 2200 }); tone(f / 2, s, d, { vol: 0.08, type: 'triangle' }); });
    },
    unlock() { [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.1, 0.4, { vol: 0.14, type: 'triangle' })); }
  };
  return {
    play(name) { try { if (!muted && fx[name]) fx[name](); } catch (e) {} },
    setMuted(v) { muted = !!v; if (muted && ctx) { try { ctx.suspend(); } catch (e) {} } else if (ctx) { try { ctx.resume(); } catch (e) {} } },
    isMuted() { return muted; }
  };
})();
