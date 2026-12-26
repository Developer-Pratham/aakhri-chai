/* =========================================================
   AAKHRI CHAI - CHAPTER 0: "PEHLA DIN" (THE FIRST DAY)
   Morning: open Babuji's thela (tarp, dust, set up).
   Day: serve the people of the village, one by one. The day
   moves on with every customer (there's no clock).
   Night: light the lantern, close up, walk home in the dark...
   and something is waiting on the bench across the road.

   Each visit is data: who comes, what they say, what they order.
   ========================================================= */
"use strict";

const Chapter0 = {
  active: false,
  step: "",
  money: 0,
  visit: -1,
  people: {},
  visits: null,          // the customers of the day being played (Chapter 0's VISITS, or another chapter's list)
  onDayEnd: null,

  // another chapter runs a day at the stall with its own list of customers
  startDay(list, onDayEnd) {
    this.visits = list;
    this.visit = -1;
    this.onDayEnd = onDayEnd;
    this.waiting = null;
    Story.objective(this.OBJ.wait, true);
    this.nextVisit(1.5);
  },

  /* ---------- the visitors of the first day ---------- */
  // order: count = how many chai, sugar = spoons (0 none, 1 less, 2 normal, 3 extra), kadak = boil it longer
  VISITS: [
    { who: ["jaggi"], time: 0.1, truck: true,
      intro: [["jaggi", "Arre! Babuji ka thela khul gaya? Tu kaun hai?", "Hey! Babuji's cart is open? Who are you?"],
              ["R", "Raghu. Unka beta.", "Raghu. His son."],
              ["jaggi", "Accha... Main Jaggi. Roz isi raste se truck le jaata hoon.", "I see... I'm Jaggi. I drive my truck down this road every day."],
              ["jaggi", "Ek kadak chai bana de, cheeni normal. Raat bhar gaadi chalayi hai.", "Make me a strong chai, normal sugar. I've been driving all night."]],
      order: { count: 1, sugar: 2, kadak: true },
      good: [["jaggi", "Haan... kadak hai. Babuji jaisi toh nahi, par chalegi.", "Yeah... that's strong. Not quite Babuji's, but it'll do."]],
      bad: [["jaggi", "Hmm... thodi gadbad hai. Seekh jayega.", "Hmm... something's a bit off. You'll learn."]],
      after: [["jaggi", "Ye le, das rupaye. Kal phir aaunga.", "Here, ten rupees. I'll come again tomorrow."]],
      pay: 10 },
    { who: ["bhola"], time: 0.18,
      intro: [["bhola", "Raghu bhaiya! Main Bhola, doodh wala. Babuji roz do litre lete the.", "Raghu bhaiya! I'm Bhola, the milkman. Babuji took two litres every day."],
              ["bhola", "Ye lo, aaj ka doodh. Paise mahine ke aakhir mein.", "Here's today's milk. Pay me at the end of the month."],
              ["bhola", "Aur ek chai mujhe bhi. Zyada cheeni, bhaiya.", "And a chai for me too. Extra sugar, bhaiya."]],
      order: { count: 1, sugar: 3 },
      good: [["bhola", "Waah! Mithaas toh ekdum Babuji wali.", "Wow! Sweet, just like Babuji's."]],
      bad: [["bhola", "Thodi aur cheeni honi chahiye thi...", "Could've used a little more sugar..."]],
      after: [["bhola", "Aur chai ke paise... woh bhi mahine ke aakhir mein. Babuji ke saath bhi aisa hi chalta tha.", "And the chai money... that's end of the month too. That's how it always went with Babuji."],
              ["R", "...Babuji ne kabhi bataya nahi.", "...Babuji never told me."],
              ["bhola", "Babuji bade dil wale the, bhaiya. Aap bhi ho. Chehre se dikhta hai.", "Babuji had a big heart, bhaiya. So do you. It shows on your face."]],
      pay: 0 },          // (Bhola never pays - "likh lo" - until the last day)
    { who: ["ramdeen", "chhotu"], time: 0.27,
      intro: [["ramdeen", "Ram Ram, beta. Main Ramdeen. Ye mera pota, Chhotu.", "Ram Ram, beta. I'm Ramdeen. This is my grandson, Chhotu.", "introChhotu"],
              ["chhotu", "Raghu bhaiya, do chai! Ek meri, ek dadaji ki.", "Raghu bhaiya, two chai! One for me, one for Grandpa.", "calm"],
              ["ramdeen", "Dono mein normal cheeni.", "Normal sugar in both."]],
      order: { count: 2, sugar: 2 },
      good: [["chhotu", "Mast hai!", "It's awesome!"]],
      bad: [["chhotu", "Bhaiya, ye kaisi chai hai?", "Bhaiya, what kind of chai is this?"]],
      after: [["chhotu", "Bhaiya, pata hai? Raat ko us bench pe ek aunty baith ke chai peeti hai.", "Bhaiya, you know what? At night an aunty sits on that bench and drinks chai.", "chhotuTells"],
              ["ramdeen", "Chup! Kitni baar kaha hai... aisi baatein nahi karte.", "Quiet! How many times have I told you... we don't talk like that.", "scold"],
              ["chhotu", "...Sorry, dadaji.", "...Sorry, Grandpa.", "sorry"],
              ["ramdeen", "Bachcha hai, beta. Dhyaan mat dena. Ye lo, bees rupaye.", "He's just a kid, beta. Don't mind him. Here, twenty rupees.", "calm"]],
      pay: 20 },
    { who: ["kamla"], time: 0.42, fromHome: true, dabba: true,
      offer: [["kamla", "Tune subah se kuch khaya nahi hai na? Ye le.", "You haven't eaten anything since morning, have you? Here."]],
      intro: [["R", "Kaki, aap kyun...", "Kaki, you didn't have to..."],
              ["kamla", "Chup kar. Aur meri chai bina cheeni ke. Sugar hai mujhe.", "Hush. And my chai with no sugar. I'm diabetic."]],
      order: { count: 1, sugar: 0 },
      good: [["kamla", "Achhi bani hai. Babuji ki yaad aa gayi.", "It's good. It reminds me of Babuji."]],
      bad: [["kamla", "Cheeni daal di na? Koi baat nahi, aaj pee leti hoon.", "You put sugar in, didn't you? Never mind, I'll drink it today."]],
      after: [["kamla", "Ye le paise.", "Here's the money."],
              ["R", "Arrey Kaki, iski kya zaroorat?", "Oh Kaki, what's this for?"],
              ["kamla", "Pehla din hai na. Rakh le.", "It's your first day, isn't it? Keep it."]],
      pay: 10 },
    { who: ["dinesh"], time: 0.55, letter: true, cycle: true,
      intro: [["dinesh", "Raghu ji? Main Dinesh, daakiya. Babuji ke naam ek chitthi hai.", "Raghu ji? I'm Dinesh, the postman. There's a letter in Babuji's name."],
              ["dinesh", "Bank se aayi hai. Maaf karna... achhi khabar nahi lagti.", "It's from the bank. I'm sorry... it doesn't look like good news."]],
      afterLetter: [["R", "Ek lakh bees hazaar...", "One lakh twenty thousand..."],
                    ["R", "Babuji ne kabhi bataya kyun nahi?", "Why didn't Babuji ever tell me?"],
                    ["dinesh", "Ek chai pila do, Raghu ji. Normal cheeni.", "Make me a chai, Raghu ji. Normal sugar."]],
      order: { count: 1, sugar: 2 },
      good: [["dinesh", "Shukriya. Himmat rakhna.", "Thank you. Stay strong."]],
      bad: [["dinesh", "Theek hai... chal jayegi. Himmat rakhna.", "It's alright... it'll do. Stay strong."]],
      after: [],
      pay: 10 },
    { who: ["sarpanch"], time: 0.72,
      intro: [["sarpanch", "Raghu! Bada afsos hua Babuji ka. Bhala aadmi tha.", "Raghu! I'm so sorry about Babuji. He was a good man."],
              ["R", "Namaste, Sarpanch ji.", "Namaste, Sarpanch ji."],
              ["sarpanch", "Ek chai. Meethi. Zyada meethi.", "One chai. Sweet. Very sweet."]],
      order: { count: 1, sugar: 3 },
      good: [["sarpanch", "Hmm. Achhi hai.", "Hmm. Not bad."]],
      bad: [["sarpanch", "Hmm. Baap jaisa haath nahi hai.", "Hmm. You don't have your father's hand."]],
      after: [["sarpanch", "Ye rakh, paanch sau. Chhutta mat dena.", "Keep this, five hundred. No change."],
              ["R", "Arrey, iski kya zaroorat thi?", "Oh, there was no need for this."],
              ["sarpanch", "Rakh le. Sarpanch hoon... gaon ka khayal rakhna mera kaam hai.", "Keep it. I'm the Sarpanch... looking after the village is my job."],
              ["sarpanch", "Suna hai bank ka notice aaya hai? ...Gaon mein baatein jaldi failti hain.", "I hear a bank notice came? ...News travels fast in a village."],
              ["sarpanch", "Ye zameen mujhe de de. Achha daam dunga. Karza bhi utar jayega.", "Sell this land to me. I'll pay well. Your debt will be gone too."],
              ["R", "...Sochunga.", "...I'll think about it."],
              ["sarpanch", "Sochna. Par zyada der mat lagana.", "Think. But don't take too long."],
              ["sarpanch", "Aur haan, raat ko thela band rakhna. Is sadak pe andhere mein haadse ho jaate hain.", "And yes, keep the cart shut at night. Accidents happen on this road in the dark."]],
      pay: 500 },
    { who: ["jaggi"], time: 0.95, truck: true, last: true, fromRight: true,
      intro: [["jaggi", "Raghu! Nikal raha hoon, raat ki trip hai. Ek chai jaldi se.", "Raghu! I'm heading out, night trip. One chai, quick."]],
      order: { count: 1, sugar: 2 },
      good: [["jaggi", "Haan, ab baat bani.", "Now that's more like it."]],
      bad: [["jaggi", "Chal, chalti hai.", "Eh, it'll do."]],
      after: [["jaggi", "Ye sadak raat ko bilkul andhi ho jaati hai. Tu jaldi ghar chala jaana.", "This road goes completely blind at night. You head home early."],
              ["jaggi", "Kal milte hain!", "See you tomorrow!"]],
      pay: 10 },
  ],
  NAMES: {
    phoolmati: H("Phoolmati Kaki", "Phoolmati Kaki"), sunita: H("Sunita", "Sunita"),
    jaggi: H("Jaggi", "Jaggi"), bhola: H("Bhola", "Bhola"), ramdeen: H("Ramdeen", "Ramdeen"), chhotu: H("Chhotu", "Chhotu"),
    kamla: NAMES.kaki, dinesh: H("Dinesh", "Dinesh"), sarpanch: H("Sarpanch", "Sarpanch"),
  },
  OBJ: {
    goStall: T_("Thele pe jaao", "Go to the cart", "Chalo... thela kholta hoon.", "Right... time to open the cart."),
    tarp: T_("Thele se tirpaal hatao", "Take the tarp off the cart", "Pehle ye tirpaal hatata hoon.", "First, this tarp comes off."),
    clean: T_("Thela saaf karo", "Clean the cart", "Kitni dhool hai... saaf karna padega.", "So much dust... I'll have to clean it."),
    setup: T_("Saaman lagao", "Set out the things", "Ab Babuji ka saaman laga deta hoon.", "Now I'll set out Babuji's things."),
    takeStall: T_("Dukaan sambhalo", "Take your place at the stall", "Chalo, dukaan sambhalta hoon.", "Right, let me take my place."),
    wait: T_("Grahak ka intezaar karo", "Wait for a customer", "Dekhte hain kaun aata hai.", "Let's see who comes."),
    customer: T_("Thele pe grahak aaya hai", "A customer is at the cart", "Koi aaya hai. Thele pe chalta hoon.", "Someone's here. Back to the cart."),
    make: (name) => ({ task: H(`${L(name)} ke liye chai banao`, `Make chai for ${L(name)}`) }),
    lamp: T_("Lalten jalao", "Light the lantern", "Lalten jala deta hoon. Babuji bhi jalate the.", "I'll light the lantern. Babuji always did."),
    close: T_("Dukaan band karo", "Close the stall", "Bas, aaj ke liye itna. Dukaan band karta hoon.", "That's enough for today. Time to close up."),
    takeLamp: T_("Lalten uthao", "Take the lantern", "Lalten le leta hoon. Raasta dikhega.", "I'll take the lantern. I'll need the light."),
    home: T_("Lalten lekar ghar jaao", "Take the lantern and go home", "Ghar chalta hoon.", "Let's go home."),
    feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Pehle Gauri. Phir thela.", "Gauri first. Then the cart."),
    door: T_("Darwaza band karo", "Close the door", "Darwaza band kar deta hoon.", "I'll shut the door."),
    takeDabbaBack: T_("Kaki ka dabba uthao", "Pick up Kaki's tiffin", "Khaali dabba lauta deta hoon.", "I'll return the empty tiffin."),
    returnDabba: T_("Kaki ko dabba lautao", "Return the tiffin to Kaki", "Kaki ka ghar bagal mein hai. Gali ke us paar.", "Kaki's house is next door. Across the lane."),
    backToThela: T_("Thele pe wapas jaao", "Go back to the cart", "Lalten jalani hai.", "I have to light the lantern."),
    inspectBench: T_("Bench dekho", "Check the bench", "Aaj Chhotu kya bol raha tha is bench ke baare mein? Dekhta hoon.", "What was Chhotu saying about this bench today? Let me look."),
    takeDabba: T_("Kaki se khaana lo", "Take the food from Kaki", "Kaki kuch laayi hai.", "Kaki's brought something."),
    lunch: T_("Khaana khao", "Eat your lunch", "Pehle khaana kha leta hoon.", "Let me eat first."),
    eat: T_("Khaana khao", "Eat your lunch", "Garam hai abhi.", "Still warm."),
    lampTable: T_("Lalten mez pe rakho", "Put the lantern on the table", "Lalten mez pe rakh deta hoon.", "I'll put the lantern on the table."),
    sleep: T_("So jao", "Go to sleep", "Bas... ab sota hoon.", "That's it... time to sleep."),
    soon: { task: H("Adhyay 1 jald aa raha hai...", "Chapter 1 is coming soon...") },
  },

  /* ---------- loading the villagers (in the background) ---------- */
  async load() {
    await ASSETS.loadCharacters(["jaggi", "bhola", "ramdeen", "chhotu", "dinesh", "sarpanch"]);
    this.dabba = makeTiffin();
    ["jaggi", "bhola", "ramdeen", "chhotu", "dinesh", "sarpanch"].forEach((n) => {
      const p = this.person(n); p.root.visible = false; World.scene.add(p.root);
    });
    this.loaded = true;
  },
  person(name) {
    if (name === "kamla") return Story.kaki;
    if (!this.people[name]) {
      this.people[name] = People.create(name);
      if (name === "phoolmati" || name === "sunita") this.people[name].stride = 0.72;      // small steps in a saree
    }
    return this.people[name];
  },
  line([who, hi, en, act]) {
    const l = who === "R" ? { who: NAMES.raghu, text: H(hi, en) } : { who: this.NAMES[who], text: H(hi, en) };
    if (act) l.onShow = () => this.act(act);
    return l;
  },
  // small bits of acting during a conversation (who looks at whom, a scolding)
  act(name) {
    const v = this.visits[this.visit];
    if (!v || !v.npcs) return;
    const N = (who) => v.npcs.find((n) => n.name === who);
    if (name === "lookBench") { v.npcs[0].lookAt = new THREE.Vector3(BENCH.x, 1.0, BENCH.z); return; }   // a glance across the road
    if (name === "noBench") { v.npcs[0].lookAt = null; return; }
    const pm = N("phoolmati"), su = N("sunita");
    if (pm && su) {
      if (name === "gossip") { pm.lookAt = null; su.lookAt = pm; }                 // the daughter watches her mother start talking
      if (name === "hush") { su.lookAt = pm; pm.lookAt = su; su.scold = false; }    // Sunita stops her; they look at each other
      if (name === "calmW") { pm.lookAt = null; su.lookAt = null; }
      if (name === "pmLeaves") {                // the mother goes on ahead; the daughter stays to talk
        v.npcs = v.npcs.filter((n) => n !== pm);
        pm.state = "walk"; pm.lookAt = null; pm.face = null;
        NPC.walk(pm, [[pm.p.root.position.x, 1.6], [STALL.x - 16, 1.6]], () => NPC.remove(pm));
        su.lookAt = null;
      }
      return;
    }
    const rd = N("ramdeen"), ch = N("chhotu");
    if (!rd || !ch) return;
    if (name === "introChhotu") { rd.lookAt = ch; ch.lookAt = null; }
    if (name === "chhotuTells") { rd.lookAt = ch; ch.lookAt = null; }
    if (name === "scold") {                     // Ramdeen turns to the boy and wags his finger at him
      rd.face = Math.atan2(ch.p.root.position.x - rd.p.root.position.x, ch.p.root.position.z - rd.p.root.position.z);
      rd.lookAt = ch; rd.scold = true;
      ch.lookAt = rd; ch.lookDown = true;
    }
    if (name === "sorry") { rd.scold = false; ch.lookDown = true; ch.lookAt = null; }
    if (name === "calm") { rd.face = 0; rd.scold = false; rd.lookAt = null; ch.lookDown = false; ch.lookAt = null; }
  },
  say(list, onDone) { Game.think(list.map((l) => this.line(l)), onDone); },

  /* ---------- going to sleep -> the first morning ---------- */
  sleepIntoDay() {
    Game.clearThoughts();
    Player.cineHold();
    Story.go("ch0", null);
    Story.objective(null);
    $("fade").classList.remove("out");
    Sound.pause();
    setTimeout(() => {
      // the screen is black now: a good moment to prepare the villagers for drawing (no stutter later)
      if (this.loaded) World.warmUp(Object.values(this.people).map((p) => p.root));
      Chapter.card(H("Adhyay 0", "Chapter 0"), H("Pehla Din", "The First Day"), () => {
        World.setTimeOfDay(0.03);
        World.goTime(0.03);
        if (World.door.open) World.toggleDoor();
        World.lanternAtHome.visible = false;            // Raghu takes Babuji's lantern to the stall
        World.bed.userData.label = TXT.bed;
        if (Player.mode === "sit") Player.stand();
        Sound.resume();
        Player.wakeUp(() => this.start());               // wake up in bed, sit up, stand
        $("fade").classList.add("out");
      });
    }, 1800);
  },

  start() {
    this.active = true;
    Game.reach(0);
    $("money").classList.add("show");
    this.updateMoney();
    this.step = "morning";
    Cow.newDay();
    setTimeout(() => this.say([["R", "Subah ho gayi.", "It's morning."], ["R", "Babuji is waqt tak thela laga chuke hote.", "By now Babuji would have opened the cart."]],
      () => this.go("feed")), 3600);
  },
  onCowFed() { this.say([["R", "Ab thela.", "Now the cart."]], () => this.go("goStall")); },
  go(step, quiet) {
    this.step = step;
    this.stepT = 0;
    const o = this.OBJ[step];
    if (o && typeof o !== "function") Story.objective(o, quiet);
  },

  /* ---------- the thela before the stall is ready ---------- */
  thelaLabel() {
    if (!this.active) return TXT.thela;
    if (this.step === "tarp") return Chai.T.tarp;
    if (this.step === "clean") return Chai.T.clean;
    if (this.step === "setup") return Chai.T.setup;
    if (this.step === "close") return Chai.T.closeUp;
    return Chai.ready ? Chai.T.take : TXT.thela;
  },
  onThela() {
    switch (this.step) {
      case "morning": case "goStall": case "tarp":
        this.go("tarp");
        this.removeTarp();
        return;
      case "clean": {
        Chai.dust = Math.max(0, Chai.dust - 0.25);
        Chai.dustMesh.material.opacity = Chai.dust;
        Sound.wipe();
        if (Chai.dust <= 0.01) {
          Chai.dustMesh.visible = false;
          this.go("setup");
        }
        return;
      }
      case "setup": {
        Chai.setupStep++;
        Sound.clink(0.5);
        const kids = Chai.items.children.filter((k) => !k.userData.story);   // (not her coins / Kaki's tiffin)
        // things appear in three goes: stove + pot, dabbas + milk, kulhads + lantern pole
        const groups = [[Chai.stove], [Chai.patti, Chai.cheeni, Chai.milkCan], null];
        Chai.items.visible = true;
        kids.forEach((k) => { if (k.userData.shown === undefined) k.visible = false; });
        (groups[Chai.setupStep - 1] || kids).forEach((k) => { k.visible = true; k.userData.shown = true; });
        if (Chai.setupStep >= 3) {
          kids.forEach((k) => { k.visible = true; });
          Chai.lightLamp(false);
          Chai.custBench.visible = true;
          Chai.ready = true;
          this.say([["R", "Sab waise hi... jaise Babuji rakhte the.", "Everything just like... how Babuji kept it."]], () => this.go("takeStall"));
        }
        return;
      }
      case "close":
        this.closeStall();
        return;
      default:
        if (Chai.ready) Chai.enterStall();
        else Game.think([TXT.thela]);
    }
  },
  removeTarp() {
    const t = World.tarp;
    Sound.wipe(); setTimeout(() => Sound.wipe(), 250);
    let k = 0;
    const tick = () => {
      k += 0.05;
      t.tarp.position.y = 1.15 + k * 0.4; t.tarp.rotation.z = k * 0.6; t.tarp.scale.setScalar(Math.max(0.01, 1 - k));
      if (k < 1) requestAnimationFrame(tick);
      else {
        t.tarp.visible = false; t.ropes.forEach((r) => (r.visible = false));
        Chai.dustMesh.visible = true;
        this.go("clean");
      }
    };
    tick();
  },

  /* ---------- the day: customers ---------- */
  onEnterStall() {
    if (this.step === "takeStall") {
      this.go("wait");
      this.nextVisit(1.5);
    }
    // a customer was waiting while Raghu was away
    if (this.waiting) { const v = this.waiting; this.waiting = null; this.beginTalk(v); }
  },
  nextVisit(delay) {
    this.visit++;
    const v = this.visits[this.visit];
    if (!v) {                                  // nobody left today: the chapter takes over (Chapter 1's evening)
      if (this.onDayEnd) { const f = this.onDayEnd; this.onDayEnd = null; setTimeout(f, delay * 1000); }
      return;
    }
    // the sky moves towards this visitor's time of day slowly, over about the length of a visit (~45 s),
    // so morning -> afternoon -> evening flows across the whole day instead of jumping
    World.goTime(v.time, Math.max(0.0008, Math.abs(v.time - World.time) / 45));
    setTimeout(() => this.arrive(v), delay * 1000);
  },
  arrive(v) {
    if (!this.loaded) { setTimeout(() => this.arrive(v), 1000); return; }
    const S = { x: STALL.x, z: STALL.z - 1.6 };          // where customers stand, facing the thela
    v.npcs = [];
    const done = () => { if (v.npcs.every((n) => n.state === "idle" && !n.bike)) this.atStall(v); };
    const SPEED = { chhotu: 1.25, kamla: 1.55, jaggi: 1.6, phoolmati: 1.0, sunita: 1.05 }, STOOP = { ramdeen: 0.12, kamla: 0.12, phoolmati: 0.1 };
    const opts = (name) => ({ person: this.person(name), speed: SPEED[name] || 1.05, stoop: STOOP[name] || 0, onArrive: done });
    // Two people walk together: the first a little ahead on the side nearer the cart, the second just behind
    // and to one side (never in the same line), at the same pace. The one in front takes the far place at the
    // counter, so their paths never cross.
    const pace = Math.min(...v.who.map((n) => SPEED[n] || 1.05));
    const walkIn = (startX, startZ) => v.who.forEach((name, i) => {
      const pair = v.who.length > 1;
      const dir = startX < S.x ? 1 : -1;                            // which way along the road they walk
      const slot = pair ? S.x + (i === 0 ? dir : -dir) * 0.55 : S.x;
      const lane = startZ + 0.8 - i * 0.7;                           // the second one walks 0.7 m to the side...
      const back = i * 0.8;                                         // ...and 0.8 m behind
      const path = v.fromHome
        ? [[-8.3, 8.2], [-13.6, 6.0], [S.x - 1.8, S.z + 0.2], [S.x, S.z]]
        : [[startX - dir * back, lane], [slot - dir * 1.3, lane], [slot, S.z]];
      const o = opts(name);
      if (pair) o.speed = pace;
      const n = NPC.spawn(name, path, o);
      n.face = 0;      // face the thela (+z)
      v.npcs.push(n);
      if (v.dabba && name === "kamla") NPC.hold(n, this.dabba, "L");
      if (v.hold && v.hold[name]) NPC.hold(n, v.hold[name](), "L");        // (e.g. Sunita's school books)
    });
    if (v.truck) {
      // Jaggi's truck pulls up; the cab door opens and he climbs down
      Truck.g.visible = true;
      if (v.fromRight) Truck.setLane(1.4, -1); else Truck.setLane(-1.4, 1);
      Truck.headlights(World.time > 0.85);
      Truck.driveTo(v.fromRight ? 60 : -62, v.fromRight ? -3.2 : -20.5, () => {     // (starts closer, parks nearer: he arrives in half the time)
        Truck.setDoor(true);
        const D = Truck.doorSpot();
        const walkTo = v.fromRight ? [[D.x - 3.6, D.z], [D.x - 3.6, 2.4], [S.x + 1.2, 2.2], [S.x, S.z]] : [[D.x + 0.6, 1.2], [S.x - 1.2, 1.6], [S.x, S.z]];
        const n = NPC.spawn("jaggi", [[D.x, D.z], ...walkTo], opts("jaggi"));
        n.face = 0; v.npcs.push(n);
        n.p.root.rotation.y = Truck.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        const path = n.path; n.path = [];
        NPC.climb(n, Truck.cabSpot(), { x: D.x, y: World.groundY(D.x, D.z), z: D.z }, 0.7, () => {
          setTimeout(() => Truck.setDoor(false), 200);
          NPC.walk(n, path, done);
        });
      });
    } else if (v.cycle) {
      // Dinesh comes riding his cycle, gets off and parks it, then walks to the thela
      const n = NPC.spawn("dinesh", [[STALL.x + 11, 1.0]], { ...opts("dinesh"), speed: 1.5 });
      n.face = 0; v.npcs.push(n);
      Cycle.g.position.set(STALL.x + 11, 0, 1.0); Cycle.g.rotation.y = -Math.PI / 2;
      Cycle.mount(n, [[STALL.x + 2.8, 1.2]], () => {
        Cycle.dismount(n);
        NPC.walk(n, [[S.x + 0.5, S.z + 0.1], [S.x, S.z]], done);
      });
    } else {
      walkIn(this.visit % 2 ? STALL.x + 13 : STALL.x - 13, 1.2);
    }
  },
  atStall(v) {
    if (v.arrived) return;
    v.arrived = true;
    if (v.dabba) { this.kakiHandsDabba(v); return; }
    if (Chai.inStall) this.beginTalk(v);
    else { this.waiting = v; Story.objective(this.OBJ.customer); Sound.clink(0.3); }
  },
  beginTalk(v) {
    Story.objective(this.OBJ.make(this.NAMES[v.who[0]]), true);
    this.say(v.intro, () => {
      if (v.letter) { Letter.show(() => this.say(v.afterLetter, () => this.order(v))); return; }
      if (v.note) { Letter.showHTML(v.note(), () => this.say(v.afterLetter, () => this.order(v))); return; }
      if (v.who[0] === "bhola") Sound.pour();
      this.order(v);
    });
  },
  order(v) {
    Chai.startOrder({ ...v.order, name: this.NAMES[v.who[0]], onServed: (r) => this.served(v, r) });
  },
  served(v, r) {
    v.npcs.forEach((n) => { NPC.giveKulhad(n); n.state = "sip"; });
    this.say([...(r.good ? v.good : v.bad), ...v.after], () => {
      const go = () => {
        if (v.pay) { this.money += v.pay; this.updateMoney(v.pay); Sound.coins(); }
        this.leave(v);
        if (v.onPaid) v.onPaid();                  // (a chapter can step in here, e.g. Kaki's key in Chapter 2)
      };
      if (v.decide) v.decide(go); else go();       // (or ask something first: Chapter 5's money)
    });
  },
  leave(v) {
    const dir = this.visit % 2 ? -1 : 1;
    const S = { x: STALL.x, z: STALL.z - 1.6 };
    let left = v.npcs.length;
    const gone = () => { if (--left === 0) this.afterLeave(v); };
    v.npcs.forEach((n, i) => {
      const pos = n.p.root.position;
      n.state = "walk"; n.lookAt = null; n.scold = false; n.lookDown = false;
      if (v.truck) {
        // back to the truck, climb in, the door shuts, and off he goes
        const D = Truck.doorSpot();
        const back = v.fromRight ? [[S.x + 1.2, 2.2], [D.x - 3.6, 2.4], [D.x - 3.6, D.z], [D.x, D.z]] : [[pos.x, 1.6], [D.x + 0.6, 1.2], [D.x, D.z]];
        NPC.walk(n, back, () => {
          Truck.setDoor(true);
          NPC.climb(n, { x: D.x, y: World.groundY(D.x, D.z), z: D.z }, Truck.cabSpot(), 1.0, () => {
            NPC.remove(n);
            setTimeout(() => {
              Truck.setDoor(false);
              Truck.headlights(World.time > 0.85);
              setTimeout(() => Truck.driveTo(Truck.x, Truck.dir * 115, () => { Truck.g.visible = false; Truck.headlights(false); }), 900);
              gone();
            }, 400);
          });
        });
        return;
      }
      if (v.cycle) {
        NPC.walk(n, [[Cycle.g.position.x - 0.5, Cycle.g.position.z + 0.6]], () => {
          Cycle.mount(n, [[STALL.x - 40, 1.0]], () => { NPC.remove(n); Cycle.g.visible = false; Sound.chain(false); }, true);
          gone();
        });
        return;
      }
      let path;
      if (v.fromHome) {
        NPC.walk(n, [[STALL.x - 2.6, STALL.z - 1.2], [-13.6, 6.0]], () => {
          gone();                                   // (the day moves on once she's past the cart)
          NPC.walk(n, World.kakiHomePath(), () => NPC.remove(n));
        });
        return;
      }
      path = [[pos.x - dir * i * 0.6, 1.6 + i * 0.7], [STALL.x + dir * 16 - dir * i * 0.8, 1.6 + i * 0.7]];
      if (v.npcs.length > 1) n.speed = Math.min(...v.npcs.map((m) => m.speed));
      NPC.walk(n, path, () => { NPC.remove(n); gone(); });
    });
    Story.objective(this.OBJ.wait, true);
  },
  afterLeave(v) {
    if (v.pause) return;                          // the chapter carries on with the day itself, later
    if (v.last) { setTimeout(() => this.dusk(), 3000); return; }
    if (v.dabba) { this.go("lunch"); return; }             // eat Kaki's food first; then the next customer comes
    if (v.letter) {
      // Raghu thinks about the loan once the postman has gone
      this.say([["R", "Ek lakh bees hazaar...", "One lakh twenty thousand..."],
                ["R", "Thele se toh saal bhar mein bhi itna nahi kamaunga.", "This cart won't earn that much in a whole year."],
                ["R", "Babuji akele ye bojh uthaate rahe... kisi ko bataya tak nahi.", "Babuji carried all this alone... never told a soul."]],
        () => this.nextVisit(1.5));
      return;
    }
    this.nextVisit(this.visit === 2 ? 3 : 2);              // (half the wait it used to be)
  },
  /* ---------- Kaki's tiffin (dabba) ----------
     She carries it in her hand. Click her: she puts it on the counter.
     After her chai: click the dabba to open it (roti + sabzi), click again to eat. */
  kakiHandsDabba(v) {
    const n = v.npcs[0];
    if (v.offer && !v.offered) { v.offered = true; this.say(v.offer, () => this.kakiHandsDabba(v)); return; }
    this.go("takeDabba");
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.7, 0.6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.85;
    n.p.root.add(hit);
    World.clickables.push(hit);
    interact(hit, H("Kaki se dabba lo", "Take the tiffin from Kaki"), () => {
      n.p.root.remove(hit);
      World.clickables.splice(World.clickables.indexOf(hit), 1);
      // the dabba goes from her hand onto the counter
      n.held = n.held.filter((x) => x !== this.dabba);
      this.dabba.parent.remove(this.dabba);
      this.dabba.quaternion.identity(); this.dabba.scale.setScalar(1);
      this.dabba.position.set(-0.32, 0.93, -0.2);
      Chai.items.add(this.dabba); this.dabba.userData.story = true;
      n.p.grip.L = 0;
      Sound.clink(0.4);
      this.beginTalk(v);
    }, { range: 3 });
  },
  // a full tiffin again (for another day): food back in, tiers stacked, out of anyone's hand
  resetDabba() {
    const d = this.dabba, U = d.userData;
    if (d.parent) d.parent.remove(d);
    U.tiers.forEach((t, i) => t.position.copy(U.home[i])); U.lid.position.copy(U.home[3]);
    U.rotis.children.forEach((r) => (r.visible = true));
    [U.sabzi, U.achaar].forEach((f) => { f.visible = true; f.position.y = f.userData.y0; f.scale.setScalar(1); });
    d.quaternion.identity(); d.scale.setScalar(1);
    d.visible = true; d.userData.story = true;
    this.dabbaOpen = false; this.dabbaAnim = null;
    return d;
  },
  dabbaLabel() {
    if (this.step === "takeDabbaBack") return H("Dabba uthao", "Pick up the tiffin");
    if (this.step !== "lunch") return null;
    return this.dabbaOpen ? H("Khaana khao", "Eat") : H("Dabba kholo", "Open the tiffin");
  },
  useDabba() {
    if (this.step === "takeDabbaBack") { this.dabba.visible = false; Sound.clink(0.35); this.go("returnDabba"); return; }
    if (this.step !== "lunch" || this.dabbaAnim) return;
    const d = this.dabba, U = d.userData;
    if (!this.dabbaOpen) {
      // open it out: the lid comes off, then each tier is lifted off and set down side by side
      this.dabbaOpen = true;
      const parts = [U.lid, U.tiers[2], U.tiers[1]], to = [U.spread[3], U.spread[2], U.spread[1]];
      this.dabbaAnim = { t: 0, kind: "open", parts: parts.map((o, i) => ({ o, from: o.position.clone(), to: to[i], start: i * 0.45 })) };
      Sound.clink(0.45);
      return;
    }
    // eat: rotis go one by one, the sabzi and achaar sink down to the bottom
    this.dabbaAnim = { t: 0, kind: "eat", left: U.rotis.children.length };
    Story.objective(null);
  },
  updateDabba(dt) {
    const A = this.dabbaAnim;
    if (!A) return;
    A.t += dt;
    const U = this.dabba.userData;
    if (A.kind === "open" || A.kind === "close") {
      let done = true;
      A.parts.forEach((p) => {
        const k = THREE.MathUtils.clamp((A.t - p.start) / 0.5, 0, 1), e = k * k * (3 - 2 * k);
        if (k < 1) done = false;
        if (k > 0 && !p.clinked) { p.clinked = true; setTimeout(() => Sound.clink(0.3), 480); }
        p.o.position.lerpVectors(p.from, p.to, e);
        p.o.position.y += Math.sin(k * Math.PI) * 0.09;                 // lifted up and over
      });
      if (done && A.kind === "close") { this.dabbaAnim = null; if (A.then) A.then(); return; }
      if (done) {
        this.dabbaAnim = null;
        this.say([["R", "Roti, aloo ki sabzi... aur achaar bhi.", "Roti, potato sabzi... and pickle too."]], () => Story.objective(this.OBJ.eat, true));
      }
      return;
    }
    // eating
    const every = 0.9;
    const n = Math.floor(A.t / every);
    while (A.left > 0 && U.rotis.children.length - A.left < n) {
      A.left--;
      U.rotis.children[A.left].visible = false;
      Sound.eat();
    }
    const k = THREE.MathUtils.clamp(A.t / (every * 4), 0, 1);
    U.sabzi.position.y = U.sabzi.userData.y0 - k * 0.04;              // the bowls empty out
    U.achaar.position.y = U.achaar.userData.y0 - k * 0.04;
    U.sabzi.scale.setScalar(1 - k * 0.3); U.achaar.scale.setScalar(1 - k * 0.3);
    if (k >= 1 && A.t > every * 4 + 0.4) {
      U.sabzi.visible = U.achaar.visible = false;
      this.dabbaAnim = null;
      const lines = this.fedLines || [["R", "Kaki ke haath ka khaana...", "Kaki's cooking..."], ["R", "Maa ke baad kisi ne aise nahi khilaya.", "No one has fed me like this since Maa."]];
      const after = this.onFed;
      this.fedLines = null; this.onFed = null;
      this.say(lines, () => {
        this.step = "fed";
        if (!after) Story.objective(this.OBJ.wait, true);
        // stack the empty tiffin back up (it goes back to Kaki later)
        const parts = [U.tiers[1], U.tiers[2], U.lid];
        this.dabbaAnim = { t: 0, kind: "close", parts: parts.map((o, i) => ({ o, from: o.position.clone(), to: U.home[[1, 2, 3][i]], start: i * 0.35 })), then: () => (after ? after() : this.nextVisit(1.5)) };
      });
    }
  },
  updateMoney(plus) {
    $("money-v").textContent = "₹" + this.money;
    if (plus) {
      const f = document.createElement("span"); f.className = "plus"; f.textContent = "+₹" + plus;
      $("money").appendChild(f); setTimeout(() => f.remove(), 1600);
    }
  },

  /* ---------- the night ---------- */
  dusk() {
    World.goTime(1.05, 0.008);                         // half the night: the light is going
    this.say([["R", "Andhera kitni jaldi ho jaata hai yahan.", "It gets dark so fast here."],
              ["R", "Kaki ka dabba... lauta deta hoon.", "Kaki's tiffin... I should give it back."]], () => this.go("takeDabbaBack"));
  },
  // at Kaki's door: she comes out, takes her tiffin, and says a few words
  kakiAtDoor() {
    this.go("atKaki");
    const D = this.KAKI_DOOR;
    const n = NPC.spawn("kamla", [[D.x, D.z + 1.1], [D.x, D.z]], { person: Story.kaki, speed: 1.0, stoop: 0.12 });
    n.p.root.rotation.y = Math.PI; n.face = Math.PI;      // facing out of her house (towards -z)
    Sound.door(true);
    NPC.walk(n, n.path, () => {
      this.say([["kamla", "Aa gaya? Sab kha liya? Shabaash.", "You're here? Ate it all? Good boy."],
                ["kamla", "Andhera ho gaya hai. Thela band karke seedha ghar jaana.", "It's dark now. Close the cart and go straight home."],
                ["R", "Haan Kaki. Bas lalten jala ke jaata hoon.", "Yes, Kaki. I'll just light the lantern first."],
                ["kamla", "...Lalten?", "...The lantern?"],
                ["kamla", "Haan... jala dena. Babuji bhi jalaate the.", "Yes... light it. Babuji always did."]], () => {
        NPC.walk(n, [[D.x, D.z + 1.3]], () => { NPC.remove(n); Sound.door(false); });
        this.go("backToThela");
      });
    });
  },
  lampLabel() {
    if (this.step === "lamp") return Chai.T.lamp;
    if (this.step === "takeLamp") return Chai.T.lampTake;
    return null;
  },
  onLamp() {
    if (this.step === "lamp") {
      Chai.lightLamp(true); Sound.stove(true); setTimeout(() => Sound.stove(false), 400);
      World.goTime(1.16);
      this.step = "lit";
      this.say([["R", "Bees saal... har raat yahi roshni.", "Twenty years... this same light, every night."], ["R", "Is sadak pe aur koi batti nahi.", "Not one other light on this road."]],
        () => this.go("close"));
    } else if (this.step === "takeLamp") {
      Chai.lamp.visible = false; Chai.lightLamp(false);
      Player.holdLantern(true);
      this.go("inspectBench");
    } else if (Chai.ready) Chai.enterStall();
  },
  closeStall() {
    if (Chai.inStall) Chai.leaveStall();
    Sound.wipe(); Sound.clink(0.4);
    // pack the things away and put the tarp back (the lantern stays out to carry home)
    Chai.items.children.forEach((k) => { if (k !== Chai.lamp && k !== Chai.lampLight) k.visible = false; });
    World.tarp.tarp.visible = true; World.tarp.tarp.scale.setScalar(1); World.tarp.tarp.position.y = 1.15; World.tarp.tarp.rotation.z = 0;
    World.tarp.ropes.forEach((r) => (r.visible = true));
    Chai.custBench.visible = false;
    Chai.ready = false;
    this.go("takeLamp");
  },

  KAKI_DOOR: { x: KAKI_HOME.x - 1.2, z: KAKI_HOME.z - 3.8 },
  benchLabel() { return this.step === "inspectBench" ? H("Bench dekho", "Check the bench") : null; },
  onBench() {
    if (this.step !== "inspectBench") return;
    this.go("benchChecked");
    this.say([["R", "Koi nahi hai.", "Nobody's here."], ["R", "Bas ek purani bench... aur jungle ka sannata.", "Just an old bench... and the silence of the forest."],
              ["R", "Bachcha hai. Kuch bhi bolta hai.", "He's a kid. He'll say anything."]], () => this.go("home"));
  },

  /* ---------- every frame ---------- */
  update(dt) {
    this.updateDabba(dt);
    if (!this.active) return;
    this.stepT = (this.stepT || 0) + dt;
    const P = Player.pos;
    if (this.step === "goStall" && Math.hypot(P.x - STALL.x, P.z - STALL.z) < 3.2) this.go("tarp");
    if (this.step === "returnDabba" && Math.hypot(P.x - this.KAKI_DOOR.x, P.z - this.KAKI_DOOR.z) < 4.2) this.kakiAtDoor();
    if (this.step === "backToThela" && Math.hypot(P.x - STALL.x, P.z - STALL.z) < 3.4) this.go("lamp");
    if (this.step === "inspectBench" && Math.hypot(P.x - BENCH.x, P.z - BENCH.z) < 1.9) this.onBench();
    if (this.step === "home" && World.insideHouse(P.x, P.z) && !this.heardClink) {
      this.heardClink = true;                       // far behind him, across the road... a soft clink. He doesn't look back.
      setTimeout(() => Sound.clink(0.1), 700);
    }

    // the walk home: a kulhad appears on the bench across the road
    if (this.step === "home" && this.stinger) {
      const s = this.stinger;
      s.t += dt;
      const away = Math.hypot(P.x - STALL.x, P.z - STALL.z);
      if (!s.placed && away > 5) {
        s.placed = true;
        World.benchKulhad.visible = true;
        World.benchLight.intensity = 0.9;
        Sound.clink(0.25);
        setTimeout(() => this.say([["R", "...?", "...?"]]), 400);
      }
      if (s.placed && !s.seen) {
        // is Raghu looking towards the bench?
        const b = World.benchKulhad.getWorldPosition(new THREE.Vector3());
        const to = b.clone().sub(World.camera.position);
        const dist = to.length();
        const fwd = World.camera.getWorldDirection(new THREE.Vector3());
        if (dist < 30 && fwd.angleTo(to.normalize()) < 0.3) {
          s.seen = true;
          this.say([["R", "Ye kulhad...", "That kulhad..."], ["R", "Abhi toh wahan kuch nahi tha.", "There was nothing there a moment ago."],
                    ["R", "Aur usmein se bhaap uth rahi hai. Chai abhi bhi garam hai.", "And there's steam rising from it. The chai is still hot."],
                    ["R", "Maine... kisi ko chai di bhi nahi.", "I didn't... serve anyone over there."]]);
        }
      }
    }
    if (this.step === "home" && World.insideHouse(P.x, P.z)) this.go("door");
    if (this.step === "door" && !World.door.open && World.insideHouse(P.x, P.z)) this.go("lampTable");
    if (World.benchKulhad && World.benchKulhad.visible && this.stinger) {
      this.stinger.steamT = (this.stinger.steamT || 0) + dt;
      if (this.stinger.steamT > 0.28) { this.stinger.steamT = 0; benchSteam(); }
    }
  },
  // back home at night: put the lantern on the table, then the bed says "So jao"
  tableLabel() {
    if (curChap() !== Chapter0) return curChap().tableLabel();
    return this.step === "lampTable" ? H("Lalten rakho", "Put the lantern down") : null;
  },
  onTable() {
    if (curChap() !== Chapter0) { curChap().onTable(); return; }
    if (this.step !== "lampTable") return;
    Player.holdLantern(false);
    World.lanternAtHome.visible = true;
    World.lanternAtHome.userData.flame.visible = true;
    World.tableLight.intensity = 0.9;
    Sound.clink(0.3);
    World.bed.userData.label = TXT.sleepBed;
    this.go("sleep");
  },
  sleepNight() {
    Player.cineHold();                                   // (no "Baitho" prompt while falling asleep)
    World.bed.userData.label = TXT.bed;
    Player.holdLantern(false);
    $("fade").classList.remove("out");
    Story.objective(null);
    setTimeout(() => {
      // (screen is black: prepare her for drawing now, so she appears without a stutter)
      if (Chapter1.loaded) World.warmUp([Chapter1.ghostPerson.root, Chapter0.person("phoolmati").root, Chapter0.person("sunita").root]);
      Chapter.card(H("Adhyay 1", "Chapter 1"), H("Saamna", "The Encounter"), () => Chapter1.start(), 4200);
    }, 1500);
  },
};

