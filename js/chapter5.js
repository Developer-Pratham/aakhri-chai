/* =========================================================
   AAKHRI CHAI - CHAPTER 5: "FAISLA" (THE CHOICE)
   Morning: Gauri eats again. Kaki finally says it: she saw the
        truck that night, and the Sarpanch made her keep quiet. She
        gives Raghu Babuji's old instant camera: one photo left.
   Day: the village is buzzing. The Sarpanch comes last, with a bag:
        five lakh for the land, if Raghu leaves the village.
          take it  -> ENDING 1 "Paisa"   (he leaves and never comes back)
          refuse   -> the night
   Night: the Sarpanch walks into Kaala Van with a torch and a spade.
        Raghu follows, his lantern covered with her red shawl (hold
        right-click), takes ONE photo... and runs.
   Home: the photo develops in his hand. Behind the Sarpanch, at
        the grave, someone is standing.
          stay silent  -> ENDING 2 "Har Raat"  (she takes her own justice)
          expose him   -> ENDING 3 "Roshni"    (the law; a street light)
   ========================================================= */
"use strict";

const Chapter5 = {
  active: false,
  step: "",
  t: 0,
  gt: 0,

  /* ---------- the last day ---------- */
  DAY: [
    { who: ["kamla"], time: 0.1, fromHome: true,
      intro: [["kamla", "Raghu... kal raat maine teri lalten jungle mein jaate dekhi.", "Raghu... last night I saw your lantern go into the forest."],
              ["R", "Kaki... main Maa se mila.", "Kaki... I met Maa."],
              ["kamla", "...", "...", "lookBench"],
              ["kamla", "Main jaanti thi, Raghu. Bees saal se jaanti thi.", "I knew, Raghu. I've known for twenty years."],
              ["kamla", "Us raat, barsaat mein... maine khidki se Sarpanch ka truck dekha tha.", "That night, in the rain... I saw the Sarpanch's truck from my window."],
              ["kamla", "Agle din woh mere ghar aaya. Bola, munh khola toh tera ghar jalega... aur Raghu bhi nahi bachega.", "The next day he came to my house. He said, open your mouth and your house burns... and Raghu won't live either."],
              ["kamla", "Main darr gayi, beta. Tere liye darr gayi.", "I got scared, beta. Scared for you."],
              ["R", "Kaki...", "Kaki..."],
              ["kamla", "Ye le. Babuji ka camera. Tasveer usi waqt nikal aati hai.", "Take this. Babuji's camera. The photo comes out right away.", "noBench"],
              ["kamla", "Ek hi reel bachi hai. Ek tasveer. Bas ek.", "There's only one shot left. One photo. Just one."],
              ["kamla", "Main akeli gawah hoon... budhiya ki baat kaun maanega? Sabut chahiye.", "I'm the only witness... who'll believe an old woman? You need proof."],
              ["kamla", "Main chalti hoon...", "I'll go now..."],
              ["R", "Ruko, Kaki. Baitho. Chai bana deta hoon. Bina cheeni.", "Wait, Kaki. Sit. I'll make you a chai. No sugar."],
              ["kamla", "...Aaj mann nahi hai, beta.", "...I don't feel like it today, beta."],
              ["R", "Aaj bhi.", "Today too."]],
      order: { count: 1, sugar: 0 },
      good: [["kamla", "...Babuji jaisi.", "...Just like Babuji's."]],
      bad: [["kamla", "...Aaj sab chalega.", "...Anything will do today."]],
      after: [["kamla", "Jo bhi karna, soch ke karna. Ab mere paas khone ko bas ek hi cheez hai... tu.", "Whatever you do, think it through. I've only one thing left to lose now... you."]] },
    { who: ["bhola"], time: 0.22,
      intro: [["bhola", "Bhaiya! Kal raat jungle se kisi aurat ke hansne ki awaaz aa rahi thi!", "Bhaiya! Last night there was a woman laughing in the forest!"],
              ["bhola", "Aur haan... Sharma ji ki bhains kal raat ghar mein thi. Bandhi hui. Maine khud dekha.", "And... Sharma ji's buffalo was at home last night. Tied up. I saw it myself."],
              ["R", "...", "..."],
              ["bhola", "Main toh aaj sooraj dhalte hi ghar mein. Ek chai, zyada cheeni.", "I'm staying in once the sun's down. One chai, extra sugar."]],
      order: { count: 1, sugar: 3 },
      good: [["bhola", "Mast!", "Great!"]],
      bad: [["bhola", "Aaj haath kaanp raha hai kya, bhaiya?", "Are your hands shaking today, bhaiya?"]],
      after: [["bhola", "Ye lo bhaiya. Saara hisaab. Paanch chai ka, aur aaj ki bhi.", "Here, bhaiya. The whole tab. Five chai, and today's too."],
              ["R", "Aaj kaise yaad aa gaya?", "How come you remembered today?"],
              ["bhola", "Pata nahi bhaiya... aaj laga, kuch baaki nahi rakhna chahiye.", "I don't know, bhaiya... today it felt like nothing should be left owing."],
              ["bhola", "Aap thik ho na? Aaj chehra alag lag raha hai.", "You're alright, aren't you? Your face looks different today."],
              ["bhola", "Aap bhi raat ko dukaan mat kholna, haan?", "Don't you open the stall at night either, okay?"]],
      pay: 60 },         // (the whole tab at last: five days of chai, and today's)
    { who: ["ramdeen", "chhotu"], time: 0.33,
      intro: [["chhotu", "Bhaiya! Munshi subah se daaru pi ke ro raha hai. Bol raha tha, maine sirf khoda tha...", "Bhaiya! The clerk's been drinking since morning, crying. He kept saying, I only dug...", "chhotuTells"],
              ["ramdeen", "Chhotu! Chup.", "Chhotu! Quiet.", "scold"],
              ["ramdeen", "...Sarpanch ne Munshi ko kal raat jungle ke paas pehre pe bithaya tha. Chor ke baad se.", "...Since the thief, the Sarpanch has had the clerk keeping watch by the forest at night.", "calm"],
              ["ramdeen", "Kal raat usne teri lalten andar jaate dekhi... aur tere saath ek aurat. Laal shawl mein.", "Last night he saw your lantern go in... and a woman with you. In a red shawl."],
              ["ramdeen", "Tab se pagal sa hai. Sarpanch ne kaha aaj raat chal, kaam khatam karte hain. Munshi ne paon pakad ke mana kar diya.", "He's been half mad since. The Sarpanch told him, tonight, let's finish the job. The clerk fell at his feet and refused."],
              ["R", "Kaam... khatam?", "Finish... the job?"],
              ["ramdeen", "Kal zile se police aa rahi hai, Raghu. Sunita ke bhai. Sarpanch ko pata hai.", "The police come from the district tomorrow, Raghu. Sunita's cousin. The Sarpanch knows."],
              ["ramdeen", "Jo bhi wahan dabaya hai... woh aaj raat use wahan se hata dega. Akela.", "Whatever is buried there... tonight he'll move it. Alone."],
              ["ramdeen", "Do chai.", "Two chai."]],
      order: { count: 2, sugar: 2 },
      good: [["ramdeen", "Hmm.", "Hmm."]],
      bad: [["chhotu", "Bhaiya, aaj chai mein dhyaan nahi hai.", "Bhaiya, your mind's not on the chai today."]],
      after: [["ramdeen", "Main budha hoon, darpok hoon. Par tu... tu Babuji ka beta hai.", "I'm old, and a coward. But you... you're Babuji's son."]],
      pay: 20 },
    { who: ["dinesh"], time: 0.45, cycle: true,
      intro: [["dinesh", "Raghu ji, aaj notice ka aakhri din hai. Kal Sarpanch ke aadmi thela uthane aayenge.", "Raghu ji, today's the last day on the notice. Tomorrow the Sarpanch's men come for the cart."],
              ["dinesh", "Ek chai. Shayad aakhri.", "One chai. Maybe the last one."]],
      order: { count: 1, sugar: 2 },
      good: [["dinesh", "Wahi swaad. Babuji wala.", "Same taste. Babuji's."]],
      bad: [["dinesh", "Chalegi.", "It'll do."]],
      after: [["dinesh", "Kuch bhi ho... main aapke saath hoon.", "Whatever happens... I'm with you."]],
      pay: 10 },
    { who: ["phoolmati", "sunita"], time: 0.57, hold: { sunita: () => makeBooks() },
      intro: [["phoolmati", "Raghu! Sarpanch ki jeep raat teen baje jungle ke paas khadi thi. Maine khud dekhi!", "Raghu! The Sarpanch's jeep was parked by the forest at three at night. I saw it myself!", "gossip"],
              ["phoolmati", "Kya kar raha tha woh wahan, haan? Kya chhupa raha hai?", "What was he doing there, eh? What's he hiding?"],
              ["phoolmati", "Do chai. Kam cheeni.", "Two chai. Less sugar.", "calmW"]],
      order: { count: 2, sugar: 1 },
      good: [["phoolmati", "Achhi hai.", "Good."]],
      bad: [["phoolmati", "Hmm.", "Hmm."]],
      after: [["sunita", "Aap chaliye Amma, main aati hoon.", "You go ahead, Amma, I'm coming.", "pmLeaves"],
              ["sunita", "Raghu ji, bhaiya kal zile se aa rahe hain.", "Raghu ji, my cousin is coming from the district tomorrow."],
              ["sunita", "Ek tasveer, ek kagaz... kuch bhi ho toh mujhe dena. Main unke haath mein doongi.", "A photo, a paper... if you have anything, give it to me. I'll put it in his hands."],
              ["sunita", "Aur Raghu ji... aaj raat jo bhi karein, sambhal ke.", "And Raghu ji... whatever you do tonight, be careful."],
              ["R", "Kyun?", "Why?"],
              ["sunita", "...Kal bhi chai peeni hai mujhe.", "...I want my chai tomorrow too."]],
      pay: 20 },
    { who: ["sarpanch"], time: 0.72,
      intro: [["R", "Sarpanch ji.", "Sarpanch ji."],
              ["sarpanch", "Ek chai. Meethi.", "One chai. Sweet."],
              ["R", "Woh kal raat...", "About last night..."],
              ["sarpanch", "Chai pilao pehle.", "Chai first."],
              ["R", "...Ji.", "...Yes."]],
      order: { count: 1, sugar: 3 },
      good: [["sarpanch", "Hmm.", "Hmm."]],
      bad: [["sarpanch", "Hmm.", "Hmm."]],
      after: [["sarpanch", "Suna hai kal raat jungle mein ghoom raha tha.", "I hear you were wandering in the forest last night."],
              ["sarpanch", "Ye dekh. Paanch lakh.", "Look at this. Five lakh."],
              ["sarpanch", "Zameen ke. Aur gaon chhodne ke.", "For the land. And for leaving the village."],
              ["sarpanch", "Karza utar jaayega. Shehar mein nayi zindagi. Thela, Gauri, sab bhool ja.", "Your debt's gone. A new life in the city. Forget the cart, Gauri, all of it."],
              ["sarpanch", "Aur yahan jo hai... usse bhi bhool ja.", "And whatever's here... forget that too."]],
      decide: (go) => Chapter5.money(go) },
  ],

  OBJ: {
    feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Pehle Gauri. Phir thela.", "Gauri first. Then the cart."),
    open: T_("Thela lagao", "Set up the cart", "Aakhri din. Notice ka aakhri din.", "The last day. The notice's last day."),
    takeStall: T_("Dukaan sambhalo", "Take your place at the stall", "Kaki aayengi.", "Kaki will come."),
    kakiDabba: T_("Kaki se dabba lo", "Take the tiffin from Kaki", "Kaki khaana laayi hai.", "Kaki's brought food."),
    lamp: T_("Lalten jalao", "Light the lantern", "Raat ho gayi.", "It's night."),
    wait: T_("Intezaar karo", "Wait", "Woh aayega. Aaj raat.", "He'll come. Tonight."),
    follow: T_("Sarpanch ka peechha karo - lalten dhak ke (Right click dabaye rakho)", "Follow the Sarpanch - keep the lantern covered (hold Right click)",
               "Maa ki shawl se lalten dhak deta hoon. Bujhegi nahi... bas chhup jaayegi.", "I'll cover the lantern with Maa's shawl. It won't go out... it'll just hide."),
    photo: T_("Tasveer kheencho (Click)", "Take the photo (Click)", "Ek hi tasveer. Galti nahi honi chahiye.", "One photo. No mistakes."),
    run: T_("Bhaago! Sadak tak", "Run! To the road", "Bhaag, Raghu!", "Run, Raghu!"),
    close: T_("Dukaan band karo", "Close the stall", "Ghar chal.", "Home."),
    home: T_("Ghar jaao", "Go home", "Ghar.", "Home."),
    door: T_("Darwaza band karo", "Close the door", "Darwaza band.", "Shut the door."),
  },

  go(step, quiet) { this.step = step; this.t = 0; const o = this.OBJ[step]; if (o) Story.objective(o, quiet); },
  say(list, onDone) { Chapter2.say.call(this, list, onDone); },
  sayP(list) { return new Promise((r) => this.say(list, r)); },
  sayA(list, auto) { return Chapter4.sayA(list, auto); },
  shot(o) { Chapter4.shot(o); },
  wait(ms) { return new Promise((r) => setTimeout(r, ms)); },
  gwait(ms) { const end = this.gt + ms / 1000; return new Promise((r) => { const f = () => (this.gt >= end ? r() : setTimeout(f, 30)); f(); }); },

  async load() { this.loaded = true; },
  build() {
    // the street light of the last ending (hidden until then), at the bend by the thela
    const g = new THREE.Group();
    const iron = mat(0x55595c, { metalness: 0.5, roughness: 0.5 });
    const pole = cyl(0.06, 0.09, 5.2, iron, 10); pole.position.y = 2.6; g.add(pole);
    const arm = box(1.3, 0.06, 0.06, iron); arm.position.set(-0.6, 5.1, 0); g.add(arm);
    const head = box(0.5, 0.12, 0.26, iron); head.position.set(-1.2, 5.05, 0); g.add(head);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); bulb.position.set(-1.2, 4.97, 0); g.add(bulb);
    const board = mesh(new THREE.PlaneGeometry(1.1, 0.5), mat(0xffffff, { map: canvasTexture(256, 116, (c, w, h) => {
      c.fillStyle = "#f2eee2"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a5a3a"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
      c.fillStyle = "#2a3a2a"; c.textAlign = "center"; c.font = "bold 26px serif"; c.fillText("Savitri Devi", w / 2, 44);
      c.font = "22px serif"; c.fillText("Smriti Prakash", w / 2, 80);
    }) }), false);
    board.position.set(0, 2.1, 0.1); g.add(board);
    g.position.set(STALL.x + 2.4, 0, -3.9); g.rotation.y = 0;
    g.visible = false;
    World.scene.add(g);
    this.streetLight = g;
    // props for the endings, built now (so nothing new has to be prepared in the middle of a film)
    // the two jeeps of the endings: one model (js/jeep.js), two paint jobs
    this.sJeep = makeJeep(); this.sJeep.visible = false; World.scene.add(this.sJeep);
    const pj = makeJeep({ body: 0x1d2f5c, roof: 0xf0efea, police: true, plate: "UP 65 G 0100" });
    pj.visible = false; World.scene.add(pj); this.policeJeep = pj;
    const diya = new THREE.Group();
    const clay = mesh(new THREE.SphereGeometry(0.07, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xa0502a)); clay.scale.y = 0.55; diya.add(clay);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 8), new THREE.MeshBasicMaterial({ color: 0xffc46a })); fl.position.set(0.04, 0.03, 0); diya.add(fl);
    diya.visible = false; World.scene.add(diya); this.diya = diya;
    // ending 3: the village's tin for Raghu's loan - a steel dabba on the counter, notes sticking out
    const tin = new THREE.Group();
    tin.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 18), mat(0xb8bcc0, { metalness: 0.75, roughness: 0.3 })));
    const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.1015, 0.1015, 0.09, 18, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ roughness: 0.8,
      map: canvasTexture(256, 64, (c, w, h) => { c.fillStyle = "#efe4c8"; c.fillRect(0, 0, w, h); c.fillStyle = "#7a1418"; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.fillText("Raghu ka karza", w / 2, 42); }) }));
    lbl.rotation.y = Math.PI / 2; tin.add(lbl);
    [[0x6a9a6a, 0.02, -0.03, 0.3], [0xc87aa0, -0.03, 0.02, -0.25], [0x8ab0c8, 0.0, 0.035, 0.1], [0xd4a85a, 0.035, 0.0, -0.5]].forEach(([c, x, z, r]) => {
      const n = box(0.07, 0.13, 0.003, mat(c, { roughness: 0.9 })); n.position.set(x, 0.12, z); n.rotation.set(0.15, r, 0.1); tin.add(n);
    });
    tin.position.set(STALL.x + 0.55, 0.93 + 0.09, STALL.z - 0.2);
    tin.visible = false; World.scene.add(tin); this.tin = tin;
    this.pit = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0x0a0806, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.pit.rotation.x = -Math.PI / 2; this.pit.scale.set(0.95, 0.55, 1); this.pit.visible = false; World.scene.add(this.pit);
    this.heap = mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3a2c1c, { roughness: 1 }));
    this.heap.scale.set(0.8, 0.4, 0.55); this.heap.visible = false; World.scene.add(this.heap);
    this.bagProto = makeGymBag(); this.bagProto.visible = false; World.scene.add(this.bagProto);
    // the Sarpanch's torch and spade
    this.torch = cyl(0.035, 0.03, 0.22, mat(0x222222, { metalness: 0.4 }), 8);
    this.spade = new THREE.Group();
    const handle = cyl(0.018, 0.018, 1.05, mat(0x7a5a34), 6); handle.position.y = 0.25; this.spade.add(handle);
    const blade = box(0.2, 0.24, 0.02, mat(0x6a6e70, { metalness: 0.6 })); blade.position.y = -0.38; this.spade.add(blade);
    // the instant camera, seen in Raghu's hands when he takes the photo
    const cam = new THREE.Group();
    const body = box(0.16, 0.12, 0.09, mat(0xe8e2d4)); cam.add(body);
    const lens = cyl(0.035, 0.035, 0.03, mat(0x111111), 14); lens.rotation.x = Math.PI / 2; lens.position.z = -0.055; cam.add(lens);
    const flash = box(0.04, 0.025, 0.01, mat(0xdddddd, { emissive: 0x222222 })); flash.position.set(0.05, 0.04, -0.05); cam.add(flash);
    const stripe = box(0.165, 0.015, 0.092, mat(0xc0392b)); stripe.position.y = -0.03; cam.add(stripe);
    cam.position.set(0.02, -0.12, -0.38); cam.visible = false;
    World.camera.add(cam);
    this.camera = cam;
    // her red shawl over the hand lantern (right click)
    const cover = mesh(new THREE.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.72), mat(0x7e1616, { side: THREE.DoubleSide, roughness: 1 }), false);
    cover.scale.set(1, 1.35, 1); cover.position.set(0.34, -0.42, -0.62); cover.visible = false;
    World.camera.add(cover);
    this.cover = cover;
    // a thick old tree near her grave, to hide behind (only there on this night)
    const T = Chapter4.TREE;
    this.HIDE = { x: T.x - 1.7, z: T.z + 6.1 };                   // where Raghu crouches
    const ht = cyl(0.42, 0.6, 7, mat(0x3a2c20, { map: barkTexture() }), 10); ht.position.set(T.x - 1.35, 3.5, T.z + 5.0); ht.visible = false;
    World.scene.add(ht); this.hideTree = ht;
    // a line at the bottom of the screen: how to cover the lantern
    const hint = document.createElement("div"); hint.id = "ctrlhint"; document.body.appendChild(hint);
    this.hintEl = hint;
    addEventListener("mousedown", (e) => { if (e.button === 2) this.covering = true; });
    addEventListener("mouseup", (e) => { if (e.button === 2) this.covering = false; });
    addEventListener("keydown", (e) => { if (e.code === "KeyQ") this.covering = true; });
    addEventListener("keyup", (e) => { if (e.code === "KeyQ") this.covering = false; });
    addEventListener("contextmenu", (e) => e.preventDefault());
  },

  /* ---------- the seventh morning ---------- */
  start() {
    // prepare every film prop now, in the dark, so no shot stutters later
    Truck.as2006(false);
    World.warmUp([this.sJeep, this.policeJeep, this.diya, this.tin, this.pit, this.heap, this.bagProto, this.streetLight, this.hideTree, this.camera, this.cover,
                  Chapter4.munshi.root, Chapter4.savitri.root, Chapter4.emberPts, Chapter1.ghostPerson.root, Chapter0.person("sarpanch").root]);
    [Chapter4, Chapter3, Chapter2, Chapter1, Chapter0].forEach((C) => (C.active = false));
    this.active = true;
    Game.reach(5);
    this.GHOST = Chapter1.GHOST;
    Story.objective(null);
    Sound.silent = false;
    Chapter4.mist(false);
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
    Cow.newDay(); Cow.refuse = null; Cow.stare = null;
    Player.wakeUp(() => this.say([["R", "Maa ki shawl... raat bhar haath mein hi rahi.", "Maa's shawl... it stayed in my hand all night."],
                                  ["R", "Aaj notice ka aakhri din hai.", "Today's the notice's last day."]], () => this.go("feed")));
    $("fade").classList.add("out");
  },
  onCowFed() { this.say([["R", "Aaj kha rahi hai. Shaant hai.", "She's eating today. Calm."], ["R", "...Itna shaant kyun hai sab?", "...Why is everything so calm?"]], () => this.go("open")); },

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
      Chapter0.startDay(this.DAY, () => this.dayEnd());
      return;
    }
    if (this.step === "day" && Chapter0.waiting) { const v = Chapter0.waiting; Chapter0.waiting = null; Chapter0.beginTalk(v); }
  },
  trunkLabel() { return H("Babuji ki diary padho", "Read Babuji's diary"); },
  onTrunk() { Chapter2.readDiary(false); return true; },

  /* ---------- the money (the first choice) ---------- */
  money(go) {
    const bag = this.bagProto; bag.visible = true;
    bag.position.set(0.3, 0.93 + 0.15, -0.3); bag.rotation.y = 0.3; Chai.items.add(bag); Sound.coins();
    this.bag = bag;
    Choice.show([H("Paise le lo", "Take the money"), H("Mana kar do", "Refuse")], (i) => {
      if (i === 0) { this.endingPaisa(); return; }
      Chai.items.remove(bag);
      const S = Chapter0.NAMES.sarpanch;
      this.say([["R", "Ye zameen bikau nahi hai, Sarpanch ji. Aur Maa bhi nahi.", "This land isn't for sale, Sarpanch ji. And neither is Maa."],
                [S, "...Maa?", "...Maa?"],
                [S, "Toh tu sab jaanta hai.", "So you know everything."],
                [S, "Pachhtayega, Raghu. Bahut pachhtayega.", "You'll regret this, Raghu. You'll regret it badly."]], go);
    });
  },

  /* ---------- dusk: Kaki and the tiffin, as always ---------- */
  dayEnd() {
    World.goTime(1.0, 0.006);
    this.say([["R", "Kal yahan thela nahi hoga... ya Sarpanch nahi hoga.", "Tomorrow either the cart won't be here... or the Sarpanch won't."]], () => this.kakiComes());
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
      setTimeout(() => this.say([[K, "Le, kha le. Aaj toh pakka kuch nahi khaya hoga.", "Here, eat. I bet you've had nothing all day."]], () => {
        Chapter4.kakiDabba.call(this, n);          // (the same tiffin as always; when he's eaten, kakiWarns)
      }), 900);
    });
  },
  kakiWarns(n) {
    const K = NAMES.kaki;
    this.say([[K, "Aaj raat dukaan mat khol, Raghu. Sarpanch khud jungle jaayega.", "Don't open the stall tonight, Raghu. The Sarpanch is going into the forest himself."],
              ["R", "Isiliye toh kholunga, Kaki.", "That's exactly why I'm opening it, Kaki."],
              [K, "...Babuji jaisa ziddi hai tu.", "...You're as stubborn as Babuji."],
              [K, "Lalten bujhne mat dena.", "Don't let the lantern go out."]], () => {
      const d = Chapter0.dabba;
      n.held = n.held.filter((x) => x !== d); if (d.parent) d.parent.remove(d);
      Chapter1.sitDown = null; n.p.sit = false; n.p.sitDrop = 0; n.p.lap = false; n.state = "idle"; n.speed = 1.6;
      NPC.walk(n, [[STALL.x - 2.6, STALL.z - 1.2], [-13.6, 6.0], ...World.kakiHomePath()], () => NPC.remove(n));
      World.goTime(1.08, 0.006);
      setTimeout(() => this.go("lamp"), 1500);
    });
  },
  lampLabel() { return this.step === "lamp" ? Chai.T.lamp : null; },
  onLamp() {
    if (this.step === "lamp") {
      Chai.lightLamp(true); Sound.stove(true); setTimeout(() => Sound.stove(false), 400);
      World.goTime(1.16, 0.006);
      this.go("wait");
      this.waitT = 0;
    } else if (Chai.ready) Chai.enterStall();
  },

  /* ---------- night: a torch crosses the road ---------- */
  sarpanchComes() {
    this.step = "torch";
    const S = Chapter0.NAMES.sarpanch;
    const n = NPC.spawn("sarpanch", [[LANE.x - 0.3, 9], [LANE.x - 0.6, 3.8], [BENCH.x + 3.5, 0.5], [BENCH.x + 1.6, -3.6], Chapter4.TRAIL[0]],
      { person: Chapter0.person("sarpanch"), speed: 1.35 });
    NPC.hold(n, this.torch, "R"); NPC.hold(n, this.spade, "L");
    this.sp = n;
    Truck.beamFree = true; Truck.beam.intensity = 2.0; Truck.beam.distance = 16; Truck.beam.angle = 0.42;
    Sound.silent = true;
    this.say([["R", "Torch...", "A torch..."], ["R", "Sarpanch. Phawda lekar. Jungle ki taraf.", "The Sarpanch. With a spade. Heading for the forest."],
              ["R", "Kal police aayegi... isliye aaj raat. Woh Maa ko wahan se hata dega.", "The police come tomorrow... so it's tonight. He's going to move Maa."],
              ["R", "Phir kabhi koi sabut nahi milega.", "Then there'll never be any proof."]]);
    NPC.walk(n, n.path, () => this.spWalkTrail());
  },
  showHint(on) {
    this.hintEl.innerHTML = on ? L(H("Lalten dhakne ke liye <b>Q</b> ya <b>Right click</b> dabaye rakho", "Hold <b>Q</b> or <b>Right click</b> to cover the lantern")) : "";
    this.hintEl.classList.toggle("show", !!on);
  },
  spWalkTrail() {
    const n = this.sp;
    this.grabLantern();
    this.hideTree.visible = true;
    n.speed = 1.0;
    NPC.walk(n, [...Chapter4.TRAIL.slice(1), [Chapter4.TREE.x + 1.2, Chapter4.TREE.z + 2.0]], () => this.spDigs());
  },
  // he takes the lantern himself, then the forest opens
  grabLantern() {
    if (Chai.inStall) Chai.leaveStall();
    Player.cineHold(); Player.cine.look = Chai.lamp.getWorldPosition(new THREE.Vector3());
    setTimeout(() => {
      Sound.clink(0.4);
      Chai.lamp.visible = false; Chai.lightLamp(false);
      Player.holdLantern(true);
      Player.cineEnd();
      World.bounds.z0 = -26;
      World.forestCurtains.forEach((c) => (c.visible = false));
      this.treeColliders = [];
      World.forest.trees.forEach((t) => {
        if (t.z > -4.6 || t.z < -27 || Math.abs(t.x - BENCH.x) > 16) return;
        const c = { type: "circle", x: t.x, z: t.z, r: 0.28 }; World.colliders.push(c); this.treeColliders.push(c);
      });
      this.go("follow");
      this.showHint(true);
    }, 900);
  },
  /* ---------- behind the tree (a film moment): he crouches behind the old trunk and watches ----------
     then the player gets the camera back, can look but not walk, and takes the photo */
  hideScene() {
    this.step = "hide";
    this.showHint(false); Story.objective(null);
    this.forceCover = true;
    const n = this.sp, H_ = this.HIDE, V = (x, y, z) => new THREE.Vector3(x, y, z);
    document.body.classList.add("cine");
    Player.cineHold(); Player.cine.speed = 1.3;
    Player.cine.look = this.hideTree.position.clone().setY(1.3);
    Player.cine.to = { x: H_.x, z: H_.z };
    Player.cine.onArrive = async () => {
      const sp = () => n.p.root.position.clone().add(V(0, 1.1, 0));
      const side = V(n.p.root.position.x - H_.x, 0, n.p.root.position.z - H_.z).normalize();
      const right = V(-side.z, 0, side.x);
      // peeking out from behind the trunk, slowly
      const base = V(H_.x, Player.eye - 0.35, H_.z);
      this.shot({ p0: base.clone().addScaledVector(right, 0.1), p1: base.clone().addScaledVector(right, 0.55).addScaledVector(side, 0.2), lookFn: sp, dur: 7 });
      await this.sayA([["R", "(Wahi ped... Maa ki jagah.)", "(That tree... where Maa is.)"],
                       ["R", "(Woh use wahan se nikaal raha hai.)", "(He's digging her out.)"],
                       ["R", "(Ek tasveer. Bas ek.)", "(One photo. Just one.)"]], 0.8);
      // the player looks through Raghu's eyes again: he can look around but stays hidden
      document.body.classList.remove("cine");
      const P = base.clone().addScaledVector(right, 0.5).addScaledVector(side, 0.2);
      Player.mode = "walk"; Player.shot = null; Player.frozen = true;
      Player.pos.set(P.x, 0, P.z);
      const d = sp().sub(V(P.x, Player.eye, P.z));
      Player.yaw = Math.atan2(-d.x, -d.z); Player.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
      Player.camPos.set(P.x, Player.eye, P.z);
      Game.farRay = 14;
      this.go("photo");
    };
  },
  spDigs() {
    const n = this.sp, M = Chapter4.TREE;
    Truck.beam.intensity = 3.2; Truck.beam.decay = 1;            // (his torch pointed down at the earth: the grave is lit)
    n.face = Math.atan2((M.x + 1.2) - n.p.root.position.x, (M.z + 0.9) - n.p.root.position.z);
    n.lookDown = true; n.noLook = true;
    this.digging = true;
    Sound.laugh(0.5);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.9, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.95; n.p.root.add(hit);
    interact(hit, () => this.photoLabel(), () => this.takePhoto(), { range: 12 });
    hit.userData.clickOnly = true;
    World.clickables.push(hit); this.photoHit = hit;
  },
  // he saw the light: back to the edge of the forest, and try again
  seen() {
    if (this.caughtT > 0) return;
    this.caughtT = 3;
    const S = Chapter0.NAMES.sarpanch, f = $("fade");
    this.say([[S, "Kaun hai wahan?!", "Who's there?!"]]);
    Sound.dread(3);
    setTimeout(() => {
      f.classList.add("quick"); f.classList.remove("out");
      setTimeout(() => {
        const T0 = Chapter4.TRAIL[0];
        Player.mode = "walk"; Player.pos.set(T0[0], 0, T0[1] + 0.8); Player.yaw = 0; Player.pitch = 0;
        Player.camPos.set(Player.pos.x, Player.eye, Player.pos.z);
        f.classList.add("out"); setTimeout(() => f.classList.remove("quick"), 500);
        this.say([["R", "Usne roshni dekh li...", "He saw the light..."], ["R", "Lalten dhak ke chalna hoga. (Right click dabaye rakho)", "I have to keep the lantern covered. (Hold Right click)"]]);
      }, 450);
    }, 900);
  },

  /* ---------- the photo ---------- */
  // what the camera saw: rendered once without her and once with her standing behind him
  snapshot() {
    const R = World.renderer, w = 480, h = 360;
    const C = World.camera; C.updateMatrixWorld();
    const cam = new THREE.PerspectiveCamera(C.fov * 0.62, w / h, C.near, C.far);     // (a little zoom)
    const hide = [this.camera, this.cover, Player.lantern.l, Cow.hand].filter((o) => o && o.visible);
    hide.forEach((o) => (o.visible = false));                    // (things held in front of his eyes aren't in the picture)
    C.matrixWorld.decompose(cam.position, cam.quaternion, cam.scale); cam.updateMatrixWorld();
    const rt = World.sameLook(new THREE.WebGLRenderTarget(w, h));
    const L = Player.lantern.light, keep = [L.intensity, L.distance];
    L.intensity = 5; L.distance = 16;                          // (the flash)
    const lin = Uint8Array.from({ length: 256 }, (_, v) => Math.round(255 * Math.pow(v / 255, 2.2)));
    const shoot = () => {
      R.setRenderTarget(rt); R.render(World.scene, cam); R.setRenderTarget(null);
      const px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(rt, 0, 0, w, h, px);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d"), img = ctx.createImageData(w, h);
      for (let i = 0; i < px.length; i++) if (i % 4 !== 3) px[i] = lin[px[i]];          // (an old camera: hard contrast)
      for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
      ctx.putImageData(img, 0, 0);
      return c.toDataURL("image/jpeg", 0.9);
    };
    Film.fog.visible = false;
    const plain = shoot();
    // her: standing right behind him, looking into the camera
    const sp = this.sp.p.root.position, g = Chapter1.ghostPerson;
    const toCam = new THREE.Vector3(Player.pos.x - sp.x, 0, Player.pos.z - sp.z).normalize();
    if (!g.root.parent) World.scene.add(g.root);
    Ghost.reset(g); g.root.visible = true; g.sit = false; g.sitDrop = 0; g.state = "idle"; g.lookPitch = 0; g.lookYaw = 0;
    g.root.position.set(sp.x - toCam.x * 1.1 + toCam.z * 0.35, 0, sp.z - toCam.z * 1.1 - toCam.x * 0.35);
    g.root.rotation.y = Math.atan2(toCam.x, toCam.z);
    People.pose(g, 0.016); g.root.updateMatrixWorld(true);
    const her = shoot();
    g.root.visible = false;
    L.intensity = keep[0]; L.distance = keep[1];
    rt.dispose();
    hide.forEach((o) => (o.visible = true));
    this.photoPlain = plain; this.photoHer = her;
  },
  takePhoto() {
    if (this.step !== "photo") return;
    this.step = "flash";
    Game.clearThoughts();                        // (or "Ek hi tasveer..." would stay on the screen all through the chase)
    Story.objective(null);
    this.camera.visible = true;
    setTimeout(() => {
      Sound.burst(3000, 1, 0.12, 0.05, "highpass"); Sound.tone(2400, 0.04, 0.4, "sine", 0.02, 1.8);   // click... and the flash charging
      this.snapshot();
      $("flash").classList.add("on"); setTimeout(() => $("flash").classList.remove("on"), 160);
      this.camera.visible = false;
      // he turns, the torch full in your face
      const n = this.sp, S = Chapter0.NAMES.sarpanch;
      this.digging = false; n.scold = false; n.lookDown = false; n.noLook = false; n.lookAt = World.camera.position;
      n.face = Math.atan2(Player.pos.x - n.p.root.position.x, Player.pos.z - n.p.root.position.z);
      this.sayA([[S, "KAUN HAI?!", "WHO'S THERE?!"]], 0.2);
      this.go("run", true); Story.objective(null);
      Game.farRay = 0;
      World.clickables.splice(World.clickables.indexOf(this.photoHit), 1);
      this.chaseT = -1.4;                          // (he stumbles out of the hole first)
      setTimeout(() => this.runFilm(), 900);
    }, 450);
  },
  // he runs back along the trail on his own, in one unbroken move: he turns, runs along a smooth curve at one speed (no
  // slowing down at the bends), looking a few metres ahead. The Sarpanch and his torch stay behind him, never near the camera.
  runFilm() {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), sm = THREE.MathUtils.smoothstep, n = this.sp;
    document.body.classList.add("cine");
    Player.frozen = false; this.forceCover = false;                  // (seen already: the shawl comes off, the lantern lights his way)
    const c0 = Player.camPos.clone(), dir = World.camera.getWorldDirection(V(0, 0, 0)), yaw0 = Math.atan2(-dir.x, -dir.z), pitch0 = Math.asin(dir.y);
    const pts = [[c0.x, c0.z], [this.HIDE.x + 0.6, this.HIDE.z + 1.4], ...Chapter4.TRAIL.slice(1, 4).reverse().filter(([, z]) => z > this.HIDE.z + 2.2), [BENCH.x + 2.3, -6.2], [BENCH.x + 2.4, -3.4], [BENCH.x + 2.8, 0.4]];        // (past the bench, between two of the roadside posts)
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, "centripetal"); curve.arcLengthDivisions = 400;
    const L = curve.getLength(), at = (d) => curve.getPointAt(THREE.MathUtils.clamp(d / L, 0, 1));
    // how far he has run after t seconds: he gets going in about a second, keeps his speed, and stops on the road
    const VM = 4.3, UP = 1.1, DN = 1.3, TT = (L - VM * (UP + DN) / 2) / VM + UP + DN;
    const dist = (t) => (t < UP ? VM * t * t / (2 * UP) : t < TT - DN ? VM * (t - UP / 2) : L - VM * Math.pow(TT - t, 2) / (2 * DN));
    const speed = (t) => Math.max(0, Math.min(1, t / UP, (TT - t) / DN));
    // which way he looks: at the trail ahead, averaged over a long stretch, so the view never jerks
    const N = 240, yaws = []; let last = null;
    for (let k = 0; k <= N; k++) {
      const d = k / N * L, a = at(Math.min(d, L - 2.6)), b = at(Math.min(d, L - 2.6) + 2.6);
      let y = Math.atan2(-(b.x - a.x), -(b.z - a.z)); if (last !== null) y = last + Math.atan2(Math.sin(y - last), Math.cos(y - last)); yaws.push(y); last = y;
    }
    const W = Math.round(2.2 / L * N), soft = yaws.map((_, k) => { let a = 0, w = 0; for (let q = -W; q <= W; q++) { const g = 1 - Math.abs(q) / (W + 1); a += g * yaws[THREE.MathUtils.clamp(k + q, 0, N)]; w += g; } return a / w; });
    const ahead = (d) => { const f = THREE.MathUtils.clamp(d / L, 0, 1) * N, k = Math.min(N - 1, Math.floor(f)); return soft[k] + (soft[k + 1] - soft[k]) * (f - k); };
    const turn = Math.atan2(Math.sin(soft[0] - yaw0), Math.cos(soft[0] - yaw0));
    let step = -1;
    const S = Horror.shot({ dur: TT, linear: true });
    S.posFn = (k) => {
      const t = k * TT, d = dist(t), v = speed(t), p = at(d), ph = d * 1.22;                        // (one step every 1.2 m or so)
      if (Math.floor(ph / 1.55) !== step) { step = Math.floor(ph / 1.55); if (step > 0) Sound.step(p.z > ROAD.far && p.z < ROAD.near ? "road" : "dirt", 1.3); if (step > 2 && t < TT - 1.5) setTimeout(() => Sound.step("dirt", 0.6), 190); }     // (and his steps, behind)
      Player.pos.set(p.x, 0, p.z); this.ran = d;
      const y0 = c0.y + (Player.eye - 0.03 - c0.y) * sm(t, 0, 0.9);
      return V(p.x, y0 + World.groundY(p.x, p.z) + 0.028 * v * Math.sin(ph * 2 * Math.PI / 1.55), p.z);
    };
    S.lookFn = (k) => {
      const t = k * TT, d = dist(t), e = THREE.MathUtils.smootherstep(t, 0, 1.35);
      const pt = pitch0 * (1 - e) - 0.035 * e;
      const yy = e < 1 ? yaw0 + e * (turn + ahead(d) - soft[0]) : ahead(d);
      Player.yaw = yy; Player.pitch = pt;
      return S.now.clone().add(V(-Math.sin(yy) * Math.cos(pt), Math.sin(pt), -Math.cos(yy) * Math.cos(pt)));
    };
    const pos = S.posFn; S.posFn = (k) => (S.now = pos(k));
    S.rollFn = (k) => 0.007 * speed(k * TT) * Math.sin(dist(k * TT) * 1.22 * Math.PI / 1.55);
    this.chase = { at, L };
    (async () => {
      await Horror.gwait(1500); Sound.laugh(0.9);
      await Horror.gwait(TT * 1000 - 1500);
      this.escaped();
    })();
  },
  // out on the road he turns round: the Sarpanch has stopped at the edge of the trees
  async escaped() {
    const n = this.sp, S = Chapter0.NAMES.sarpanch, q = n.p.root.position, V = (x, y, z) => new THREE.Vector3(x, y, z);
    this.step = "escaped"; this.chase = null;
    const e = Chapter4.TRAIL[0], b = Chapter4.TRAIL[1];
    n.path = []; n.state = "idle"; n.onArrive = null; q.set(b[0], q.y, b[1] + 0.4);         // (out of sight behind him, on the trail)
    NPC.walk(n, [[e[0] + 1.0, e[1] - 0.6]], () => { n.path = []; n.state = "idle"; });
    n.speed = 2.2; n.lookAt = World.camera.position;
    const c = Player.camPos.clone(), y0 = Player.yaw, want = Math.atan2(-(e[0] + 1.0 - c.x), -(e[1] - 0.6 - c.z)), dy = Math.atan2(Math.sin(want - y0), Math.cos(want - y0));
    const T = 2.1, look = (k) => { const y = y0 + dy * THREE.MathUtils.smootherstep(k * 7 / T, 0, 1); Player.yaw = y; Player.pitch = -0.035; return c.clone().add(V(-Math.sin(y), -0.035, -Math.cos(y))); };
    Horror.shot({ dur: 7, linear: true, posFn: (k) => c.clone().add(V(0, 0.012 * Math.sin(k * 7 * 4.2) * (1 - k), 0)), lookFn: look });       // (out of breath)
    Sound.silent = false;
    await Horror.gwait(2200);
    n.face = Math.atan2(c.x - q.x, c.z - q.z);
    await this.sayA([[S, "Bhaag le, Raghu. Kitna bhaagega...", "Run, Raghu. How far will you run..."]], 1.4);
    n.face = null; n.lookAt = null; n.speed = 1.2;
    NPC.walk(n, [[b[0], b[1]], [b[0] - 2, -14]], () => {
      NPC.remove(n); this.sp = null; Truck.beam.intensity = 0; Truck.beamFree = false;
      World.forestCurtains.forEach((f) => (f.visible = true)); this.hideTree.visible = false;
    });
    World.bounds.z0 = -4.6;
    World.colliders = World.colliders.filter((f) => !this.treeColliders.includes(f));
    document.body.classList.remove("cine");
    Horror.release(Player.pos.clone()); Player.camPos.copy(c);
    this.go("close");
  },
  photoLabel() { return this.step === "photo" ? H("Tasveer kheencho", "Take the photo") : null; },

  /* ---------- the walk home ---------- */
  closeStall() { Chapter1.closeStall.call(this); this.go("home"); },
  bedBlocked() { return this.step === "home" || this.step === "door" ? H("Pehle darwaza band kar deta hoon.", "First I'll shut the door.") : this.step === "choose" ? H("Pehle faisla.", "First, the decision.") : null; },
  sleepNight() {},
  // the photo develops in his hand: first only the Sarpanch at the grave... then her
  async develop() {
    this.go("choose", true); Story.objective(null);
    Player.holdLantern(false);
    World.lanternAtHome.visible = true; World.lanternAtHome.userData.flame.visible = true; World.tableLight.intensity = 0.9;
    await this.sayP([["R", "Tasveer...", "The photo..."]]);
    const html = `<div class="polaroid"><div class="ph"><img src="${this.photoPlain}"><img class="her" src="${this.photoHer}"></div><i>${L(H("Kaala Van · raat", "Kaala Van · night"))}</i></div>`;
    await new Promise((r) => { Letter.showHTML(html, r, true); setTimeout(() => Sound.whisper(), 6500); });
    await this.sayP([["R", "Sarpanch. Gaddhe ke paas. Phawda haath mein.", "The Sarpanch. By the pit. Spade in hand."],
                     ["R", "Aur uske peechhe...", "And behind him..."],
                     ["R", "Maa.", "Maa."],
                     ["R", "Agar ye tasveer Sunita ko di... Sarpanch jail jaayega.", "If I give this photo to Sunita... the Sarpanch goes to jail."],
                     ["R", "Par Kaki akeli gawah hai. Agar kuch ulta ho gaya...?", "But Kaki's the only witness. If something goes wrong...?"],
                     ["R", "Ya... chup reh jaaun. Babuji ki tarah. Har raat ek chai.", "Or... I stay quiet. Like Babuji. A chai every night."]]);
    Choice.show([H("Sach sabko batao", "Tell everyone the truth"), H("Chup raho", "Stay silent")], (i) => (i === 0 ? this.endingRoshni() : this.endingHarRaat()));
  },

  /* ================= THE ENDINGS ================= */
  async endCard(n, name, line) {
    await new Promise((r) => Chapter.card(H(`Ant ${n} / 3`, `Ending ${n} of 3`), name, r, 4200));
    const el = $("chapter");
    el.querySelector(".small").textContent = L(line);
    el.querySelector(".big").textContent = "Aakhri Chai";
    el.classList.add("show");
    const s = Game.settings;
    s.ends = Array.from(new Set([...(s.ends || []), n])); s.finished = true;
    try { Game.save(); } catch (e) {}
    await this.wait(5000);
    el.classList.remove("show");
    await this.wait(1200);
    Support.credits(() => Support.endings(s.ends, n));   // (the credits, then which endings you've found, play again, and the chai button)
  },
  // a full Raghu for the films (the player's own body has no head)
  raghu(x, z, face) {
    if (!this.raghuP) { this.raghuP = Horror.raghu(); }
    const r = NPC.spawn("raghu", [[x, z]], { person: this.raghuP, speed: 1.0 });
    r.face = face; r.p.root.rotation.y = face; r.noLook = true;
    return r;
  },

  /* ----- ENDING 1: "Paisa" - he takes the money and leaves, and never comes back ----- */
  async endingPaisa() {
    this.step = "ending"; Story.objective(null);
    const S = Chapter0.NAMES.sarpanch, V = (x, y, z) => new THREE.Vector3(x, y, z), fade = $("fade");
    Sound.coins();
    await this.sayP([[S, "Samajhdaar ladka.", "Sensible boy."], [S, "Kal subah ki bus pakad lena.", "Catch the morning bus."]]);
    if (Chai.inStall) Chai.leaveStall();
    fade.classList.remove("out"); await this.wait(1500);
    NPC.list.slice().forEach((n) => NPC.remove(n));
    document.body.classList.add("cine");
    // morning: the cart covered, Raghu walking away down the road with a bag
    World.setTimeOfDay(0.12); World.goTime(0.12);
    World.tarp.tarp.visible = true; World.tarp.ropes.forEach((r) => (r.visible = true)); Chai.items.visible = false; Chai.custBench.visible = false;
    const r = this.raghu(STALL.x + 1.5, 2.0, Math.PI / 2);
    const bag = new THREE.Group(), gb = makeGymBag(); gb.position.y = -0.2; gb.rotation.y = Math.PI / 2; bag.add(gb); NPC.hold(r, bag, "L");
    r.speed = 1.05; NPC.walk(r, [[STALL.x + 60, 2.0]]);
    // (from the road behind him: the covered cart on the left, Raghu walking away with his bag)
    this.shot({ p0: V(STALL.x - 2.6, 1.55, 1.0), p1: V(STALL.x - 2.2, 1.75, 1.3), lookFn: () => r.p.root.position.clone().add(V(0, 1.1, 0)), dur: 14 });
    fade.classList.add("out");
    await this.gwait(3500);
    Sound.moo(0.5);
    await this.gwait(6000);
    fade.classList.remove("out"); await this.gwait(1800);
    NPC.remove(r);
    await this.sayA([["R", "...", "..."]], 0.2);
    await new Promise((res) => Chapter.card(H("", ""), H("Raghu kabhi wapas nahi aaya.", "Raghu never came back."), res, 3200));
    // years later, at night: the covered cart, no lantern... and someone waiting on the bench
    World.setTimeOfDay(1.2); World.goTime(1.2);
    Sound.silent = true;
    const g = Chapter1.ghostPerson;
    const n = NPC.spawn("savitri_ghost", [[BENCH.x + 0.2, BENCH.z + 0.25]], { person: g });
    n.face = 0; n.p.root.rotation.y = 0; n.lookDown = true; n.noLook = true;
    g.sit = true; g.sitDrop = 0.42;
    World.benchLight.intensity = 0.9; Film.rimUp = 0.5;
    this.shot({ p0: V(STALL.x + 0.5, 1.5, 4.0), p1: V(BENCH.x + 0.2, 1.2, -1.0), l0: V(BENCH.x, 0.8, BENCH.z), l1: V(BENCH.x + 0.2, 0.9, BENCH.z), dur: 12 });
    fade.classList.add("out");
    await this.gwait(6000);
    Sound.whisper();
    await this.sayA([[this.GHOST, "...Raghu?", "...Raghu?"]], 2.2);
    await this.gwait(1500);
    fade.classList.remove("out"); await this.gwait(1500);
    this.endCard(1, H("Paisa", "Money"), H("Kuch karz paison se nahi utarte.", "Some debts aren't paid with money."));
  },

  /* ----- ENDING 2: "Har Raat" - he stays silent. She doesn't. ----- */
  async endingHarRaat() {
    this.step = "ending";
    const V = (x, y, z) => new THREE.Vector3(x, y, z), fade = $("fade");
    Sound.clink(0.3);
    await this.sayP([["R", "Babuji ne bees saal kuch nahi kaha. Unki wajah thi.", "Babuji said nothing for twenty years. He had his reasons."],
                     ["R", "Tasveer sandook mein. Diary ke saath.", "The photo goes in the trunk. With the diary."]]);
    fade.classList.remove("out"); await this.wait(1600);
    document.body.classList.add("cine");
    Player.holdLantern(false);
    // ---- that night: the Sarpanch drives home alone in his jeep... and she is standing in the road ----
    World.setTimeOfDay(1.22); World.goTime(1.22);
    Sound.silent = true; Sound.rain(false);
    const S = Chapter0.NAMES.sarpanch;
    const jeep = this.sJeep; jeep.visible = true; jeep.rotation.set(0, 0, 0); World.scene.add(jeep);
    jeep.userData.lamps.forEach((l) => l.material.color.set(0xfff3c8));
    jeep.userData.flares.forEach((f) => (f.visible = true));
    // him, in the driver's seat (posed every frame in update: both hands on the wheel)
    const sp = Chapter0.person("sarpanch"), spParent = sp.root.parent;
    jeep.add(sp.root); sp.root.visible = true; sp.sit = true; sp.sitDrop = 0.42; sp.state = "idle";
    const seat = jeep.userData.driverSeat;
    sp.root.position.set(seat.x + 0.05, seat.y - sp.legLen.hipY + sp.sitDrop, seat.z); sp.root.rotation.set(0, Math.PI / 2, 0);
    this.driver = { p: sp, jeep };
    // her: in the middle of the road at the bend, the lantern in her hand, facing the headlights
    const g = Chapter1.ghostPerson, HZ = 1.25;
    const her = NPC.spawn("savitri_ghost", [[STALL.x + 0.6, HZ]], { person: g });
    g.sit = false; g.sitDrop = 0; her.face = -Math.PI / 2; her.p.root.rotation.y = -Math.PI / 2; her.noLook = true; her.lookDown = true; Film.rimUp = 1; Film.gain = 1.8;
    const lamp = makeLantern(); lamp.userData.flame.visible = true; NPC.hold(her, lamp, "R");
    // the jeep is moved by each shot itself (so a camera riding inside never lags behind it)
    const J = { x: 0, z: 1.25, rot: 0 };
    const place = () => {
      jeep.position.set(J.x, ROAD_H, J.z); jeep.rotation.y = J.rot;
      jeep.updateMatrixWorld(true);
      Truck.beam.position.copy(jeep.localToWorld(V(2.0, 0.8, 0)));
      Truck.beam.target.position.copy(jeep.localToWorld(V(16, 0, 0)));
    };
    let lastX = null;
    const STOP = STALL.x + 0.6 - 3.7;                          // (its nose is 2.1 m in front of its middle: it can never touch her, on any computer)
    const drive = (x0, speed, t, swerve = 0) => {
      J.x = Math.min(STOP, x0 + speed * t); J.rot = swerve; J.z = 1.25 - swerve * 2.2;
      if (lastX !== null) rollJeep(jeep, Math.max(0, J.x - lastX));
      lastX = J.x; place();
    };
    const inJeep = (x, y, z) => jeep.localToWorld(V(x, y, z));
    // (the camera copies a shot's settings when it starts, so each shot reads its clock from Player.shot)
    Truck.beamFree = true; Truck.beam.intensity = 9; Truck.beam.distance = 38; Truck.beam.angle = 0.5;
    Sound.jeep(true); Sound.jeepRev(0.7, 0.2);
    // 1 - out of the dark: low by the roadside, the headlights come... and rush past
    let sh = { dur: 4.6, linear: true };
    const X1 = STALL.x - 98;
    sh.posFn = () => { drive(X1, 16, Player.shot.t); Sound.jeepRev(0.75, Math.max(0.15, 1.3 - Math.abs(J.x - (STALL.x - 50)) / 26)); return V(STALL.x - 50 + Player.shot.t * 0.3, 0.5, 3.4); };
    sh.lookFn = () => jeep.position.clone().add(V(0, 0.8, 0));
    this.shot(sh); fade.classList.add("out");
    await this.gwait(2900); Sound.burst(260, 1.2, 0.35, 0.45, "bandpass");          // (the whoosh as it passes)
    await this.gwait(1700);
    // 2 - inside, over his shoulder: his hands on the wheel, the road in the lights. Alone. Nothing out there.
    // (the dials' dim glow on him: the bench light, borrowed for the drive - no new light is made)
    const BL = World.benchLight, keepBL = { pos: BL.position.clone(), col: BL.color.clone(), dist: BL.distance, dec: BL.decay, int: BL.intensity };
    const dashLight = (col, int, x = 0.84, y = 1.06) => { BL.color.set(col); BL.distance = 1.25; BL.decay = 1.5; BL.intensity = int; BL.position.copy(BL.parent.worldToLocal(inJeep(x, y, 0.36))); };
    lastX = null;
    const X2 = STALL.x - 62;
    sh = { dur: 3.8, linear: true };
    sh.posFn = () => { drive(X2, 12, Player.shot.t); dashLight(0xd8b070, 0.45); return inJeep(-0.62, 1.74, 0.12); };
    sh.lookFn = () => inJeep(8, 1.15, 0.32);
    this.shot(sh); Sound.jeepRev(0.6, 0.9);
    await this.gwait(3800);
    // 3 - his eyes: the road... and there, in the beam, someone standing in the middle of it
    lastX = null;
    const X3 = STALL.x - 31;
    sh = { dur: 2.6, linear: true };
    sh.posFn = () => { drive(X3, 8, Player.shot.t); dashLight(0xd8b070, 0.3); return inJeep(0.26, 1.5, 0.38); };
    sh.lookFn = () => inJeep(10, 1.12, 0.22);
    this.shot(sh);
    await this.gwait(1500); her.lookDown = false;                                       // ...she lifts her head
    await this.gwait(1100);
    // 4 - his face, from the dashboard: a cold light on it from ahead. "Ye kya...?"
    lastX = null;
    const X4 = J.x;
    sh = { dur: 2.8, linear: true };
    sh.posFn = () => {
      drive(X4 + 4.0 * (1 - Math.exp(-0.5 * Player.shot.t)), 0, 0);                              // (slowed right down: the moment stretches, however long his line is on screen)
      dashLight(0xa8bccb, 0.75 * Math.min(1, Player.shot.t / 0.5), 0.95, 1.62);
      BL.distance = 2.4;
      return inJeep(0.66, 1.52, 0.3);
    };
    sh.lookFn = () => inJeep(-0.05, 1.52, 0.4);
    this.shot(sh); Sound.jeepRev(0.2, 0.6);                                     // (his foot off: the engine drops)
    await this.gwait(700);
    await this.sayA([[S, "Ye kya...?", "What is...?"]], 1.0);
    // 5 - his eyes again: she's right there. The horn, the brakes, the wheel wrenched round... cut.
    lastX = null;
    const X5 = STALL.x - 12.4;                                                            // (close in the lights, braking hard: it goes black while there is still a step between them)
    sh = { dur: 1.7, linear: true };
    sh.posFn = () => { const T = Math.min(1.5, Player.shot.t); drive(X5 + 9 * T - 1.9 * T * T, 0, 0, Math.min(0.62, Math.max(0, T - 0.55) * 1.5)); dashLight(0xd8b070, 0.3); return inJeep(0.26, 1.5, 0.38); };   // (she's right there... then the wheel goes round)
    sh.lookFn = () => inJeep(10, 1.1, 0.22);
    sh.shake = 0.03;
    this.shot(sh); Sound.jeepRev(1, 1.1);
    await this.gwait(480); Sound.horn(0.8); Sound.screech(1.2); Sound.jeepRev(0.4, 0.8);
    await this.gwait(1020);
    // (black - and only the sound of it)
    fade.style.transition = "none"; fade.classList.remove("out");
    Sound.jeep(false);
    await this.wait(260); Sound.crashBig();
    Truck.beam.intensity = 0;
    BL.position.copy(keepBL.pos); BL.color.copy(keepBL.col); BL.distance = keepBL.dist; BL.decay = keepBL.dec; BL.intensity = keepBL.int;
    jeep.userData.flares.forEach((f) => (f.visible = false));
    this.driver = null; sp.sit = false; sp.sitDrop = 0;
    if (spParent) spParent.attach(sp.root); else jeep.remove(sp.root);
    sp.root.visible = false;
    NPC.remove(her); Film.rimUp = 0; Film.gain = 1; World.scene.remove(jeep); lamp.parent && lamp.parent.remove(lamp);
    await this.wait(80); fade.style.transition = "";
    await this.wait(2200);
    jeep.userData.lamps.forEach((l) => l.material.color.set(0x55524a));                 // (the headlights dead the next morning)
    // the next morning: the jeep crumpled against the peepal, the village standing at the road
    World.setTimeOfDay(0.22); World.goTime(0.22);
    Sound.silent = false;
    const tree = V(BENCH.x - 0.2, 0, BENCH.z - 2.4);
    jeep.rotation.set(0.05, 0.7, 0.1); jeep.position.set(tree.x - Math.cos(0.7) * 1.9, ROAD_H * 0.3, tree.z + Math.sin(0.7) * 1.9);
    jeep.userData.windscreen.visible = false;                                          // (the windscreen gone)
    World.scene.add(jeep); this.wreck = jeep;
    const crowd = this.cast([["kamla", BENCH.x + 0.4, -3.4], ["phoolmati", BENCH.x + 1.2, -3.1], ["bhola", BENCH.x + 2.0, -2.9], ["ramdeen", BENCH.x + 2.8, -2.7], ["chhotu", BENCH.x + 3.3, -2.4]], tree);
    // (from the road, a little to the side: the wreck in the middle, the village at the right)
    this.shot({ p0: V(BENCH.x - 5.2, 1.6, 1.0), p1: V(BENCH.x - 4.3, 1.55, 0.2), l0: V(tree.x - 0.6, 0.9, tree.z + 1.3), l1: V(tree.x - 0.3, 0.9, tree.z + 1.2), dur: 22 });
    fade.classList.add("out");
    await this.gwait(1500);
    const PM = Chapter0.NAMES.phoolmati, BH = Chapter0.NAMES.bhola, K = NAMES.kaki;
    await this.sayA([[PM, "Suna? Sarpanch ji ki jeep raat teen baje peepal se takra gayi.", "Have you heard? The Sarpanch's jeep hit the peepal at three in the night."],
                     [BH, "Log keh rahe hain brake fail ho gaye.", "People are saying the brakes failed."],
                     [K, "...Bhagwan ka insaaf, Raghu.", "...God's justice, Raghu."]], 2.0);
    fade.classList.remove("out"); await this.gwait(1400);
    this.clearCast(); World.scene.remove(jeep); this.wreck = null;
    // and every night since: the lantern lit, two kulhads, and her on the bench
    World.setTimeOfDay(1.16); World.goTime(1.16);
    Sound.silent = false;
    World.tarp.tarp.visible = false; World.tarp.ropes.forEach((r) => (r.visible = false)); Chai.items.visible = true; Chai.lamp.visible = true; Chai.lightLamp(true); Chai.custBench.visible = true;
    const n = NPC.spawn("savitri_ghost", [[BENCH.x + 0.2, BENCH.z + 0.25]], { person: g });
    n.face = 0; n.p.root.rotation.y = 0; n.lookDown = true; n.noLook = true; n.calm = true;
    g.sit = true; g.sitDrop = 0.42;
    World.benchKulhad.visible = true; World.benchLight.intensity = 0.8;                 // (the faint cold light on the bench, as on the nights she came)
    this.shot({ p0: V(BENCH.x + 2.0, 1.45, BENCH.z + 4.8), p1: V(BENCH.x + 1.3, 1.35, BENCH.z + 3.1), l0: V(BENCH.x + 0.2, 0.85, BENCH.z), l1: V(BENCH.x + 0.2, 0.9, BENCH.z + 0.2), dur: 10 });   // (from the road, slowly closer to her)
    fade.classList.add("out");
    await this.gwait(2500);
    await this.sayA([["R", "Ek chai. Kam cheeni. Kulhad mein.", "One chai. Less sugar. In a kulhad."]], 2.5);
    await this.gwait(1500);
    // he stayed silent, so nobody knows the truth: the loan is his alone
    await this.sayA([["R", "Karza abhi baaki hai. Chai bhi.", "The loan is still there. So is the chai."]], 2.5);
    await this.gwait(2000);
    fade.classList.remove("out"); await this.gwait(1500);
    NPC.remove(n);
    this.endCard(2, H("Har Raat", "Every Night"), H("Raghu ne kabhi kisi ko kuch nahi bataya. Karza woh akele chukata raha. Aur har raat... ek chai.", "Raghu never told anyone. He kept paying off the loan alone. And every night... one chai."));
  },
  // the people in a picture: spawned where asked, looking at one point; cleared after
  cast(list, lookAtPt) {
    const persons = { kamla: Story.kaki, munshi: Chapter4.munshi };
    this.castList = list.map(([name, x, z]) => {
      let p = persons[name];
      if (name === "raghu") { if (!this.raghuP) { this.raghuP = Horror.raghu(); } p = this.raghuP; }
      p = p || Chapter0.person(name);
      p.sit = false; p.sitDrop = 0;
      const n = NPC.spawn(name, [[x, z]], { person: p });
      n.face = Math.atan2(lookAtPt.x - x, lookAtPt.z - z); n.p.root.rotation.y = n.face; n.noLook = true;
      return n;
    });
    return this.castList;
  },
  clearCast() { (this.castList || []).forEach((n) => { n.p.sit = false; n.p.sitDrop = 0; n.reach = null; NPC.remove(n); }); this.castList = null; },
  // a policeman: one of the village men's bodies, in khaki, with a peaked cap (made once, for ending 3)
  makeCop(name) {
    const p = People.create(name, {});
    const khaki = new THREE.Color(0x9c8355);
    p.root.traverse((o) => {
      if (!o.isSkinnedMesh || o.userData.kind !== "cloth" || !o.geometry.attributes.color) return;
      const c = o.geometry.attributes.color;
      for (let i = 0; i < c.count; i++) {
        const l = 0.3 * c.getX(i) + 0.59 * c.getY(i) + 0.11 * c.getZ(i);
        if (l < 0.09) continue;                                                  // (shoes and belt stay dark)
        const k = 0.75 + 0.5 * Math.min(1, l);
        c.setXYZ(i, khaki.r * k, khaki.g * k, khaki.b * k);
      }
      c.needsUpdate = true;
    });
    // the cap sits on top of the head, whatever the body's size
    p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.root.updateMatrixWorld(true);
    const hb = p.bones.head, hp = hb.getWorldPosition(new THREE.Vector3()), sc = hb.getWorldScale(new THREE.Vector3()).y;
    let top = 0;
    p.root.traverse((o) => { if (o.isSkinnedMesh && (o.userData.kind === "skin" || o.userData.kind === "hair")) { o.geometry.computeBoundingBox(); top = Math.max(top, o.geometry.boundingBox.max.y * o.getWorldScale(new THREE.Vector3()).y); } });
    const cap = new THREE.Group(), cm = mat(0x7e6a45, { roughness: 0.9 });
    const crown = cyl(0.118, 0.1, 0.085, cm, 16); cap.add(crown);
    const band = cyl(0.102, 0.102, 0.03, mat(0x3a2e1e), 16); band.position.y = -0.03; cap.add(band);
    const brim = box(0.17, 0.012, 0.09, mat(0x1e160e, { roughness: 0.5 })); brim.position.set(0, -0.045, 0.1); brim.rotation.x = 0.18; cap.add(brim);
    const badge = box(0.035, 0.035, 0.008, mat(0xd8b24a, { metalness: 0.6, roughness: 0.4 })); badge.position.set(0, -0.005, 0.108); cap.add(badge);
    cap.scale.setScalar(1 / sc);
    cap.position.set(0, (top - 0.035 - hp.y) / sc, 0.012 / sc);
    hb.add(cap);
    World.scene.add(p.root); p.root.visible = false;
    return p;
  },
  // someone sitting in a jeep (the driver keeps both hands on the wheel)
  SEATS: { driver: [-0.05, 0.89, 0.38], front: [-0.05, 0.89, -0.38], back: [-1.2, 0.89, 0.22] },
  seatIn(jeep, p, seat, wheel) {
    const [x, y, z] = this.SEATS[seat];
    this.riders = this.riders || [];
    if (!this.riders.some((r) => r.p === p)) this.riders.push({ p, jeep, wheel, home: p.root.parent });
    jeep.add(p.root); p.root.visible = true; p.sit = true; p.sitDrop = 0.42; p.state = "idle";
    p.root.position.set(x + 0.05, y - p.legLen.hipY + p.sitDrop, z); p.root.rotation.set(0, Math.PI / 2, 0);
  },
  clearRiders() {
    (this.riders || []).forEach((r) => { r.p.sit = false; r.p.sitDrop = 0; r.p.grip.L = r.p.grip.R = 0; r.p.root.visible = false; (r.home || World.scene).add(r.p.root); });
    this.riders = [];
  },

  /* ----- ENDING 3: "Roshni" - the truth, and a light on the road ----- */
  async endingRoshni() {
    this.step = "ending";
    const V = (x, y, z) => new THREE.Vector3(x, y, z), fade = $("fade");
    await this.sayP([["R", "Bees saal bahut hote hain.", "Twenty years is long enough."],
                     ["R", "Kal subah. Sunita ko.", "Tomorrow morning. To Sunita."]]);
    fade.classList.remove("out"); await this.wait(1600);
    document.body.classList.add("cine");
    Player.holdLantern(false);
    // what happened next, as a few pictures with one line each (slow push-ins, like photographs in a film)
    const NARR = { hi: "", en: "" };
    const picture = async (setup, line, extra = 0) => {
      setup();
      fade.classList.add("out");
      await this.gwait(900 + extra);
      await this.sayA([[NARR, line.hi, line.en]], 1.4);
      fade.classList.remove("out"); await this.gwait(1300);
      this.clearCast();
    };
    const pj = this.policeJeep;
    // two policemen: one at the wheel, one beside him
    if (!this.cops) this.cops = [this.makeCop("dinesh"), this.makeCop("jaggi")];
    const copsIn = () => { this.seatIn(pj, this.cops[0], "driver", true); this.seatIn(pj, this.cops[1], "front"); };
    // 1 - the police jeep on the road by the thela, the village gathered round
    await picture(() => {
      World.setTimeOfDay(0.28); World.goTime(0.28);
      pj.visible = true; pj.position.set(STALL.x + 9, ROAD_H, 1.2); pj.rotation.set(0, Math.PI, 0); copsIn();
      this.cast([["bhola", STALL.x + 7.2, 3.4], ["ramdeen", STALL.x + 8.4, 3.7], ["chhotu", STALL.x + 9.1, 3.4], ["phoolmati", STALL.x + 6.0, 3.9], ["sunita", STALL.x + 6.6, 4.2]], pj.position);
      this.shot({ p0: V(STALL.x + 3.0, 1.6, -1.8), p1: V(STALL.x + 4.2, 1.6, -1.2), l0: V(STALL.x + 8, 1.1, 2.4), l1: V(STALL.x + 8.2, 1.1, 2.2), dur: 14 });
    }, H("Agle din, zile se police aayi.", "The next day, the police came from the district."));
    // 2 - the grave dug open under the old tree; Raghu on his knees beside it
    const T = Chapter4.TREE, G = V(T.x + 1.2, 0, T.z + 0.9);
    await picture(() => {
      World.setTimeOfDay(0.35); World.goTime(0.35);
      World.forestCurtains.forEach((c) => (c.visible = false));
      Chapter4.mound.visible = false; this.pit.visible = true; this.pit.position.set(G.x, 0.02, G.z); this.heap.visible = true; this.heap.position.set(G.x - 1.5, 0, G.z + 0.2);
      const c = this.cast([["raghu", G.x + 0.1, G.z + 1.0], ["ramdeen", G.x + 1.6, G.z + 2.3], ["bhola", G.x - 1.2, G.z + 2.6], ["kamla", G.x + 0.5, G.z + 2.9]], G);
      c[0].p.sit = true; c[0].p.sitDrop = 0.55; c[0].lookDown = true;
      c.slice(1).forEach((n) => (n.lookDown = true));
      this.shot({ p0: V(G.x + 0.4, 1.7, G.z + 7.5), p1: V(G.x + 0.3, 1.6, G.z + 5.6), l0: V(G.x, 0.7, G.z + 0.8), l1: V(G.x, 0.6, G.z + 0.6), dur: 14 });
    }, H("Kaala Van mein, us purane ped ke neeche, khudaai hui.", "In Kaala Van, under the old tree, they dug."));
    this.pit.visible = false; this.heap.visible = false; Chapter4.mound.visible = true;
    World.forestCurtains.forEach((c) => (c.visible = true));
    // 3 - by the jeep: Kaki stands and speaks; the Munshi on his knees
    await picture(() => {
      World.setTimeOfDay(0.42); World.goTime(0.42);
      const c = this.cast([["kamla", STALL.x + 6.4, 2.9], ["munshi", STALL.x + 7.6, 2.6], ["sunita", STALL.x + 5.6, 3.4], ["ramdeen", STALL.x + 8.6, 3.6]], V(STALL.x + 7, 0, 2.8));
      c[0].face = Math.atan2(1.2, -0.3); c[0].p.root.rotation.y = c[0].face; c[0].noLook = true;
      c[1].p.sit = true; c[1].p.sitDrop = 0.55; c[1].lookDown = true; c[1].face = Math.atan2(-1.2, 0.3); c[1].p.root.rotation.y = c[1].face;
      this.shot({ p0: V(STALL.x + 5.0, 1.55, -0.6), p1: V(STALL.x + 5.6, 1.5, 0.2), l0: V(STALL.x + 7.0, 1.0, 2.8), l1: V(STALL.x + 7.0, 1.0, 2.8), dur: 14 });
    }, H("Kaki ne gawahi di. Munshi ne sab kabool kar liya.", "Kaki testified. The Munshi confessed everything."));
    // 4 - the Sarpanch, head down, walks to the jeep... and it drives away
    await picture(() => {
      World.setTimeOfDay(0.5); World.goTime(0.5);
      const c = this.cast([["sarpanch", STALL.x + 4.5, 3.4], ["bhola", STALL.x + 6.0, 4.6], ["phoolmati", STALL.x + 4.8, 5.2], ["dinesh", STALL.x + 7.3, 4.3]], V(STALL.x + 5, 0, 3));
      const sp = c[0]; sp.lookDown = true; sp.noLook = true; sp.speed = 0.7;
      // he walks to the jeep, gets in the back... and it drives away
      NPC.walk(sp, [[STALL.x + 8.0, 2.4]], () => { NPC.remove(sp); this.seatIn(pj, sp.p, "back"); sp.p.lookPitch = 0.35;
        setTimeout(() => { this.drive = { g: pj, speed: 0 }; Sound.jeep(true); Sound.jeepRev(0.5, 0.6); }, 900); });
      this.shot({ p0: V(STALL.x + 2.6, 1.6, -1.6), p1: V(STALL.x + 3.2, 1.65, -1.2), lookFn: () => (sp.p.root.visible ? sp.p.root.position.clone().add(V(0, 1.2, 0)) : pj.position.clone().add(V(0, 1, 0))), dur: 16 });
    }, H("Bhairav Singh ko giraftaar kar liya gaya.", "Bhairav Singh was arrested."));
    this.drive = null; pj.visible = false; Sound.jeep(false); this.clearRiders();
    // 5 - at home: Maa's photo, a fresh mala, a diya burning under it
    await picture(() => {
      World.setTimeOfDay(0.95); World.goTime(0.95);
      const ph = World.photos[1], pw = ph.getWorldPosition(new THREE.Vector3()), out = new THREE.Vector3(0, 0, 1).applyQuaternion(ph.getWorldQuaternion(new THREE.Quaternion()));
      this.diya.visible = true; this.diya.position.copy(pw).addScaledVector(out, 0.16).add(V(0, -0.46, 0));
      const BL = World.benchLight; this.keepBL = { pos: BL.position.clone(), col: BL.color.clone(), dist: BL.distance, dec: BL.decay, int: BL.intensity };
      BL.position.copy(World.bench.worldToLocal(this.diya.position.clone().add(V(0, 0.15, 0)).addScaledVector(out, 0.15))); BL.color.set(0xffa95a); BL.distance = 3; BL.decay = 1; BL.intensity = 1.6;
      this.shot({ p0: pw.clone().addScaledVector(out, 2.2).add(V(0, -0.1, 0)), p1: pw.clone().addScaledVector(out, 1.25).add(V(0, -0.12, 0)), l0: pw.clone().add(V(0, -0.15, 0)), l1: pw.clone().add(V(0, -0.1, 0)), dur: 14 });
    }, H("Bees saal baad, Ganga kinare, Savitri Devi ka antim sanskar hua.", "Twenty years late, Savitri Devi's last rites were held on the banks of the Ganga."));
    this.diya.visible = false;
    { const BL = World.benchLight, k = this.keepBL; BL.position.copy(k.pos); BL.color.copy(k.col); BL.distance = k.dist; BL.decay = k.dec; BL.intensity = 0; }
    // 6 - the village at the thela: one by one they come to the counter and put money in Raghu's hand; he drops it in the tin
    await picture(() => {
      World.setTimeOfDay(0.62); World.goTime(0.62);
      World.tarp.tarp.visible = false; World.tarp.ropes.forEach((r) => (r.visible = false)); Chai.items.visible = true;
      this.tin.visible = true;
      const look = V(STALL.x, 0, STALL.z + 0.85);
      const SPOT = [STALL.x + 0.2, STALL.z - 0.72];                                 // (the place at the counter, in front of Raghu)
      const LINE = [[STALL.x + 0.95, STALL.z - 1.25], [STALL.x + 1.6, STALL.z - 1.7], [STALL.x + 2.25, STALL.z - 2.1], [STALL.x + 2.9, STALL.z - 2.5]];
      const c = this.cast([["raghu", STALL.x - 0.05, STALL.z + 0.85], ["bhola", SPOT[0], SPOT[1]], ["kamla", ...LINE[0]], ["phoolmati", ...LINE[1]],
                           ["sunita", ...LINE[2]], ["ramdeen", ...LINE[3]], ["chhotu", STALL.x + 3.4, STALL.z - 2.0], ["dinesh", STALL.x + 3.7, STALL.z - 1.0]], look);
      const R = c[0]; R.face = Math.PI; R.p.root.rotation.y = Math.PI; R.noLook = true;          // (Raghu behind the thela, facing them)
      const queue = c.slice(1, 6);
      // the camera: in front of the thela, a little to the left, so his face is in the light, the line of people coming up beside it
      this.shot({ p0: V(STALL.x - 1.55, 1.72, STALL.z - 1.6), p1: V(STALL.x - 1.2, 1.66, STALL.z - 1.2), l0: V(STALL.x + 0.5, 1.22, STALL.z + 0.1), l1: V(STALL.x + 0.35, 1.3, STALL.z + 0.4), dur: 16 });
      const meet = V(STALL.x + 0.12, 1.1, STALL.z + 0.08), tinAt = this.tin.position.clone().add(V(0, 0.16, 0));
      const arm = async (n, pos, from, to, ms) => { for (let i = 1; i <= 10; i++) { const w = from + (to - from) * i / 10; n.reach = { R: { pos, w, bend: 0.4 } }; await this.gwait(ms / 10); } if (to === 0) n.reach = null; };
      const note = (col) => { const g = new THREE.Group(); const b = box(0.13, 0.065, 0.004, mat(col, { roughness: 0.9 })); b.rotation.x = Math.PI / 2; g.add(b); return g; };
      const COLS = [0x6a9a6a, 0xc87aa0, 0x8ab0c8, 0xd4a85a, 0x9a7ac8];
      (async () => {
        await this.gwait(700);
        for (let k = 0; k < 3; k++) {
          const n = queue[k]; if (!this.castList) return;
          const nt = note(COLS[k]); NPC.hold(n, nt, "R");
          // a hand out across the counter... his hand meets it
          arm(n, meet, 0, 1, 600); await this.gwait(250); arm(R, meet.clone().add(V(0, 0, 0.06)), 0, 1, 500);
          await this.gwait(650);
          NPC.hold(R, nt, "R"); Sound.paper();                                      // (the note in his hand now)
          arm(n, meet, 1, 0, 500);
          await arm(R, tinAt, 1, 1, 450);                                           // into the tin
          nt.parent && nt.parent.remove(nt); Sound.coin();
          arm(R, tinAt, 1, 0, 450);
          // they step aside; the next one comes up
          n.noLook = true; NPC.walk(n, [[STALL.x + 1.15 + k * 0.6, STALL.z - 0.55 + k * 0.05]], () => { n.face = Math.atan2(look.x - n.p.root.position.x, look.z - n.p.root.position.z); });   // (aside, by the counter: away from the camera)
          const next = queue[k + 1];
          if (next) NPC.walk(next, [SPOT], () => { next.face = 0; });
          for (let q = k + 2; q < queue.length; q++) NPC.walk(queue[q], [LINE[q - k - 2]]);
          await this.gwait(1500);
        }
      })();
    }, H("Sach saamne aaya, toh gaon saath aaya. Sabne mil kar Raghu ka karza chuka diya.", "When the truth came out, the village came together. Everyone chipped in, and Raghu's loan was paid off."), 3500);
    this.tin.visible = false;
    fade.classList.remove("out");
    // and on the road where she died, a light
    World.setTimeOfDay(1.16); World.goTime(1.16);
    Sound.silent = false;
    this.streetLight.visible = true;
    this.streetLight.updateMatrixWorld(true);
    const BL = World.benchLight, lp = this.streetLight.localToWorld(V(-1.2, 4.3, 0));
    BL.position.copy(World.bench.worldToLocal(lp)); BL.color.set(0xffe2b0); BL.distance = 22; BL.decay = 1; BL.intensity = 3.2;
    World.tarp.tarp.visible = false; World.tarp.ropes.forEach((r) => (r.visible = false)); Chai.items.visible = true; Chai.lamp.visible = true; Chai.lightLamp(true); Chai.custBench.visible = true;
    const K = NAMES.kaki;
    const S = Chapter4.savitri; S.root.visible = true;
    const m = NPC.spawn("savitri", [[BENCH.x + 0.2, BENCH.z + 0.25]], { person: S });
    m.face = 0; m.p.root.rotation.y = 0; m.calm = true; m.noLook = false; m.lookAt = V(STALL.x, 1.6, STALL.z + 0.5);
    S.sit = true; S.sitDrop = 0.42;
    World.benchKulhad.visible = true;
    this.shot({ p0: V(STALL.x + 3.2, 1.7, 3.6), p1: V(STALL.x + 1.4, 1.6, 2.2), l0: V(STALL.x + 1.6, 2.6, -2.5), l1: V(BENCH.x + 0.2, 1.1, BENCH.z), dur: 12 });
    fade.classList.add("out");
    await this.gwait(3000);
    await this.sayA([[K, "Bees saal baad... aaj neend aayegi, Raghu.", "After twenty years... tonight I'll sleep, Raghu."],
                     [{ hi: "Maa", en: "Maa", ghost: true }, "Lalten ab bujha de, beta. Ab roshni hai.", "You can put the lantern out now, beta. There's light now."]], 2.6);
    Sound.warm(10);
    Chapter4.embers(m.p.root.position.clone());
    NPC.remove(m); S.root.visible = false;
    await this.gwait(1200);
    Chai.lightLamp(false); Sound.clink(0.2);
    await this.gwait(1800);
    // closer and closer to the board on the pole: "Savitri Devi Smriti Prakash"
    const bw = this.streetLight.localToWorld(V(0, 2.1, 0.1));
    this.shot({ p0: Player.camPos.clone(), p1: bw.clone().add(V(0.05, 0.02, 0.95)), l0: V(BENCH.x + 0.2, 1.0, BENCH.z), l1: bw, dur: 6 });
    await this.gwait(7500);
    fade.classList.remove("out"); await this.gwait(1500);
    this.endCard(3, H("Roshni", "Light"), H("Us mod pe ab kabhi andhera nahi hota.", "That bend in the road is never dark again."));
  },

  /* ---------- every frame ---------- */
  update(dt) {
    this.gt += dt;
    // the Sarpanch's torch: a spotlight from his hand, pointing where he faces
    if (this.sp && Truck.beamFree && this.step !== "ending") {
      const n = this.sp, h = this.torch.getWorldPosition(new THREE.Vector3());
      const yaw = n.p.root.rotation.y;
      Truck.beam.position.copy(h);
      Truck.beam.target.position.set(h.x + Math.sin(yaw) * 8, 0, h.z + Math.cos(yaw) * 8);
    }
    if (this.drive) { const D = this.drive; D.speed = Math.min(9, D.speed + dt * 3); D.g.position.x += D.speed * dt * Math.cos(D.g.rotation.y); rollJeep(D.g, D.speed * dt); }
    if (this.policeJeep && this.policeJeep.visible) flashPolice(this.policeJeep, this.gt);
    (this.riders || []).forEach((r) => {                     // ending 3: the people in the police jeep
      People.pose(r.p, dt);
      if (r.wheel) {
        const sw = r.jeep.userData.steering; r.jeep.updateMatrixWorld(true);
        People.reach(r.p, { L: { pos: sw.localToWorld(new THREE.Vector3(0, 0.02, -0.17)), w: 1 }, R: { pos: sw.localToWorld(new THREE.Vector3(0, 0.02, 0.17)), w: 1 } });
        r.p.grip.L = r.p.grip.R = 1;
      }
    });
    if (this.driver) {                                       // ending 2: the Sarpanch at the wheel, both hands on it
      const D = this.driver, J = D.jeep;
      People.pose(D.p, dt);
      const sw = J.userData.steering;
      J.updateMatrixWorld(true);
      People.reach(D.p, { L: { pos: sw.localToWorld(new THREE.Vector3(0, 0.02, -0.17)), w: 1 }, R: { pos: sw.localToWorld(new THREE.Vector3(0, 0.02, 0.17)), w: 1 } });
      D.p.grip.L = D.p.grip.R = 1;
    }
    if (!this.active) return;
    this.t += dt;
    const P = Player.pos;
    // the shawl over the lantern (right click held)
    const covered = !!((this.covering || this.forceCover) && Player.lantern && Player.lantern.l.visible);
    this.cover.visible = covered && Player.mode !== "shot";
    Player.lanternBase = covered ? 0.12 : 1.25;
    if (this.caughtT > 0) this.caughtT -= dt;

    if (this.step === "wait" && Chai.inStall && World.time > 1.13) {
      this.waitT += dt;
      if (this.waitT > 8 && !Game.thinking) this.sarpanchComes();
    }
    // following him: an uncovered lantern within 10 m, or getting too close, and he sees you
    if ((this.step === "follow" || this.step === "photo") && this.sp && !(this.caughtT > 0)) {
      const d = P.distanceTo(new THREE.Vector3(this.sp.p.root.position.x, 0, this.sp.p.root.position.z));
      if (this.step === "follow" && ((!covered && d < 10) || d < 2.2)) this.seen();
      else if (this.step === "follow" && this.digging && d < 15) this.hideScene();
    }
    if (this.digging && this.sp) {                           // digging: the arm goes up and down, earth flies
      this.digT = (this.digT || 0) + dt;
      this.sp.scold = Math.sin(this.digT * 3.4) > 0;
      if (Math.floor(this.digT / 0.9) !== Math.floor((this.digT - dt) / 0.9)) Sound.burst(300 + Math.random() * 200, 0.8, 0.1, 0.18, "lowpass");
    }
    // the chase: he comes after you (slower than Raghu runs)
    if (this.step === "run" && this.sp) {
      this.chaseT += dt;
      const n = this.sp;
      // (along the same trail, always well behind him)
      if (this.chaseT > 0) {
        const C = this.chase, back = C ? C.at(Math.max(0, this.ran - 7)) : null, q = n.p.root.position;
        if (back && this.ran > 7.5) { n.face = null; n.speed = THREE.MathUtils.clamp(3.6 + (Math.hypot(back.x - q.x, back.z - q.z) - 1) * 0.8, 0.6, 5); n.state = "walk"; n.path = [[back.x, back.z]]; n.onArrive = null; }
        else if (!back || Math.hypot(P.x - q.x, P.z - q.z) < 5) { n.path = []; n.state = "idle"; }
        else { n.face = null; n.speed = 2.4; n.state = "walk"; n.path = [[P.x, P.z]]; n.onArrive = null; }
      }
    }
    if (this.step === "home" && World.insideHouse(P.x, P.z)) this.go("door");
    if (this.step === "door" && !World.door.open && World.insideHouse(P.x, P.z)) this.develop();
  },
};

