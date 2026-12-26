/* =========================================================
   AAKHRI CHAI - CHAPTER 4: "SACH" (THE TRUTH)
   Day: 6 customers. The village is buzzing about a "thief" at the
        Sarpanch's house. A notice: the Sarpanch claims the land
        belongs to the panchayat. Sunita: if only there were proof.
   Dusk: Kaki brings the tiffin. Raghu tells her what he heard. She
        won't answer - only: "Never follow her at night."
   Night: she comes, drinks her chai... and walks into the forest.
        Tonight Raghu breaks the rule. He takes the lantern and
        follows her deep into Kaala Van, until she is gone - and her
        red shawl hangs from a branch. He touches it.
   Vision (2006, sepia, rain): Savitri at the cart with the lantern,
        waiting for Babuji's last bus. The dark road. Headlights.
        Then spades in the dark, and the Sarpanch's voice.
   After: she is standing in front of him. "Raghu."
   ========================================================= */
"use strict";

const Chapter4 = {
  active: false,
  step: "",
  t: 0,

  /* ---------- the sixth day: 6 customers ---------- */
  DAY: [
    { who: ["bhola"], time: 0.15,
      intro: [["bhola", "Bhaiya! Suna? Kal raat Sarpanch ke ghar chor aaya tha!", "Bhaiya! Did you hear? A thief got into the Sarpanch's house last night!"],
              ["R", "...Chor?", "...A thief?"],
              ["bhola", "Haan! Munshi poore gaon mein poochh raha hai, kal raat kaun bahar tha.", "Yes! The clerk is asking the whole village who was out last night."],
              ["bhola", "Kehte hain chor itni oonchi deewar phaand ke bhaaga. Zaroor koi pehalwan hoga.", "They say the thief got over that high wall and ran. Must be some wrestler."],
              ["R", "...Haan. Pehalwan.", "...Yeah. A wrestler."],
              ["bhola", "Ek chai, bhaiya. Zyada cheeni. Likh lena.", "One chai, bhaiya. Extra sugar. Put it on my tab."]],
      order: { count: 1, sugar: 3 },
      good: [["bhola", "Mast!", "Great!"]],
      bad: [["bhola", "Thodi phiki.", "A bit bland."]],
      after: [["bhola", "Aap toh ghar pe the na kal raat? Haha.", "You were at home last night, right? Haha."]],
      pay: 0 },
    { who: ["ramdeen", "chhotu"], time: 0.27,
      intro: [["chhotu", "Bhaiya... kal raat aunty ro rahi thi. Bench pe baith ke. Maine khidki se dekha.", "Bhaiya... last night the aunty was crying. Sitting on the bench. I saw from the window.", "chhotuTells"],
              ["ramdeen", "...", "...", "calm"],
              ["ramdeen", "Bees saal se roti hai, beta. Main bhi sunta hoon. Raat ko.", "She's been crying for twenty years, beta. I hear her too. At night."],
              ["ramdeen", "Do chai. Normal.", "Two chai. Normal."]],
      order: { count: 2, sugar: 2 },
      good: [["ramdeen", "Hmm.", "Hmm."]],
      bad: [["chhotu", "Bhaiya, aaj dhyaan kahin aur hai.", "Bhaiya, your mind's somewhere else today."]],
      after: [["ramdeen", "Jo bhi karna, soch samajh ke karna, Raghu.", "Whatever you do, Raghu, think it through."]],
      pay: 20 },
    { who: ["dinesh"], time: 0.4, cycle: true,
      note: () => `<div class="bank">GRAM PANCHAYAT · NOTICE</div>
        <div class="ttl">${L(H("Zameen khaali karne ka notice", "Notice to vacate the land"))}</div>
        <p>${L(H("Sadak kinare ki zameen (khasra 112) gram panchayat ki sampatti hai.", "The roadside land (plot 112) is the property of the village panchayat."))}</p>
        <p>${L(H("Saat din ke andar thela hata kar zameen khaali karein.", "Remove the cart and vacate the land within seven days."))}</p>
        <div class="sign">— Bhairav Singh, Sarpanch</div>`,
      intro: [["dinesh", "Raghu ji... ye aaya hai. Panchayat se.", "Raghu ji... this came. From the panchayat."]],
      afterLetter: [["R", "Ye jhooth hai! Ye Babuji ki zameen hai.", "That's a lie! This is Babuji's land."],
                    ["dinesh", "Kagaz Babuji ke paas the na? Unke sandook mein dekhna.", "Babuji had the papers, didn't he? Look in his trunk."],
                    ["dinesh", "Ek chai, Raghu ji.", "One chai, Raghu ji."]],
      order: { count: 1, sugar: 2 },
      good: [["dinesh", "Shukriya.", "Thanks."]],
      bad: [["dinesh", "Chalegi.", "It'll do."]],
      after: [["dinesh", "Himmat rakhna.", "Stay strong."]],
      pay: 10 },
    { who: ["phoolmati", "sunita"], time: 0.58, hold: { sunita: () => makeBooks() },
      intro: [["phoolmati", "Raghu! Sarpanch ka munshi har ghar mein ghoom raha hai. Kal raat kaun bahar tha, poochh raha hai.", "Raghu! The Sarpanch's clerk is going house to house. Asking who was out last night."],
              ["phoolmati", "Kya churaya hoga chor ne, haan? Sarpanch ke ghar mein toh sona bhara hai.", "What would the thief have taken, eh? That house is full of gold."],
              ["phoolmati", "Do chai. Kam cheeni.", "Two chai. Less sugar."]],
      order: { count: 2, sugar: 1 },
      good: [["phoolmati", "Achhi hai.", "Good."]],
      bad: [["phoolmati", "Hmm.", "Hmm."]],
      after: [["phoolmati", "Sunita! Chal... ya aaj bhi \"main aati hoon\"?", "Sunita! Coming... or is it \"I'll catch up\" again today?"],
              ["sunita", "Aati hoon, Amma!", "Coming, Amma!", "pmLeaves"],
              ["sunita", "Raghu ji... mere mausere bhai zile mein police mein hain.", "Raghu ji... my cousin is in the police, at the district."],
              ["sunita", "Agar 2006 ka koi bhi sabut mile... toh main unse baat kar sakti hoon.", "If there's any proof at all from 2006... I can talk to him."],
              ["R", "Sabut...?", "Proof...?"],
              ["sunita", "Kuch bhi. Ek photo, ek kagaz. Kuch bhi.", "Anything. A photo, a paper. Anything."],
              ["sunita", "Aur Raghu ji... raat ko bahar mat nikalna. Gaon mein chor ghoom raha hai.", "And Raghu ji... don't go out at night. There's a thief going around the village."],
              ["R", "...Aap fikar karti hain?", "...You worry?"],
              ["sunita", "Gaon ki fikar karti hoon.", "I worry about the village."]],
      pay: 20 },
  ],

  OBJ: {
    feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Pehle Gauri. Phir thela.", "Gauri first. Then the cart."),
    open: T_("Thela lagao", "Set up the cart", "Sab normal dikhna chahiye.", "Everything has to look normal."),
    takeStall: T_("Dukaan sambhalo", "Take your place at the stall", "Shaam ko Kaki aayengi. Tab poochhunga.", "Kaki will come in the evening. I'll ask her then."),
    kakiDabba: T_("Kaki se dabba lo", "Take the tiffin from Kaki", "Kaki khaana laayi hai.", "Kaki's brought food."),
    lamp: T_("Lalten jalao", "Light the lantern", "Raat ho gayi.", "It's night."),
    wait: T_("Raat ke grahak ka intezaar karo", "Wait for the night customer", "Aaj... main jaan ke rahunga.", "Tonight... I'll find out."),
    make: { task: H("Chai banao - ek, kam cheeni", "Make the chai - one, less sugar") },
    coins: T_("Sikke uthao", "Pick up the coins", "...", "..."),
    takeLantern: T_("Lalten uthao", "Take the lantern", "Aaj nahi rukunga.", "Not tonight. I'm not staying here."),
    follow: T_("Uska peechha karo", "Follow her", "Kaki ne mana kiya tha... par aaj nahi.", "Kaki told me not to... but not tonight."),
    shawl: T_("Shawl ko chhuo", "Touch the shawl", "Uski laal shawl...", "Her red shawl..."),
    back: T_("Thele pe wapas jaao", "Go back to the cart", "Maa...", "Maa..."),
    close: T_("Dukaan band karo", "Close the stall", "Ghar chalta hoon.", "Home."),
    home: T_("Ghar jaao", "Go home", "Ghar.", "Home."),
    door: T_("Darwaza band karo", "Close the door", "Darwaza band karta hoon.", "Shut the door."),
    coinsTrunk: T_("Sikke bakse mein rakho", "Put the coins in the trunk", "Sikke bakse mein.", "The coins go in the trunk."),
    lampTable: T_("Lalten mez pe rakho", "Put the lantern on the table", "Lalten mez pe.", "Lantern on the table."),
    sleep: T_("So jao", "Go to sleep", "Maa... main tumhe is mitti se nikaalunga.", "Maa... I'll get you out of that earth."),
    soon: { task: H("Adhyay 5: Faisla... jald aa raha hai", "Chapter 5: The Choice... coming soon") },
  },
  SAVITRI: H("Savitri", "Savitri"),

  go(step, quiet) { this.step = step; this.t = 0; const o = this.OBJ[step]; if (o) Story.objective(o, quiet); },
  say(list, onDone) { Chapter2.say.call(this, list, onDone); },
  sayP(list) { return new Promise((r) => this.say(list, r)); },
  wait(ms) { return new Promise((r) => setTimeout(r, ms)); },
  // wait in game time (so a slow computer doesn't cut a shot short)
  gwait(ms) { const end = this.gt + ms / 1000; return new Promise((r) => { const f = () => (this.gt >= end ? r() : setTimeout(f, 30)); f(); }); },
  gt: 0,

  async load() {
    await ASSETS.loadCharacters(["savitri", "munshi"]);
    this.munshi = People.create("munshi"); this.munshi.root.visible = false; World.scene.add(this.munshi.root);
    this.savitri = People.create("savitri");
    this.savitri.root.visible = false;
    World.scene.add(this.savitri.root);
    this.loaded = true;
  },
  // the trail she walks into the forest, ending at one old tree
  TRAIL: [[BENCH.x + 1.2, -5.6], [BENCH.x + 2.4, -9.0], [BENCH.x + 1.0, -13.0], [BENCH.x - 1.4, -16.5], [BENCH.x - 0.6, -20.5]],
  TREE: { x: BENCH.x - 1.6, z: -22.6 },
  build() {
    this.emberMat = new THREE.PointsMaterial({ color: 0xffb35c, size: 0.06, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
    this.emberPts = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3)), this.emberMat);
    this.emberPts.visible = false; this.emberPts.frustumCulled = false; World.scene.add(this.emberPts);
    this.bark = barkTexture();
    // rain for the vision: a few thousand streaks around the camera (built now so it's ready, hidden)
    const N = 2200, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = rand(-18, 18); pos[i * 3 + 1] = rand(0, 14); pos[i * 3 + 2] = rand(-18, 18); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb8c0c8, size: 0.06, transparent: true, opacity: 0.55, depthWrite: false }));
    rain.visible = false; rain.frustumCulled = false;
    World.scene.add(rain);
    this.rain = rain;
    // a narrow trail through the forest: trees standing on it are moved a little aside
    const F = World.forest, m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    const pts = [...this.TRAIL, [this.TREE.x, this.TREE.z]];
    const distToTrail = (x, z) => {
      let best = 99;
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], dx = bx - ax, dz = bz - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
      }
      return best;
    };
    F.trees.forEach((t) => {
      if (t.z > -4.6 || t.z < -26) return;
      const d = distToTrail(t.x, t.z);
      if (d > 1.6) return;
      const shift = (t.x > this.TREE.x ? 1 : -1) * (2.2 - d);
      F.trunks.getMatrixAt(t.i, m4); m4.decompose(p, q, sc); p.x += shift; m4.compose(p, q, sc); F.trunks.setMatrixAt(t.i, m4);
      for (let k = 0; k < 2; k++) { F.leaves.getMatrixAt(t.l0 + k, m4); m4.decompose(p, q, sc); p.x += shift; m4.compose(p, q, sc); F.leaves.setMatrixAt(t.l0 + k, m4); }
      t.x += shift;
    });
    F.trunks.instanceMatrix.needsUpdate = true; F.leaves.instanceMatrix.needsUpdate = true;
    // the old tree at the end of the trail: a low branch, and a small mound of earth under it
    const T = this.TREE, g = new THREE.Group();
    const bark = mat(0x4a3a2c, { map: barkTexture() });
    const trunk = cyl(0.32, 0.5, 6, bark, 8); trunk.position.y = 3; g.add(trunk);
    const branch = cyl(0.06, 0.11, 2.2, bark, 6); branch.rotation.z = Math.PI / 2 - 0.25; branch.position.set(1.0, 1.95, 0.15); g.add(branch);
    const crown = mesh(new THREE.IcosahedronGeometry(2.6, 1), mat(0x1f3a22, { flatShading: true })); crown.position.y = 6.4; g.add(crown);
    const mound = mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3a2c1c, { roughness: 1 })); mound.scale.set(1.1, 0.22, 0.6); mound.position.set(1.2, 0, 0.9); g.add(mound);
    this.mound = mound;
    g.position.set(T.x, 0, T.z);
    World.scene.add(g);
    addCircle(T.x, T.z, 0.55);
    // her red shawl, draped over the branch: the middle lies on the branch, both ends hang down, with soft folds
    g.updateMatrixWorld(true);
    const axis = new THREE.Vector3(0, 1, 0).applyQuaternion(branch.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const mid = branch.getWorldPosition(new THREE.Vector3());
    const top = mid.clone().addScaledVector(axis, (T.x + 1.4 - mid.x) / axis.x);           // the point on the branch above the shawl
    const geo2 = new THREE.PlaneGeometry(0.62, 1.7, 8, 24), sp = geo2.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i), v = sp.getY(i), a = Math.abs(v), side = Math.sign(v) || 1;
      const fold = Math.sin(x * 9 + a * 3) * 0.025 * Math.min(1, a * 2);
      if (a < 0.1) { sp.setY(i, 0.09 * Math.cos(v / 0.1 * Math.PI / 2)); sp.setZ(i, v); }          // over the top of the branch
      else { sp.setY(i, -(a - 0.1) * (side < 0 ? 1.25 : 0.85)); sp.setZ(i, side * (0.1 + (a - 0.1) * 0.06) + fold * 2); }         // hanging down both sides
      sp.setX(i, x * (1 - 0.12 * Math.min(1, a)));                                                  // a little narrower at the ends
    }
    geo2.computeVertexNormals();
    const shawl = mesh(geo2, mat(0x7e1616, { side: THREE.DoubleSide, roughness: 1 }), false);
    shawl.position.copy(top).add(new THREE.Vector3(0, 0.07, 0));
    shawl.rotation.y = Math.atan2(axis.z, axis.x) * -1;                                              // the cloth runs across the branch
    shawl.visible = false;
    World.scene.add(shawl);
    interact(shawl, () => (this.step === "shawl" ? H("Shawl chhuo", "Touch the shawl") : null), () => this.touchShawl(), { range: 2.4 });
    shawl.userData.clickOnly = true;
    World.clickables.push(shawl);            // (so the crosshair can find it)
    this.shawl = shawl;
  },

  /* ---------- the sixth morning ---------- */
  start() {
    Sound.preload("jungle-hansi");                 // (her laugh in the forest tonight)
    // prepare every film prop now, in the dark, so no shot stutters later
    Truck.as2006(true); Truck.as2006(false);
    World.warmUp([Truck.g, Truck.cab.g, this.rain, this.munshi.root, this.savitri.root, this.shawl, this.emberPts, Chapter1.ghostPerson.root, Chapter0.person("sarpanch").root]);
    Chapter3.active = false; Chapter2.active = false; Chapter1.active = false; Chapter0.active = false;
    this.active = true;
    Game.reach(4);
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
    Player.wakeUp(() => this.say([["R", "Mitti ke neeche... zameen ke neeche dabaya hai...", "Under the earth... buried under the land..."],
                                  ["R", "Kaki sab jaanti hai. Aaj woh mujhe sach batayengi.", "Kaki knows everything. Today she'll tell me the truth."]], () => this.go("feed")));
    Cow.newDay();
    Cow.refuse = new THREE.Vector3(BENCH.x, 1.2, -8); Cow.stare = null;          // (horror: today Gauri won't eat; she stares at the forest)
    this.mist(false);
    $("fade").classList.add("out");
  },
  onCowFed() {
    if (!Cow.stare) { this.go("open"); return; }
    this.step = "gauri";
    this.say([["R", "Le, Gauri. Subah ka chaara.", "Here, Gauri. Your breakfast."],
              ["R", "...Kya hua? Kha kyun nahi rahi?", "...What is it? Why aren't you eating?"],
              ["R", "Jungle ki taraf kya dekh rahi hai...?", "What are you staring at, over in the forest...?"]], () => {
      setTimeout(() => {
        Cow.stare = null; Cow.state = "eat"; Cow.stateT = 0;
        this.say([["R", "...Kha le. Wahan kuch nahi hai.", "...Eat. There's nothing there."]], () => this.go("open"));
      }, 2600);
    });
  },
  // (horror) night fog: the world closes in, and mist creeps out of the forest across the road
  mist(on) {
    World.fogBoost = on;
    if (on && !this.mistG) {
      const tex = canvasTexture(128, 64, (c, w, h) => {
        const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
      });
      const g = new THREE.Group();
      for (let i = 0; i < 16; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x8e98a6, transparent: true, opacity: 0.22, depthWrite: false }));
        s.scale.set(rand(6, 9), rand(1.6, 2.4), 1);
        s.position.set(STALL.x + rand(-16, 16), rand(0.4, 0.9), rand(-9, 6));
        s.userData.v = rand(0.15, 0.35);
        g.add(s);
      }
      World.scene.add(g); this.mistG = g;
    }
    if (this.mistG) this.mistG.visible = on;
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
  },
  trunkLabel() { return this.step === "coinsTrunk" ? H("Sikke bakse mein rakho", "Put the coins in the trunk") : H("Babuji ki diary padho", "Read Babuji's diary"); },
  onTrunk() {
    if (this.step === "coinsTrunk") { Sound.coin(); setTimeout(() => Sound.coin(), 200); this.go("lampTable"); return true; }
    Chapter2.readDiary(false);
    return true;
  },

  /* ---------- dusk: Kaki and the tiffin. She won't tell. ---------- */
  dayEnd() {
    const earned = Chapter0.money - (this.money0 || 0);
    World.goTime(1.0, 0.006);
    this.say([["R", `Aaj ₹${earned}.`, `₹${earned} today.`], ["R", "Saat din... phir ye zameen bhi nahi rahegi.", "Seven days... and then even this land will be gone."]], () => this.kakiComes());
  },
  kakiComes() {
    const K = NAMES.kaki;
    const front = Chapter1.benchPoint(0.35, 0.55), seat = Chapter1.benchPoint(0.35, -0.05);
    const n = NPC.spawn("kamla", [[-8.3, 8.2], [-13.6, 6.0], [front.x - 0.6, front.z + 0.6], [front.x, front.z]], { person: Story.kaki, speed: 1.6, stoop: 0.12 });
    this.kaki = n;
    NPC.hold(n, Chapter0.resetDabba(), "L");
    NPC.walk(n, n.path, () => {
      n.face = Chai.custBench.rotation.y; n.p.root.rotation.y = n.face;
      n.p.root.updateMatrixWorld(true);
      const hip = n.p.bones["upperleg01.L"].getWorldPosition(new THREE.Vector3()).y - n.p.root.position.y;
      Chapter1.sitDown = { n, t: 0, x0: front.x, z0: front.z, x1: seat.x, z1: seat.z, drop: Math.max(0.2, hip - (0.47 + 0.075)), rest: true };
      setTimeout(() => this.say([[K, "Le, khaana laayi hoon. Pehle kha le.", "Here, I've brought food. Eat first."]], () => this.kakiDabba(n)), 900);
    });
  },
  kakiDabba(n) {
    this.go("kakiDabba");
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.7; n.p.root.add(hit); World.clickables.push(hit);
    interact(hit, H("Kaki se dabba lo", "Take the tiffin from Kaki"), () => {
      n.p.root.remove(hit); World.clickables.splice(World.clickables.indexOf(hit), 1);
      const d = Chapter0.dabba;
      n.held = n.held.filter((x) => x !== d); d.parent.remove(d);
      d.quaternion.identity(); d.scale.setScalar(1); d.position.set(-0.32, 0.93, -0.2);
      Chai.items.add(d); n.p.grip.L = 0; Sound.clink(0.4);
      Chapter0.step = "lunch";
      Chapter0.fedLines = [["R", "...", "..."]];
      Chapter0.onFed = () => this.kakiWarns(n);
      Story.objective(Chapter0.OBJ.lunch);
    }, { range: 3.4 });
  },
  kakiWarns(n) {
    const K = NAMES.kaki;
    this.say([["R", "Kaki... kal raat main Sarpanch ke ghar gaya tha.", "Kaki... last night I went to the Sarpanch's house."],
              [K, "...Tu? Woh chor... tu tha?", "...You? That thief... was you?"],
              ["R", "Maine sab suna. Jaggi ke baare mein. Aur 'bees saal se jo zameen ke neeche dabaya hai'.", "I heard everything. About Jaggi. And 'what's been buried under the land for twenty years'."],
              ["R", "Kaki, woh laal shawl wali kaun hai?", "Kaki, who is the woman in the red shawl?"],
              [K, "...", "..."],
              [K, "Kuch sawaalon ke jawaab main nahi de sakti, beta.", "Some questions I can't answer, beta."],
              [K, "Bas ek baat yaad rakh. Raat ko... uske peechhe kabhi mat jaana.", "Just remember one thing. At night... never follow her."],
              [K, "Kabhi nahi, Raghu.", "Never, Raghu."]], () => {
      const d = Chapter0.dabba;
      n.held = n.held.filter((x) => x !== d); if (d.parent) d.parent.remove(d);
      Chapter1.sitDown = null; n.p.sit = false; n.p.sitDrop = 0; n.p.lap = false; n.state = "idle"; n.speed = 1.6;
      NPC.walk(n, [[STALL.x - 2.6, STALL.z - 1.2], [-13.6, 6.0], ...World.kakiHomePath()], () => NPC.remove(n));
      World.goTime(1.08, 0.006);
      setTimeout(() => this.go("lamp"), 1500);
    });
  },
  lampLabel() {
    if (this.step === "lamp") return Chai.T.lamp;
    if (this.step === "takeLantern") return Chai.T.lampTake;
    return null;
  },
  onLamp() {
    if (this.step === "lamp") {
      Chai.lightLamp(true); Sound.stove(true); setTimeout(() => Sound.stove(false), 400);
      World.goTime(1.16, 0.006);
      this.go("wait");
      this.waitT = 0;
    } else if (this.step === "takeLantern") {
      // Raghu takes the lantern off its hook and goes after her
      Chai.lamp.visible = false; Chai.lightLamp(false);
      if (Chai.inStall) Chai.leaveStall();
      Player.holdLantern(true);
      this.startFollow();
    } else if (Chai.ready) Chai.enterStall();
  },

  /* ---------- night: she comes, and goes into the forest ---------- */
  arrive() {
    this.step = "coming";
    Sound.silent = true; Sound.dread(6); Chai.flicker = 2;
    this.say([["R", "Itna sannata kyun... achanak se?", "Why's it gone so quiet... all of a sudden?"]]);
    const g = Chapter1.ghostPerson;
    const S = { x: STALL.x, z: STALL.z - 1.6 };
    const n = NPC.spawn("savitri_ghost", [[BENCH.x + 1.6, -8.0], [BENCH.x + 0.7, -5.3], [BENCH.x + 0.4, -3.7], [S.x + 0.6, 0.6], [S.x, S.z]], { person: g, speed: 0.55, walkRate: 4.6 });
    g.stride = 0.6; g.sit = false; g.sitDrop = 0;
    n.face = 0; n.lookDown = true; n.noLook = true;
    this.ghost = n;
    NPC.walk(n, n.path, () => {
      const G = this.GHOST;
      this.say([[G, "Ek chai.", "One chai."], [G, "Kam cheeni.", "Less sugar."], [G, "Kulhad mein.", "In a kulhad."]], () => {
        this.go("make", true);
        Chai.startOrder({ count: 1, sugar: 1, name: H("???", "???"), onServed: (r) => this.served(r) });
      });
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
    this.step = "coinsTaken";                        // (only once: a second E or click can't start it all again)
    Chapter1.coins.visible = false;
    Sound.coin();
    // she turns and walks across the road, past the bench, into the trees
    const n = this.ghost;
    n.state = "walk"; n.speed = 2.6;
    NPC.walk(n, [[STALL.x + 0.6, 0.6], [BENCH.x + 0.6, -3.4], this.TRAIL[0]], () => {
      n.face = Math.PI;
    });
    this.say([["R", "Woh... jungle ki taraf ja rahi hai.", "She's... going towards the forest."],
              ["R", "Kaki ne kaha tha, uske peechhe mat jaana.", "Kaki said never to follow her."],
              ["R", "Par aaj... main jaanna chahta hoon.", "But tonight... I want to know."]], () => this.grabLantern());
  },
  // he takes the lantern off its hook himself (nobody can miss it): a short movie moment
  grabLantern() {
    this.step = "takeLantern"; Story.objective(null);
    if (Chai.inStall) Chai.leaveStall();
    const L = Chai.lamp.getWorldPosition(new THREE.Vector3());
    Player.cineHold(); Player.cine.look = L;
    setTimeout(() => {
      Sound.clink(0.4);
      Chai.lamp.visible = false; Chai.lightLamp(false);
      Player.holdLantern(true);
      const trees = new THREE.Vector3(BENCH.x + 1.2, 1.3, -6);
      Player.cine.look = trees;                                          // ...and looks at the trees where she went
      // he steps out from behind the thela, round its side, to the road (so you're not left facing the cart)
      setTimeout(() => Player.cineWalk(STALL.x - 1.6, STALL.z + 0.95, trees, () =>
        Player.cineWalk(STALL.x - 1.6, STALL.z - 1.3, trees, () => { Player.cineEnd(); this.startFollow(); })), 600);
    }, 900);
  },

  /* ---------- into Kaala Van ---------- */
  startFollow() {
    this.go("follow");
    this.laughs = 0;
    World.bounds.z0 = -26;                                        // the forest is open to him tonight
    World.forestCurtains.forEach((c) => (c.visible = false));      // (the dark seen from the road; inside it's just night)
    this.treeColliders = [];
    World.forest.trees.forEach((t) => {                           // ...but its trees are solid
      if (t.z > -4.6 || t.z < -27 || Math.abs(t.x - BENCH.x) > 16) return;
      const c = { type: "circle", x: t.x, z: t.z, r: 0.28 };
      World.colliders.push(c); this.treeColliders.push(c);
    });
    Sound.whisper();
    this.say([[this.GHOST, "...Peechhe mat aana.", "...Don't follow me."], ["R", "(Aaj nahi rukunga.)", "(Not tonight.)"]]);
    setTimeout(() => { if (this.step === "follow") Sound.clip("jungle-hansi", 0.9); }, 1000);      // she runs into the trees, laughing (once)
    const n = this.ghost;
    n.trail = this.TRAIL.slice(1).concat([[this.TREE.x + 1.0, this.TREE.z + 0.9]]);
    n.speed = 0.75;
  },
  // she always stays a few steps ahead: walks on while he's close, waits while he's far
  updateFollow(dt) {
    const n = this.ghost, P = Player.pos;
    if (!n) return;
    const d = Math.hypot(P.x - n.p.root.position.x, P.z - n.p.root.position.z);
    if (n.state !== "walk" && n.trail && n.trail.length && d < 8) {
      const next = n.trail.shift();
      n.state = "walk";
      this.laughs = (this.laughs || 0) + 1;
      NPC.walk(n, [next], () => { if (!n.trail.length) this.atTree(); });
    }
    n.speed = d > 9 ? 0 : d < 3 ? 6.5 : d < 5.5 ? 4.6 : 1.6;
    this.herLight();
  },
  // a cold light behind her, so she stands out against the fog (and can be followed)
  herLight() {
    const h = this.ghost.p.root.position, P = Player.pos, l = Math.hypot(h.x - P.x, h.z - P.z) || 1;
    Horror.coldLight(new THREE.Vector3(h.x + (h.x - P.x) / l * 1.1, h.y + 2.3, h.z + (h.z - P.z) / l * 1.1), 2.2, 7);
  },
  atTree() {
    this.step = "atTree";
    const n = this.ghost;
    setTimeout(() => {
      Sound.whisper(); Sound.dread(4);
      Player.lanternBase = 0.2;
      setTimeout(() => {
        NPC.remove(n); this.ghost = null; Horror.coldLight(null);
        this.shawl.visible = true;
        Player.lanternBase = 1.25;
        this.say([["R", "...Kahan gayi?", "...Where did she go?"], ["R", "Ye... uski shawl.", "This... her shawl."]], () => this.go("shawl"));
      }, 900);
    }, 1200);
  },
  touchShawl() {
    if (this.step !== "shawl") return;
    this.step = "vision";
    Sound.stopClip("jungle-hansi");                 // (if she's still laughing: cut, as the vision hits)
    $("flash").classList.add("on");
    Sound.crash(); Sound.whisper();
    setTimeout(() => $("flash").classList.remove("on"), 150);
    this.vision();
  },

  /* ---------- the vision: 2006 ----------
     No narration: just what happened, as a film, in six shots.
       1  the thela in the rain: Savitri, alone, praying for Raghu's fever
       2  outside the truck: the Sarpanch driving, the Munshi beside him, rain, wipers
       3  inside the truck: the windscreen, the wipers, the dark road
       4  Savitri sees headlights - the last bus, she thinks - takes the lantern and crosses
       5  inside the truck: a lantern swinging in the middle of the road. The horn. It doesn't stop.
       6  her face in the headlights: "RAGHUUU!" - and black. (We never see the hit.)
     Then the lantern on the wet road, going out; and in the dark, spades. */
  // a film shot (see Player "shot" mode): the camera moves while looking at something
  shot(o) { Player.mode = "shot"; Player.shot = Object.assign({ t: 0, dur: 6 }, o); },
  // movie lines: they move on by themselves (a click still skips)
  sayA(list, auto = 1.4) {
    const extra = this.inVision ? 2 : undefined;               // (the 2006 film: 2 s to read, not 4 - it keeps moving)
    return new Promise((r) => Game.think(list.map(([who, hi, en]) => ({
      who: who === "R" ? NAMES.raghu : typeof who === "string" ? Chapter0.NAMES[who] : who, text: H(hi, en), auto, extra })), r));
  },
  // the truck rolls on by itself at a set speed (wheels turning)
  runTruck(x, speed) { Truck.target = null; Truck.x = x; this.truckRun = { speed }; Truck.g.visible = true; },
  async vision() {
    this.inVision = true;
    this.shawl.visible = false;
    const keep = { pos: Player.pos.clone(), yaw: Player.yaw, pitch: Player.pitch };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const fade = $("fade"), flash = $("flash");
    fade.classList.add("quick"); fade.classList.remove("out");
    await this.gwait(700);
    // the road as it was that night: dark, raining, no colour - the cart open, the lantern lit
    document.body.classList.add("cine", "sepia");
    Player.holdLantern(false);
    this.rain.visible = true; Sound.rain(true);
    Chai.custBench.visible = false;
    Sound.silent = true;
    const lamp = Chai.lamp, home = { parent: lamp.parent, pos: lamp.position.clone(), rot: lamp.rotation.clone() };
    lamp.visible = true; Chai.lightLamp(true);
    const S = this.savitri;
    S.root.visible = true;
    const sv = NPC.spawn("savitri", [[STALL.x - 0.15, STALL.z + 0.95]], { person: S, speed: 0.9 });
    sv.face = Math.PI; sv.p.root.rotation.y = Math.PI; sv.noLook = true; sv.lookDown = true;
    this.sav = sv;
    Truck.as2006(true); Truck.setLane(-1.4, 1); Truck.headlights(true); Truck.g.visible = false;
    const SP = Chapter0.NAMES.sarpanch, M = Chapter3.MUNSHI, SV = this.SAVITRI;
    const head = () => sv.p.root.position.clone().add(V(0, 1.45, 0));
    const cabPos = (lx, ly, lz) => Truck.g.localToWorld(V(lx, ly, lz));

    // 1 - the thela in the rain
    const tarpWas = World.tarp.tarp.visible;
    World.tarp.tarp.visible = false; World.tarp.ropes.forEach((r) => (r.visible = false));     // (that night the cart was open)
    this.shot({ p0: V(STALL.x + 3.0, 1.45, 3.0), p1: V(STALL.x + 2.1, 1.5, 3.7), l0: V(STALL.x - 0.15, 1.2, STALL.z + 0.9), l1: V(STALL.x - 0.15, 1.35, STALL.z + 0.95), dur: 14 });
    fade.classList.remove("quick");
    await new Promise((r) => Chapter.card(H("2006", "2006"), H("Barsaat ki ek raat", "A rainy night"), r, 2600));
    fade.classList.add("out");
    await this.gwait(1800);
    await this.sayA([[SV, "Raghu ka bukhaar utar jaaye bas... Bhagwan.", "If only Raghu's fever would go down... please, God."],
                     [SV, "Aakhri bus aane wali hai. Dawai lekar aa rahe honge.", "The last bus is due. He'll be bringing the medicine."]], 1.8);

    // 2 - outside the truck: tracking alongside the cab in the rain
    // (a cold moonlight rides along above it, so the truck isn't just two headlights in the black)
    { const BL = World.benchLight; this.tFillKeep = { pos: BL.position.clone(), col: BL.color.clone(), dist: BL.distance, dec: BL.decay, int: BL.intensity };
      BL.color.set(0xa9b6cf); BL.distance = 13; BL.decay = 1; BL.intensity = 1.5; this.tFill = true; }
    this.runTruck(-112, 7); Sound.engine(true); Sound.engineVolume(1);
    this.shot({ posFn: (e) => cabPos(5.5 - e * 1.5, 0.55, -3.4 + e * 0.5), lookFn: () => cabPos(1.4, 1.7, 0), dur: 9, linear: true });
    const wipe = setInterval(() => Sound.wiper(), 1100);
    await this.gwait(900);
    await this.sayA([[M, "Sarpanch ji... aaj bahut baarish ho rahi hai.", "Sarpanch ji... it's raining so hard tonight."],
                     [M, "Raasta bhi saaf nahi dikh raha.", "You can't even see the road."],
                     [SP, "Chup baith, Munshi. Subah se pehle shehar pahunchna hai.", "Sit quiet, Munshi. We have to reach the city before morning."]], 1.2);

    // 3 - inside the cab: the windscreen, the wipers, the dark road
    this.runTruck(-78, 8); Truck.inside(true); this.cabOn = true;
    this.shot({ posFn: () => cabPos(2.12, 2.04, 0.48), lookFn: () => cabPos(14, 1.55, 0.2), dur: 4.5, shake: 0.006 });
    await this.gwait(4200);

    // 4 - she sees headlights far away (the bus, she thinks), takes the lantern and crosses
    Truck.inside(false); this.cabOn = false;
    this.runTruck(-70, 5.5);
    this.shot({ p0: V(STALL.x + 1.5, 1.62, STALL.z + 2.4), p1: V(STALL.x + 1.0, 1.55, STALL.z + 1.6),
                lookFn: (e) => head().lerp(cabPos(3, 1.2, 0), 0.25 + 0.2 * e), dur: 8 });
    sv.lookDown = false; sv.lookAt = Truck.g.position;
    await this.sayA([[SV, "Roshni... bus aa gayi shayad.", "Lights... the bus is here, maybe."]], 1.0);
    NPC.hold(sv, lamp, "R"); lamp.position.set(0, -0.3, 0.03); Sound.clink(0.3);
    sv.state = "walk"; sv.lookAt = null; sv.noLook = true;
    NPC.walk(sv, [[STALL.x + 0.9, STALL.z + 0.4], [STALL.x + 0.6, 1.2], [STALL.x - 0.2, -1.4]], () => { sv.face = Math.PI; });
    await this.gwait(3600);

    // 5 - inside the cab: a lantern swinging in the middle of the road. The horn. He doesn't stop.
    this.runTruck(-46, 8.5); Truck.inside(true); this.cabOn = true;
    this.shot({ posFn: () => cabPos(2.12, 2.04, 0.48), lookFn: () => cabPos(14, 1.4, 0.2), dur: 3, shake: 0.012 });
    Sound.horn(1.4);
    this.sayA([[SP, "Hato... HATO WAHAN SE!", "Move... MOVE OUT OF THE WAY!"]], 0.6);
    await this.gwait(1700);
    Sound.horn(1.6);

    // 6 - her face, white in the headlights. She turns. "RAGHUUU!" - black.
    Truck.inside(false); this.cabOn = false;
    sv.state = "idle"; sv.face = -Math.PI / 2; sv.lookDown = false;
    this.shot({ posFn: (e) => head().add(V(-0.95 + e * 0.25, -0.08, 0.55 - e * 0.1)), lookFn: () => head().add(V(0, 0.02, 0)), dur: 2.2, shake: 0.004 });
    this.sayA([[SV, "RAGHUUU!", "RAGHUUU!"]], 0.4);
    flash.style.transition = "opacity 1.9s cubic-bezier(.7,0,1,1)"; flash.style.opacity = "0.6";
    this.waitHit = true;
    await new Promise((r) => (this.onHit = r));
    // black, at once
    fade.style.transition = "none"; fade.classList.remove("out");
    flash.style.transition = ""; flash.style.opacity = "";
    Sound.crash(); Sound.engine(false);
    this.truckRun = null;
    if (this.tFill) { this.tFill = false; const BL = World.benchLight, k = this.tFillKeep; BL.position.copy(k.pos); BL.color.copy(k.col); BL.distance = k.dist; BL.decay = k.dec; BL.intensity = k.int; }
    NPC.remove(sv); this.sav = null;
    Game.clearThoughts();
    clearInterval(wipe);
    await this.gwait(60);
    fade.style.transition = "";
    Truck.g.visible = false; Truck.headlights(false);
    await this.gwait(2600);                                     // only the rain

    // the lantern on the wet road: it rolls, flickers... and goes out
    if (lamp.parent) lamp.parent.remove(lamp);
    World.scene.add(lamp);
    const L0 = V(STALL.x + 0.4, ROAD_H + 0.115, -1.1);
    lamp.position.copy(L0); lamp.rotation.set(0, 0.4, Math.PI / 2);
    this.lampRoll = { t: 0, from: L0 };
    this.shot({ p0: V(STALL.x - 1.0, 0.32, -0.35), p1: V(STALL.x - 0.85, 0.28, -0.5), l0: V(STALL.x + 0.1, 0.1, -1.1), l1: V(STALL.x - 0.35, 0.1, -1.1), dur: 7 });
    Chai.flicker = 6;
    fade.classList.add("out");
    await this.gwait(4600);
    Chai.lightLamp(false); Sound.whisper();
    await this.gwait(1400);
    fade.classList.remove("out");
    await this.gwait(1200);
    this.lampRoll = null;
    // in the forest, in the rain: two men digging (a slow circling shot from behind the trees)
    await this.digFilm();
    // back in the forest, at her tree
    if (lamp.parent) lamp.parent.remove(lamp);
    home.parent.add(lamp); lamp.position.copy(home.pos); lamp.rotation.copy(home.rot); lamp.scale.setScalar(1);
    lamp.visible = false;
    Truck.as2006(false);
    World.tarp.tarp.visible = tarpWas; World.tarp.ropes.forEach((r) => (r.visible = tarpWas));
    document.body.classList.remove("sepia");
    this.inVision = false;
    this.rain.visible = false; Sound.rain(false);
    Chai.custBench.visible = true;
    S.root.visible = false;
    Player.mode = "walk"; Player.shot = null; Player.pos.copy(keep.pos); Player.yaw = keep.yaw; Player.pitch = keep.pitch;
    Player.camPos.set(keep.pos.x, Player.eye + World.groundY(keep.pos.x, keep.pos.z), keep.pos.z);
    Player.holdLantern(true);
    fade.classList.add("out");
    await this.gwait(1400);
    await this.sayP([["R", "Woh... Maa thi. Sadak pe. Lalten lekar.", "That... was Maa. On the road. With the lantern."],
                     ["R", "Aur ye mitti...", "And this earth..."],
                     ["R", "Maa...", "Maa..."]]);
    this.meetMaa();
  },

  /* ---------- "Maa..." - and she is there. A film moment, the only gentle one in the game ----------
     over his shoulder -> she becomes his mother as she was -> close on her face -> his face ->
     side by side, her hand to his cheek -> wide, from behind the tree -> she goes up as embers
     into the branches, and his lantern burns steady for the first time. */
  // a film shot must never have a forest trunk in front of it: any tree standing between the camera and what it
  // looks at (or right where the camera is) is hidden for the film, and put back afterwards
  clearView(cam, target) {
    const F = World.forest, m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    this.hiddenTrees = this.hiddenTrees || [];
    const ax = cam.x, az = cam.z, dx = target.x - ax, dz = target.z - az, L2 = dx * dx + dz * dz || 1;
    F.trees.forEach((t) => {
      if (t.hidden) return;
      const u = Math.max(0, Math.min(1, ((t.x - ax) * dx + (t.z - az) * dz) / L2));
      if (u > 0.97) return;                                                   // (behind what it looks at: fine)
      if (Math.hypot(t.x - (ax + dx * u), t.z - (az + dz * u)) > 1.1) return;
      const keep = { t, trunk: new THREE.Matrix4(), leaves: [new THREE.Matrix4(), new THREE.Matrix4()] };
      F.trunks.getMatrixAt(t.i, keep.trunk); F.leaves.getMatrixAt(t.l0, keep.leaves[0]); F.leaves.getMatrixAt(t.l0 + 1, keep.leaves[1]);
      const zero = (mesh, i) => { mesh.getMatrixAt(i, m4); m4.decompose(p, q, sc); m4.compose(p, q, sc.set(0, 0, 0)); mesh.setMatrixAt(i, m4); };
      zero(F.trunks, t.i); zero(F.leaves, t.l0); zero(F.leaves, t.l0 + 1);
      t.hidden = true; this.hiddenTrees.push(keep);
    });
    F.trunks.instanceMatrix.needsUpdate = true; F.leaves.instanceMatrix.needsUpdate = true;
  },
  restoreTrees() {
    const F = World.forest;
    (this.hiddenTrees || []).forEach((k) => { F.trunks.setMatrixAt(k.t.i, k.trunk); F.leaves.setMatrixAt(k.t.l0, k.leaves[0]); F.leaves.setMatrixAt(k.t.l0 + 1, k.leaves[1]); k.t.hidden = false; });
    this.hiddenTrees = [];
    F.trunks.instanceMatrix.needsUpdate = true; F.leaves.instanceMatrix.needsUpdate = true;
  },
  async meetMaa() {
    const g = Chapter1.ghostPerson, P = Player.pos.clone();
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const fwd = V(-Math.sin(Player.yaw), 0, -Math.cos(Player.yaw));
    const right = V(-fwd.z, 0, fwd.x);
    const at = P.clone().addScaledVector(fwd, 1.9);
    const n = NPC.spawn("savitri_ghost", [[at.x, at.z]], { person: g, speed: 0.5, walkRate: 4.6 });
    g.sit = false; g.sitDrop = 0;
    n.face = Math.atan2(P.x - at.x, P.z - at.z); n.p.root.rotation.y = n.face;
    n.lookDown = false; n.noLook = false; n.p.lookPitch = 0;
    this.ghost = n;
    const G = this.GHOST, fade = $("fade");
    const herHead = () => this.ghost.p.root.position.clone().add(V(0, 1.5, 0));
    const hisHead = P.clone().add(V(0, Player.eye - 0.05, 0));
    n.lookAt = hisHead;
    // for the film, a full Raghu stands where you stand (your own body has no head: the camera is your eyes)
    if (!this.raghuP) { this.raghuP = Horror.raghu(); }
    const r = NPC.spawn("raghu", [[P.x, P.z]], { person: this.raghuP });
    r.face = Player.yaw + Math.PI; r.p.root.rotation.y = r.face; r.lookAt = herHead(); r.noLook = false;
    this.raghuN = r;
    document.body.classList.add("cine");
    // the lantern leaves the camera and hangs from his hand, so the film can look at him
    const L = Player.lantern;
    World.scene.add(L.l, L.light);
    L.l.position.copy(P).addScaledVector(right, 0.3).addScaledVector(fwd, 0.18).add(V(0, 0.72, 0)); L.l.rotation.set(0, Player.yaw, 0); L.l.scale.setScalar(0.85);
    L.light.position.copy(L.l.position).add(V(0, 0.3, 0));
    Player.lanternBase = 0.9;
    Sound.whisper();
    // nothing in front of the camera in any of the shots below
    {
      const her0 = at.clone().add(V(0, 1.5, 0)), midP = P.clone().lerp(at, 0.5);
      const cams = [P.clone().addScaledVector(fwd, -0.95).addScaledVector(right, 0.5), her0.clone().addScaledVector(fwd, -1.05), hisHead.clone().addScaledVector(fwd, 1.0),
                    midP.clone().addScaledVector(right, 2.4), midP.clone().addScaledVector(right, 1.9),
                    P.clone().addScaledVector(fwd, -4.2).addScaledVector(right, 1.4), P.clone().addScaledVector(fwd, -5.0).addScaledVector(right, 1.7)];
      cams.forEach((c) => { this.clearView(c, P); this.clearView(c, at); });
    }
    // A - over his shoulder, slowly closer
    this.shot({ p0: P.clone().addScaledVector(fwd, -0.95).addScaledVector(right, 0.5).add(V(0, 1.78, 0)),
                p1: P.clone().addScaledVector(fwd, -0.55).addScaledVector(right, 0.4).add(V(0, 1.72, 0)),
                lookFn: () => herHead(), dur: 7 });
    await this.gwait(1200);
    await this.sayA([[G, "...Raghu.", "...Raghu."]], 1.6);
    // she becomes his mother as she was: a breath of warm light, and the ghost is gone
    Sound.warm(22);
    fade.classList.add("quick"); fade.classList.remove("out");
    await this.gwait(450);
    NPC.remove(n);
    const S = this.savitri; S.root.visible = true;
    const m = NPC.spawn("savitri", [[at.x, at.z]], { person: S, speed: 0.5 });
    r.lookAt = herHead();
    m.face = n.face; m.p.root.rotation.y = n.face; m.noLook = false; m.lookAt = hisHead; m.calm = true;
    this.ghost = m;
    // a soft warm glow on her face, as if from his lantern
    m.p.root.updateMatrixWorld(true);
    const BL = World.benchLight, keepBL = { pos: BL.position.clone(), col: BL.color.clone(), dist: BL.distance };
    BL.position.copy(World.bench.worldToLocal(herHead().addScaledVector(fwd, -0.9).add(V(0, 0.1, 0))));
    BL.color.set(0xffc27a); BL.distance = 4; BL.intensity = 1.3;
    Player.lanternBase = 1.25;
    const MA = { hi: "Maa", en: "Maa", ghost: true };            // (now he knows who she is)
    // B - close on her face
    const toHim = fwd.clone().negate();
    this.shot({ posFn: (e) => herHead().addScaledVector(toHim, 1.05 - e * 0.3).addScaledVector(right, 0.12).add(V(0, -0.04, 0)), lookFn: () => herHead(), dur: 9 });
    fade.classList.add("out");
    await this.gwait(900);
    await this.sayA([[MA, "Mera beta. Kitna bada ho gaya.", "My son. Look how big you've grown."],
                     [MA, "Tere Babuji... bees saal, har raat... meri chai banate rahe.", "Your Babuji... twenty years, every night... he kept making my chai."]], 2.2);
    // C - his face
    this.shot({ p0: hisHead.clone().addScaledVector(fwd, 1.0).addScaledVector(right, -0.15), p1: hisHead.clone().addScaledVector(fwd, 0.8).addScaledVector(right, -0.12),
                l0: hisHead.clone().addScaledVector(fwd, -0.2), l1: hisHead.clone().addScaledVector(fwd, -0.2), dur: 6 });
    await this.sayA([["R", "Maa... main sabko sach bataunga. Tumhe yahan se nikaalunga.", "Maa... I'll tell everyone the truth. I'll get you out of here."]], 2.0);
    // D - side by side; her hand rises to his face
    const mid = P.clone().lerp(at, 0.5).add(V(0, 1.45, 0));
    this.shot({ p0: mid.clone().addScaledVector(right, 2.4).add(V(0, 0.05, 0)), p1: mid.clone().addScaledVector(right, 1.9), l0: mid, l1: mid, dur: 9 });
    await this.sayA([[MA, "Bahut thand lagti hai, Raghu. Is mitti mein.", "It's so cold, Raghu. In this earth."]], 2.0);
    m.scold = true;
    await this.gwait(900);
    await this.sayA([[MA, "Aur lalten... kabhi bujhne mat dena.", "And the lantern... never let it go out."]], 2.4);
    // E - wide, from behind the tree: two small figures and one lantern. She goes up as embers.
    // (a crane shot from back along the trail, rising)
    this.shot({ p0: P.clone().addScaledVector(fwd, -4.2).addScaledVector(right, 1.4).add(V(0, 2.6, 0)), p1: P.clone().addScaledVector(fwd, -5.0).addScaledVector(right, 1.7).add(V(0, 3.8, 0)),
                l0: mid.clone().add(V(0, -0.2, 0)), l1: mid.clone().add(V(0, 0.9, 0)), dur: 9 });
    await this.gwait(1800);
    m.scold = false;
    this.embers(m.p.root.position.clone());
    NPC.remove(m); this.ghost = null; S.root.visible = false;
    Sound.whisper();
    await this.gwait(4200);
    BL.position.copy(keepBL.pos); BL.color.copy(keepBL.col); BL.distance = keepBL.dist; BL.intensity = 0;
    Player.lanternBase = 1.45;                                     // (the flame burns steady now)
    document.body.classList.remove("cine");
    NPC.remove(r); this.raghuN = null;
    World.camera.add(L.l, L.light);
    L.l.position.set(0.34, -0.5, -0.62); L.l.rotation.set(0, 0, 0); L.l.scale.setScalar(0.75); L.light.position.set(0.3, -0.25, -0.6);
    Player.mode = "walk"; Player.shot = null;
    Player.camPos.set(P.x, Player.eye + World.groundY(P.x, P.z), P.z);
    Sound.silent = false;
    this.restoreTrees();
    await this.sayP([["R", "Sarpanch... ab tumhari baari hai.", "Sarpanch... now it's your turn."]]);
    this.go("back");
  },
  /* the grave, 2006: two men dig in the rain by one lantern. The camera circles slowly at a distance,
     behind the trees. Each time a tree trunk passes in front of it, the film moves on:
       dig  ->  (a trunk)  ->  they lower her in, wrapped in her shawl  ->  (a trunk)  ->  they fill it in */
  async digFilm() {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), fade = $("fade");
    const SP = Chapter0.NAMES.sarpanch, M = Chapter3.MUNSHI;
    const T = this.TREE, G = V(T.x + 1.2, 0, T.z + 0.9);           // (where her grave is today)
    const parts = [];
    const add = (o) => { World.scene.add(o); parts.push(o); return o; };
    this.mound.visible = false;
    // the pit, the loose earth beside it, and the bundle (her, wrapped in the red shawl)
    const pit = add(new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0x0a0806, polygonOffset: true, polygonOffsetFactor: -2 })));
    pit.rotation.x = -Math.PI / 2; pit.scale.set(0.95, 0.5, 1); pit.position.set(G.x, 0.02, G.z);
    const heap = add(mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3a2c1c, { roughness: 1 })));
    heap.scale.set(0.7, 0.35, 0.5); heap.position.set(G.x - 1.5, 0, G.z + 0.2);
    const bundle = add(mesh(new THREE.CapsuleGeometry(0.2, 1.1, 4, 10), mat(0x6e1414, { roughness: 1 })));
    bundle.rotation.z = Math.PI / 2; bundle.position.set(G.x + 0.2, 0.18, G.z + 1.1);
    const mound = add(mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3a2c1c, { roughness: 1 })));
    mound.scale.set(1.1, 0.01, 0.6); mound.position.copy(G); mound.visible = false;
    // their lantern on the ground (the bench light, moved here: the number of lights never changes)
    const lan = add(makeLantern()); lan.userData.flame.visible = true; lan.position.set(G.x + 1.1, 0, G.z - 0.6);
    const BL = World.benchLight, keepBL = { pos: BL.position.clone(), col: BL.color.clone(), dist: BL.distance, dec: BL.decay };
    BL.position.copy(World.bench.worldToLocal(lan.position.clone().add(V(0, 0.4, 0)))); BL.color.set(0xffb260); BL.distance = 9; BL.decay = 1; BL.intensity = 1.6;
    // the two of them, with spades (each spade is moved every frame; both hands hold its handle - see digPose)
    const spade = () => {
      const s = new THREE.Group();                                         // (origin: the top of the blade; the handle goes up +y)
      const h = cyl(0.018, 0.02, 1.0, mat(0x6a4a2a, { roughness: 0.9 }), 6); h.position.y = 0.5; s.add(h);
      const grip = box(0.14, 0.03, 0.03, mat(0x5a3e22)); grip.position.y = 1.0; s.add(grip);
      const b = box(0.21, 0.26, 0.02, mat(0x5a5e60, { metalness: 0.55, roughness: 0.5 })); b.position.y = -0.13; s.add(b);
      const clod = mesh(new THREE.DodecahedronGeometry(0.1, 0), mat(0x2e2216, { roughness: 1 })); clod.scale.set(1.1, 0.55, 0.8); clod.position.set(0, -0.12, 0.05); clod.visible = false; s.add(clod);
      s.userData.clod = clod;
      return add(s);
    };
    // a clod thrown off the spade flies through the air onto the heap
    const flying = () => { const c = add(mesh(new THREE.DodecahedronGeometry(0.1, 0), mat(0x2e2216, { roughness: 1 }))); c.scale.set(1, 0.6, 0.8); c.visible = false; return c; };
    const sp = NPC.spawn("sarpanch", [[G.x - 0.9, G.z - 0.55]], { person: Chapter0.person("sarpanch") });
    const mu = NPC.spawn("munshi", [[G.x + 0.85, G.z + 0.5]], { person: this.munshi });
    [sp, mu].forEach((n, i) => {
      n.face = Math.atan2(G.x - n.p.root.position.x, G.z - n.p.root.position.z); n.p.root.rotation.y = n.face; n.lookDown = true; n.noLook = true;
      n.dig = { spade: spade(), fly: flying(), off: i * 0.5, last: 0, heap: heap.position };
    });
    this.diggers = [sp, mu];
    // two dark trunks standing on the camera's circle: when the camera passes behind one, the film cuts on
    const R = 6.4, a0 = Math.PI / 2;
    const trunkM = mat(0x1e1712, { map: this.bark });
    [a0 + 2.1, a0 + 4.2].forEach((a) => { const t = add(cyl(0.42, 0.55, 8, trunkM, 10)); t.position.set(G.x + Math.cos(a) * (R - 1.1), 4, G.z + Math.sin(a) * (R - 1.1)); });
    const circle = { ang: a0, speed: 2.1 / 17, phase: 0 };
    this.circle = circle;
    circle.onPhase = (k) => {
      if (k === 1) {                                     // she is lowered into the pit
        bundle.position.set(G.x, -0.1, G.z); bundle.rotation.set(0, 0, Math.PI / 2);
        pit.scale.set(1.05, 0.55, 1); heap.scale.set(0.9, 0.45, 0.6);
        mu.p.root.position.set(G.x + 0.95, 0, G.z - 0.35); sp.p.root.position.set(G.x - 1.0, 0, G.z + 0.4);
      }
      if (k === 2) {                                     // and covered
        bundle.visible = false; pit.visible = false; heap.scale.set(0.5, 0.2, 0.35);
        mound.visible = true; this.moundGrow = { m: mound, t: 0 };
      }
    };
    this.shot({ posFn: () => V(G.x + Math.cos(circle.ang) * R, 1.75, G.z + Math.sin(circle.ang) * R), lookFn: () => G.clone().add(V(0, 0.55, 0)), dur: 999, linear: true });
    this.digging2 = true;
    fade.classList.add("out");
    await this.gwait(1500);
    await this.sayA([[M, "Sarpanch ji... ye toh... Babuji ki biwi hai.", "Sarpanch ji... this is... Babuji's wife."],
                     [SP, "Chup! Gaddha gehra kar. Jaldi.", "Quiet! Dig it deeper. Hurry."]], 1.0);
    await new Promise((r) => { const f = () => (circle.phase >= 1 ? r() : setTimeout(f, 50)); f(); });
    await this.gwait(1200);
    await this.sayA([[SP, "Yahan jungle mein koi nahi aata. Kabhi nahi milegi.", "Nobody comes into this forest. She'll never be found."],
                     [M, "...Aur Babuji?", "...And Babuji?"]], 1.0);
    await new Promise((r) => { const f = () => (circle.phase >= 2 ? r() : setTimeout(f, 50)); f(); });
    await this.gwait(1200);
    await this.sayA([[SP, "Kal se gaon mein kehna... bhaag gayi. Kisi ke saath.", "From tomorrow, tell the village... she ran away. With someone."],
                     [SP, "Sab maan lenge. Log hamesha maan lete hain.", "They'll all believe it. People always do."]], 1.0);
    await this.gwait(1500);
    fade.classList.remove("out");
    await this.gwait(1400);
    // clear it all away
    this.digging2 = false; this.circle = null; this.moundGrow = null;
    [sp, mu].forEach((n) => { n.reach = null; n.p.stoop = 0; n.dig = null; NPC.remove(n); }); this.diggers = null;
    parts.forEach((o) => World.scene.remove(o));
    BL.position.copy(keepBL.pos); BL.color.copy(keepBL.col); BL.distance = keepBL.dist; BL.decay = keepBL.dec; BL.intensity = 0;
    this.mound.visible = true;
  },
  /* one man digging. A cycle of 2.1 s:
       0.00-0.26  he bends in and drives the blade into the earth           0.26-0.40  he levers the handle back
       0.40-0.64  he straightens, lifting the clod                           0.64-0.74  swings to his right and throws it
       0.74-1.00  back, ready for the next one
     The keys move his two hands (always within reach); the spade is then laid through both hands,
     so it is really held. Positions in his own frame: x = his left, y = up, z = forward (towards the pit). */
  DIG_KEYS: [
    // u,    right hand, low on the shaft   left hand, on top          lean
    [0.00, [-0.08, 0.95, 0.42], [0.05, 1.25, 0.18], 0.2],
    [0.26, [-0.06, 0.66, 0.56], [0.00, 1.02, 0.36], 0.72],
    [0.40, [-0.06, 0.64, 0.50], [0.02, 0.90, 0.14], 0.7],
    [0.64, [-0.20, 1.00, 0.38], [-0.02, 1.20, 0.10], 0.32],
    [0.74, [-0.45, 1.05, 0.20], [-0.15, 1.15, -0.05], 0.22],
    [1.00, [-0.08, 0.95, 0.42], [0.05, 1.25, 0.18], 0.2],
  ],
  digPose(n, dt) {
    const D = n.dig, K = this.DIG_KEYS, P = 2.1;
    const t = this.digT2 / P + D.off, u = t - Math.floor(t);
    let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], k0 = (u - a[0]) / (b[0] - a[0]), k = k0 * k0 * (3 - 2 * k0);
    const L = (p, q) => new THREE.Vector3(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k);
    const root = n.p.root; root.updateMatrixWorld(true);
    const low = root.localToWorld(L(a[1], b[1])), top = root.localToWorld(L(a[2], b[2]));
    // the shaft runs through both hands; the blade is 0.62 below the lower hand
    const dir = top.clone().sub(low).normalize(), tip = low.clone().addScaledVector(dir, -0.62);
    const fwd = new THREE.Vector3(Math.sin(root.rotation.y), 0, Math.cos(root.rotation.y));
    const z = fwd.clone().sub(dir.clone().multiplyScalar(fwd.dot(dir))).normalize(), x = new THREE.Vector3().crossVectors(dir, z);
    const S = D.spade; S.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, z));
    S.position.copy(tip).addScaledVector(dir, 0.26);
    n.reach = { L: { pos: top, w: 1 }, R: { pos: low, w: 1 } };
    n.p.grip.L = n.p.grip.R = 1;
    n.p.stoop = a[3] + (b[3] - a[3]) * k;                       // (bending into it, straightening to lift)
    // earth on the blade from the bite until the throw
    S.userData.clod.visible = u > 0.3 && u < 0.7;
    // sounds: the bite into the earth, and the earth landing on the heap
    if (D.last < 0.22 && u >= 0.22) Sound.burst(260 + Math.random() * 120, 0.9, 0.16, 0.2, "lowpass");
    if (D.last < 0.7 && u >= 0.7) {                              // the throw: the clod flies off onto the heap
      D.flyT = 0; D.from = S.userData.clod.getWorldPosition(new THREE.Vector3());
      D.to = D.heap.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.25, (Math.random() - 0.5) * 0.4));
    }
    D.last = u;
    if (D.flyT != null) {
      D.flyT += dt; const f = Math.min(1, D.flyT / 0.45);
      D.fly.visible = f < 1;
      D.fly.position.copy(D.from).lerp(D.to, f); D.fly.position.y += Math.sin(f * Math.PI) * 0.45;
      D.fly.rotation.x += dt * 9;
      if (f >= 1) { D.flyT = null; Sound.burst(180 + Math.random() * 80, 0.7, 0.12, 0.25, "lowpass"); }
    }
  },
  // glowing embers rising from where she stood, up into the branches
  embers(at) {
    const N = 180, pos = new Float32Array(N * 3), vel = [];
    for (let i = 0; i < N; i++) {
      const a = rand(0, 6.28), r = rand(0, 0.28);
      pos[i * 3] = at.x + Math.cos(a) * r; pos[i * 3 + 1] = rand(0.1, 1.7); pos[i * 3 + 2] = at.z + Math.sin(a) * r;
      vel.push(rand(0.3, 0.9), rand(-0.15, 0.15), rand(-0.15, 0.15));
    }
    // (the points and their material are made once and reused, so nothing new has to be prepared mid-film)
    const pts = this.emberPts || (this.emberPts = new THREE.Points(new THREE.BufferGeometry(), this.emberMat));
    pts.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pts.material.opacity = 1; pts.frustumCulled = false; pts.visible = true;
    if (!pts.parent) World.scene.add(pts);
    this.ember = { pts, vel, t: 0 };
  },

  /* ---------- the walk home ---------- */
  closeStall() { Chapter1.closeStall.call(this); this.go("home"); },
  tableLabel() { return this.step === "lampTable" ? H("Lalten rakho", "Put the lantern down") : null; },
  onTable() { Chapter2.onTable.call(this); },
  bedBlocked() { return Chapter2.bedBlocked.call(this); },
  sleepNight() {
    this.mist(false);
    Player.cineHold();
    Sound.silent = false;
    World.bed.userData.label = TXT.bed;
    Player.holdLantern(false);
    $("fade").classList.remove("out");
    Story.objective(null);
    setTimeout(() => {
      Chapter.card(H("Adhyay 5", "Chapter 5"), H("Faisla", "The Choice"), () => Chapter5.start(), 4200);
    }, 1500);
  },
  benchLabel() { return null; },
  onBench() {},

  /* ---------- every frame ---------- */
  update(dt) {
    this.gt += dt;
    // rain falls around wherever the camera is
    if (this.rain && this.rain.visible) {
      const p = this.rain.geometry.attributes.position, a = p.array, c = World.camera.position;
      for (let i = 0; i < a.length; i += 3) {
        a[i + 1] -= dt * 16;
        if (a[i + 1] < 0) { a[i + 1] += 14; a[i] = c.x + rand(-18, 18); a[i + 2] = c.z + rand(-18, 18); }
      }
      p.needsUpdate = true;
    }
    if (this.truckRun) {
      Truck.x += this.truckRun.speed * dt;
      Truck.wheels.forEach((w) => { w.rotation.y += this.truckRun.speed * dt / 0.45; });
    }
    if (this.cabOn) {
      const C = Truck.cab; C.wt = (C.wt || 0) + dt;
      const a = Math.sin(C.wt * 2.85) * 1.15;
      C.wipers.forEach((w) => (w.rotation.x = a));
      C.drops.offset.y += dt * 0.25;
      C.charm.rotation.x = Math.sin(C.wt * 3.1) * 0.25;
    }
    if (this.circle) {                                       // the circling camera of the grave film
      const C = this.circle; C.ang += C.speed * dt;
      const k = Math.floor((C.ang - Math.PI / 2) / 2.1);
      if (k > C.phase && k <= 2) { C.phase = k; C.onPhase(k); }
    }
    if (this.digging2 && this.diggers) {                     // digging: in, lever, lift, throw - over and over
      this.digT2 = (this.digT2 || 0) + dt;
      this.diggers.forEach((n) => this.digPose(n, dt));
    }
    if (this.tFill) { const BL = World.benchLight; BL.position.copy(BL.parent.worldToLocal(Truck.g.localToWorld(new THREE.Vector3(0.5, 4.2, -3.2)))); }
    if (this.moundGrow) { const G_ = this.moundGrow; G_.t += dt; G_.m.scale.y = Math.min(0.22, 0.01 + G_.t * 0.03); }
    if (this.lampRoll) {
      const R = this.lampRoll; R.t += dt;
      const k = Math.min(1, R.t / 1.6), e = 1 - Math.pow(1 - k, 3);
      Chai.lamp.position.set(R.from.x - e * 0.7, R.from.y, R.from.z);
      Chai.lamp.rotation.x = -e * 4.2;
    }
    if (this.ember) {
      const E = this.ember, p = E.pts.geometry.attributes.position, a = p.array; E.t += dt;
      for (let i = 0; i < E.vel.length / 3; i++) {
        a[i * 3 + 1] += E.vel[i * 3] * dt; a[i * 3] += (E.vel[i * 3 + 1] + Math.sin(E.t * 2 + i) * 0.1) * dt; a[i * 3 + 2] += E.vel[i * 3 + 2] * dt;
      }
      p.needsUpdate = true;
      E.pts.material.opacity = Math.max(0, 1 - E.t / 4.5);
      if (E.t > 4.6) { E.pts.visible = false; this.ember = null; }
    }
    if (this.waitHit && Truck.x > STALL.x - 4) { this.waitHit = false; if (this.onHit) this.onHit(); }
    if (!this.active) return;
    this.t += dt;
    const P = Player.pos;
    if (this.mistG && this.mistG.visible) this.mistG.children.forEach((s) => {
      s.position.z += s.userData.v * dt;
      if (s.position.z > 8) { s.position.z = -9; s.position.x = STALL.x + rand(-16, 16); }
    });
    if (this.step === "wait" && !World.fogBoost && World.time > 1.08) this.mist(true);
    if (this.step === "wait" && Chai.inStall && World.time > 1.13) {
      this.waitT += dt;
      if (this.waitT > 10 && !Game.thinking) this.arrive();
    }
    if (this.step === "follow" || this.step === "atTree") this.updateFollow(dt);
    // back out on the road: the forest edge closes again
    if (this.step === "back" && P.z > -4.3 && World.bounds.z0 < -5) {
      World.bounds.z0 = -4.6;
      World.colliders = World.colliders.filter((c) => !this.treeColliders.includes(c));
      World.forestCurtains.forEach((c) => (c.visible = true));
    }
    if (this.step === "back" && Math.hypot(P.x - STALL.x, P.z - STALL.z) < 3.4) this.go("close");
    if (this.step === "home" && World.insideHouse(P.x, P.z)) this.go("door");
    if (this.step === "door" && !World.door.open && World.insideHouse(P.x, P.z)) this.go("coinsTrunk");
  },
};
