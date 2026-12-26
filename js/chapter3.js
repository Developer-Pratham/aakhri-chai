/* =========================================================
   AAKHRI CHAI - CHAPTER 3: "SARPANCH"
   Morning: Raghu asks Kaki about 2006. She only says: don't go
        to the Sarpanch's house.
   Day: 8 customers. Jaggi's truck is found in a field by the
        canal, Jaggi is gone. Chhotu saw the Sarpanch's clerk go
        into the forest at night with a torch and a spade. Sunita
        finds the truck number of the 2006 accident: the Sarpanch's
        old truck. Phoolmati: he burned that truck today (smoke on
        the horizon). The Sarpanch's last warning.
   Night: the lantern is lit (rule one), then Raghu creeps to the
        Sarpanch's house. Under a lit window he hears the Sarpanch
        and his clerk... a dog barks, "Kaun hai?!", Raghu runs back
        to the cart - and she is already waiting there. For the
        first time she says something more.
   ========================================================= */
"use strict";

/* ---------- the diyas ----------
   A line of small clay lamps from the thela, up the village lane, to the Sarpanch's gate - and no further: the way in at
   the back is for the player to find. They light up one by one, always a little ahead of Raghu. (No real lights: a flame,
   a soft halo and a warm patch on the ground, each drawn in one go, so it costs next to nothing.) */
const Diye = {
  // (the way: thela -> road side -> the lane -> the gate)
  WAY: [[-8.6, 6.0], [-5, 5.2], [2, 4.6], [5.0, 5.6], [5.5, 12], [5.5, 43.0], [6.3, 48.4]],
  AHEAD: 8, list: [], lit: 0, reach: 0, running: false,
  build() {
    const W = this.WAY, gap = 2.9; let left = 0;
    for (let i = 0; i < W.length - 1; i++) {
      const [a, b] = W[i], [c, d] = W[i + 1], L = Math.hypot(c - a, d - b);
      let s = left; for (; s < L; s += gap) this.list.push({ x: a + (c - a) * s / L, z: b + (d - b) * s / L, k: 0 });
      left = s - L;
    }
    const n = this.list.length, g = this.g = new THREE.Group();
    this.list.forEach((d, i) => { d.y = World.groundY(d.x, d.z) + 0.03; d.ph = i * 1.7; });
    const glow = canvasTexture(64, 64, (c, w, h) => {
      const r = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.42)"); r.addColorStop(0.6, "rgba(255,255,255,0.1)"); r.addColorStop(1, "rgba(255,255,255,0)");
      c.clearRect(0, 0, w, h); c.fillStyle = r; c.fillRect(0, 0, w, h);
    });
    const inst = (geo, m) => { const I = new THREE.InstancedMesh(geo, m, n); I.frustumCulled = false; g.add(I); return I; };
    this.bowls = inst(new THREE.CylinderGeometry(0.085, 0.045, 0.05, 12), mat(0x9a4c2a));
    this.flames = inst(new THREE.SphereGeometry(0.024, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a, fog: false }));
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
    this.pools = inst(pg, new THREE.MeshBasicMaterial({ color: 0xff8a2a, map: glow, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    const pos = new Float32Array(n * 3); this.list.forEach((d, i) => pos.set([d.x, d.y + 0.1, d.z], i * 3));
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.halos = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.75, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.halos.frustumCulled = false; g.add(this.halos);
    g.visible = false; World.scene.add(g); this.draw(0);
  },
  on() { this.running = true; this.lit = 0; this.reach = 0; this.wait = 0; this.t = 0; this.list.forEach((d) => (d.k = 0)); this.g.visible = true; },
  off() { if (this.running) Sound.burst(300, 0.8, 0.1, 0.35, "lowpass"); this.running = false; if (this.g) this.g.visible = false; },
  update(dt) {
    if (!this.running) return;
    this.t += dt; this.wait -= dt;
    const P = Player.pos;
    this.list.forEach((d, i) => { if (i > this.reach && Math.hypot(P.x - d.x, P.z - d.z) < 5) this.reach = i; });      // (how far along the way he is)
    this.lit = Math.max(this.lit, this.reach);                       // (never behind him)
    if (this.lit < Math.min(this.list.length, this.reach + this.AHEAD) && this.wait <= 0) {
      this.lit++; this.wait = 0.24; Sound.burst(1700, 1.2, 0.045, 0.09, "bandpass");
    }
    this.list.forEach((d, i) => { if (i < this.lit) d.k = Math.min(1, d.k + dt * 3); });
    this.draw(this.t);
  },
  draw(t) {
    const M = this.M || (this.M = new THREE.Matrix4()), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), col = this.halos.geometry.attributes.color;
    this.list.forEach((d, i) => {
      const f = d.k * (0.86 + 0.09 * Math.sin(t * 9 + d.ph) + 0.05 * Math.sin(t * 23 + d.ph * 2));
      this.bowls.setMatrixAt(i, M.compose(p.set(d.x, d.y + 0.025, d.z), q, s.set(1, 1, 1)));
      this.flames.setMatrixAt(i, M.compose(p.set(d.x + 0.004 * Math.sin(t * 7 + d.ph), d.y + 0.085, d.z), q, s.set(f + 1e-4, f * 2 + 1e-4, f + 1e-4)));
      this.pools.setMatrixAt(i, M.compose(p.set(d.x, d.y + 0.012, d.z), q, s.set(2.6 * f + 1e-4, 1, 2.6 * f + 1e-4)));
      col.setXYZ(i, f, f * 0.56, f * 0.2);
    });
    [this.bowls, this.flames, this.pools].forEach((I) => (I.instanceMatrix.needsUpdate = true)); col.needsUpdate = true;
  },
};