// thin steam rising from the kulhad on the bench
function benchSteam() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: World.steamTex, transparent: true, opacity: 0.3, depthWrite: false, fog: false }));
  const wp = World.benchKulhad.getWorldPosition(new THREE.Vector3());
  s.position.set(wp.x + (Math.random() - 0.5) * 0.02, wp.y + 0.08, wp.z); s.scale.setScalar(0.1);
  World.scene.add(s);
  let t = 0;
  const tick = () => {
    t += 0.016; s.position.y += 0.005; s.scale.setScalar(0.1 + t * 0.22); s.material.opacity = 0.55 * (1 - t / 1.8);    // (clearly visible: it is still hot)
    if (t < 1.8) requestAnimationFrame(tick); else { World.scene.remove(s); s.material.dispose(); }
  };
  tick();
}

/* ---------- chapter title cards ---------- */
const Chapter = {
  card(small, big, onDone, hold = 3200) {
    const el = $("chapter");
    el.querySelector(".small").textContent = L(small);
    el.querySelector(".big").textContent = L(big);
    el.classList.add("show");
    Sound.chapter();
    setTimeout(() => { el.classList.remove("show"); setTimeout(onDone, 1200); }, hold);
  },
};

/* ---------- the bank letter ---------- */
const Letter = {
  // any paper/close-up card (the coins use this)
  showHTML(html, onClose, bare) {
    bare = bare || Letter.bareNext; Letter.bareNext = false;
    const el = $("letter");
    el.innerHTML = `<div class="${bare ? "bare" : "paper"}">${html}<div class="close">E ▸</div></div>`;
    el.classList.add("show");
    if (bare) Sound.coins(); else Sound.paper();
    Letter.onClose = onClose;
    Letter.open = true;
  },
  show(onClose) {
    const el = $("letter");
    el.innerHTML = `<div class="paper">
      <div class="bank">PURVANCHAL GRAMIN BANK · ${L(H("Shakha: Rampur", "Branch: Rampur"))}</div>
      <div class="ttl">${L(H("SOOCHNA — KARZ VASOOLI", "NOTICE — LOAN RECOVERY"))}</div>
      <p>${L(H("Shri Shivnath Prasad,", "Shri Shivnath Prasad,"))}</p>
      <p>${L(H("Aapke naam par <b>₹1,20,000</b> ka karza baaki hai. Pichhle 14 mahine se koi kisht jama nahi hui hai.",
              "A loan of <b>₹1,20,000</b> in your name is unpaid. No instalment has been paid for the last 14 months."))}</p>
      <p>${L(H("Yadi <b>30 din</b> ke andar raashi jama nahi ki gayi, to girvi rakhi gayi zameen (sadak kinare, khasra no. 211) ki <b>neelami</b> ki jayegi.",
              "If the amount is not repaid within <b>30 days</b>, the mortgaged land (by the road, plot no. 211) will be <b>auctioned</b>."))}</p>
      <div class="sign">${L(H("Shakha Prabandhak", "Branch Manager"))}</div>
      <div class="close">E ▸</div></div>`;
    el.classList.add("show");
    Sound.paper();
    Letter.onClose = onClose;
    Letter.open = true;
  },
  close() {
    if (!Letter.open) return false;
    Letter.open = false;
    $("letter").classList.remove("show");
    Sound.paper();
    setTimeout(() => Letter.onClose && Letter.onClose(), 300);
    return true;
  },
};

