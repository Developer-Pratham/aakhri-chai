/* =========================================================
   AAKHRI CHAI - MAIN
   Loading screen -> title -> play.
   Also: what you're looking at (E to use), Raghu's thoughts
   (subtitles), sitting on the bed, looking at the photos,
   and the pause menu.
   ========================================================= */
"use strict";

const $ = (id) => document.getElementById(id);
const ON = H("On", "On"), OFF = H("Off", "Off");
// an object's E-label can be fixed text or a function (when it changes with the story)
function labelOf(obj) {
  const l = obj.userData.label;
  return typeof l === "function" ? l() : l;
}

const Game = {
  state: "loading",          // loading | title | play | paused
  clock: 0,
  thoughts: [], thinking: null,
  target: null,
  settings: { quality: "high", muted: false, fullscreen: true, lang: "hi", startCh: null, reached: "pro" },

  /* ---------- Raghu's thoughts ----------
     Shown one line at a time in a dark subtitle box. A line types itself out,
     then STAYS until the player presses E (or clicks) - nobody misses a line. */
  think(lines, onDone) {
    // a line is either Raghu's thought (a string) or someone speaking: { who, text }
    // (text can be a plain string or a Hindi/English pair made with H())
    this.thoughts.push(...lines.map((t) => (typeof t === "string" || t.text === undefined ? { who: NAMES.raghu, text: t } : { ...t })));
    if (onDone) this.thoughts[this.thoughts.length - 1].onDone = onDone;
  },
  updateThoughts(dt) {
    const el = $("thought");
    if (!this.thinking && this.thoughts.length) {
      this.thinking = { ...this.thoughts.shift(), shown: 0 };
      this.thinking.str = L(this.thinking.text);
      const w = this.thinking.who;
      this.thinking.pitch = w === NAMES.raghu ? 0.9 : (w === NAMES.kaki || (w && w.en === "Chhotu")) ? 1.35 : (w && w.ghost) ? 0.6 : 1.05;
      this.thinking.len = this.thinking.str.length;
      el.querySelector(".who").textContent = L(this.thinking.who);
      if (this.thinking.onShow) this.thinking.onShow();       // (a bit of acting that goes with this line)
      el.classList.toggle("npc", this.thinking.who !== NAMES.raghu);
      $("thought-text").textContent = "";
      el.classList.add("show");
      el.classList.remove("done");
    }
    const t = this.thinking;
    if (!t) return;
    if (t.shown < t.len) {
      const before = Math.floor(t.shown);
      t.shown = Math.min(t.len, t.shown + dt * 38);
      if (Math.floor(t.shown / 2) !== Math.floor(before / 2) && t.str[Math.floor(t.shown)] !== " ") Sound.type(t.pitch || 1);
      $("thought-text").textContent = t.str.slice(0, Math.floor(t.shown));
      if (t.shown >= t.len && !t.auto) el.classList.add("done");     // show the "E >" sign (not for movie lines, they move on by themselves)
    } else if (t.auto) {                                   // (movie lines move on by themselves, with time to read)
      t.autoT = (t.autoT || 0) + dt;
      if (t.autoT > t.auto + Math.min(t.extra != null ? t.extra : 4, 1 + t.len * 0.09)) this.advanceThought();      // (a "...!" doesn't need as long as a sentence)
    }
  },
  // E / click: finish typing the line, or go to the next one
  advanceThought() {
    const t = this.thinking;
    if (!t) return false;
    if (t.shown < t.len) { t.shown = t.len; $("thought-text").textContent = t.str; $("thought").classList.add("done"); return true; }
    this.thinking = null;
    if (!this.thoughts.length) $("thought").classList.remove("show");
    if (t.onDone) t.onDone();
    return true;
  },
  clearThoughts() {
    this.thoughts = []; this.thinking = null;
    $("thought").classList.remove("show");
  },

  /* ---------- hints (top of the screen) ---------- */
  hint(text, secs = 4) {
    const h = $("hint");
    h.textContent = text;
    h.classList.add("show");
    clearTimeout(this._hintT);
    this._hintT = setTimeout(() => h.classList.remove("show"), secs * 1000);
  },

  /* ---------- what is Raghu looking at? ---------- */
  ray: new THREE.Raycaster(),
  findTarget() {
    if (Player.mode !== "walk" && Player.mode !== "sit" && Player.mode !== "stall") return null;
    World.camera.updateMatrixWorld();
    this.ray.setFromCamera({ x: 0, y: 0 }, World.camera);
    this.ray.far = Math.max(3, this.farRay || 0);       // (Chapter 5: the photo is taken from further away)
    const hits = this.ray.intersectObjects([World.house, World.thela, World.bench, Cow.group, Cow.naad, ...World.haystacks, ...World.clickables], true);
    for (const h of hits) {
      // skip anything hidden (like the folded-away tarp)
      let vis = true;
      for (let q = h.object; q; q = q.parent) if (!q.visible) { vis = false; break; }
      if (!vis) continue;
      // find the usable thing this mesh belongs to (it may be a part added later, deep inside)
      let o = h.object;
      while (o && !o.userData.interact) o = o.parent;
      const obj = o && o.userData.interact;
      if (!obj) return null;                         // a wall is in the way
      if (h.distance <= obj.userData.range && labelOf(obj)) return obj;   // (no label = nothing to do with it right now)
      return null;
    }
    return null;
  },

  useKey() {
    if (this.state !== "play") return;
    if (Choice.cb) return;                       // (a story choice on screen: only 1 or 2 answers it)
    if (Letter.close()) return;                  // reading the bank letter: E puts it down
    if (this.thinking && this.thinking.auto) return;   // (a film's line: it moves on by itself. E does nothing.)
    if (this.advanceThought()) return;          // a caption is showing: E moves it on
    if (Player.mode === "talk" || Player.mode === "cine") return;
    if (Player.mode === "stall") return;        // at the stall, E is only for talking; you make chai with the mouse
    if (Player.mode === "look") { this.endPhoto(); return; }
    if (Player.mode === "sit") { this.standUp(); return; }
    if (this.target && this.target.userData.clickOnly) return;   // (the lantern: click it)
    if (this.target) this.target.userData.action();
  },

  /* ---------- sitting on the bed ---------- */
  sitOnBed() {
    if (Story.step === "freeSleep") { Chapter0.sleepIntoDay(); return; }  // end of the prologue: sleep till morning
    if (Story.step === "freeDoor" || Story.step === "arriveDoor") { this.think([H("Pehle darwaza band kar deta hoon.", "First I'll shut the door.")]); return; }
    if (Chapter0.step === "sleep") { Chapter0.sleepNight(); return; }     // end of the first day
    if (Chapter1.active && Chapter1.step === "sleep") { Chapter1.sleepNight(); return; }
    for (const C of [Chapter2, Chapter3, Chapter4, Chapter5]) {
      if (!C.active) continue;
      if (C.bedBlocked()) { this.think([C.bedBlocked()]); return; }
      if (C.step === "sleep") { C.sleepNight(); return; }
    }
    if (Chapter1.active && ["home", "door", "lampTable"].includes(Chapter1.step)) {
      this.think([Chapter1.step === "lampTable" ? H("Pehle lalten mez pe rakh deta hoon.", "First I'll put the lantern on the table.")
                                                 : H("Pehle darwaza band kar deta hoon.", "First I'll shut the door.")]);
      return;
    }
    if (Chapter0.active && ["home", "door", "lampTable"].includes(Chapter0.step)) {
      this.think([Chapter0.step === "lampTable" ? H("Pehle lalten mez pe rakh deta hoon.", "First I'll put the lantern on the table.")
                                                 : H("Pehle darwaza band kar deta hoon.", "First I'll shut the door.")]);
      return;
    }
    const b = World.bed.position;
    Player.sit(b.x + 0.32, b.z - 0.2, -Math.PI / 2);   // sit on the edge, facing the room
    if (!this.satOnce) {
      this.satOnce = true;
      this.think(TXT.sit);
    }
  },
  standUp() { Player.stand(); },

  /* ---------- looking at a photo up close ---------- */
  photoSeen: {},
  lookAtPhoto(who, lines) {
    const ph = World.photos[who === "babuji" ? 0 : 1];
    Player.lookAt(ph, 0.75);
    this.clearThoughts();
    // the first time Raghu says more; after that, just one line
    const say = this.photoSeen[who] ? [TXT.missYou] : lines;
    this.photoSeen[who] = true;
    this.think(say, () => this.endPhoto());      // after the last line, step back
  },
  endPhoto() {
    if (Player.mode === "look") Player.endLook();
  },

  /* ---------- walking into special places ---------- */
  checkZones(dt) {
    World.zones.forEach((z) => {
      z.cooldown = Math.max(0, z.cooldown - dt);
      const p = Player.pos;
      if (z.lines === TXT.forest && (Chapter4.active || Chapter5.active)) return;     // (after Chapter 3 he's past Babuji's warning)
      if (p.x > z.x0 && p.x < z.x1 && p.z > z.z0 && p.z < z.z1 && z.cooldown === 0 && !this.thinking && !this.thoughts.length) {
        z.cooldown = 25;
        this.think(z.lines);
      }
    });
  },

  /* ---------- screens ---------- */
  setProgress(p, label) {
    $("load-fill").style.width = Math.round(p * 100) + "%";
    if (label) $("load-label").textContent = label;
  },
  showTitle() {
    this.state = "title";
    $("loading").classList.add("hidden");
    $("title").classList.remove("hidden");
    if (window.AC_TEST) AC_TEST.title();          // (only in a test copy: one button that jumps to the changed scene)
  },
  // full screen: browsers only allow it right after a click, so we ask on Start / Resume
  goFullscreen() {
    if (this.settings.fullscreen && !document.fullscreenElement && document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().catch(() => {});
  },
  start() {
    World.renderer.domElement.requestPointerLock();   // lock the mouse first, then go full screen
    this.goFullscreen();
    Sound.start();
    $("title").classList.add("hidden");
    $("fade").classList.add("out");
    this.state = "play";
    const from = this.settings.startCh || "pro";
    if (!this.started && from !== "pro") { this.started = true; this.startAt(+from); return; }
    if (!this.started) {
      this.started = true;
      // the opening is a movie moment: black bars while Raghu talks to himself, then the game begins
      document.body.classList.add("cine");
      Player.cineHold();
      Player.cine.look = new THREE.Vector3(World.doorSpot.x, 1.7, World.doorSpot.z);
      setTimeout(() => this.think(TXT.intro, () => {
        document.body.classList.remove("cine");
        Player.cineEnd();
        Story.begin();
      }), 1600);
    }
  },
  /* ---------- starting straight from a chapter (so you don't have to replay everything) ----------
     The screen stays black while the villagers finish loading; then the world is set up the way it
     would be after the earlier chapters (money, Gauri fed, prologue done) and the chapter begins. */
  async startAt(ch) {
    Player.cineHold();
    $("fade").classList.remove("out");
    while (!(Story.kaki && Chapter0.loaded && Chapter1.loaded && Chapter2.loaded && Chapter3.loaded && Chapter4.loaded && Chapter5.loaded)) await new Promise((r) => setTimeout(r, 200));
    Story.go("ch0", null); Story.objective(null);
    Cow.fedOnce = true; this.satOnce = true;
    if (World.door.open) World.toggleDoor();
    Chapter0.money = { 0: 0, 1: 560, 2: 620, 3: 720, 4: 820, 5: 870 }[ch] || 0;   // (Bhola's chai goes on his tab: ₹10 less each day)
    if (ch === 0) { Chapter0.sleepIntoDay(); return; }
    $("money").classList.add("show"); Chapter0.updateMoney();
    const card = { 1: [H("Adhyay 1", "Chapter 1"), H("Saamna", "The Encounter"), () => Chapter1.start()],
                   2: [H("Adhyay 2", "Chapter 2"), H("Niyam", "The Rules"), () => Chapter2.start()],
                   3: [H("Adhyay 3", "Chapter 3"), H("Sarpanch", "The Sarpanch"), () => Chapter3.start()],
                   4: [H("Adhyay 4", "Chapter 4"), H("Sach", "The Truth"), () => Chapter4.start()],
                   5: [H("Adhyay 5", "Chapter 5"), H("Faisla", "The Choice"), () => Chapter5.start()] }[ch];
    World.warmUp([Chapter1.ghostPerson.root, Chapter4.savitri.root, ...Object.values(Chapter0.people).map((p) => p.root)]);
    Chapter.card(card[0], card[1], card[2], 3200);
  },
  // remember the furthest chapter reached (the title screen offers it next time)
  reach(ch) {
    const order = ["pro", "0", "1", "2", "3", "4", "5"];
    if (order.indexOf(String(ch)) > order.indexOf(String(this.settings.reached || "pro"))) { this.settings.reached = String(ch); this.settings.startCh = String(ch); this.save(); }
  },
  pause() {
    if (this.state !== "play") return;
    if (this.state === "ended") return;
    this.state = "paused";
    document.body.classList.add("paused");
    Sound.pause();
    $("pause").classList.remove("hidden");
  },
  resume() {
    World.renderer.domElement.requestPointerLock();
    this.goFullscreen();
    $("pause").classList.add("hidden");
    document.body.classList.remove("paused");
    Sound.resume();
    this.state = "play";
  },

  /* ---------- keeping it smooth on any computer ----------
     Every 2 seconds the game checks how fast frames are coming. If it keeps running below ~42 frames a
     second, it quietly lowers the cost, one step at a time, without any stutter:
       1. no glow or drifting fog in the night look   2. render at a slightly lower resolution   3. lower still
       4. smaller shadow map   5. redraw the sun's shadows every other frame   6. no night look at all */
  watchSpeed(raw) {
    const P = this.perf || (this.perf = { acc: 0, n: 0, t: 0, bad: 0, lvl: 0, warm: 0 });
    if (document.hidden || raw > 0.25 || raw <= 0) return;      // (switching tabs or a one-off hitch doesn't count)
    P.warm += raw;
    if (P.warm < 6) return;                                     // (let the first seconds settle)
    P.acc += raw; P.n++; P.t += raw;
    if (P.t < 2) return;
    const avg = P.acc / P.n;
    P.acc = 0; P.n = 0; P.t = 0;
    P.bad = avg > 1 / 42 ? P.bad + 1 : Math.max(0, P.bad - 1);
    if (P.bad < 2 || P.lvl >= 6) return;
    P.bad = 0; P.lvl++;
    const R = World.renderer, dpr = window.devicePixelRatio || 1;
    if (P.lvl === 1) Film.level = Math.min(Film.level, 1);
    if (P.lvl === 2) R.setPixelRatio(Math.min(dpr, 1.2));
    if (P.lvl === 3) R.setPixelRatio(Math.min(dpr, 0.9));
    if (P.lvl === 4) { const s = World.sun.shadow; s.mapSize.set(1024, 1024); if (s.map) { s.map.dispose(); s.map = null; } }
    if (P.lvl === 5) World.shadowHalf = true;
    if (P.lvl === 6) Film.level = 0;
    World.resize();
  },

  /* ---------- the game loop ---------- */
  loop(now) {
    // the next frame is booked first: even if something below throws an error, the game keeps running
    requestAnimationFrame((t) => this.loop(t));
    try { this.frame(now); } catch (e) { if (!this.errShown) { this.errShown = true; console.error(e); } }
  },
  frame(now) {
    const raw = (now - (this.last || now)) / 1000;
    const dt = Math.min(raw, 0.05);
    this.last = now;
    if (this.state === "play") this.watchSpeed(raw);
    if (World.shadowHalf) {                       // (on slow computers the sun's shadows are redrawn every other frame)
      this.fr = (this.fr || 0) + 1;
      World.renderer.shadowMap.autoUpdate = false;
      if (this.fr % 2 === 0) World.renderer.shadowMap.needsUpdate = true;
    }
    this.clock += dt;
    if (this.state === "play") {
      Player.update(dt);
      this.target = this.findTarget();
      const prompt = $("prompt");
      const label = this.target ? labelOf(this.target) : (Player.mode === "sit" && !this.thinking ? TXT.stand : null);
      if (label) {
        const learning = Chapter0.visit <= 0 && curChap() === Chapter0;
        const click = `<b class="mouse">${L(H("Click", "Click"))}</b>`;
        const key = this.target && this.target.userData.clickOnly ? click
          : Player.mode === "stall" && this.target ? (learning ? click : "") : "<b>E</b>";
        prompt.innerHTML = `${key} ${L(label)}`;
        prompt.classList.add("show");
      } else prompt.classList.remove("show");
      $("crosshair").classList.toggle("on", !!this.target);
      this.updateThoughts(dt);
      this.checkZones(dt);
      Story.update(dt);
      Cow.update(dt, this.clock, Player.pos);
      Chapter0.update(dt);
      Chapter1.update(dt);
      Chapter2.update(dt);
      Chapter3.update(dt);
      Chapter4.update(dt);
      Chapter5.update(dt);
      Horror.update(dt);
      Chai.update(dt, this.clock);
      Chai.updateSteam(dt);
      NPC.update(dt, this.clock);
      Truck.update(dt, Player.pos);
      Sound.update(dt, World.insideHouse(Player.pos.x, Player.pos.z));
    }
    World.update(dt, this.clock, Player.pos);
  },

  async boot() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.saveKey()) || "null");
      if (saved) Object.assign(this.settings, saved);
    } catch (e) {}
    Lang.set(this.settings.lang || "hi");
    this.setProgress(0.05, L(TXT.load1));
    await ASSETS.loadPhotos();
    this.setProgress(0.15, L(TXT.load2));
    await ASSETS.loadCharacters(["raghu"], (p) => this.setProgress(0.15 + 0.6 * p));
    this.setProgress(0.8, L(TXT.load3));
    await new Promise((r) => setTimeout(r, 30));
    if (this.settings.quality === "low") Film.level = 1;
    World.init($("scene"), this.settings.quality);
    Player.init();
    Cow.buildHand();
    Chai.build();
    Truck.build();
    Cycle.build();
    Chapter1.build();
    Chapter2.build();
    Chapter3.build();
    Chapter4.build();
    Chapter5.build();
    Horror.build();
    Story.init();
    this.setProgress(1, L(TXT.load4));
    Player.makeLantern();                                 // (its light exists from the start; off until needed)
    World.warmUp();                                       // prepare every shader and texture now, not mid-game
    setTimeout(() => this.showTitle(), 250);
    // Kaki, then the Chapter 0 villagers, load in the background while you're on the title screen / in the prologue
    Story.loadKaki().then(() => Chapter0.load()).then(() => Chapter1.load()).then(() => Chapter2.load()).then(() => Chapter3.load()).then(() => Chapter4.load()).then(() => Chapter5.load());

    // controls
    $("start-btn").addEventListener("click", () => this.start());
    $("resume-btn").addEventListener("click", () => this.resume());
    document.addEventListener("pointerlockchange", () => {
      if (document.pointerLockElement !== World.renderer.domElement && this.state === "play") this.pause();
    });
    World.renderer.domElement.addEventListener("click", () => {
      if (this.state === "play" && document.pointerLockElement !== World.renderer.domElement) World.renderer.domElement.requestPointerLock();
    });
    addEventListener("mousedown", (e) => {
      if (this.state !== "play" || e.button !== 0 || document.pointerLockElement !== World.renderer.domElement) return;
      if (Choice.cb) return;                               // (a story choice on screen: only 1 or 2 answers it)
      // at the stall: left click uses the thing you're looking at (milk, patti, sugar...)
      // (and some things, like the lantern, are always used with a click)
      if (this.target && !Letter.open && !this.thinking && (Player.mode === "stall" || this.target.userData.clickOnly)) this.target.userData.action();
    });
    const q = $("quality-btn");
    const showQ = () => { q.textContent = L(H("Graphics: ", "Graphics: ")) + L(this.settings.quality === "high" ? H("High", "High") : H("Low", "Low")); };
    showQ();
    q.addEventListener("click", () => {
      this.settings.quality = this.settings.quality === "high" ? "low" : "high";
      World.setShadows(this.settings.quality === "high");
      Film.level = this.settings.quality === "high" ? 2 : 1;
      World.renderer.setPixelRatio(Math.min(devicePixelRatio, this.settings.quality === "low" ? 1 : 1.5));
      showQ(); this.save();
    });
    const fs = $("fs-btn");
    const showF = () => { fs.textContent = L(H("Full screen: ", "Full screen: ")) + L(this.settings.fullscreen ? ON : OFF); };
    showF();
    fs.addEventListener("click", () => {
      this.settings.fullscreen = !this.settings.fullscreen;
      if (!this.settings.fullscreen && document.fullscreenElement) document.exitFullscreen();
      showF(); this.save();
    });
    const snd = $("sound-btn");
    const showS = () => { snd.textContent = L(H("Sound: ", "Sound: ")) + L(this.settings.muted ? OFF : ON); };
    Sound.muted = !!this.settings.muted;
    showS();
    snd.addEventListener("click", () => {
      this.settings.muted = !this.settings.muted;
      Sound.setMuted(this.settings.muted);
      showS(); this.save();
    });

    // where to start (title screen): from the beginning or any chapter; the furthest one reached is picked by default
    let chaps = [["pro", H("Shuruaat", "Beginning")], ["0", H("Adhyay 0", "Chapter 0")], ["1", H("Adhyay 1", "Chapter 1")],
                   ["2", H("Adhyay 2", "Chapter 2")], ["3", H("Adhyay 3", "Chapter 3")], ["4", H("Adhyay 4", "Chapter 4")], ["5", H("Adhyay 5", "Chapter 5")]];
    // (the first time through, you can't jump around: only the beginning, or carry on from your last chapter.
    //  After you've reached any ending, every chapter opens up.)
    // after the game is finished: still two buttons - the beginning, or straight to the last day to choose differently
    if (this.settings.finished) {
      chaps = [chaps[0], ["5", H("Faisla badlo", "Choose again")]];
      if (this.settings.startCh !== "pro" && this.settings.startCh !== "5") this.settings.startCh = "5";
      const note = document.createElement("p"); note.className = "chap-note";
      note.dataset.hi = "Ant pasand nahi aaya? Aakhri din pe wapas jaao, aur dekho... doosra raasta chunte toh kya hota.";
      note.dataset.en = "Not happy with the ending? Go back to the last day, and see what would have happened on the other path.";
      note.textContent = note.dataset[this.settings.lang === "en" ? "en" : "hi"];
      $("chap-btns").after(note);
    } else {
      const r = this.settings.reached || "pro";
      // always two buttons; on a new browser there is nothing to continue yet, so "Jaari rakho" is greyed out
      chaps = r === "pro" ? [chaps[0], ["none", H("Jaari rakho", "Continue"), true]] : [chaps[0], [r, H(`Jaari rakho (Adhyay ${r})`, `Continue (Chapter ${r})`)]];
      if (this.settings.startCh && this.settings.startCh !== "pro" && this.settings.startCh !== r) this.settings.startCh = r;
    }
    const cb = $("chap-btns");
    const showC = () => cb.querySelectorAll(".chap").forEach((b) => b.classList.toggle("on", b.dataset.ch === (this.settings.startCh || this.settings.reached || "pro")));
    chaps.forEach(([id, label, off]) => {
      const b = document.createElement("button");
      b.className = "chap" + (off ? " off" : ""); b.dataset.ch = id; b.textContent = L(label); b.dataset.hi = label.hi; b.dataset.en = label.en;
      if (off) { b.disabled = true; b.title = L(H("Pehle khel shuru karo", "Start the game first")); }
      b.addEventListener("click", () => { if (off) return; this.settings.startCh = id; this.save(); showC(); });
      cb.appendChild(b);
    });
    showC();
    $("title-support").appendChild(Support.button());

    // language: chosen on the title screen, and changeable any time from the pause menu
    const lb = $("lang-btn");
    const showL = () => {
      lb.textContent = "Language: " + (this.settings.lang === "en" ? "English" : "Hindi");
      document.querySelectorAll(".lang").forEach((b) => b.classList.toggle("on", b.dataset.lang === (this.settings.lang || "hi")));
    };
    const setLang = (code) => { this.settings.lang = code; Lang.set(code); this.save(); };
    this.onLanguage = () => {
      showQ(); showF(); showS(); showL();
      Story.refreshLanguage();
      const t = this.thinking;            // the caption on screen right now switches too
      if (t) {
        t.str = L(t.text); t.len = t.str.length; t.shown = t.len;
        $("thought-text").textContent = t.str;
        $("thought").querySelector(".who").textContent = L(t.who);
        $("thought").classList.add("done");
      }
    };
    lb.addEventListener("click", () => setLang(this.settings.lang === "en" ? "hi" : "en"));
    document.querySelectorAll(".lang").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
    this.onLanguage();

    requestAnimationFrame((t) => this.loop(t));
  },
  // (a test copy of the game keeps its own save, so it never touches the real progress)
  saveKey() { return window.AC_TEST ? "aakhriChaiTest" : "aakhriChaiSettings"; },
  save() { try { localStorage.setItem(this.saveKey(), JSON.stringify(this.settings)); } catch (e) {} },
};