const Chapter3 = {
  active: false,
  step: "",
  t: 0,

  /* ---------- the fifth day: 8 customers ---------- */
  DAY: [
    { who: ["kamla"], time: 0.1, fromHome: true,
      intro: [["R", "Kaki... 2006 mein kya hua tha?", "Kaki... what happened in 2006?"],
              ["kamla", "...", "...", "lookBench"],
              ["kamla", "Kuch baatein bhool jaana hi behtar hai, beta.", "Some things are better forgotten, beta."],
              ["R", "Sunita kehti hai is sadak pe ek haadsa hua tha. Aur file Sarpanch ke paas hai.", "Sunita says there was an accident on this road. And the Sarpanch has the file."],
              ["kamla", "Raghu. Sarpanch ke ghar mat jaana.", "Raghu. Don't go to the Sarpanch's house.", "noBench"],
              ["kamla", "Chai bana. Bina cheeni.", "Make the chai. No sugar."]],
      order: { count: 1, sugar: 0 },
      good: [["kamla", "Hmm.", "Hmm."]],
      bad: [["kamla", "...Cheeni.", "...Sugar."]],
      after: [["kamla", "Meri baat yaad rakhna.", "Remember what I said."]],
      pay: 0 },
    { who: ["bhola"], time: 0.2,
      intro: [["bhola", "Bhaiya! Suna aapne? Jaggi ka truck mil gaya!", "Bhaiya! Did you hear? They found Jaggi's truck!"],
              ["bhola", "Nehar ke paas, khet mein ulta pada hai. Sheesha toota hua.", "By the canal, upside down in a field. The windscreen smashed."],
              ["R", "Aur Jaggi?", "And Jaggi?"],
              ["bhola", "Jaggi ka koi pata nahi. Bas truck.", "No sign of Jaggi. Just the truck."],
              ["bhola", "Maine suna hai bhoot ulte pair chalte hain. Toh agar mujhe dikhi... main seedha bhaagunga. Ulta nahi.", "I heard ghosts walk with their feet on backwards. So if I see her... I'm running forwards. Not backwards."],
              ["bhola", "Ek chai, bhaiya. Zyada cheeni. Dimaag kharab ho gaya hai.", "One chai, bhaiya. Extra sugar. My head's spinning."]],
      order: { count: 1, sugar: 3 },
      good: [["bhola", "Hmm. Thoda theek laga.", "Hmm. That helps a bit."]],
      bad: [["bhola", "Thodi phiki hai.", "A bit bland."]],
      after: [["bhola", "Bechara Jaggi...", "Poor Jaggi..."]],
      pay: 0 },
    { who: ["ramdeen", "chhotu"], time: 0.3,
      intro: [["chhotu", "Bhaiya, kal raat maine kuch dekha!", "Bhaiya, I saw something last night!", "chhotuTells"],
              ["chhotu", "Sarpanch ji ka munshi jungle ki taraf ja raha tha. Torch lekar. Aur ek phawda.", "The Sarpanch's clerk was going into the forest. With a torch. And a spade."],
              ["ramdeen", "Chhotu!", "Chhotu!", "scold"],
              ["chhotu", "Sach mein, dadaji! Aadhi raat ko!", "It's true, Grandpa! At midnight!", "sorry"],
              ["ramdeen", "...Do chai, beta. Normal cheeni.", "...Two chai, beta. Normal sugar.", "calm"]],
      order: { count: 2, sugar: 2 },
      good: [["ramdeen", "Theek hai.", "Good."]],
      bad: [["ramdeen", "Chalegi.", "It'll do."]],
      after: [["ramdeen", "Raghu... Chhotu ne jo dekha, woh kisi aur ko mat batana.", "Raghu... what Chhotu saw, don't tell anyone else."],
              ["ramdeen", "Is gaon mein zyada dekhne wale... zyada din nahi tikte.", "In this village, people who see too much... don't last long."]],
      pay: 20 },
    { who: ["dinesh"], time: 0.42, cycle: true,
      intro: [["dinesh", "Raghu ji. Police aayi thi, Jaggi ke liye.", "Raghu ji. The police came, about Jaggi."],
              ["dinesh", "Sarpanch ji ne unhe bataya... Jaggi peeke gaadi chalata tha. Haadsa hua hoga.", "The Sarpanch told them... Jaggi used to drink and drive. Must have been an accident."],
              ["R", "Kya...? Jaggi?", "What...? Jaggi?"],
              ["R", "Parson hi toh yahin khada tha... kadak chai pee raha tha. Hans raha tha.", "He was standing right here the day before yesterday... drinking his strong chai. Laughing."],
              ["dinesh", "Gaon mein sab kehte hain Jaggi sharaab ko haath bhi nahi lagata tha.", "Everyone in the village says Jaggi never touched alcohol."],
              ["dinesh", "Par police ne case band kar diya.", "But the police closed the case."],
              ["R", "...Bechara Jaggi.", "...Poor Jaggi."],
              ["dinesh", "Ek chai. Normal.", "One chai. Normal."]],
      order: { count: 1, sugar: 2 },
      good: [["dinesh", "Shukriya.", "Thanks."]],
      bad: [["dinesh", "Chalegi.", "It'll do."]],
      after: [["dinesh", "Sambhal ke rehna, Raghu ji.", "Take care, Raghu ji."]],
      pay: 10 },
    { who: ["sunita"], time: 0.53, hold: { sunita: () => makeBooks() },
      intro: [["sunita", "Raghu ji. Main panchayat office gayi thi.", "Raghu ji. I went to the panchayat office."],
              ["sunita", "2006 ki file gayab hai. Poori almari mein sirf wahi nahi hai.", "The 2006 file is missing. The only one missing from the whole cupboard."],
              ["sunita", "Par purane register mein ek line hai. Haath se likhi.", "But there's one line in the old register. Handwritten."],
              ["sunita", "\"Sadak haadsa. Barsaat ki raat. Truck number UP65 4417.\"", "\"Road accident. Rainy night. Truck number UP65 4417.\""],
              ["sunita", "Ye number... Sarpanch ji ke purane truck ka hai, Raghu ji.", "That number... is the Sarpanch's old truck, Raghu ji."],
              ["R", "Aur jiske saath haadsa hua...?", "And the person it happened to...?"],
              ["sunita", "Koi naam nahi. Kahin nahi. Jaise koi tha hi nahi.", "No name. Anywhere. As if there was no one."],
              ["sunita", "Ek chai, kam cheeni. Phir school.", "One chai, less sugar. Then school."]],
      order: { count: 1, sugar: 1 },
      good: [["sunita", "Shukriya.", "Thank you."]],
      bad: [["sunita", "Theek hai.", "It's fine."]],
      after: [["R", "Aaj school der se?", "Late for school today?"],
              ["sunita", "Aaj... bachche intezaar kar lenge.", "Today... the children can wait."],
              ["sunita", "Ye baat Amma ko mat batana. Poore gaon mein fail jayegi.", "Don't tell Amma. The whole village will know by evening."]],
      pay: 10 },
    { who: ["phoolmati"], time: 0.64, smoke: true,
      intro: [["phoolmati", "Raghu! Dekha? Udhar dhuan!", "Raghu! Did you see? Smoke, over there!"],
              ["phoolmati", "Sarpanch ne apna purana truck jalwa diya. Aaj subah. Khet mein.", "The Sarpanch had his old truck burned. This morning. In the field."],
              ["phoolmati", "Bees saal se pada tha, kabhi haath nahi lagaya... aur aaj achanak?", "It sat there twenty years, never touched... and today, suddenly?"],
              ["R", "...Aaj hi.", "...Today."],
              ["phoolmati", "Ek chai. Kam cheeni. Beti ki baat maan rahi hoon, dekh.", "One chai. Less sugar. I'm listening to my daughter, see."]],
      order: { count: 1, sugar: 1 },
      good: [["phoolmati", "Hmm, achhi hai.", "Hmm, good."]],
      bad: [["phoolmati", "Kaadha hai ye.", "This is medicine."]],
      after: [["phoolmati", "Aur haan... Sunita subah subah yahin aayi thi kya? Ghar pe toh boli school ja rahi hoon...", "Oh, and... was Sunita here this morning? At home she said she was off to school..."],
              ["R", "...Chai peene aayi thi, Kaki.", "...She came for chai, Kaki."],
              ["phoolmati", "Haan haan. Chai.", "Yes, yes. Chai."],
              ["phoolmati", "Kuch toh gadbad hai is gaon mein, Raghu. Main kehti hoon.", "Something's wrong in this village, Raghu. Mark my words."]],
      pay: 10 },
    { who: ["sarpanch"], time: 0.8,
      intro: [["sarpanch", "Raghu.", "Raghu."],
              ["sarpanch", "Bahut poochtaachh kar raha hai aajkal. Kya baat hai?", "You've been asking a lot of questions lately. What's going on?"],
              ["R", "Mujhe jaanna hai 2006 mein kya hua tha.", "I want to know what happened in 2006."],
              ["sarpanch", "...Zyada jaanne ki koshish mat kar, Raghu.", "...Don't try to know too much, Raghu."],
              ["sarpanch", "Ek chai. Meethi.", "One chai. Sweet."]],
      order: { count: 1, sugar: 3 },
      good: [["sarpanch", "Hmm.", "Hmm."]],
      bad: [["sarpanch", "Baap jaisa haath nahi.", "Not your father's hand."]],
      after: [["sarpanch", "Teen lakh. Aakhri baar. Kal tak kagaz pe angootha laga de.", "Three lakh. Last time. Put your thumbprint on the papers by tomorrow."],
              ["R", "Babuji ne mana kiya tha. Main bhi mana karta hoon.", "Babuji said no. So do I."],
              ["sarpanch", "Babuji jaisa ziddi...", "Stubborn like Babuji..."],
              ["sarpanch", "Soch le. Achhi tarah.", "Think it over. Carefully."]],
      pay: 50 },
  ],

  OBJ: {
    feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Pehle Gauri. Phir thela.", "Gauri first. Then the cart."),
    open: T_("Thela lagao", "Set up the cart", "Zindagi toh chalani hai.", "Life goes on."),
    takeStall: T_("Dukaan sambhalo", "Take your place at the stall", "Aaj Kaki se seedha poochhunga.", "Today I'll ask Kaki straight."),
    lamp: T_("Lalten jalao", "Light the lantern", "Pehle lalten jalani hai.", "First, the lantern."),
    sneak: T_("Chupke se Sarpanch ke ghar jaao", "Sneak to the Sarpanch's house", "Kaki ne mana kiya tha... par jaana hoga.", "Kaki told me not to... but I have to."),
    findWay: T_("Peechhe se raasta dhoondho", "Find a way in at the back", "Peechhe se check karta hoon.", "Let me check at the back."),
    listen: T_("Peechhe wali khidki ke paas jaake suno", "Listen at the back window", "Roshni jal rahi hai. Koi baat kar raha hai.", "There's a light on. Someone's talking."),
    escape: T_("Deewar phaand ke bhaago!", "Get over the wall!", "Bhaag, Raghu! Deewar...", "Run, Raghu! The wall..."),
    run: T_("Bhaago! Thele pe wapas jaao", "Run! Back to the cart", "Bhaag, Raghu!", "Run, Raghu!"),
    serve: T_("Thele pe jaao", "Go to the cart", "Woh... pehle se wahan hai.", "She's... already there."),
    make: { task: H("Chai banao - ek, kam cheeni", "Make the chai - one, less sugar") },
    coins: T_("Sikke uthao", "Pick up the coins", "...", "..."),
    letGo: T_("Use jaane do", "Let her go", "Uska peechha mat karo.", "Don't follow her."),
    close: T_("Dukaan band karo", "Close the stall", "Ghar chalta hoon.", "Home."),
    takeLamp: T_("Lalten uthao", "Take the lantern", "Lalten le leta hoon.", "I'll take the lantern."),
    home: T_("Ghar jaao", "Go home", "Ghar.", "Home."),
    door: T_("Darwaza band karo", "Close the door", "Darwaza band karta hoon. Achhe se.", "Shut the door. Properly."),
    coinsTrunk: T_("Sikke bakse mein rakho", "Put the coins in the trunk", "Sikke bakse mein.", "The coins go in the trunk."),
    lampTable: T_("Lalten mez pe rakho", "Put the lantern on the table", "Lalten mez pe.", "Lantern on the table."),
    sleep: T_("So jao", "Go to sleep", "Ghar jaana hai... uska ghar kahan hai?", "She wants to go home... where is her home?"),
    soon: { task: H("Adhyay 4: Sach... jald aa raha hai", "Chapter 4: The Truth... coming soon") },
  },

  go(step, quiet) { this.step = step; this.t = 0; const o = this.OBJ[step]; if (o) Story.objective(o, quiet); },
  say(list, onDone) { Chapter2.say.call(this, list, onDone); },
  MUNSHI: H("Munshi", "The clerk"),

  async load() { this.loaded = true; },
  // a lit window at the back of the Sarpanch's house (only lit on this night)
  build() {
    // the back window of the bungalow glows warm tonight (inside the grill, over the dark glass)
    const W = World.sarpanch.backWindow;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.18, 0.006), new THREE.MeshBasicMaterial({ color: 0xffc46a }));
    win.position.set(W.x, W.y, W.z + 0.063); win.visible = false;          // (just in front of the glass, behind the grill)
    World.scene.add(win);
    this.window = { win, bars: { visible: false } };
    this.LISTEN = { x: W.x, z: W.z + 1.3 };
    Diye.build();
    // the loose bricks at the back wall: press E to climb over
    const B = World.sarpanch.bricks;
    World.clickables.push(B);
    interact(B, () => (this.active && (this.step === "sneak" || this.step === "findWay") ? H("Deewar chadho", "Climb the wall") : H("Eenton ka dher", "A pile of bricks")),
      () => { if (this.active && (this.step === "sneak" || this.step === "findWay")) this.climbIn(); }, { range: 2.2 });
    // (E, like every other thing you use)
    // the inside of the back wall, all along: after "KAUN HAI?!" this is the way out
    // (an unseen strip just in front of the wall - it's only there to be pointed at)
    const strip = new THREE.Mesh(new THREE.BoxGeometry(SARPANCH.x1 - SARPANCH.x0 - 1, 2.4, 0.3), new THREE.MeshBasicMaterial({ visible: false }));
    strip.position.set((SARPANCH.x0 + SARPANCH.x1) / 2, 1.2, SARPANCH.z1 - 0.38);
    World.scene.add(strip);
    World.clickables.push(strip);
    this.backWall = strip;
    interact(strip, () => (this.active && this.step === "escape" && !this.climbing ? H("Deewar phaando", "Climb the wall") : null),
      () => this.tryEscape(), { range: 2.0 });
  },
  // small clay diyas light up by themselves, one after another, from the thela to the lane: he turns and sees them
  async showPath() {
    this.step = "path"; Story.objective(null);
    Player.cineHold(); Player.cine.look = new THREE.Vector3(3.5, 0.75, 6.5);
    await Horror.gwait(700);
    Diye.on();
    await Horror.gwait(3000);
    this.say([["R", "Ye diye... kisne jalaye?", "These lamps... who lit them?"]], () => {
      if (this.step !== "path") return;
      Player.cineEnd(); this.showBricks(true); this.go("sneak");
    });
  },
  // over the wall, as a short film seen through Raghu's eyes. One climb for both ways:
  //   in  (side +1): from the lane, up the pile of bricks, hands on the top, pull up, a look into the yard, drop inside
  //   out (side -1): from the yard - no bricks there, so a crouch and a jump to catch the top, then the same pull and drop
  //   fail: the jump, the fingers on the top... they slip, and he falls back down
  // (while he's looking for a way in, the bricks stand out a little from the dark: no light, just enough to notice)
  showBricks(on) { World.sarpanch.bricks.traverse((o) => { if (o.material && o.material.emissive) o.material.emissive.setRGB(on ? 0.05 : 0, on ? 0.02 : 0, on ? 0.009 : 0); }); },
  climbIn() {
    if (this.climbing) return;
    this.showBricks(false);
    Diye.off();                                  // (all of them, at once)
    const W = World.sarpanch.backWindow;
    this.wallFilm({ side: 1, X: World.sarpanch.bricks.position.x, bricks: true,
      look2: [W.x - World.sarpanch.bricks.position.x + 0.4, 1.4, W.z + 1], lookEnd: [W.x, W.y, W.z],
      onEnd: () => this.go("listen") });
  },
  wallFilm(o) {
    const s = o.side, X = o.X, Zc = SARPANCH.z1, TOP = 2.52;
    const ZE = Zc + s * 0.15;                       // the edge of the wall's cap on the side he climbs from
    const zn = (d) => ZE + s * d;                   // a distance out from that edge, on his side
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const lerp = THREE.MathUtils.lerp, sm = (a, b, t) => { const k = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    const P0 = Player.camPos.clone(), L0 = P0.clone().add(Player.forward().multiplyScalar(3)).setY(TOP);
    const land = s > 0 ? V3(X + 0.6, 0, Zc - 0.9) : V3(X + 0.3, 0, Zc + 1.1);
    const lanternSpot = V3(X + 0.68 * s, TOP + 0.12, Zc + 0.16 * s);
    const lan = Player.lantern, hadLantern = lan && lan.l.visible && !o.fail;
    const E = Player.eye;
    const L2 = o.look2 ? V3(X + o.look2[0], o.look2[1], o.look2[2]) : V3(X - 0.4 * s, 1.4, Zc + 6);
    // (outside: along the wall, toward the nearer corner - the way round to the lane)
    const LE = o.lookEnd ? V3(...o.lookEnd) : V3(X + (X < (SARPANCH.x0 + SARPANCH.x1) / 2 ? -8 : 8), 1.5, Zc + 2.2);
    // camera keys: [time, position, look, "fall" = falls faster and faster]
    const start = o.bricks
      ? [[0.8, V3(X, E + 0.32, zn(0.66)), V3(X + 0.2 * s, TOP + 0.05, ZE)],          // up on the bricks, looking at the top of the wall
         [1.35, V3(X, E + 0.36, zn(0.6)), V3(X, TOP - 0.12, ZE)]]                     // hands go up
      : [[0.45, V3(X, E - 0.32, zn(0.62)), V3(X, TOP, ZE)],                            // a crouch...
         [0.85, V3(X, E + 0.46, zn(0.55)), V3(X, TOP - 0.1, ZE)],                      // ...and a jump: the top comes into reach
         [1.35, V3(X, E + 0.36, zn(0.6)), V3(X, TOP - 0.12, ZE)]];                     // hanging by the hands
    const keys = o.fail
      ? [[0.0, P0, L0],
         [0.45, V3(X, E - 0.32, zn(0.62)), V3(X, TOP, ZE)],
         [0.85, V3(X, E + 0.46, zn(0.55)), V3(X, TOP - 0.1, ZE)],
         [1.1, V3(X, E + 0.3, zn(0.56)), V3(X, TOP - 0.2, ZE)],                        // the fingers scrape...
         [1.5, V3(X, E - 0.48, zn(0.78)), V3(X, TOP - 1.0, ZE), "fall"],               // ...and he drops, hard
         [2.6, V3(X, E, zn(0.85)), V3(X, TOP - 0.1, ZE)]]                              // back up, staring at the top
      : [[0.0, P0, L0], ...start,
         [2.75, V3(X, TOP + 0.38, zn(0.22)), L2],                                       // pulled up: the head comes over the wall
         [3.45, V3(X + 0.2 * s, TOP + 0.5, Zc - 0.05 * s), V3(land.x, 0.3, land.z - 0.6 * s)],   // over the top, looking down
         [3.95, V3(land.x, 0.95, land.z), V3(land.x, 0.6, land.z - 2.5 * s), "fall"],  // the drop: knees bent on landing
         [5.0, V3(land.x, E, land.z), LE]];                                             // stand up
    const at = (t, i) => {          // smooth step between keys
      let j = 0; while (j < keys.length - 2 && t > keys[j + 1][0]) j++;
      const [t0, a0, b0] = keys[j], [t1, a1, b1, how] = keys[j + 1];
      let k = THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1);
      k = how === "fall" ? k * k : k * k * (3 - 2 * k);
      return (i ? b0.clone().lerp(b1, k) : a0.clone().lerp(a1, k));
    };
    const fired = {};
    const once = (key, t, at_, fn) => { if (!fired[key] && t >= at_) { fired[key] = true; fn(); } };
    this.climbing = true;
    Game.clearThoughts && Game.clearThoughts();
    Story.objective(null);
    const shot = { t: 0, dur: o.fail ? 2.6 : 5.0, linear: true, body: true };
    const grabAt = o.bricks ? 1.1 : 0.92;           // when the hands land on the top
    let lastT = 0;
    shot.posFn = () => {
      const t = shot.t, dt = Math.max(0, t - lastT); lastT = t;
      const firstEnd = o.bricks ? 0.8 : 0.85;
      if (o.fail) {
        // up with the jump, fingers on the top for a moment, then they slide off and he falls back
        const bz = zn(0.98);                       // (a step behind the eyes, so the fall never puts the camera inside his own chest)
        Player.bodyAt = { x: X, z: lerp(P0.z + 0.16 * s, bz, sm(0, 0.45, t)), yaw: s > 0 ? Math.PI : 0 };
        shot.body = t < 1.2 || t > 2.1;
        Player.bodyLift = lerp(0, 0.5, sm(0.45, 0.85, t)) * (1 - sm(1.05, 1.5, t));
        const reach = sm(0.6, 0.88, t) * (1 - sm(1.3, 1.55, t));
        const slip = sm(0.98, 1.4, t) * 0.38;                                      // (the hands slide down the face of the wall)
        Player.armIK = { L: { pos: V3(X - 0.26 * s, TOP + 0.04 - slip, ZE + s * (0.04 + slip * 0.2)), w: reach, bend: -0.3 },
                         R: { pos: V3(X + 0.26 * s, TOP + 0.04 - slip, ZE + s * (0.04 + slip * 0.2)), w: reach, bend: -0.3 } };
        Player.body.grip.L = Player.body.grip.R = t > 0.88 && t < 1.0 ? 1 : 0;   // a grab... that doesn't hold
        shot.shake = t > 1.5 && t < 1.75 ? 0.06 : (t > 0.95 && t < 1.4 ? 0.01 : 0);
        once("c", t, 0.42, () => Sound.burst(500, 0.7, 0.14, 0.35, "bandpass"));                        // a hard breath in
        once("j", t, 0.5, () => Sound.step("dirt", 1.4));
        once("h", t, grabAt, () => Sound.burst(1400, 0.8, 0.22, 0.06, "highpass"));
        once("scr", t, 1.02, () => Sound.burst(2600, 0.5, 0.12, 0.4, "highpass"));                      // nails on plaster
        once("thud", t, 1.5, () => { Sound.step("dirt", 2.4); Sound.burst(110, 1, 0.55, 0.28, "lowpass"); Sound.burst(300, 1, 0.2, 0.4, "bandpass", 0.1); });
        return at(t, 0);
      }
      // the body: on the bricks (or hanging from the jump), then pulling up, then gone (the camera is over the top)
      const bz = lerp(zn(0.75), zn(0.42), sm(1.3, 2.7, t));
      Player.bodyAt = { x: X, z: t < firstEnd ? lerp(P0.z + 0.16 * s, bz, sm(0, firstEnd, t)) : bz, yaw: s > 0 ? Math.PI : 0 };
      Player.bodyLift = (o.bricks ? lerp(0, 0.3, sm(0.2, 0.8, t)) : lerp(0, 0.5, sm(0.45, 0.85, t)) - 0.2 * sm(0.9, 1.3, t))
                        + lerp(0, 0.78, sm(1.35, 2.75, t));
      const reach = sm(o.bricks ? 0.85 : 0.6, o.bricks ? 1.25 : 0.9, t) * (1 - sm(3.0, 3.2, t));
      Player.armIK = { L: { pos: V3(X - 0.26 * s, TOP + 0.04, ZE + 0.04 * s), w: reach, bend: -0.5 },
                       R: { pos: V3(X + 0.26 * s, TOP + 0.04, ZE + 0.04 * s), w: reach, bend: -0.5 } };
      Player.body.grip.L = Player.body.grip.R = reach > 0.9 ? 1 : 0;
      shot.body = t < 3.05;
      shot.shake = t > 1.4 && t < 2.7 ? 0.012 : (t > 3.95 && t < 4.15 ? 0.05 : 0);
      // sounds and the lantern
      if (o.bricks) {
        once("s1", t, 0.25, () => { Sound.step("dirt", 1.3); Sound.clink(0.25); });
        once("s2", t, 0.65, () => { Sound.step("dirt", 1.2); Sound.burst(700, 1.5, 0.08, 0.1, "bandpass"); });
      } else {
        once("c", t, 0.42, () => Sound.burst(500, 0.7, 0.14, 0.35, "bandpass"));
        once("j", t, 0.5, () => Sound.step("dirt", 1.4));
      }
      once("lan", t, 0.78, () => { if (hadLantern) { World.scene.attach(lan.l); World.scene.attach(lan.light); } });
      // (if he has the lantern) he sets it down on top of the wall, by his right hand
      if (hadLantern && fired.lan && !fired.take) {
        const k = Math.min(1, dt * 6);
        lan.l.position.lerp(lanternSpot, k); lan.l.quaternion.slerp(new THREE.Quaternion(), k);
        lan.light.position.lerp(V3(lanternSpot.x - 0.2 * s, lanternSpot.y + 0.2, lanternSpot.z + 0.35 * s), k);
      }
      once("h1", t, grabAt, () => Sound.burst(1400, 0.8, 0.22, 0.06, "highpass"));
      once("h2", t, grabAt + 0.12, () => Sound.burst(1300, 0.8, 0.2, 0.06, "highpass"));
      once("pull", t, 1.5, () => { Sound.burst(500, 0.7, 0.16, 0.9, "bandpass"); Sound.burst(260, 1.2, 0.12, 0.5, "bandpass", 0.5); });
      once("scr", t, 2.3, () => Sound.burst(2200, 0.6, 0.07, 0.45, "highpass"));
      once("take", t, 3.15, () => { if (hadLantern) { World.camera.attach(lan.l); World.camera.attach(lan.light); } });
      once("thud", t, 3.95, () => { Sound.step("dirt", 2.2); Sound.burst(120, 1, 0.5, 0.25, "lowpass"); });
      if (hadLantern && fired.take) {
        lan.l.position.lerp(V3(0.34, -0.5, -0.62), 0.15); lan.l.quaternion.slerp(new THREE.Quaternion(), 0.15);
        lan.light.position.lerp(V3(0.3, -0.25, -0.6), 0.15);
      }
      return at(t, 0);
    };
    shot.lookFn = () => at(shot.t, 1);
    Player.shot = shot; Player.mode = "shot";
    const finish = () => {
      Player.bodyAt = null; Player.bodyLift = 0; Player.armIK = null;
      Player.body.grip.L = Player.body.grip.R = 0;
      if (hadLantern) { lan.l.position.set(0.34, -0.5, -0.62); lan.l.rotation.set(0, 0, 0); lan.light.position.set(0.3, -0.25, -0.6); }
      const end = at(shot.dur, 0);
      Player.pos.set(end.x, 0, end.z);
      const e = new THREE.Euler().setFromQuaternion(Player.camQuat, "YXZ");
      Player.yaw = e.y; Player.pitch = e.x;
      Player.mode = "walk";
      this.climbing = false;
      o.onEnd && o.onEnd();
    };
    // (ends on the film's own clock, so a slow frame can't cut it short)
    const pf = shot.posFn;
    shot.posFn = (e) => { const p = pf(e); if (shot.t >= shot.dur && !fired.end) { fired.end = true; setTimeout(finish, 0); } return p; };
  },
  // "KAUN HAI?!" - out the way he came: anywhere along the back wall, from inside the yard.
  // The first try fails (the fingers slip); the second gets him over.
  tryEscape() {
    if (this.climbing || this.step !== "escape") return;
    const X = THREE.MathUtils.clamp(Player.pos.x, SARPANCH.x0 + 0.8, SARPANCH.x1 - 0.8);
    const S = Chapter0.NAMES.sarpanch;
    if (!this.slipped) {
      this.slipped = true;
      this.wallFilm({ side: -1, X, fail: true, onEnd: () => {
        Story.objective(this.OBJ.escape, true);           // (quiet: he doesn't say "Bhaag, Raghu" a second time)
        this.say([["R", "...Haath phisal gaya!", "...My hands slipped!"]]);
        // they're coming: a door bangs inside, and he's close now
        setTimeout(() => { Sound.burst(140, 1, 0.5, 0.3, "lowpass"); Sound.knock(1, 1.5); }, 500);
        setTimeout(() => { if (this.step === "escape") this.say([[S, "Munshi! Torch la! Peechhe koi hai!", "Munshi! Get the torch! Someone's out back!"]]); }, 1400);
      } });
      return;
    }
    this.wallFilm({ side: -1, X, onEnd: () => {
      this.go("run");
    } });
  },

  /* ---------- the fifth morning ---------- */
  start() {
    if (Chapter2.prints) Chapter2.prints.visible = false;          // (the footprints dried in the night)
    this.whispered = false; this.sawBricks = this.atGate = false; this.showBricks(false); Diye.off();
    Chapter2.active = false; Chapter1.active = false; Chapter0.active = false;
    this.active = true;
    Game.reach(3);
    this.smokeOn = true;
    this.GHOST = Chapter1.GHOST;
    Story.objective(null);
    Sound.silent = false;
    World.setTimeOfDay(0.05); World.goTime(0.05);
    World.bed.userData.label = TXT.bed;
    World.lanternAtHome.visible = true; World.lanternAtHome.userData.flame.visible = false; World.tableLight.intensity = 0;
    World.benchKulhad.visible = false; World.benchLight.intensity = 0;
    World.trunk.diary.visible = World.trunk.tin.visible = true;
    World.trunk.lidPivot.rotation.x = -1.85;
    Chapter2.opened = true;
    if (World.door.open) World.toggleDoor();
    if (Player.mode === "sit") Player.stand();
    Sound.resume();
    Player.wakeUp(() => this.say([["R", "Main toh zameen pe gira tha... bistar pe kaise aaya?", "I fell on the floor... how did I get to the bed?"],
                                  ["R", "Aur ye chaadar... kisne odhayi?", "And this sheet... who covered me?"],
                                  ["R", "Woh mera naam jaanti hai...", "She knows my name..."],
                                  ["R", "Aur Sarpanch... zameen ke liye itna pagal kyun hai?", "And the Sarpanch... why is he so desperate for this land?"],
                                  ["R", "Aaj sab poochhunga.", "Today I'll ask everything."]], () => this.go("feed")));
    World.sheetOver(true);                   // (someone put him to bed and covered him)
    Cow.newDay();
    $("fade").classList.add("out");
  },

  onCowFed() {
    this.say([["R", "Ye kya... udhar itna dhuan?", "What's that... so much smoke over there?"],
              ["R", "Sarpanch ke khet ki taraf se aa raha hai...", "It's coming from the Sarpanch's fields..."]], () => this.go("open"));
  },
  /* ---------- the thela ---------- */
  thelaLabel() {
    if (this.step === "open") return H("Thela lagao", "Set up the cart");
    if (this.step === "close") return Chai.T.closeUp;
    return Chai.ready ? Chai.T.take : TXT.thela;
  },
  onThela() {
    if (this.step === "open") { Chapter1.setup.call(this); return; }
    if (this.step === "close") { this.closeStall(); return; }
    if (Chai.ready) Chai.enterStall();
  },
  onEnterStall() {
    if (this.step === "takeStall") {
      this.step = "day";
      this.money0 = Chapter0.money;
      Chapter0.startDay(this.DAY, () => this.dayEnd());
      return;
    }
    if (this.step === "day" && Chapter0.waiting) { const v = Chapter0.waiting; Chapter0.waiting = null; Chapter0.beginTalk(v); }
    if (this.step === "serve" && this.ghost) this.ghostOrders();
  },
  trunkLabel() {
    if (this.step === "coinsTrunk") return H("Sikke bakse mein rakho", "Put the coins in the trunk");
    return H("Babuji ki diary padho", "Read Babuji's diary");
  },
  onTrunk() {
    if (this.step === "coinsTrunk") {
      Sound.coin(); setTimeout(() => Sound.coin(), 200);
      this.go("lampTable");
      return true;
    }
    Chapter2.readDiary(false);
    return true;
  },

  /* ---------- evening ---------- */
  dayEnd() {
    const earned = Chapter0.money - (this.money0 || 0);
    this.smokeOn = false;
    World.goTime(1.08, 0.006);
    this.say([["R", `Aaj ₹${earned}.`, `₹${earned} today.`],
              ["R", "Jaggi ka truck... Sarpanch ka truck... 2006...", "Jaggi's truck... the Sarpanch's truck... 2006..."],
              ["R", "Woh file kahin toh hogi. Sarpanch ke ghar mein.", "That file has to be somewhere. In the Sarpanch's house."],
              ["R", "Par pehle... lalten.", "But first... the lantern."]], () => this.go("lamp"));
  },
  lampLabel() {
    if (this.step === "lamp") return Chai.T.lamp;
    if (this.step === "takeLamp") return Chai.T.lampTake;
    return null;
  },
  onLamp() {
    if (this.step === "lamp") {
      Chai.lightLamp(true); Sound.stove(true); setTimeout(() => Sound.stove(false), 400);
      World.goTime(1.16, 0.006);
      this.say([["R", "Lalten jal rahi hai. Ab koi nahi dekh raha...", "The lantern's lit. Nobody's watching now..."]], () => {
        if (Chai.inStall) Chai.leaveStall();
        this.window.win.visible = true;
        this.showPath();
      });
    } else if (this.step === "takeLamp") {
      Chai.lamp.visible = false; Chai.lightLamp(false);
      Player.holdLantern(true);
      this.go("home");
    } else if (Chai.ready) Chai.enterStall();
  },

  /* ---------- night: at the Sarpanch's window ---------- */
  overhear() {
    this.go("overhearing", true); Story.objective(null);     // (once: not again every frame)
    Sound.silent = true;                       // even the crickets hold their breath
    const S = Chapter0.NAMES.sarpanch, M = this.MUNSHI;
    this.say([[M, "Truck jal gaya, Sarpanch ji. Raakh bhi nahi bachi.", "The truck's burned, Sarpanch ji. Not even ashes left."],
              [S, "Achha. Aur Jaggi?", "Good. And Jaggi?"],
              [M, "Nehar wale khet mein... jaisa aapne kaha tha.", "In the field by the canal... like you said."],
              [S, "Bewakoof. Teen baje us mod pe... apni headlight mein usne dekh li thi woh aurat.", "Fool. Three in the morning at that bend... he saw that woman in his headlights."],
              [S, "Aur phir sabko batata phir raha tha.", "And then he went telling everyone."],
              [M, "Aur... Babuji ka beta?", "And... Babuji's son?"],
              [S, "Bees saal se jo zameen ke neeche dabaya hai... woh ek chaiwale ki wajah se nahi niklega.", "What's been buried under that land for twenty years... won't come out because of some chai-seller."],
              [S, "Zameen chahiye mujhe. Kisi bhi keemat pe.", "I want that land. At any price."]], () => this.kaunHai());
  },
  // a dog barks right next to Raghu, a twig snaps under his foot... "KAUN HAI?!"
  kaunHai() {
    const S = Chapter0.NAMES.sarpanch;
    Sound.silent = false;
    Sound.dog(1.4);
    setTimeout(() => Sound.burst(900, 1, 0.12, 0.08, "bandpass"), 300);
    setTimeout(() => this.say([[S, "KAUN HAI?!", "WHO'S THERE?!"]], () => {
      Sound.dread(7);
      this.window.win.visible = false;                                 // the light goes out
      // no cut to black: he turns and runs for the wall himself
      this.slipped = false; this.shouted = false; this.escT = 0;
      this.go("escape");
    }), 700);
  },

  /* ---------- back at the cart: she is already there ---------- */
  ghostWaiting() {
    this.go("serve");
    Sound.silent = true;
    Chai.flicker = 2;
    const g = Chapter1.ghostPerson;
    const S = { x: STALL.x, z: STALL.z - 1.6 };
    const n = NPC.spawn("savitri_ghost", [[S.x, S.z]], { person: g, speed: 0.55, walkRate: 4.6 });
    g.stride = 0.6; g.sit = false; g.sitDrop = 0;
    n.face = 0; n.lookDown = true; n.noLook = true;
    n.p.root.rotation.y = 0;
    this.ghost = n;
    this.say([["R", "...Woh pehle se khadi hai.", "...She's already standing there."]]);
  },
  ghostOrders() {
    this.step = "order";
    // (horror) before she orders, the lantern dies. Two seconds of black. When it comes back, she is right at the counter.
    if (!this.darkDone) { this.darkDone = true; Horror.lanternDies(this.ghost).then(() => this.ghostOrders()); return; }
    const G = this.GHOST;
    this.say([[G, "Ek chai.", "One chai."], [G, "Kam cheeni.", "Less sugar."], [G, "Kulhad mein.", "In a kulhad."]], () => {
      this.go("make", true);
      Chai.startOrder({ count: 1, sugar: 1, name: H("???", "???"), onServed: (r) => this.served(r) });
    });
  },
  served(r) {
    this.step = "served";
    const G = this.GHOST, n = this.ghost;
    NPC.giveKulhad(n);
    this.say(r.sugarOk ? [[G, "...", "..."]] : [[G, "...Babuji kabhi galti nahi karte the.", "...Babuji never got it wrong."]], () => {
      Sound.coin(); setTimeout(() => Sound.coin(), 250);
      Chapter1.coins.visible = true;
      this.go("coins");
    });
  },
  coinsLabel() { return this.step === "coins" ? H("Sikke uthao", "Pick up the coins") : null; },
  onCoins() {
    if (this.step !== "coins") return;
    Chapter1.coins.visible = false;
    Sound.coin();
    this.step = "speaks";
    // she has never said more than her order. Tonight she does.
    const G = this.GHOST;
    setTimeout(() => {
      Chai.flicker = 2.5;
      document.body.classList.add("cine");                // a movie moment: black bars while she speaks
      this.say([[G, "...Tune unki baatein suni.", "...You heard them."],
                ["R", "...!", "...!"],
                [G, "Bees saal... mitti ke neeche. Thand lagti hai, Raghu.", "Twenty years... under the earth. It's cold, Raghu."],
                [G, "Mujhe... ghar jaana hai.", "I want... to go home."],
                ["R", "(Naam mat poochhna...)", "(Don't ask her name...)"]], () => { document.body.classList.remove("cine"); this.leaveForForest(); });
    }, 1200);
  },
  leaveForForest() {
    const n = this.ghost;
    n.state = "walk";
    Sound.whisper();
    this.go("letGo");
    NPC.walk(n, [[STALL.x + 0.6, 0.6], [BENCH.x + 0.4, -3.6], [BENCH.x + 1.4, -6.5], [BENCH.x + 1.9, -9.5], [BENCH.x + 2.6, -13]], () => {
      NPC.remove(n); this.ghost = null;
      Sound.silent = false;
      this.say([["R", "Mitti ke neeche...", "Under the earth..."],
                ["R", "Sarpanch ne kaha tha... zameen ke neeche dabaya hai.", "The Sarpanch said... buried under the land."],
                ["R", "Isliye zameen chahiye use. Isliye Babuji ne kabhi nahi bechi.", "That's why he wants the land. That's why Babuji never sold it."]], () => this.go("close"));
    });
  },

  /* ---------- the walk home ---------- */
  closeStall() { Chapter1.closeStall.call(this); },
  tableLabel() { return this.step === "lampTable" ? H("Lalten rakho", "Put the lantern down") : null; },
  onTable() {
    if (this.step !== "lampTable") return;
    Chapter2.onTable.call(this);
    // (horror) on the way to bed, two shadows on the wall by the bed. One of them is not his.
    const next = this.step; this.go("shadows", true); Story.objective(null);
    Horror.startShadows(() => { this.go(next, true); });          // (quiet: the task line was said already)
  },
  bedBlocked() { return Chapter2.bedBlocked.call(this); },
  sleepNight() {
    Horror.hideShadows();
    Player.cineHold();
    Sound.silent = false;
    World.bed.userData.label = TXT.bed;
    Player.holdLantern(false);
    $("fade").classList.remove("out");
    Story.objective(null);
    setTimeout(() => {
      World.warmUp([Chapter1.ghostPerson.root, Chapter4.savitri.root]);
      Chapter.card(H("Adhyay 4", "Chapter 4"), H("Sach", "The Truth"), () => Chapter4.start(), 4200);
    }, 1500);
  },
  benchLabel() { return null; },
  onBench() {},

  /* ---------- every frame ---------- */
  update(dt) {
    if (this.backWall) this.backWall.visible = this.active && this.step === "escape";   // (only there to be pointed at during the escape)
    if (!this.active) return;
    this.t += dt;
    const P = Player.pos;
    // standing still after "KAUN HAI?!"... he's coming
    if (this.step === "escape" && !this.climbing && !Game.thinking) {
      this.escT = (this.escT || 0) + dt;
      if (this.escT > 9 && !this.shouted) {
        this.shouted = true;
        Sound.burst(140, 1, 0.45, 0.3, "lowpass");
        this.say([[Chapter0.NAMES.sarpanch, "Kaun hai wahan?! Saamne aa!", "Who's there?! Show yourself!"]]);
      }
    }
    // the Sarpanch's old truck burning far away: a thick column of dark smoke over his fields
    if (this.smokeOn) {
      this.smokeT = (this.smokeT || 0) + dt;
      if (this.smokeT > 0.22) { this.smokeT = 0; bigSmoke(26, 86); }
    }
    // on the way to the Sarpanch's: the diyas light up ahead of him, up to the gate. It's locked: "let me check at the back". At the bricks: that's the way
    Diye.update(dt);
    if (this.step === "sneak" && !this.atGate && !Game.thinking && Math.hypot(P.x - SARPANCH.gateX, P.z - SARPANCH.z0) < 3.4) {
      this.atGate = true;
      this.say([["R", "Yahan toh taala band hai.", "It's locked."]], () => { if (this.step === "sneak") this.go("findWay"); });
    }
    if ((this.step === "sneak" || this.step === "findWay") && !this.sawBricks && !Game.thinking) {
      const B = World.sarpanch.bricks.position;
      if (P.z > SARPANCH.z1 && Math.hypot(P.x - B.x, P.z - B.z) < 5.5) {
        this.sawBricks = true;
        this.say([["R", "Wo patthar... inke upar chadh jaata hoon.", "Those bricks... I can climb up on them."]]);
      }
    }
    // (horror) running back in the dark: her voice, right behind him
    if (this.step === "run" && !this.whispered && Math.hypot(P.x - this.LISTEN.x, P.z - this.LISTEN.z) > 12) {
      this.whispered = true; Sound.whisper(); Sound.silent = true;
      this.say([[this.GHOST, "...Raghu...", "...Raghu..."], ["R", "(Peechhe mat dekh. Bas chal.)", "(Don't look back. Just keep walking.)"]]);
    }
    if (this.step === "listen" && Math.hypot(P.x - this.LISTEN.x, P.z - this.LISTEN.z) < 2.4) this.overhear();
    if (this.step === "run" && Math.hypot(P.x - STALL.x, P.z - STALL.z) < 14 && !this.ghost) this.ghostWaiting();
    if (this.step === "letGo" && !this.followWarned && (P.z < -1.5 || Math.hypot(P.x - BENCH.x, P.z - BENCH.z) < 3)) {
      this.followWarned = true;
      Chai.flicker = 2.5; Sound.whisper();
      this.say([[this.GHOST, "Peechhe mat aana.", "Don't follow me."]]);
    }
    if (this.step === "home" && World.insideHouse(P.x, P.z)) this.go("door");
    if (this.step === "door" && !World.door.open && World.insideHouse(P.x, P.z)) this.go("coinsTrunk");
  },
};

// a puff of thick dark smoke rising far away (the burning truck)
function bigSmoke(x, z) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: World.steamTex, color: 0x332e2a, transparent: true, opacity: 0.6, depthWrite: false }));
  s.position.set(x + rand(-1.5, 1.5), 3, z + rand(-1.5, 1.5)); s.scale.setScalar(5);
  World.scene.add(s);
  let t = 0;
  const tick = () => {
    t += 0.016; s.position.y += 0.09; s.position.x += 0.03; s.scale.setScalar(5 + t * 3.5); s.material.opacity = 0.6 * (1 - t / 9);
    if (t < 9) requestAnimationFrame(tick); else { World.scene.remove(s); s.material.dispose(); }
  };
  tick();
}
