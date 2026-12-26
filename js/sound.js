/* =========================================================
   AAKHRI CHAI - SOUND
   Every sound is made in code with the Web Audio API
   (no audio files): footsteps, the door creak, wind, birds.
   Browsers only allow sound after the player clicks, so
   Sound.start() is called from the "click to start" screen.
   ========================================================= */
"use strict";

const Sound = {
  ctx: null, master: null, noise: null, ambientGain: null, ambientFilter: null, birdTimer: 3, muted: false,

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    try {
      const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.8; this.master.connect(ctx.destination);
      // one second of random noise, reused for wind and footsteps
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0);
      let b = 0;
      for (let i = 0; i < d.length; i++) { b = (b + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = b * 4 + (Math.random() * 2 - 1) * 0.15; }
      this.noise = buf;
      // wind: looping noise through a low filter
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      this.ambientFilter = ctx.createBiquadFilter(); this.ambientFilter.type = "lowpass"; this.ambientFilter.frequency.value = 500;
      this.ambientGain = ctx.createGain(); this.ambientGain.gain.value = 0.05;
      src.connect(this.ambientFilter).connect(this.ambientGain).connect(this.master);
      src.start();
    } catch (e) { this.ctx = null; }
  },

  // mute / unmute everything
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
    Object.values(this.clips).forEach((a) => (a.muted = m));
  },
  // the whole sound engine stops while the game is paused (recorded sounds too, and carry on after)
  pause() {
    if (this.ctx) this.ctx.suspend();
    Object.values(this.clips).forEach((a) => { if (!a.paused) { a._was = true; a.pause(); } });
  },
  resume() {
    if (this.ctx) this.ctx.resume();
    Object.values(this.clips).forEach((a) => { if (a._was) { a._was = false; const p = a.play(); if (p && p.catch) p.catch(() => {}); } });
  },

  /* ---------- the few recorded sounds (assets/sfx/*.mp3). Everything else is made in code. ---------- */
  clips: {},
  clipGet(name) {
    let a = this.clips[name];
    if (!a) { a = this.clips[name] = new Audio("assets/sfx/" + name + ".mp3"); a.preload = "auto"; a.muted = this.muted; }
    return a;
  },
  preload(...names) { names.forEach((n) => this.clipGet(n)); },
  // play once, from the start
  clip(name, vol = 1) {
    const a = this.clipGet(name);
    try { a.currentTime = 0; } catch (e) {}
    a.volume = Math.max(0, Math.min(1, vol)); a.muted = this.muted;
    const p = a.play(); if (p && p.catch) p.catch(() => {});
    return a;
  },
  stopClip(name) { const a = this.clips[name]; if (a) { a.pause(); a._was = false; } },

  // short filtered noise burst = a footstep; different filter per ground type
  step(surface, loud = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = "bandpass";
    const set = { dirt: [700, 0.9, 0.16], floor: [260, 1.4, 0.2], road: [1300, 0.7, 0.12] }[surface] || [700, 0.9, 0.16];
    f.frequency.value = set[0] * (0.85 + Math.random() * 0.3); f.Q.value = set[1];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(set[2] * loud, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.8, 0.2);
  },

  // the wooden door: just a soft latch click (and a dull thud when it shuts) - no creaky tone
  door(open) {
    if (!this.ctx) return;
    this.burst(1400, 2, 0.05, 0.05, "bandpass");                 // the iron latch
    if (!open) setTimeout(() => this.step("floor", 1.6), 420);    // wood against the frame
  },

  moo(vol = 1) {
    // A friendly "mooo": a warm voice (two slightly detuned saws) that rises and falls gently, through a
    // "mouth" filter that opens from mmm to ooo and closes again. No growl and no rough wobble (those made
    // it sound scary); just a slow, soft vibrato like a real cow's breath.
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + 0.02, len = 1.25 + Math.random() * 0.35;
    const pitch = (o, k) => {
      o.frequency.setValueAtTime(150 * k, t);
      o.frequency.linearRampToValueAtTime(185 * k, t + 0.35);
      o.frequency.linearRampToValueAtTime(175 * k, t + len * 0.75);
      o.frequency.linearRampToValueAtTime(140 * k, t + len);
    };
    const o1 = ctx.createOscillator(); o1.type = "sawtooth"; pitch(o1, 1);
    const o2 = ctx.createOscillator(); o2.type = "sawtooth"; pitch(o2, 1.006);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 3.8; lg.gain.value = 1.4;
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    const mouth = ctx.createBiquadFilter(); mouth.type = "lowpass"; mouth.Q.value = 1.2;
    mouth.frequency.setValueAtTime(380, t);
    mouth.frequency.linearRampToValueAtTime(1150, t + 0.4);
    mouth.frequency.linearRampToValueAtTime(900, t + len * 0.7);
    mouth.frequency.linearRampToValueAtTime(420, t + len);
    const nose = ctx.createBiquadFilter(); nose.type = "peaking"; nose.frequency.value = 900; nose.Q.value = 2; nose.gain.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22 * vol, t + 0.15);
    g.gain.setValueAtTime(0.22 * vol, t + len - 0.35);
    g.gain.linearRampToValueAtTime(0, t + len);
    o1.connect(mouth); o2.connect(mouth);
    mouth.connect(nose).connect(g).connect(this.master);
    [o1, o2, lfo].forEach((o) => { o.start(t); o.stop(t + len + 0.05); });
  },

  // chewing hay: a few soft crunches
  munch(vol = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    for (let i = 0; i < 4; i++) {
      const t = ctx.currentTime + i * 0.32 + Math.random() * 0.05;
      const src = ctx.createBufferSource(); src.buffer = this.noise;
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 900; f.Q.value = 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06 * vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      src.connect(f).connect(g).connect(this.master);
      src.start(t, Math.random() * 0.7, 0.2);
    }
  },

  // knocking on the wooden door: three dull thuds
  knock() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    [0, 0.26, 0.5].forEach((d) => {
      const t = ctx.currentTime + d;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      g.gain.setValueAtTime(0.0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.2);
      const src = ctx.createBufferSource(); src.buffer = this.noise;
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700;
      const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.2, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(f).connect(g2).connect(this.master); src.start(t, Math.random() * 0.5, 0.1);
    });
  },

  // a short burst of filtered noise (used for many little sounds)
  burst(freq, q, vol, len, type = "bandpass", delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5, len + 0.05);
  },
  tone(freq, vol, len, type = "sine", delay = 0, slide = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + len + 0.05);
  },
  // steel spoon on a steel dabba
  clink(vol = 0.5) { this.tone(2400 + Math.random() * 600, 0.08 * vol, 0.25, "triangle"); this.tone(3900, 0.04 * vol, 0.15, "sine", 0.01); },
  // pouring liquid: a hissy, wobbling noise
  pour() { for (let i = 0; i < 6; i++) this.burst(900 + i * 120, 1.5, 0.12, 0.3, "bandpass", i * 0.12); },
  // cloth wiping / tarp rustle
  wipe() { this.burst(2500, 0.6, 0.07, 0.35, "highpass"); },
  // coins in the hand
  coins() { [0, 0.07, 0.15, 0.2].forEach((d) => this.tone(3000 + Math.random() * 1500, 0.05, 0.2, "triangle", d)); },
  // paper rustle (the letter)
  paper() { this.burst(4000, 0.5, 0.06, 0.25, "highpass"); this.burst(3000, 0.5, 0.04, 0.2, "highpass", 0.1); },
  // a low bell for chapter titles
  chapter() { this.tone(110, 0.25, 4, "sine"); this.tone(220, 0.08, 3, "sine", 0.02); this.tone(165, 0.06, 3.5, "triangle", 0.05); },
  // the kerosene stove: a soft whoosh when lit, then a quiet roar while it burns
  stove(on) {
    if (!this.ctx) return;
    if (on) this.burst(600, 0.7, 0.12, 0.5, "lowpass");
    this.loop("stoveLoop", on, () => { const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 350; return [f, 0.05]; });
  },
  // milk bubbling in the pot
  boil(on) {
    if (!this.ctx) return;
    if (on && !this._boilT) this._boilT = setInterval(() => { if (Math.random() < 0.8) this.tone(180 + Math.random() * 250, 0.03, 0.06, "sine", 0, 1.6); }, 110);
    if (!on && this._boilT) { clearInterval(this._boilT); this._boilT = null; }
  },
  // the truck's engine: a low rumbling loop whose volume follows the distance
  engine(on) {
    this.loop("engineLoop", on, () => {
      const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 160;
      const o = this.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = 42;
      const og = this.ctx.createGain(); og.gain.value = 0.25; o.connect(og).connect(f); o.start();
      return [f, 0.25, o];
    });
  },
  engineVolume(v) { if (this.engineLoop) this.engineLoop.g.gain.setTargetAtTime(0.25 * v, this.ctx.currentTime, 0.2); },
  // a looping noise sound that can be switched on and off
  loop(key, on, make) {
    if (!this.ctx) return;
    if (on && !this[key]) {
      const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const [f, vol, osc] = make();
      const g = this.ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.2);
      src.connect(f); f.connect(g).connect(this.master); src.start();
      this[key] = { src, g, osc };
    } else if (!on && this[key]) {
      const l = this[key]; this[key] = null;
      l.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      setTimeout(() => { l.src.stop(); if (l.osc) l.osc.stop(); }, 1500);
    }
  },

  // a little bird: quick rising chirps
  bird() {
    if (!this.ctx) return;
    const ctx = this.ctx; let t = ctx.currentTime;
    const base = 2200 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 1.5, t + 0.07);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.025, t + 0.01); g.gain.linearRampToValueAtTime(0, t + 0.08);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.09);
      t += 0.11 + Math.random() * 0.05;
    }
  },

  // inside the house: wind is quieter and muffled
  // no constant background noise: only small sounds now and then.
  // Day: birds. Night: crickets and, now and then, one dog barking far away. "silent" = everything stops (something is near...)
  silent: false,
  update(dt, indoors) {
    if (!this.ctx) return;
    this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
    if (this.silent) return;
    const night = (World.time || 0) > 1.02;
    this.birdTimer -= dt;
    if (this.birdTimer <= 0) {
      this.birdTimer = night ? 3 + Math.random() * 7 : 3 + Math.random() * 6;
      if (!night) { if (!indoors) this.bird(); }
      else {
        const r = Math.random();
        if (r < 0.88) this.cricket(indoors ? 0.3 : 1);
        else this.dog(indoors ? 0.2 : 0.35);           // one dog, far away
      }
    }
  },
  // a cricket: a few fast high chirps
  cricket(vol = 1) {
    const f = 4200 + Math.random() * 500;
    for (let i = 0; i < 3 + Math.floor(Math.random() * 4); i++) this.tone(f, 0.012 * vol, 0.04, "sine", i * 0.07);
  },
  // an owl far away: two soft low hoots
  owl(vol = 1) {
    this.tone(330, 0.05 * vol, 0.35, "sine", 0, 0.9);
    this.tone(320, 0.04 * vol, 0.5, "sine", 0.55, 0.88);
  },
  // a dog barking far away (a short low noisy bark, muffled by distance)
  dog(vol = 1) {
    [0, 0.35].forEach((d) => { this.tone(260, 0.03 * vol, 0.12, "sawtooth", d, 0.7); this.burst(700, 1, 0.02 * vol, 0.12, "bandpass", d); });
  },
  // typing sound for the dialogue: a tiny soft tick, a bit higher for women and children
  type(pitch = 1) {
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.tone(900 * pitch + Math.random() * 120, 0.08, 0.024, "triangle");
    this.burst(2200 * pitch + Math.random() * 300, 2.5, 0.09, 0.03, "bandpass");
  },
  // sugar falling into milk: a soft sandy hiss
  sprinkle() { for (let i = 0; i < 7; i++) this.burst(4200 + Math.random() * 1800, 0.8, 0.09, 0.07, "highpass", i * 0.035); },
  // tea leaves: a dry rustle and a small plop into the milk
  leaves() { this.burst(2800, 0.7, 0.13, 0.2, "bandpass"); this.tone(420, 0.11, 0.14, "sine", 0.12, 0.6); },
  // the cycle: the chain ticking while it rolls, and the bell
  chain(on) { this._chainOn = on; if (on && !this._chainT) this._chainT = setInterval(() => { if (this._chainOn) this.burst(6000, 2, 0.012 * (this._chainVol || 1), 0.02, "highpass"); }, 90);
    if (!on && this._chainT) { clearInterval(this._chainT); this._chainT = null; } },
  chainVolume(v) { this._chainVol = v; },
  bell() { [0, 0.28].forEach((d) => { this.tone(2350, 0.07, 0.5, "triangle", d); this.tone(3520, 0.03, 0.35, "sine", d); }); },
  // a coin dropped on wood
  coin() { this.tone(3200, 0.05, 0.25, "triangle"); this.tone(4700, 0.03, 0.2, "triangle", 0.09); this.tone(2900, 0.025, 0.3, "triangle", 0.2); },
  // eating: soft chewing
  eat() { for (let i = 0; i < 5; i++) this.burst(900 + Math.random() * 400, 1.5, 0.04, 0.12, "bandpass", i * 0.3); },
  // a woman's whisper from the dark (breathy noise shaped like a voice)
  whisper() {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 4;
    f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1500, t + 0.4); f.frequency.linearRampToValueAtTime(700, t + 1.1);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.2); g.gain.linearRampToValueAtTime(0.05, t + 0.6); g.gain.linearRampToValueAtTime(0, t + 1.2);
    src.connect(f).connect(g).connect(this.master); src.start(t, 0, 1.3);
  },
  // her scream: a voice that jumps up and shakes, a rush of breath, pushed until it crackles
  scream(vol = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + 0.01, len = 1.7;
    const o = ctx.createOscillator(); o.type = "sawtooth";
    o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1150, t + 0.25);
    o.frequency.linearRampToValueAtTime(980, t + len * 0.7); o.frequency.exponentialRampToValueAtTime(420, t + len);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 13; lg.gain.value = 45; lfo.connect(lg).connect(o.frequency);
    const throat = ctx.createBiquadFilter(); throat.type = "bandpass"; throat.Q.value = 3;
    throat.frequency.setValueAtTime(1200, t); throat.frequency.linearRampToValueAtTime(2600, t + 0.3); throat.frequency.linearRampToValueAtTime(1400, t + len);
    const crack = ctx.createWaveShaper(); const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 4); }
    crack.curve = curve;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32 * vol, t + 0.06);
    g.gain.setValueAtTime(0.3 * vol, t + len - 0.5); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(throat).connect(crack).connect(g).connect(this.master);
    o.start(t); lfo.start(t); o.stop(t + len + 0.05); lfo.stop(t + len + 0.05);
    this.burst(1800, 0.6, 0.18 * vol, 1.2, "bandpass");
  },
  // steady rain: soft noise, a bit bright
  rain(on) {
    this.loop("rainLoop", on, () => {
      const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 0.4;
      return [f, 0.16];
    });
  },
  // the crash: a heavy thump, a burst of noise, glass
  crash() {
    if (!this.ctx) return;
    this.tone(70, 0.5, 0.6, "sine", 0, 0.4);
    this.burst(400, 0.5, 0.5, 0.5, "lowpass");
    this.burst(1800, 0.8, 0.25, 0.35, "bandpass", 0.03);
    for (let i = 0; i < 6; i++) this.burst(6000 + Math.random() * 3000, 3, 0.06, 0.1, "bandpass", 0.08 + i * 0.05);
  },
  // her laugh from the trees: a woman's high "ha-ha-ha-haaa" that slides up and cracks, with an echo
  laugh(vol = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const one = (t0, v) => {
      const notes = [[0, 980], [0.17, 1080], [0.33, 1190], [0.5, 1290], [0.68, 1380], [0.88, 1500]];
      notes.forEach(([d, f], i) => {
        const t = ctx.currentTime + t0 + d, len = i === notes.length - 1 ? 0.75 : 0.13;
        const o = ctx.createOscillator(); o.type = "sawtooth";
        o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (i === notes.length - 1 ? 1.25 : 0.92), t + len);
        const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 9; vg.gain.value = f * 0.025; vib.connect(vg).connect(o.frequency);
        const mouth = ctx.createBiquadFilter(); mouth.type = "bandpass"; mouth.frequency.value = 2200; mouth.Q.value = 2.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(mouth).connect(g).connect(this.master); o.start(t); vib.start(t); o.stop(t + len + 0.05); vib.stop(t + len + 0.05);
        this.burst(3500, 1.5, 0.05 * v, len * 0.8, "bandpass", t0 + d);          // breath in each "ha"
      });
    };
    one(0, vol); one(0.32, vol * 0.35); one(0.7, vol * 0.15);             // (the trees throw it back)
  },
  // a truck's air horn: two harsh notes together
  horn(len = 0.9, vol = 1) {
    if (!this.ctx) return;
    [311, 392].forEach((f) => { this.tone(f, 0.09 * vol, len, "square", 0, 0.98); this.tone(f * 2.01, 0.025 * vol, len, "sawtooth", 0, 0.98); });
  },
  // the Sarpanch's jeep: a diesel chug (two low notes, pulsing like pistons) and the tyres rumbling on the road
  jeep(on) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    if (on && !this.jeepS) {
      const out = ctx.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(0.5, ctx.currentTime, 0.3); out.connect(this.master);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260; lp.Q.value = 2;
      const chug = ctx.createGain(); chug.gain.value = 0.6; chug.connect(lp); lp.connect(out);
      const o1 = ctx.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = 44;
      const o2 = ctx.createOscillator(); o2.type = "square"; o2.frequency.value = 88.5;
      const g2 = ctx.createGain(); g2.gain.value = 0.35; o1.connect(chug); o2.connect(g2).connect(chug);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 9; const lg = ctx.createGain(); lg.gain.value = 0.35; lfo.connect(lg).connect(chug.gain);
      const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 320; bp.Q.value = 0.7;
      const rg = ctx.createGain(); rg.gain.value = 0.5; src.connect(bp).connect(rg).connect(out);
      [o1, o2, lfo, src].forEach((n) => n.start());
      this.jeepS = { out, lp, o1, o2, lfo, rg, nodes: [o1, o2, lfo, src] };
    } else if (!on && this.jeepS) {
      const J = this.jeepS; this.jeepS = null;
      J.out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      setTimeout(() => J.nodes.forEach((n) => n.stop()), 800);
    }
  },
  // k: 0 idling ... 1 flat out
  jeepRev(k, vol = 1) {
    const J = this.jeepS; if (!J) return;
    const t = this.ctx.currentTime;
    J.o1.frequency.setTargetAtTime(40 + 34 * k, t, 0.25); J.o2.frequency.setTargetAtTime(80.5 + 68 * k, t, 0.25);
    J.lfo.frequency.setTargetAtTime(7 + 10 * k, t, 0.25); J.lp.frequency.setTargetAtTime(200 + 320 * k, t, 0.25);
    J.rg.gain.setTargetAtTime(0.25 + 0.6 * k, t, 0.25);
    J.out.gain.setTargetAtTime(0.55 * vol, t, 0.15);
  },
  // the jeep into the peepal: a deep hit, metal folding, glass everywhere, bits falling... and the horn stuck on
  crashBig() {
    if (!this.ctx) return;
    this.tone(52, 0.9, 1.1, "sine", 0, 0.45); this.tone(90, 0.4, 0.5, "triangle", 0, 0.5);
    this.burst(260, 0.6, 0.9, 0.7, "lowpass"); this.burst(900, 0.7, 0.45, 0.5, "bandpass", 0.02);
    for (let i = 0; i < 12; i++) this.burst(900 + Math.random() * 2600, 4, 0.16, 0.09 + Math.random() * 0.1, "bandpass", 0.03 + Math.random() * 0.55);   // metal
    for (let i = 0; i < 18; i++) this.tone(3200 + Math.random() * 4200, 0.035, 0.12 + Math.random() * 0.2, "triangle", 0.06 + Math.random() * 0.9);   // glass
    for (let i = 0; i < 7; i++) this.burst(1400 + Math.random() * 1500, 2, 0.06, 0.08, "bandpass", 1.0 + Math.random() * 1.2);                         // bits falling
    // the horn, stuck: on and on, then dying with the battery
    [311, 392].forEach((f) => { this.tone(f, 0.07, 4.2, "square", 1.3, 0.94); this.tone(f * 2.01, 0.018, 4.2, "sawtooth", 1.3, 0.94); });
  },
  // brakes locking on a wet road: a long screech
  screech(len = 1.2) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(1900, t); o.frequency.linearRampToValueAtTime(1500, t + len);
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 6;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.08); g.gain.setValueAtTime(0.08, t + len - 0.2); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(f).connect(g).connect(this.master); o.start(t); o.stop(t + len + 0.05);
    this.burst(3000, 1, 0.1, len, "bandpass");
  },
  // glass bangles (choodiyan) clinking somewhere in the dark
  bangles(vol = 1) {
    if (!this.ctx) return;
    for (let i = 0; i < 7; i++) this.tone(3600 + Math.random() * 2200, 0.035 * vol, 0.25, "triangle", i * 0.06 + Math.random() * 0.04);
  },
  // knocking on a wooden door
  knock(times = 3, vol = 1) {
    if (!this.ctx) return;
    for (let i = 0; i < times; i++) { this.tone(110, 0.3 * vol, 0.14, "sine", i * 0.42, 0.7); this.burst(500, 1.2, 0.18 * vol, 0.07, "lowpass", i * 0.42); }
  },
  // a windscreen wiper going across: a rubbery thunk
  wiper() { if (this.ctx) { this.burst(700, 2, 0.06, 0.18, "bandpass"); this.tone(150, 0.05, 0.08, "sine", 0.15); } },
  // a soft warm chord (the only gentle music in the game: when he finally sees his mother)
  warm(len = 9) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [196, 246.9, 293.7, 392].forEach((fq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = fq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045 - i * 0.006, t + len * 0.35); g.gain.linearRampToValueAtTime(0, t + len);
      o.connect(g).connect(this.master); o.start(t + i * 0.25); o.stop(t + len + 0.1);
    });
  },
  // a long low drone that rises slowly (for the scary moments)
  // a neck turning where it shouldn't: two dry cracks
  crack() { [0, 0.11].forEach((d, i) => { this.burst(1900 - i * 500, 2.2, 0.5, 0.035, "bandpass", d); this.burst(620, 3, 0.45, 0.05, "bandpass", d + 0.012); this.burst(3800, 1, 0.16, 0.02, "highpass", d + 0.02); }); },
  // one deep hit (she's there)
  // his own heart, in his ears: lub-dub
  heart(vol = 1) { [[0, 1], [0.17, 0.7]].forEach(([d, v]) => { this.tone(58, 0.42 * vol * v, 0.2, "sine", d, 0.6); this.burst(95, 1, 0.3 * vol * v, 0.1, "lowpass", d); }); },
  // a body falling on a mud floor, and the ears ringing after it
  bodyFall() {
    this.tone(48, 0.6, 0.5, "sine", 0, 0.6); this.burst(120, 0.9, 0.8, 0.3, "lowpass"); this.burst(520, 0.8, 0.28, 0.14, "bandpass", 0.02);
    this.burst(150, 0.9, 0.4, 0.2, "lowpass", 0.19);                                       // (his head, a moment later)
    this.tone(3150, 0.03, 4.5, "sine", 0.2, 0.985);
  },
  // a heavy cloth pulled slowly over someone
  cloth(vol = 1) { [[0, 0.55, 1500], [0.4, 0.8, 1100], [1.0, 0.5, 1700]].forEach(([d, l, f]) => this.burst(f, 0.6, 0.11 * vol, l, "bandpass", d)); },
  hit(vol = 1) { this.tone(62, 0.5 * vol, 1.1, "sine", 0, 0.55); this.burst(130, 0.8, 0.6 * vol, 0.28, "lowpass"); this.burst(1500, 0.6, 0.1 * vol, 0.3, "bandpass"); },
  dread(len = 6) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [55, 58.3].forEach((fq) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(fq, t); o.frequency.linearRampToValueAtTime(fq * 1.06, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + len * 0.6); g.gain.linearRampToValueAtTime(0, t + len);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + len + 0.1);
    });
  },
};