// Can this browser draw 3D at all? (If "graphics acceleration" is off, it can't, and refreshing the page wouldn't help.)
function can3D() {
  try {
    const c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext();      // (only a check: give it back)
    return true;
  } catch (e) { return false; }
}
// ...then say exactly what to switch on, for the browser he's in
function no3DPage() {
  const ua = navigator.userAgent, ff = /Firefox\//.test(ua), edge = /Edg\//.test(ua), url = edge ? "edge://settings/system" : "chrome://settings/system";
  const name = ff ? "Firefox" : edge ? "Edge" : "Chrome";
  const steps = ff ? [
    ["Firefox ki <b>Settings → General → Performance</b> kholo.", "Open Firefox <b>Settings → General → Performance</b>."],
    ["<b>“Use recommended performance settings”</b> ON karo.", "Turn ON <b>“Use recommended performance settings”</b>."],
    ["Firefox band karke dobara kholo, phir ye page kholo.", "Close Firefox, open it again, then come back to this page."],
  ] : [
    [`Naya tab kholo aur ye address likho: <code>${url}</code>`, `Open a new tab and go to: <code>${url}</code>`],
    ["<b>“Use graphics acceleration when available”</b> ON karo.", "Turn ON <b>“Use graphics acceleration when available”</b>."],
    [`<b>Relaunch</b> dabao, phir ye page dobara kholo.`, `Click <b>Relaunch</b>, then open this page again.`],
  ];
  const el = $("loading"); el.classList.add("no3d");
  el.insertAdjacentHTML("beforeend", `<div class="no3d-box"><h2>${name} mein 3D band hai</h2><p class="en">3D graphics are turned off in ${name}</p>
    <ol>${steps.map(([h, e]) => `<li>${h}<span class="en">${e}</span></li>`).join("")}</ol>
    <p>Phir bhi na chale? Doosra browser ya doosra PC try karo.<span class="en">Still not working? Try another browser or another PC.</span></p></div>`);
}