// a gym bag (duffel) full of money: navy with a red stripe, a zip along the top, two handles
function makeGymBag() {
  const g = new THREE.Group();
  const navy = mat(0x1f2a44, { roughness: 0.8 }), red = mat(0xb8302a, { roughness: 0.7 }), grey = mat(0xc8ccd0, { metalness: 0.5, roughness: 0.4 });
  const body = cyl(0.14, 0.14, 0.52, navy, 16); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.82); g.add(body);
  [-0.262, 0.262].forEach((x) => {                                    // end panels with a white logo circle
    const e = cyl(0.142, 0.142, 0.012, red, 16); e.rotation.z = Math.PI / 2; e.scale.set(1, 1, 0.82); e.position.x = x; g.add(e);
    const d = cyl(0.05, 0.05, 0.004, mat(0xeeeeee), 12); d.rotation.z = Math.PI / 2; d.position.x = x * 1.03; g.add(d);
  });
  const stripe = box(0.5, 0.03, 0.235, red); stripe.position.y = -0.02; stripe.scale.set(1, 1, 1); g.add(stripe);
  const zip = box(0.48, 0.012, 0.018, grey); zip.position.y = 0.137; g.add(zip);
  const pull = box(0.018, 0.035, 0.008, grey); pull.position.set(0.18, 0.13, 0.02); g.add(pull);
  [-0.09, 0.09].forEach((x) => {                                      // two handles meeting over the top
    const h = mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 14, Math.PI), mat(0x11151f), false);
    h.position.set(x, 0.135, 0); h.rotation.y = Math.PI / 2; g.add(h);
  });
  const wrap = box(0.06, 0.03, 0.03, mat(0x11151f)); wrap.position.set(0, 0.205, 0); g.add(wrap);
  // the zip is half open: bundles of notes peeking out
  [[-0.16, 0x9a9488, 0.2], [-0.06, 0xc58aa0, -0.15], [0.03, 0x9a9488, 0.1]].forEach(([x, c, r]) => {
    const n = box(0.11, 0.035, 0.055, mat(c, { roughness: 0.9 })); n.position.set(x, 0.14, 0); n.rotation.set(0.1, r, 0.15); g.add(n);
    const band = box(0.02, 0.037, 0.057, mat(0xe8dcc0)); band.position.copy(n.position); band.rotation.copy(n.rotation); g.add(band);
  });
  return g;
}