// Kaki's steel tiffin: three round boxes stacked, with a handle; inside: roti and sabzi
function makeTiffin() {
  // a 3-tier steel tiffin. Each tier is an open steel cup with food inside;
  // stacked, each tier covers the one below it and the lid covers the top one.
  const g = new THREE.Group();
  const steel = mat(0xc9cdd2, { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide });
  const inner = mat(0x9da2a8, { metalness: 0.5, roughness: 0.45 });
  const R = 0.068, Hh = 0.065;
  const tier = (food) => {
    const t = new THREE.Group();
    t.add(cyl(R, R, Hh, steel, 18, true));                                  // open-topped wall
    const base = mesh(new THREE.CircleGeometry(R, 18), inner); base.rotation.x = -Math.PI / 2; base.position.y = -Hh / 2 + 0.002; t.add(base);
    const rim = mesh(new THREE.TorusGeometry(R, 0.0035, 4, 18), steel); rim.rotation.x = Math.PI / 2; rim.position.y = Hh / 2; t.add(rim);
    t.add(food);
    return t;
  };
  // top tier: folded rotis.  middle: aloo sabzi.  bottom: achaar
  const rotis = new THREE.Group();
  const rotiM = mat(0xd9b277, { flatShading: true });
  for (let i = 0; i < 4; i++) {
    const r = cyl(0.062, 0.062, 0.006, rotiM, 14); r.position.y = -0.02 + i * 0.008; r.rotation.y = i; rotis.add(r);
    const spot = mesh(new THREE.CircleGeometry(0.012, 6), mat(0x9a6a36)); spot.rotation.x = -Math.PI / 2; spot.position.set(0.02 - i * 0.012, 0.0032, 0.01 * i); r.add(spot);   // a toasted spot
  }
  const fill = (color, lumps) => {
    const f = new THREE.Group();
    const top = mesh(new THREE.CircleGeometry(R - 0.004, 18), mat(color, { flatShading: true })); top.rotation.x = -Math.PI / 2; f.add(top);
    for (let i = 0; i < lumps; i++) {
      const l = mesh(new THREE.DodecahedronGeometry(0.011, 0), mat(color, { flatShading: true }));
      const a = i * 2.4, rr = 0.02 + (i % 3) * 0.013; l.position.set(Math.cos(a) * rr, 0.004, Math.sin(a) * rr); f.add(l);
    }
    f.position.y = 0.012; f.userData.y0 = 0.012;
    return f;
  };
  const sabzi = fill(0xc8962a, 7), achaar = fill(0xa0301a, 4);
  const tiers = [tier(achaar), tier(sabzi), tier(rotis)];
  tiers.forEach((t, i) => { t.position.y = Hh / 2 + i * (Hh + 0.004); g.add(t); });
  const lid = new THREE.Group(); lid.position.y = 3 * (Hh + 0.004) + 0.006; g.add(lid);
  lid.add(cyl(0.071, 0.071, 0.012, steel, 18));
  const handle = mesh(new THREE.TorusGeometry(0.045, 0.006, 5, 14, Math.PI), mat(0x8a8e92, { metalness: 0.6 })); handle.position.y = 0.006; lid.add(handle);
  // where each piece goes when the tiffin is opened out on the counter (towards Raghu, +z)
  const y1 = Hh / 2;
  g.userData = {
    tiers, lid, rotis, sabzi, achaar,
    home: [...tiers, lid].map((o) => o.position.clone()),
    spread: [new THREE.Vector3(0, y1, 0), new THREE.Vector3(0.155, y1, 0.02), new THREE.Vector3(0.05, y1, 0.165), new THREE.Vector3(0.2, 0.006, 0.17)],   // (to the right, away from the stove)
  };
  interact(g, () => Chai.label("dabba"), () => Chapter0.useDabba(), { range: 2.6 });
  return g;
}

Chapter0.visits = Chapter0.VISITS;      // (the first day plays Chapter 0's own list)