(can3D() ? Game.boot() : Promise.reject(new Error("WebGL is off"))).then(() => { try { sessionStorage.removeItem("acRetry"); } catch (e) {} }).catch((e) => {
  console.error(e);
  if (/webgl/i.test(e.message || "")) { no3DPage(); return; }
  const missing = (window.acMissing || []).filter(Boolean);
  let tried = false; try { tried = sessionStorage.getItem("acRetry") === "1"; } catch (er) {}
  // A file that didn't load the first time usually loads on a second try: reload once by itself.
  if (!tried && (missing.length || e instanceof ReferenceError)) {
    try { sessionStorage.setItem("acRetry", "1"); } catch (er) {}
    location.reload(); return;
  }
  const hi = !Game.settings || Game.settings.lang !== "en";
  let msg = (hi ? "Kuch gadbad ho gayi: " : "Something went wrong: ") + e.message;
  if (missing.length) msg += hi ? ` (ye file load nahi hui: ${missing.join(", ")}. Ad-blocker band karke page refresh karo.)`
                                 : ` (this file didn't load: ${missing.join(", ")}. Turn off your ad-blocker and refresh the page.)`;
  else msg += hi ? " (Page refresh karo, F5.)" : " (Refresh the page, F5.)";
  $("load-label").textContent = msg;
});
