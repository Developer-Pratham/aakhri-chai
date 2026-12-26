/* =========================================================
   AAKHRI CHAI - CHAPTER 1: "PEHLI RAAT" (THE FIRST NIGHT)
   Morning: last night's kulhad is still on the bench - empty.
   Day: a real day at the stall - 8 customers (some alone, some
        in pairs), each with a new piece of village gossip ("tea").
        The day's money is nothing next to the debt; Raghu
        decides to stay open at night, like Babuji did.
   Dusk: Kaki warns him: "Whoever comes... serve them chai.
        Don't ask questions."
   Night: silence. A woman in a red shawl walks out of Kaala Van.
        "Ek chai. Kam cheeni. Kulhad mein." She pays with two
        coins from 2006... and is gone.
   ========================================================= */
"use strict";

const Chapter1 = {
  active: false,
  step: "",
  t: 0,

  /* ---------- the second day: 8 customers, each with some new "tea" ----------
     (same format as Chapter 0's visits; the 4th item of a line is a bit of acting) */
  DAY: [
    { who: ["kamla"], time: 0.1, fromHome: true,
      intro: [["kamla", "Uth gaya? Raat theek se soya?", "Up already? Did you sleep alright?"],
              ["R", "Haan Kaki. Bas... bench pe ek kulhad pada tha. Khaali.", "Yes, Kaki. Just... there was a kulhad on the bench. Empty."],
              ["kamla", "...Kulhad?", "...A kulhad?", "lookBench"],
              ["kamla", "Koi raahgir hoga. Chal, chai pila. Bina cheeni.", "Some passer-by. Come on, make me a chai. No sugar.", "noBench"]],
      order: { count: 1, sugar: 0 },
      good: [["kamla", "Haan. Bilkul aisi hi.", "Yes. Just like that."]],
      bad: [["kamla", "Phir cheeni? Tu nahi sudhrega.", "Sugar again? You'll never learn."]],
      after: [],
      pay: 0 },
    { who: ["bhola"], time: 0.2,
      intro: [["bhola", "Ram Ram, Raghu bhaiya! Aaj doodh thoda kam hai.", "Ram Ram, Raghu bhaiya! A little less milk today."],
              ["bhola", "Meri Shyama subah se thanon ko haath nahi lagane de rahi. Raat bhar rambhaati rahi.", "My Shyama wouldn't let me near her this morning. She was lowing all night."],
              ["bhola", "Kehte hain jaanwar sab dekh lete hain... jo hum nahi dekh paate.", "They say animals see everything... the things we can't."],
              ["R", "Kya dekha hoga usne?", "What could she have seen?"],
              ["bhola", "Arre chhodo bhaiya! Main bhoot-vhoot se nahi darta.", "Oh, forget it, bhaiya! I'm not scared of ghosts and all that."],
              ["R", "Achha?", "Is that so?"],
              ["bhola", "Din mein toh bilkul nahi.", "Not in the daytime, anyway."],
              ["bhola", "Ek chai, zyada cheeni. Aur... likh lena.", "One chai, extra sugar. And... put it on my tab."]],
      order: { count: 1, sugar: 3 },
      good: [["bhola", "Bas! Ab din ban gaya.", "That's it! Now my day's made."]],
      bad: [["bhola", "Thodi phiki hai, bhaiya.", "It's a bit bland, bhaiya."]],
      after: [["bhola", "Kal se poore do litre. Pakka. Aur paise bhi. Pakka-pakka.", "Two full litres from tomorrow. Promise. And the money too. Promise-promise."]],
      pay: 0 },
    { who: ["ramdeen", "chhotu"], time: 0.3,
      intro: [["chhotu", "Bhaiya! Kal raat jungle se aawaaz aa rahi thi. Jaise koi gaana ga raha ho!", "Bhaiya! Last night there was a sound from the forest. Like someone singing!", "chhotuTells"],
              ["ramdeen", "Phir shuru ho gaya?", "Here we go again?", "scold"],
              ["chhotu", "Sach dadaji! Lori jaisa. Dheere dheere.", "It's true, Grandpa! Like a lullaby. Very soft.", "sorry"],
              ["R", "...Lori?", "...A lullaby?"],
              ["ramdeen", "Do chai, beta. Dono mein kam cheeni. Bachche ko zyada meetha nahi.", "Two chai, beta. Less sugar in both. Not too sweet for the boy.", "calm"]],
      order: { count: 2, sugar: 1 },
      good: [["ramdeen", "Haan... theek bani hai.", "Yes... that's good."]],
      bad: [["chhotu", "Bhaiya, ye toh ajeeb hai.", "Bhaiya, this tastes weird."]],
      after: [["ramdeen", "Raghu... ek baat kahun? Tere Babuji ne kabhi kisi se kaha nahi...", "Raghu... can I tell you something? Your Babuji never said it to anyone..."],
              ["ramdeen", "Par raat ko woh akele nahi baithte the.", "But he didn't sit alone at night."],
              ["R", "Matlab?", "Meaning?"],
              ["ramdeen", "...Ye lo, bees rupaye. Chal Chhotu.", "...Here, twenty rupees. Come on, Chhotu."]],
      pay: 20 },
    { who: ["dinesh"], time: 0.42, cycle: true,
      note: () => `<div class="bank">KAARYALAY GRAM PRADHAN · BHAIRAV SINGH</div>
        <div class="ttl">${L(H("Zameen ke liye prastaav", "An offer for the land"))}</div>
        <p>${L(H("Shri Raghu,", "Dear Raghu,"))}</p>
        <p>${L(H("Sadak kinare ki aapki zameen (khasra 112) ke liye ₹3,00,000 ka prastaav hai. Isse aapka bank ka karza bhi utar jayega.",
                 "We offer ₹3,00,000 for your roadside land (plot 112). It would also clear your bank loan."))}</p>
        <p>${L(H("Jawab teen din ke andar dein.", "Please reply within three days."))}</p>
        <div class="sign">— Bhairav Singh, Sarpanch</div>`,
      intro: [["dinesh", "Raghu ji, aaj phir ek chitthi.", "Raghu ji, another letter today."],
              ["dinesh", "Is baar bank se nahi... Sarpanch ji ke munshi ne di hai.", "Not from the bank this time... the Sarpanch's clerk gave it to me."]],
      afterLetter: [["R", "Teen lakh...? Karza bhi utar jayega, aur upar se paise bhi.", "Three lakh...? The debt gone, and money left over."],
                    ["dinesh", "Soch samajh ke, Raghu ji. Sarpanch ji ki nazar is zameen pe bahut saalon se hai.", "Think it over, Raghu ji. The Sarpanch has had his eye on this land for years."],
                    ["dinesh", "Babuji se bhi poochha tha. Babuji ne saaf mana kar diya tha.", "He asked Babuji too. Babuji flatly refused."],
                    ["R", "Kyun?", "Why?"],
                    ["dinesh", "Kehte the... 'is zameen pe kisi ka intezaar hai.' Ek chai, normal cheeni.", "He used to say... 'someone is waiting on this land.' One chai, normal sugar."]],
      order: { count: 1, sugar: 2 },
      good: [["dinesh", "Shukriya, Raghu ji.", "Thank you, Raghu ji."]],
      bad: [["dinesh", "Chalegi. Shukriya.", "It'll do. Thanks."]],
      after: [["dinesh", "Kal milte hain.", "See you tomorrow."]],
      pay: 10 },
    { who: ["phoolmati", "sunita"], time: 0.55, hold: { sunita: () => makeBooks() },
      intro: [["phoolmati", "Arre! Tu Raghu hai na? Babuji ka beta! Kitna bada ho gaya.", "Oh! You're Raghu, aren't you? Babuji's boy! Look how big you've grown."],
              ["R", "Haan... aur aap?", "Yes... and you are?"],
              ["phoolmati", "Main Phoolmati. Kaki bol mujhe. Ye meri beti Sunita. Gaon ke school mein padhati hai.", "I'm Phoolmati. Call me Kaki. This is my daughter, Sunita. She teaches at the village school."],
              ["sunita", "Namaste, Raghu ji.", "Namaste, Raghu ji."],
              ["phoolmati", "Do chai. Meri mein zyada cheeni...", "Two chai. Extra sugar in mine..."],
              ["sunita", "Amma, doctor ne mana kiya hai. Dono mein kam cheeni, Raghu ji.", "Amma, the doctor said no. Less sugar in both, Raghu ji.", "gossip"],
              ["phoolmati", "Hunh. Aaj kal ki betiyaan... maa ko hi daantti hain.", "Hmph. Daughters these days... scolding their own mothers.", "calmW"]],
      order: { count: 2, sugar: 1 },
      good: [["phoolmati", "Hmm. Theek hai. Babuji jaisi toh nahi, par theek hai.", "Hmm. It's fine. Not Babuji's, but fine."]],
      bad: [["phoolmati", "Ye chai hai ya kaadha?", "Is this chai or medicine?"]],
      after: [["sunita", "Achhi chai banate hain aap.", "You make good chai."],
              ["R", "Babuji jaisi nahi.", "Not like Babuji's."],
              ["sunita", "Babuji ki toh maine kabhi pi hi nahi. Toh mere liye yahi sabse achhi hai.", "I never had Babuji's. So for me, this is the best there is."]],          // (that's all: she smiles, and they go)
      pay: 20 },
    { who: ["jaggi"], time: 0.72, truck: true,
      intro: [["jaggi", "Raghu! Ek kadak chai, jaldi. Normal cheeni.", "Raghu! A strong chai, quick. Normal sugar."],
              ["jaggi", "Yaar, kal raat ek ajeeb baat hui.", "Man, something strange happened last night."],
              ["jaggi", "Teen baje is mod pe... headlight mein ek aurat dikhi. Laal shawl mein. Sadak ke beech.", "Three in the morning, at this bend... a woman in my headlights. In a red shawl. In the middle of the road."],
              ["jaggi", "Maine brake maara... aur woh wahan thi hi nahi.", "I slammed the brakes... and she wasn't there at all."],
              ["R", "...Laal shawl?", "...A red shawl?"],
              ["jaggi", "Neend ki kami hai shayad. Chal, chai bana.", "Lack of sleep, probably. Go on, make the chai."]],
      order: { count: 1, sugar: 2, kadak: true },
      good: [["jaggi", "Haan! Ab poori raat jaagta rahunga.", "Yes! Now I'll stay awake all night."]],
      bad: [["jaggi", "Chal, chalti hai.", "Eh, it'll do."]],
      after: [],
      pay: 10 },
  ],

  GHOST: Object.assign(H("Laal shawl wali", "Woman in the red shawl"), { ghost: true }),
  OBJ: {
    feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Pehle Gauri. Phir thela.", "Gauri first. Then the cart."),
    goOut: T_("Bahar jaao", "Go outside", "Thela lagane ka waqt ho gaya.", "Time to set up the cart."),
    bench: T_("Bench pe kulhad dekho", "Go and look at the kulhad on the bench", "Dekhta hoon.", "Let me take a look."),
    open: T_("Thela lagao", "Set up the cart", "Chalo, kaam pe.", "Right. To work."),
    takeStall: T_("Dukaan sambhalo", "Take your place at the stall", "Dekhte hain aaj kaun kaun aata hai.", "Let's see who comes today."),
    kakiDabba: T_("Kaki se dabba lo", "Take the tiffin from Kaki", "Kaki khaana laayi hai.", "Kaki's brought food."),
    lamp: T_("Lalten jalao", "Light the lantern", "Andhera ho gaya. Lalten jala deta hoon.", "It's dark. I'll light the lantern."),
    wait: T_("Raat ke grahak ka intezaar karo", "Wait for a night customer", "Dekhte hain... raat ko kaun aata hai.", "Let's see... who comes at night."),
    make: { task: H("Chai banao", "Make the chai") },
    coins: T_("Paise uthao", "Pick up the money", "Paise rakh ke gayi hai...", "She's left the money..."),
    close: T_("Dukaan band karo", "Close the stall", "Bas. Aaj ke liye bahut hua.", "That's enough for tonight."),
    takeLamp: T_("Lalten uthao", "Take the lantern", "Lalten le leta hoon.", "I'll take the lantern."),
    home: T_("Ghar jaao", "Go home", "Ghar chalta hoon. Jaldi.", "Home. Quickly."),
    door: T_("Darwaza band karo", "Close the door", "Darwaza band karta hoon.", "Shut the door."),
    lampTable: T_("Lalten mez pe rakho", "Put the lantern on the table", "Lalten mez pe rakh deta hoon.", "I'll put the lantern on the table."),
    mirror: T_("Sheeshe mein dekho", "Look in the mirror", "Ek baar sheeshe mein muh dekh leta hoon.", "Let me take one look at my face in the mirror."),
    sleep: T_("So jao", "Go to sleep", "Neend aayegi bhi...?", "Will I even sleep...?"),
    soon: { task: H("Adhyay 2: Niyam... jald aa raha hai", "Chapter 2: The Rules... coming soon") },
  },

  async load() {
    await ASSETS.loadCharacters(["savitri_ghost", "phoolmati", "sunita"]);
    const g = Ghost.dress(People.create("savitri_ghost"));
    g.root.visible = false;
    World.scene.add(g.root);
    this.ghostPerson = g;
    // the two new women: made now, hidden, so they can be prepared for drawing before they walk in
    ["phoolmati", "sunita"].forEach((n) => { const p = Chapter0.person(n); p.root.visible = false; World.scene.add(p.root); });
    Horror.prepare();                                  // (the mirror tonight)
    this.loaded = true;
  },
  go(step, quiet) {
    this.step = step; this.t = 0;
    const o = this.OBJ[step];
    if (o) Story.objective(o, quiet);
  },
  say(list, onDone) { Game.think(list.map(([who, hi, en]) => (who === "R" ? H(hi, en) : { who, text: H(hi, en) })), onDone); },

  /* ---------- start: the second morning ---------- */
  start() {
    Chapter0.active = false;
    this.active = true;
    Game.reach(1);
    Story.objective(null);
    World.setTimeOfDay(0.05); World.goTime(0.05);
    World.bed.userData.label = TXT.bed;
    World.lanternAtHome.visible = true; World.lanternAtHome.userData.flame.visible = false; World.tableLight.intensity = 0;
    Sound.resume();
    Cow.newDay();
    World.openDoorQuietly();                 // (horror: the door he shut last night is open)
    Player.wakeUp(() => this.say([["R", "Raat bhar ajeeb sapne aate rahe.", "Strange dreams all night."],
                                  ["R", "...Darwaza khula hai?", "...The door's open?"],
                                  ["R", "Raat ko toh band kiya tha. Pakka.", "I shut it last night. I'm sure I did."]], () => this.go("feed")));
    $("fade").classList.add("out");
    // the kulhad and the faint light from last night are still on the bench
    World.benchKulhad.visible = true;
    World.benchLight.intensity = 0;
    interact(World.benchKulhad, () => (this.step === "bench" ? H("Kulhad uthao", "Pick up the kulhad") : null), () => this.onBenchKulhad(), { range: 2.2 });
  },
  onCowFed() { this.go("goOut"); },
  onBenchKulhad() {
    if (this.step !== "bench") return;
    World.benchKulhad.visible = false;
    Sound.clink(0.3);
    this.step = "benchSeen";
    this.say([["R", "Khaali hai. Thele ka hi kulhad hai...", "It's empty. One of the cart's own kulhads..."],
              ["R", "Kisi ne poori chai pi hai.", "Someone drank the whole chai."],
              ["R", "Par kal raat toh maine khud dekha tha. Yahan koi nahi tha.", "But I checked here myself last night. Nobody was here."],
              ["R", "Chhotu sahi keh raha tha kya...?", "Was Chhotu right...?"], ["R", "...Nahi. Koi raahgir hoga.", "...No. Some passer-by."]],
      () => this.go("open"));
  },

  /* ---------- the thela ---------- */
  thelaLabel() {
    if (this.step === "open") return H("Thela lagao", "Set up the cart");
    if (this.step === "close") return Chai.T.closeUp;
    return Chai.ready ? Chai.T.take : TXT.thela;
  },
  onThela() {
    if (this.step === "open") { this.setup(); return; }
    if (this.step === "close") { this.closeStall(); return; }
    if (Chai.ready) Chai.enterStall();
  },
  // the second day, the setup is quick: one go
  setup() {
    Sound.wipe(); setTimeout(() => Sound.clink(0.5), 200);
    World.tarp.tarp.visible = false; World.tarp.ropes.forEach((r) => (r.visible = false));
    Chai.dustMesh.visible = false;
    Chai.items.visible = true;
    Chai.items.children.forEach((k) => (k.visible = !k.userData.story));      // (her coins stay hidden until she pays)
    if (Chapter0.dabba) Chapter0.dabba.visible = false;
    Chai.lamp.visible = true; Chai.lightLamp(false);
    World.lanternAtHome.visible = false;
    Chai.custBench.visible = true;
    Chai.ready = true;
    this.go("takeStall");
  },
  // behind the thela: the day's customers start coming
  onEnterStall() {
    if (this.step === "takeStall") {
      this.step = "day";
      this.money0 = Chapter0.money;
      Chapter0.startDay(this.DAY, () => this.dayEnd());
      return;
    }
    // a customer was waiting while Raghu was away
    if (this.step === "day" && Chapter0.waiting) { const v = Chapter0.waiting; Chapter0.waiting = null; Chapter0.beginTalk(v); }
  },
  // the last customer has gone: count the day's money
  dayEnd() {
    const earned = Chapter0.money - (this.money0 || 0);
    World.goTime(0.95, 0.008);
    Story.objective(null);
    this.say([["R", `Aaj ka hisaab... ₹${earned}.`, `Today's takings... ₹${earned}.`],
              ["R", "Karza ek lakh bees hazaar. Is raftaar se toh... saalon lagenge.", "The debt is one lakh twenty thousand. At this rate... it'll take years."],
              ["R", "Aur Sarpanch teen lakh de raha hai...", "And the Sarpanch is offering three lakh..."],
              ["R", "Babuji raat bhar thela kholte the. Shayad raat ko grahak zyada aate hain.", "Babuji kept the cart open all night. Maybe more customers come at night."],
              ["R", "Aaj raat... main bhi rukunga.", "Tonight... I'm staying too."]], () => this.kakiWarns());
  },

  /* ---------- dusk: Kaki comes with the tiffin, sits on the stall bench, feeds him, warns him ---------- */
  // a point on the customers' bench next to the thela: local x along the plank, local z in front (+) / behind (-)
  benchPoint(lx, lz) {
    const B = Chai.custBench, th = B.rotation.y;
    return { x: B.position.x + lx * Math.cos(th) + lz * Math.sin(th), z: B.position.z - lx * Math.sin(th) + lz * Math.cos(th) };
  },
  kakiWarns() {
    const K = NAMES.kaki;
    const front = this.benchPoint(0.35, 0.55), seat = this.benchPoint(0.35, -0.05);
    const n = NPC.spawn("kamla", [[-8.3, 8.2], [-13.6, 6.0], [front.x - 0.6, front.z + 0.6], [front.x, front.z]], { person: Story.kaki, speed: 1.6, stoop: 0.12 });
    this.kaki = n;
    NPC.hold(n, Chapter0.resetDabba(), "L");
    World.goTime(1.02, 0.006);
    NPC.walk(n, n.path, () => {
      // she sits down on the bench, the tiffin on her lap
      n.face = Chai.custBench.rotation.y;
      n.p.root.rotation.y = n.face;
      n.p.root.updateMatrixWorld(true);
      const hip = n.p.bones["upperleg01.L"].getWorldPosition(new THREE.Vector3()).y - n.p.root.position.y;
      this.sitDown = { n, t: 0, x0: front.x, z0: front.z, x1: seat.x, z1: seat.z, drop: Math.max(0.2, hip - (0.47 + 0.075)), rest: true };
      setTimeout(() => this.say([[K, "Raghu! Shaam ho gayi hai. Ghar chal.", "Raghu! It's evening. Come home."],
                                 [K, "Aur tune dopahar se kuch khaya bhi nahi. Ye le, tu kha le, phir chalte hain.", "And you haven't eaten since noon. Here, you eat, then we'll go."]],
        () => this.kakiOffersDabba(n)), 900);
    });
  },
  kakiOffersDabba(n) {
    this.go("kakiDabba");
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.7;
    n.p.root.add(hit);
    World.clickables.push(hit);
    interact(hit, H("Kaki se dabba lo", "Take the tiffin from Kaki"), () => {
      n.p.root.remove(hit);
      World.clickables.splice(World.clickables.indexOf(hit), 1);
      const d = Chapter0.dabba;
      n.held = n.held.filter((x) => x !== d);
      d.parent.remove(d);
      d.quaternion.identity(); d.scale.setScalar(1);
      d.position.set(-0.32, 0.93, -0.2);
      Chai.items.add(d);
      n.p.grip.L = 0;
      Sound.clink(0.4);
      // the same tiffin as on the first day: open it, eat; then Kaki has her say
      Chapter0.step = "lunch";
      Chapter0.fedLines = [["R", "Aah... ab jaan mein jaan aayi.", "Ahh... now I feel alive again."], ["R", "Shukriya, Kaki.", "Thank you, Kaki."]];
      Chapter0.onFed = () => this.kakiTalks(n);
      Story.objective(Chapter0.OBJ.lunch);
    }, { range: 3.4 });
  },
  kakiTalks(n) {
    const K = NAMES.kaki;
    this.say([[K, "Chal ab. Ghar chal.", "Come on now. Let's go home."],
              ["R", "Kaki, aap jao. Main thodi der aur dukaan khuli rakhunga. Paison ki zaroorat hai.", "Kaki, you go. I'll keep the stall open a little longer. I need the money."],
              [K, "...Babuji bhi yahi kehte the.", "...Babuji used to say that too."],
              [K, "Theek hai. Par ek baat sun.", "Alright. But listen to me."],
              [K, "Raat ko jo bhi aaye... use chai pila dena. Sawaal mat poochna.", "Whoever comes at night... serve them chai. Don't ask questions."],
              ["R", "Kaun aata hai raat ko, Kaki?", "Who comes at night, Kaki?"],
              [K, "...Main chalti hoon. Lalten bujhne mat dena.", "...I'm going. Don't let the lantern go out."]], () => {
      // she takes her empty tiffin, gets up and hurries home, looking back once at the forest
      const d = Chapter0.dabba; if (d.parent) d.parent.remove(d);
      Sound.clink(0.3);
      this.sitDown = null; n.p.sit = false; n.p.sitDrop = 0; n.p.lap = false; n.state = "idle";
      World.goTime(1.06, 0.006);
      n.lookAt = new THREE.Vector3(BENCH.x, 1, BENCH.z);
      setTimeout(() => (n.lookAt = null), 1800);
      n.speed = 1.9;
      NPC.walk(n, [[STALL.x - 2.6, STALL.z - 1.2], [-13.6, 6.0], ...World.kakiHomePath()], () => NPC.remove(n));
      setTimeout(() => this.go("lamp"), 1500);
    });
  },
  lampLabel() { return this.step === "lamp" ? Chai.T.lamp : this.step === "takeLamp" ? Chai.T.lampTake : null; },
  onLamp() {
    if (this.step === "lamp") {
      Chai.lightLamp(true); Sound.stove(true); setTimeout(() => Sound.stove(false), 400);
      World.goTime(1.16, 0.006);
      this.go("wait");
      this.waitT = 0;
    } else if (this.step === "takeLamp") {
      Chai.lamp.visible = false; Chai.lightLamp(false);
      Player.holdLantern(true);
      this.go("home");
    } else if (Chai.ready) Chai.enterStall();
  },

  /* ---------- night: she comes ---------- */
  arrive() {
    this.step = "coming";
    Sound.silent = true;                               // the crickets stop. Everything stops.
    this.say([["R", "...Achanak itna sannata kyun?", "...Why has it gone so quiet?"]]);
    Sound.dread(9);
    Chai.flicker = 2.5;
    this.appear();
  },
  // the lantern shivers, goes out for a moment... and when it comes back, she is standing by the bench across the road.
  // She just stands there. Then she walks.
  async appear() {
    const g = this.ghostPerson, LL = Chai.lampLight, dist = LL.distance;
    const S = { x: STALL.x, z: STALL.z - 1.6 };
    await Horror.gwait(2700);
    Chai.flicker = 0; Chai.lightLamp(false); Sound.burst(260, 1.2, 0.25, 0.2, "lowpass");
    await Horror.gwait(650);
    const n = NPC.spawn("savitri_ghost", [[BENCH.x + 0.95, BENCH.z + 0.7]], { person: g, speed: 0.55, walkRate: 4.6 });
    g.stride = 0.6; g.sit = false; g.sitDrop = 0;
    n.state = "idle"; n.face = 0; n.p.root.rotation.y = 0; n.lookDown = true; n.noLook = true;     // she never looks at you
    this.ghost = n;
    Film.rimUp = 0.8; LL.distance = 17; Chai.lightLamp(true); Chai.lampOver = 3.0; Sound.hit(1);
    await Horror.gwait(2600);
    Chai.lampOver = null; LL.distance = dist; Film.rimUp = 0; Chai.flicker = 1.0;
    NPC.walk(n, [[BENCH.x + 0.6, -3.0], [S.x + 0.6, 0.6], [S.x, S.z]], () => this.order());
  },
  order() {
    this.step = "order";
    const G = this.GHOST;
    this.say([[G, "Ek chai.", "One chai."], [G, "Kam cheeni.", "Less sugar."], [G, "Kulhad mein.", "In a kulhad."],
              ["R", "...Kaki ne bhi bilkul yahi kaha tha.", "...Kaki said exactly the same words."]], () => {
      this.go("make", true);
      Chai.startOrder({ count: 1, sugar: 1, name: H("???", "???"), onServed: (r) => this.served(r) });
    });
  },
  served(r) {
    this.step = "served";
    const G = this.GHOST, n = this.ghost;
    const lines = r.sugarOk ? [[G, "...", "..."]] : [[G, "...Babuji kabhi galti nahi karte the.", "...Babuji never got it wrong."]];
    NPC.giveKulhad(n);
    this.say(lines, () => {
      // two coins on the counter
      Sound.coin(); setTimeout(() => Sound.coin(), 250);
      this.coins.visible = true;
      // she takes her chai to the bench across the road and sits
      n.state = "walk";
      NPC.walk(n, [[STALL.x + 0.6, 0.6], [BENCH.x + 0.4, -3.6], [BENCH.x + 0.15, BENCH.z + 0.62]], () => {
        // she turns her back to the bench and sits down onto the seat (hips over the plank, not in the air)
        n.face = 0;
        n.p.root.updateMatrixWorld(true);
        const hip = n.p.bones["upperleg01.L"].getWorldPosition(new THREE.Vector3()).y - n.p.root.position.y;
        const seatTop = World.bench.position.y + 0.495;
        this.sitDown = { n, t: 0, z0: n.p.root.position.z, z1: BENCH.z - 0.04, drop: Math.max(0.2, hip - (seatTop + 0.075)) };
      });
      this.go("coins");
    });
  },
  coinsLabel() { return this.step === "coins" ? H("Sikke uthao", "Pick up the coins") : null; },
  onCoins() {
    if (this.step !== "coins") return;
    this.coins.visible = false;
    Sound.coin();
    this.step = "reading";
    // while you look at the coins, she disappears
    setTimeout(() => { if (this.ghost) { NPC.remove(this.ghost); this.ghost = null; } World.benchKulhad.visible = true; World.benchLight.intensity = 0.5; }, 600);
    Letter.bareNext = true;
    // (just the two coins, close up: whoever looks, sees the year on them)
    Letter.showHTML(`<div class="coins"><div class="coin"><b>₹1</b><i>2006</i></div><div class="coin c2"><b>₹1</b><i>2006</i></div></div>`, () => {
      this.say([["R", "Do rupaye?", "Two rupees?"]], () => {
        Chai.flicker = 2;
        Sound.whisper();
        this.say([["R", "Arrey... kahan gayi?", "Wait... where did she go?"]], () => this.go("close"));
      });
    });
  },

  /* ---------- the walk home ---------- */
  closeStall() {
    if (Chai.inStall) Chai.leaveStall();
    Sound.wipe(); Sound.clink(0.4);
    Chai.items.children.forEach((k) => { if (k !== Chai.lamp) k.visible = false; });
    World.tarp.tarp.visible = true; World.tarp.tarp.scale.setScalar(1); World.tarp.tarp.position.y = 1.15; World.tarp.tarp.rotation.z = 0;
    World.tarp.ropes.forEach((r) => (r.visible = true));
    Chai.custBench.visible = false;
    Chai.ready = false;
    this.go("takeLamp");
  },
  tableLabel() { return this.step === "lampTable" ? H("Lalten rakho", "Put the lantern down") : null; },
  onTable() {
    if (this.step !== "lampTable") return;
    Player.holdLantern(false);
    World.lanternAtHome.visible = true; World.lanternAtHome.userData.flame.visible = true;
    World.tableLight.intensity = 0.9;
    Sound.clink(0.3);
    // (horror) the next task sends him to the mirror over the matka. It only shows anything once he presses E on it.
    this.step = "lampDown";
    setTimeout(() => { if (this.step === "lampDown") this.go("mirror"); }, 900);
  },
  mirrorLabel() { return this.step === "mirror" ? H("Sheesha dekho", "Look in the mirror") : null; },
  onMirror() {
    if (this.step !== "mirror") return;
    this.step = "mirrorScene"; Story.objective(null); Game.clearThoughts();
    // at first only his own face. Then the lantern goes out... and when it comes back, she is behind him
    Horror.mirrorScene(() => { World.bed.userData.label = TXT.sleepBed; this.go("sleep"); });
  },
  sleepNight() {
    Player.cineHold();
    Sound.silent = false;
    World.bed.userData.label = TXT.bed;
    Player.holdLantern(false);
    $("fade").classList.remove("out");
    Story.objective(null);
    setTimeout(() => {
      World.benchKulhad.visible = false; World.benchLight.intensity = 0;          // (her empty kulhad was on the bench all evening)
      World.warmUp([Chapter1.ghostPerson.root]);
      Chapter.card(H("Adhyay 2", "Chapter 2"), H("Niyam", "The Rules"), () => Chapter2.start(), 4200);
    }, 1500);
  },

  /* ---------- every frame ---------- */
  update(dt) {
    if (this.sitDown) {          // easing back and down onto the bench over ~0.8 s
      const S = this.sitDown; S.t += dt;
      const k = Math.min(1, S.t / 0.8), e = k * k * (3 - 2 * k);
      const p = S.n.p;
      p.root.position.z = S.z0 + (S.z1 - S.z0) * e;
      if (S.x1 !== undefined) p.root.position.x = S.x0 + (S.x1 - S.x0) * e;
      p.sit = k > 0.15; p.sitDrop = S.drop * e;
      if (S.rest) p.lap = true;
      if (k >= 1) { S.n.state = S.rest ? "rest" : "sip"; this.sitDown = null; }
    }
    if (!this.active) return;
    this.t += dt;
    const P = Player.pos;
    // waiting at night: after a while (and only once it's really dark), she comes
    if (this.step === "wait" && Chai.inStall && World.time > 1.13) {
      this.waitT += dt;
      if (this.waitT > 14 && !Game.thinking && this.loaded) this.arrive();
    }
    // trying to look at her face: she lowers her head, the lantern trembles, a whisper
    if (this.ghost && (this.step === "order" || this.step === "make") && !this.faceWarned) {
      const head = this.ghost.p.bones.head.getWorldPosition(new THREE.Vector3());
      const to = head.sub(World.camera.position);
      if (to.length() < 3.5 && World.camera.getWorldDirection(new THREE.Vector3()).angleTo(to.normalize()) < 0.12) {
        this.faceT = (this.faceT || 0) + dt;
        if (this.faceT > 1.5) {                              // (her neck cracks: her head tips over, then further)
          this.faceWarned = true; Chai.flicker = 1.5; Sound.whisper(); Sound.crack(); this.tip = 0;
        }
      } else this.faceT = 0;
    }
    if (this.tip != null && this.ghost) {
      const T = (this.tip += dt), sm = THREE.MathUtils.smoothstep;
      if (T > 0.6 && !this.tip2) { this.tip2 = true; Sound.crack(); }
      this.ghost.p.look.roll = (0.34 * sm(T, 0, 0.1) + 0.16 * sm(T, 0.6, 0.7)) * (1 - sm(T, 4, 6));      // (and slowly back)
      if (T > 6) this.tip = null;
    }
    if (this.step === "goOut" && !World.insideHouse(P.x, P.z)) {
      const b = World.benchKulhad.getWorldPosition(new THREE.Vector3());
      const to = b.clone().sub(World.camera.position);
      const looking = to.length() < 22 && World.camera.getWorldDirection(new THREE.Vector3()).angleTo(to.normalize()) < 0.45;
      const near = Math.hypot(P.x - STALL.x, P.z - STALL.z) < 7;          // (if he walks to the cart without looking, he notices it anyway)
      if (looking || near) {
        this.step = "sawKulhad";
        this.say([["R", "Bench pe... kulhad?", "A kulhad... on the bench?"],
                  ["R", "Kal toh koi yahan nahi baitha. Ye yahan kaise?", "Nobody sat there yesterday. How did that get there?"]], () => this.go("bench"));
      }
    }
    if (this.step === "home" && World.insideHouse(P.x, P.z)) { this.go("door"); Sound.silent = false; }
    if (this.step === "door" && !World.door.open && World.insideHouse(P.x, P.z)) this.go("lampTable");
  },

  // her coins on the counter (built once)
  build() {
    const g = new THREE.Group();
    const m = mat(0xc8c2b4, { metalness: 0.6, roughness: 0.35, emissive: 0x5a4a28 });         // (a faint shine, so they're seen)
    [[0, 0], [0.05, 0.03]].forEach(([x, z]) => { const c = cyl(0.02, 0.02, 0.004, m, 16); c.position.set(x, 0.003, z); g.add(c); });
    // a soft glow ring under them and a small arrow bobbing above, so nobody misses them
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.085, 24), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0.55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(0.025, 0.006, 0.015); g.add(ring);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 10), new THREE.MeshBasicMaterial({ color: 0xffc46a }));
    arrow.rotation.x = Math.PI; arrow.position.set(0.025, 0.2, 0.015); g.add(arrow);
    arrow.onBeforeRender = () => {
      const t = performance.now() * 0.005;
      arrow.position.y = 0.19 + Math.sin(t) * 0.025; ring.material.opacity = 0.4 + Math.sin(t) * 0.2;
    };
    // a bigger, invisible box to click on (the coins themselves are tiny)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.26), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0.025, 0.06, 0.015); g.add(hit);
    g.position.set(0.25, 0.93, -0.28);
    g.visible = false; g.userData.story = true;
    Chai.items.add(g);
    interact(g, () => Chai.label("coins"), () => curChap().onCoins && curChap().onCoins(), { range: 2.6 });
    this.coins = g;
  },
};

// Sunita's school books: two exercise books and a register, held against her side
function makeBooks() {
  const outer = new THREE.Group();            // (the hand keeps this one level; the books inside stand on edge)
  const g = new THREE.Group(); outer.add(g);
  [[0x2f5a8a, 0.0], [0xb0442a, 0.026], [0xe8e0c8, 0.05]].forEach(([c, y], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.024, 0.27), mat(c));
    b.position.set(0, y, 0); b.rotation.y = (i - 1) * 0.06; g.add(b);
  });
  g.rotation.z = Math.PI / 2;                  // held upright, flat against the hip
  g.position.set(0.02, -0.06, 0);
  return outer;
}
