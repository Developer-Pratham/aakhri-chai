/* =========================================================
   AAKHRI CHAI - CHAPTER 2: "NIYAM" (THE RULES)
   Morning: Raghu tells Kaki about the woman in the red shawl.
        Kaki gives him the key to Babuji's trunk.
   The trunk: Babuji's diary with his six rules, and a tin full
        of coins... hundreds of them, all from 2006.
   Day: 8 customers. Jaggi hasn't been seen for two days. Sunita
        has found a 2006 accident in the village records. The
        Sarpanch comes himself, and he isn't asking any more.
   Evening: kerosene for the lantern (rule one: light it every night).
   Night: she comes again. Raghu wants to ask her name (rule three
        says never). The player chooses. If he keeps quiet, she
        sits on the bench and says his name... and walks into the
        forest (rule five: never follow her).
   ========================================================= */
"use strict";

const Chapter2 = {
  active: false,
  step: "",
  t: 0,
  askedName: false,

  /* ---------- the third day: 8 customers ---------- */
  DAY: [
    { who: ["kamla"], time: 0.1, fromHome: true, pause: true, onPaid: () => Chapter2.afterKaki(),
      intro: [["R", "Kaki... kal raat woh aayi thi.", "Kaki... she came last night."],
              ["kamla", "...Kaun?", "...Who?", "lookBench"],
              ["R", "Laal shawl mein. Ek chai, kam cheeni, kulhad mein. Bilkul aapke shabd.", "In a red shawl. One chai, less sugar, in a kulhad. Your exact words."],
              ["kamla", "...Tune chai di?", "...Did you serve her?"],
              ["R", "Haan.", "Yes."],
              ["kamla", "Aur kuch poocha toh nahi?", "And you didn't ask her anything?"],
              ["R", "Poochhne wala tha... par woh chali gayi.", "I was going to... but she was gone."],
              ["kamla", "...Achha kiya. Chal, meri chai bana. Bina cheeni.", "...Good. Now make my chai. No sugar.", "noBench"]],
      order: { count: 1, sugar: 0 },
      good: [["kamla", "Haan.", "Yes."]],
      bad: [["kamla", "...Aaj cheeni bhi chalegi.", "...Even sugar will do today."]],
      after: [["kamla", "Ruk. Ye le.", "Wait. Take this."],
              ["kamla", "Sandook ki chaabi. Babuji ne mujhe di thi.", "The key to the trunk. Babuji gave it to me."],
              ["kamla", "Kaha tha... jis din Raghu raat ko thela khole, us din dena.", "He said... give it to Raghu the day he opens the cart at night."],
              ["R", "Kaki... aap sab jaanti ho?", "Kaki... you know everything, don't you?"],
              ["kamla", "Main kuch nahi jaanti, beta. Jo Babuji ne likha hai... woh padh le.", "I don't know anything, beta. What Babuji wrote... read it."]],
      pay: 0 },
    { who: ["bhola"], time: 0.22,
      intro: [["bhola", "Raghu bhaiya! Shyama ne aaj doodh diya! Teen din baad!", "Raghu bhaiya! Shyama gave milk today! After three days!"],
              ["bhola", "Aur pata hai? Kal raat aapke thele ki roshni dikhi, door se.", "And you know what? Last night I saw your cart's light, from far away."],
              ["bhola", "Babuji ke baad pehli baar. Gaon mein sab baat kar rahe hain.", "The first time since Babuji. The whole village is talking."],
              ["R", "Kya baat?", "Talking about what?"],
              ["bhola", "Ki thela phir raat ko khulne laga.", "That the cart is open at night again."],
              ["bhola", "Aur Jaggi bol raha tha usne laal shawl wali aurat dekhi. Bhaiya, woh chudail nahi, Sharma ji ki bhains thi. Raat ko khul jaati hai.", "And Jaggi was saying he saw a woman in a red shawl. Bhaiya, that's no witch, that was Sharma ji's buffalo. She gets loose at night."],
              ["bhola", "Chhodo! Ek chai, zyada cheeni.", "Never mind! One chai, extra sugar."]],
      order: { count: 1, sugar: 3 },
      good: [["bhola", "Waah! Aaj toh Babuji wali baat aa gayi.", "Wow! Today it tastes just like Babuji's."]],
      bad: [["bhola", "Thodi phiki hai, bhaiya.", "It's a bit bland, bhaiya."]],
      after: [["bhola", "Achha, kitna ho gaya mera hisaab?", "So, how much is on my tab now?"],
              ["R", "Do chai.", "Two chai."],
              ["bhola", "Bas do? Phir toh kal de dunga.", "Only two? Then I'll pay tomorrow."]],
      pay: 0 },
    { who: ["ramdeen", "chhotu"], time: 0.33,
      intro: [["chhotu", "Bhaiya! Aapne aunty ko chai di na? Dadaji kehte hain jo unko chai deta hai...", "Bhaiya! You gave the aunty chai, didn't you? Grandpa says whoever serves her...", "chhotuTells"],
              ["ramdeen", "Chhotu!", "Chhotu!", "scold"],
              ["chhotu", "...Sorry.", "...Sorry.", "sorry"],
              ["ramdeen", "Do chai, beta. Normal cheeni.", "Two chai, beta. Normal sugar.", "calm"]],
      order: { count: 2, sugar: 2 },
      good: [["ramdeen", "Achhi hai.", "It's good."]],
      bad: [["chhotu", "Bhaiya, ye kal se alag hai.", "Bhaiya, this is different from yesterday."]],
      after: [["ramdeen", "Raghu... tere Babuji pehle aise nahi the. Shaam hote hi thela band, seedha ghar.", "Raghu... your Babuji wasn't always like this. Cart shut at sunset, straight home."],
              ["ramdeen", "Phir 2006 mein ek barsaat ki raat aayi... aur uske baad unhone thela kabhi band nahi kiya.", "Then came a rainy night in 2006... and after that he never closed the cart again."],
              ["R", "Kaunsi raat? Kya hua tha?", "What night? What happened?"],
              ["ramdeen", "...Mujhe nahi pata, beta. Sach mein. Chal Chhotu.", "...I don't know, beta. Truly. Come on, Chhotu."]],
      pay: 20 },
    { who: ["dinesh"], time: 0.45, cycle: true,
      intro: [["dinesh", "Raghu ji, aaj koi chitthi nahi. Bas ek sawaal.", "Raghu ji, no letter today. Just a question."],
              ["dinesh", "Sarpanch ji ka munshi poochh raha tha... jawab kab doge?", "The Sarpanch's clerk was asking... when will you answer?"],
              ["R", "Abhi soch raha hoon.", "I'm still thinking."],
              ["dinesh", "Aur ek baat. Jaggi do din se nahi dikha.", "And one more thing. Nobody's seen Jaggi for two days."],
              ["dinesh", "Uska truck depot pe bhi nahi pahuncha. Ghar wale pareshaan hain.", "His truck never reached the depot. His family's worried."],
              ["R", "...Jaggi? Woh toh parson yahin tha. Raat ko nikla tha.", "...Jaggi? He was right here the day before yesterday. Left at night."],
              ["dinesh", "Haan... is sadak se. Ek chai, Raghu ji. Normal.", "Yes... down this road. One chai, Raghu ji. Normal."]],
      order: { count: 1, sugar: 2 },
      good: [["dinesh", "Shukriya.", "Thanks."]],
      bad: [["dinesh", "Chalegi.", "It'll do."]],
      after: [["dinesh", "Koi khabar mile toh bataunga.", "I'll tell you if I hear anything."]],
      pay: 10 },
    { who: ["phoolmati", "sunita"], time: 0.58, hold: { sunita: () => makeBooks() },
      intro: [["phoolmati", "Raghu! Raat ko thela khola? Poora gaon baat kar raha hai!", "Raghu! You opened at night? The whole village is talking!"],
              ["sunita", "Amma...", "Amma...", "gossip"],
              ["phoolmati", "Babuji bhi raat ko kholte the. Bade achhe insaan the, Raghu.", "Babuji opened at night too. He was a good man, Raghu.", "calmW"],
              ["sunita", "Ye bhi toh hain.", "So is he."],
              ["R", "Kya bola aapne?", "What did you say?"],
              ["sunita", "Kuch... kuch bhi toh nahi.", "Nothing... nothing at all."],
              ["phoolmati", "Do chai. Dono mein kam cheeni. Haan haan, doctor ne mana kiya hai.", "Two chai. Less sugar in both. Yes, yes, the doctor said no."]],
      order: { count: 2, sugar: 1 },
      good: [["phoolmati", "Hmm. Aaj achhi hai.", "Hmm. Good today."]],
      bad: [["phoolmati", "Kal wali behtar thi.", "Yesterday's was better."]],
      after: [["phoolmati", "Chal beti, der ho rahi hai.", "Come on, beti, we're late."],
              ["sunita", "Aap chaliye Amma, main aati hoon.", "You go ahead, Amma, I'm coming.", "pmLeaves"],
              ["sunita", "Raghu ji... maine sabko 2006 ke us haadse ke baare mein baatein karte suna hai.", "Raghu ji... I've heard everyone talking about that accident in 2006."],
              ["sunita", "Toh maine school ke purane register check kiye. Aur panchayat ke bhi.", "So I checked the old school registers. And the panchayat's too."],
              ["sunita", "2006 mein is sadak pe sirf ek haadsa darj hai. Barsaat ki ek raat.", "In 2006 there's only one accident on record on this road. One rainy night."],
              ["R", "Kiska?", "Whose?"],
              ["sunita", "Naam nahi likha. Aur poori file... Sarpanch ji ke ghar pe hai.", "No name was written. And the full file... is at the Sarpanch's house."],
              ["sunita", "Main bhooton ko nahi maanti, Raghu ji. Par records ko maanti hoon.", "I don't believe in ghosts, Raghu ji. But I believe in records.", "calmW"],
              ["R", "Aap ye sab mere liye kar rahi hain?", "You're doing all this for me?"],
              ["sunita", "...Aapke liye nahi, Raghu ji. Records ke liye.", "...Not for you, Raghu ji. For the records."]],
      pay: 20 },
    { who: ["sarpanch"], time: 0.72,
      intro: [["sarpanch", "Raghu. Chitthi mili?", "Raghu. You got my letter?"],
              ["R", "Mili, Sarpanch ji.", "I did, Sarpanch ji."],
              ["sarpanch", "Teen lakh. Is zameen ka isse zyada koi nahi dega.", "Three lakh. Nobody will give you more for this land."],
              ["R", "Babuji ne kaha tha... ye zameen nahi bikegi.", "Babuji said... this land will not be sold."],
              ["sarpanch", "Babuji ziddi the.", "Babuji was stubborn."],
              ["sarpanch", "Aur dekh, unka kya hua.", "And look what happened to him."],
              ["sarpanch", "Ek chai. Meethi.", "One chai. Sweet."]],
      order: { count: 1, sugar: 3 },
      good: [["sarpanch", "Hmm.", "Hmm."]],
      bad: [["sarpanch", "Baap jaisa haath nahi hai.", "You don't have your father's hand."]],
      after: [["sarpanch", "Suna hai tu raat ko thela kholta hai. Mana kiya tha na?", "I hear you open the cart at night. I told you not to, didn't I?"],
              ["sarpanch", "Is sadak pe raat ko... haadse hote hain.", "On this road, at night... accidents happen."],
              ["sarpanch", "Jaggi ko hi dekh le.", "Just look at Jaggi."],
              ["R", "Jaggi ke baare mein aap kya jaante ho?", "What do you know about Jaggi?"],
              ["sarpanch", "Main? Kuch nahi. Ye le pachaas. Soch le, Raghu.", "Me? Nothing. Here's fifty. Think about it, Raghu."]],
      pay: 50 },
  ],

  GHOST: null,          // (the same name card as in Chapter 1)

  OBJ: {
    feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Pehle Gauri. Phir thela.", "Gauri first. Then the cart."),
    open: T_("Thela lagao", "Set up the cart", "Kaki subah sabse pehle aati hai. Usse poochhunga.", "Kaki always comes first. I'll ask her."),
    takeStall: T_("Dukaan sambhalo", "Take your place at the stall", "Dekhte hain Kaki kya kehti hai.", "Let's see what Kaki says."),
    trunk: T_("Ghar jaake sandook kholo", "Go home and open the trunk", "Babuji ka sandook... ab tak kabhi khula nahi.", "Babuji's trunk... I've never seen it open."),
    backToThela: T_("Thele pe wapas jaao", "Go back to the cart", "Dukaan khuli chhod aaya hoon.", "I left the stall open."),
    takeStall2: T_("Dukaan sambhalo", "Take your place at the stall", "Kaam bhi toh karna hai.", "There's still work to do."),
    oil: T_("Ghar se mitti ka tel lao", "Fetch the kerosene from home", "Har raat lalten jalani hai. Aur tel kam hai.", "The lantern has to burn every night. And it's low on oil."),
    photo: T_("Maa ki tasveer seedhi karo", "Straighten Maa's photo", "Maa ki tasveer... tedhi?", "Maa's photo... crooked?"),
    fillLamp: T_("Lalten mein tel bharo", "Fill the lantern", "Poora bhar deta hoon.", "I'll fill it right up."),
    lamp: T_("Lalten jalao", "Light the lantern", "Raat ho gayi.", "It's night."),
    wait: T_("Raat ke grahak ka intezaar karo", "Wait for the night customer", "Ek chai. Kam cheeni. Kulhad mein. Yaad hai.", "One chai. Less sugar. In a kulhad. I remember."),
    make: { task: H("Chai banao - ek, kam cheeni", "Make the chai - one, less sugar") },
    coins: T_("Sikke uthao", "Pick up the coins", "Phir se...", "Again..."),
    letGo: T_("Use jaane do", "Let her go", "Uska peechha mat karo.", "Don't follow her."),
    knockLamp: T_("Lalten jalao", "Light the lantern", "Kuch dikh nahi raha. Pehle lalten jala leta hoon.", "I can't see a thing. Let me light the lantern first."),
    knockDoor: T_("Darwaza kholo", "Open the door", "Is waqt... kaun?", "At this hour... who?"),
    knockBack: T_("Darwaza band karke so jao", "Shut the door and sleep", "Subah dekhunga.", "I'll look in the morning."),
    close: T_("Dukaan band karo", "Close the stall", "Bas. Ghar chalta hoon.", "That's it. Home."),
    takeLamp: T_("Lalten uthao", "Take the lantern", "Lalten le leta hoon.", "I'll take the lantern."),
    home: T_("Ghar jaao", "Go home", "Ghar chalta hoon.", "Let's go home."),
    door: T_("Darwaza band karo", "Close the door", "Darwaza band karta hoon.", "Shut the door."),
    coinsTrunk: T_("Sikke bakse mein rakho", "Put the coins in the trunk", "Uske sikke kabhi kharch nahi karne.", "Her coins must never be spent."),
    lampTable: T_("Lalten mez pe rakho", "Put the lantern on the table", "Lalten mez pe rakh deta hoon.", "I'll put the lantern on the table."),
    sleep: T_("So jao", "Go to sleep", "Kal... Sarpanch se baat karni hai.", "Tomorrow... I have to talk to the Sarpanch."),
    soon: { task: H("Adhyay 3: Sarpanch... jald aa raha hai", "Chapter 3: The Sarpanch... coming soon") },
  },

  go(step, quiet) {
    this.step = step; this.t = 0;
    const o = this.OBJ[step];
    if (o) Story.objective(o, quiet);
  },
  // lines: ["R", hi, en] for Raghu, ["kamla"/...] for villagers, [GHOST, hi, en] for her
  say(list, onDone) {
    Game.think(list.map(([who, hi, en]) => (who === "R" ? H(hi, en)
      : typeof who === "string" ? { who: Chapter0.NAMES[who], text: H(hi, en) } : { who, text: H(hi, en) })), onDone);
  },

  async load() { this.loaded = true; },
  // wet footprints from the front door towards the road (shown after the knock at night)
  build() {
    // a bare foot: sole, heel and five toes, drawn once
    const foot = canvasTexture(64, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.fillStyle = "#fff";
      c.beginPath(); c.ellipse(w * 0.52, h * 0.5, w * 0.24, h * 0.2, 0.1, 0, 7); c.fill();      // ball and arch
      c.beginPath(); c.ellipse(w * 0.47, h * 0.8, w * 0.19, h * 0.13, 0, 0, 7); c.fill();       // heel
      [[0.62, 0.22, 7], [0.46, 0.2, 5.5], [0.34, 0.23, 5], [0.24, 0.27, 4.5], [0.16, 0.32, 4]].forEach(([x, y, r]) => { c.beginPath(); c.arc(w * x, h * y, r, 0, 7); c.fill(); });
    });
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map: foot, color: 0x7c8898, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const geo = new THREE.PlaneGeometry(0.12, 0.26);
    // (from the front door, down to the road, across it... and they stop at the bench)
    const curve = new THREE.CatmullRomCurve3([[-2, 18.1], [-2.5, 15], [-5, 11.5], [-8.3, 8.2], [-10.4, 5.4], [-10.8, 3.2], [-10.95, 0.8], [-11.05, -1.8], [-11.12, -3.7]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
    this.printsCurve = curve;
    const len = curve.getLength(), N = Math.floor(len / 0.6);
    for (let i = 0; i < N; i++) {
      const t = i / N, p = curve.getPointAt(t), tan = curve.getTangentAt(t), side = i % 2 ? 1 : -1;
      const f = new THREE.Mesh(geo, m);
      f.rotation.x = -Math.PI / 2; f.rotation.z = Math.atan2(tan.x, -tan.z) * -1;
      f.position.set(p.x - tan.z * 0.12 * side, 0.035, p.z + tan.x * 0.12 * side);
      f.material = m.clone(); f.material.opacity = 0.55 * (1 - t * 0.35);
      if (side > 0) f.scale.x = -1;                         // (left and right feet)
      g.add(f);
    }
    g.visible = false;
    World.scene.add(g);
    this.prints = g;
  },

  /* ---------- the third morning ---------- */
  start() {
    Sound.preload("naam-tension", "cheekh");                 // (the sound for tonight, if he asks her name)
    Chapter1.active = false; Chapter0.active = false;
    this.active = true;
    Game.reach(2);
    this.GHOST = Chapter1.GHOST;
    Story.objective(null);
    Sound.silent = false;
    World.setTimeOfDay(0.05); World.goTime(0.05);
    World.bed.userData.label = TXT.bed;
    World.lanternAtHome.visible = true; World.lanternAtHome.userData.flame.visible = false; World.tableLight.intensity = 0;
    World.benchKulhad.visible = false; World.benchLight.intensity = 0;
    World.trunk.diary.visible = World.trunk.tin.visible = false;
    if (World.door.open) World.toggleDoor();
    World.photos[1].rotation.z = 0; this.photoFixed = false; this.bangled = false; this.knocked = false;     // (straight in the morning: it goes crooked while he is at the thela)
    if (Player.mode === "sit") Player.stand();
    Sound.resume();
    Player.wakeUp(() => this.say([["R", "Woh... sach mein aayi thi.", "She... really came."],
                                  ["R", "Uske do sikke abhi bhi jeb mein hain.", "Her two coins are still in my pocket."],
                                  ["R", "Kaki kuch jaanti hai. Aaj poochh ke rahunga.", "Kaki knows something. Today I'll ask her."]], () => this.go("feed")));
    Cow.newDay();
    $("fade").classList.add("out");
  },

  onCowFed() { this.go("open"); },
  /* ---------- the thela ---------- */
  thelaLabel() {
    if (this.step === "open") return H("Thela lagao", "Set up the cart");
    if (this.step === "close") return Chai.T.closeUp;
    return Chai.ready ? Chai.T.take : TXT.thela;
  },
  onThela() {
    if (this.step === "open") { Chapter1.setup.call(this); return; }      // the same quick setup as yesterday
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
    if (this.step === "takeStall2") {          // back from the trunk: the rest of the day's customers
      this.step = "day";
      Story.objective(Chapter0.OBJ.wait, true);
      Chapter0.nextVisit(1.5);
      return;
    }
    if (this.step === "day" && Chapter0.waiting) { const v = Chapter0.waiting; Chapter0.waiting = null; Chapter0.beginTalk(v); }
  },

  /* ---------- the key, the trunk, the diary ---------- */
  afterKaki() {
    Sound.clink(0.5);
    this.hasKey = true;
    this.go("trunk");
  },
  trunkLabel() {
    if (this.step === "trunk") return H("Sandook kholo", "Open the trunk");
    if (this.step === "coinsTrunk") return H("Sikke bakse mein rakho", "Put the coins in the trunk");
    if (this.opened) return H("Babuji ki diary padho", "Read Babuji's diary");
    return null;
  },
  onTrunk() {
    if (this.step === "trunk") {
      this.step = "opening";
      Sound.door(true);                                       // the key turns, the latch clicks
      setTimeout(() => Sound.door(false), 350);
      World.trunk.diary.visible = World.trunk.tin.visible = true;
      this.lid = { t: 0, from: 0, to: -1.85 };
      setTimeout(() => this.readDiary(true), 1300);
      return true;
    }
    if (this.step === "coinsTrunk") {
      Sound.coin(); setTimeout(() => Sound.coin(), 200);
      this.say([["R", "Do aur. Babuji ki tarah.", "Two more. Just like Babuji."]], () => this.go("lampTable"));
      return true;
    }
    if (this.opened) { this.readDiary(false); return true; }
    return false;
  },
  diaryHTML() {
    const rules = [
      H("Har raat lalten jalana. Jab tak lalten jalti hai, woh aati hai.", "Light the lantern every night. As long as it burns, she comes."),
      H("Uski chai: ek, kam cheeni, kulhad mein. Galti mat karna.", "Her chai: one, less sugar, in a kulhad. Never get it wrong."),
      H("Uska naam kabhi mat poochhna.", "Never ask her name."),
      H("Uske sikke kabhi kharch mat karna. Sambhaal ke rakhna.", "Never spend her coins. Keep them safe."),
      H("Jab woh jungle ki taraf jaaye, peechha mat karna.", "When she goes back to the forest, never follow her."),
      H("Ye zameen kisi ko mat bechna. Kisi ko bhi nahi.", "Never sell this land. To anyone."),
    ];
    return `<div class="ttl">${L(H("Raghu ke liye", "For Raghu"))}</div>
      <p>${L(H("Agar tu ye padh raha hai, toh woh tujhse mil chuki hai. Usse darna mat. Bas ye niyam yaad rakhna:",
               "If you're reading this, she has already met you. Don't be afraid of her. Just remember these rules:"))}</p>
      <ol>${rules.map((r) => `<li>${L(r)}</li>`).join("")}</ol>
      <div class="sign">— ${L(H("Babuji", "Babuji"))}</div>`;
  },
  readDiary(first) {
    Letter.showHTML(this.diaryHTML(), () => { if (first) this.showTin(); });
    $("letter").querySelector(".paper").classList.add("diary");
  },
  showTin() {
    this.opened = true;
    this.say([["R", "Niyam...", "Rules..."], ["R", "Aur ye dibba?", "And this tin?"]], () => {
      Sound.coin(); setTimeout(() => Sound.coin(), 120); setTimeout(() => Sound.coin(), 260);
      const coins = Array.from({ length: 24 }, (_, i) => `<div class="coin" style="transform:rotate(${(i * 47) % 40 - 20}deg)"><b>₹1</b><i>2006</i></div>`).join("");
      Letter.bareNext = true;
      Letter.showHTML(`<div class="coins many">${coins}</div>
        <p class="cap">${L(H("Saikdon sikke. Sab ke sab... 2006 ke.", "Hundreds of coins. Every single one... from 2006."))}</p>`, () => {
        this.say([["R", "Har raat... do sikke.", "Every night... two coins."],
                  ["R", "Bees saal tak. Babuji har raat uske liye chai banate rahe...", "For twenty years. Every night, Babuji made her chai..."],
                  ["R", "...aur ye sikke sambhaal ke rakhte rahe.", "...and kept these coins safe."],
                  ["R", "Zameen mat bechna... isliye Babuji ne Sarpanch ko mana kiya tha.", "Never sell the land... that's why Babuji refused the Sarpanch."],
                  ["R", "Chalo. Thela khula chhod aaya hoon.", "Right. I left the cart open."]], () => this.go("backToThela"));
      });
    });
  },

  /* ---------- evening: kerosene for the lantern ---------- */
  dayEnd() {
    const earned = Chapter0.money - (this.money0 || 0);
    World.goTime(1.0, 0.006);
    World.photos[1].rotation.z = 0.16;               // (while he was out at the thela, Maa's photo went crooked)
    this.say([["R", `Aaj ₹${earned}. Kal se thoda zyada.`, `₹${earned} today. A little more than yesterday.`],
              ["R", "Jaggi kahan gaya hoga...", "Where could Jaggi have gone..."],
              ["R", "Har raat lalten jalani hai.", "The lantern has to burn every night."],
              ["R", "Lalten mein tel kam hai. Ghar se mitti ka tel le aata hoon.", "The lantern's low on oil. I'll get the kerosene from home."]], () => this.go("oil"));
  },
  oilLabel() { return this.step === "oil" ? H("Mitti ka tel uthao", "Take the kerosene") : null; },
  onOil() {
    if (this.step !== "oil") return;
    World.oil.visible = false;
    Sound.clink(0.35);
    // (horror) while he was at the thela all day, Maa's photo went crooked. He sees it now.
    if (!this.photoFixed) {
      this.step = "photoSeen";
      Player.lookAt(World.photos[1], 2.0);
      this.say([["R", "...?", "...?"]], () => { if (Player.mode === "look") Player.endLook(); this.go("photo"); });
      return;
    }
    this.go("fillLamp");
  },
  // Maa's photo while it hangs crooked: E straightens it
  photoLabel() { return (this.step === "oil" || this.step === "photo") && !this.photoFixed ? H("Tasveer seedhi karo", "Straighten the photo") : null; },
  onPhoto() {
    if (!this.photoLabel()) return false;
    const ph = World.photos[1], after = this.step === "photo";
    this.photoFixed = true; this.step = "photoFix"; Story.objective(null);
    Player.lookAt(ph, 0.75);
    Game.clearThoughts();
    this.say([["R", "Arre... ye tasveer aisi kaisi ho gayi?", "Huh... how did this photo end up like that?"],
              ["R", "Chalo, theek kar deta hoon.", "Here, let me fix it."]], () => {
      ph.rotation.z = 0; Sound.clink(0.2);
      setTimeout(() => {
        if (Player.mode === "look") Player.endLook();
        this.go(after ? "fillLamp" : "oil", !after);
      }, 600);
    });
    return true;
  },
  lampLabel() {
    if (this.step === "fillLamp") return H("Lalten mein tel bharo", "Fill the lantern");
    if (this.step === "lamp") return Chai.T.lamp;
    if (this.step === "takeLamp") return Chai.T.lampTake;
    return null;
  },
  onLamp() {
    if (this.step === "fillLamp") {
      Sound.pour();
      this.go("lamp");
    } else if (this.step === "lamp") {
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

  /* ---------- the night: she comes again ---------- */
  arrive() {
    this.step = "coming";
    Sound.silent = true;
    Sound.dread(8);
    Chai.flicker = 2.5;
    this.say([["R", "Itna sannata kyun... achanak se?", "Why's it gone so quiet... all of a sudden?"]]);
    const g = Chapter1.ghostPerson;
    const S = { x: STALL.x, z: STALL.z - 1.6 };
    const n = NPC.spawn("savitri_ghost", [[BENCH.x + 1.6, -8.0], [BENCH.x + 0.7, -5.3], [BENCH.x + 0.4, -3.7], [S.x + 0.6, 0.6], [S.x, S.z]],
      { person: g, speed: 0.55, walkRate: 4.6 });
    g.stride = 0.6; g.sit = false; g.sitDrop = 0;
    n.face = 0; n.lookDown = true; n.noLook = true;
    this.ghost = n;
    NPC.walk(n, n.path, () => this.order());
  },
  order() {
    this.step = "order";
    const G = this.GHOST;
    this.say([[G, "Ek chai.", "One chai."], [G, "Kam cheeni.", "Less sugar."], [G, "Kulhad mein.", "In a kulhad."],
              ["R", "(Uska chehra... kabhi dikhta kyun nahi?)", "(Her face... why can I never see it?)"],
              ["R", "(Naam poochh loon...?)", "(Should I ask her name...?)"]], () => {
      this.step = "choice";
      Choice.show([H("Naam poochho", "Ask her name"), H("Kuch mat poochho", "Don't ask anything")], (i) => (i === 0 ? this.askName() : this.stayQuiet()));
    });
  },
  // the rule is broken: she lifts her head and screams, the lantern goes mad, then darkness - and she is gone
  askName() {
    this.askedName = true;
    this.step = "broken";
    const n = this.ghost;
    this.say([["R", "Aap... aapka naam kya hai?", "What... what is your name?"]], () => {
      Sound.silent = true;
      n.lookDown = false;                                    // she lifts her head. Nothing else of her moves.
      // one sound, 18 seconds long, played once. The lantern follows it; on its loudest hit, she's gone.
      this.nameFx = { a: Sound.clip("naam-tension", 1), t: 0, at: 0, n };
    });
  },
  // how loud the sound is at a moment (0-1), 20 times a second, measured from the file itself
  NAME_ENV: "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000110001100000000010000111011000110001210001111111111111011101221102311111122221111222123211351103632212344443222555236422893325c733267874422464474654327c987bha6ib6549hf986cefi7ltc65jw784hzd865ac77bdahcb854347743222111000000000000000000000000000000000000000000000000000",
  NAME_GONE: 13.7,                                           // (the loudest hit)
  nameEnv(at) { const c = this.NAME_ENV[Math.floor(at * 20)]; return c ? parseInt(c, 36) / 35 : 0; },
  updateName(dt) {
    const F = this.nameFx; F.t += dt;
    // the sound's own clock while it plays (so the flashes land on its beats); the game's if it can't play
    const a = F.a, playing = a && !a.paused && a.currentTime > 0.02;
    F.at = Math.max(F.at, playing ? a.currentTime : F.t);
    const at = F.at, e = this.nameEnv(at);
    if (!F.gone) {
      if (at < 9) {                                              // the quiet part: the flame shivers with the sound
        Chai.lampOver = 1.4 * (Math.random() < e * 3 ? 0.25 : 0.9 + Math.random() * 0.1);
      } else {                                                  // then it goes mad: a flash on every beat, black between
        const on = e > 0.14 && (e > 0.5 || Math.random() < 0.85);
        if (on !== Chai.lampLit) Chai.lightLamp(on);
        Chai.lampOver = on ? 1.4 + e * 5 : 0;
      }
      if (at >= this.NAME_GONE) { Chai.lightLamp(true); Chai.lampOver = 7; F.flash = F.t; F.gone = true; }      // the biggest flash...
    } else if (!F.dark && F.t >= F.flash + 0.06) {
      F.dark = true; Chai.lampOver = 0; Chai.lightLamp(false);   // ...and black. She's gone.
      NPC.remove(F.n); this.ghost = null;
    } else if (F.dark && !F.back && at >= 16.3) {
      F.back = true; Chai.lampOver = null; Chai.lightLamp(true); Chai.flicker = 1.5;    // the light comes back. Nobody there.
    }
    if (at >= 18 && !F.done) {
      F.done = true; this.nameFx = null; Chai.lampOver = null;
      if (!Chai.lampLit) Chai.lightLamp(true);
      if (F.n && this.ghost === F.n) { NPC.remove(F.n); this.ghost = null; }
      this.say([["R", "...Chali gayi.", "...She's gone."], ["R", "Naam nahi poochhna tha... maine galti kar di.", "I wasn't supposed to ask her name... I made a mistake."],
                ["R", "Chai bhi nahi pi... sikke bhi nahi chhode.", "She didn't drink her chai... didn't leave her coins."]], () => { Sound.silent = false; this.go("close"); });
    }
  },
  stayQuiet() {
    this.say([["R", "(Nahi. Naam nahi poochhna.)", "(No. Never ask her name.)"]], () => {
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
      n.state = "walk";
      NPC.walk(n, [[STALL.x + 0.6, 0.6], [BENCH.x + 0.4, -3.6], [BENCH.x + 0.15, BENCH.z + 0.62]], () => {
        n.face = 0;
        n.p.root.updateMatrixWorld(true);
        const hip = n.p.bones["upperleg01.L"].getWorldPosition(new THREE.Vector3()).y - n.p.root.position.y;
        Chapter1.sitDown = { n, t: 0, z0: n.p.root.position.z, z1: BENCH.z - 0.04, drop: Math.max(0.2, hip - (World.bench.position.y + 0.495 + 0.075)) };
        this.seated = true;
      });
      this.go("coins");
    });
  },
  coinsLabel() { return this.step === "coins" ? H("Sikke uthao", "Pick up the coins") : null; },
  onCoins() {
    if (this.step !== "coins") return;
    Chapter1.coins.visible = false;
    Sound.coin();
    this.step = "listening";
    this.say([["R", "Phir do sikke. Phir 2006.", "Two coins again. 2006 again."]], () => setTimeout(() => this.whisper(), 1500));
  },
  // from the bench, across the dark road, she says his name
  whisper() {
    const G = this.GHOST;
    Chai.flicker = 1.5;
    this.say([[G, "...Raghu.", "...Raghu."], ["R", "...!", "...!"], [G, "Bada ho gaya hai.", "You've grown up."],
              ["R", "...Aap... mujhe jaanti ho?", "...You... know me?"]], () => this.vanish());
  },
  vanish() {
    Chai.flicker = 3; Sound.whisper();
    setTimeout(() => {
      Chapter1.sitDown = null;
      if (this.ghost) { NPC.remove(this.ghost); this.ghost = null; }
      World.benchKulhad.visible = true;                      // only her empty kulhad is left on the bench
      Sound.silent = false;
      this.say([["R", "...Phir gayab.", "...Gone again."], ["R", "Woh mera naam jaanti hai...", "She knows my name..."],
                ["R", "Aur woh awaaz... kahin suni hai.", "And that voice... I've heard it before."]], () => this.go("close"));
    }, 700);
  },
  leaveForForest() {
    const n = this.ghost;
    Chapter1.sitDown = null;
    n.p.sit = false; n.p.sitDrop = 0;
    n.state = "walk";
    Sound.whisper();
    this.go("letGo");
    NPC.walk(n, [[BENCH.x + 1.2, BENCH.z + 0.5], [BENCH.x + 1.4, -6.5], [BENCH.x + 1.9, -9.5], [BENCH.x + 2.6, -13]], () => {
      NPC.remove(n); this.ghost = null;
      Sound.silent = false;
      this.say([["R", "Chali gayi... jungle mein.", "Gone... into the forest."], ["R", "Woh mera naam jaanti hai...", "She knows my name..."],
                ["R", "Aur woh awaaz... kahin suni hai.", "And that voice... I've heard it before."]], () => this.go("close"));
    });
  },

  /* ---------- the walk home ---------- */
  closeStall() { Chapter1.closeStall.call(this); },
  tableLabel() { return this.step === "lampTable" ? H("Lalten rakho", "Put the lantern down") : null; },
  onTable() {
    if (this.step !== "lampTable") return;
    Player.holdLantern(false);
    World.lanternAtHome.visible = true; World.lanternAtHome.userData.flame.visible = true;
    World.tableLight.intensity = 0.9;
    Sound.clink(0.3);
    World.bed.userData.label = TXT.sleepBed;
    this.go("sleep");
  },
  bedBlocked() {
    if (this.step === "door" || this.step === "home" || this.step === "knockBack") return H("Pehle darwaza band kar deta hoon.", "First I'll shut the door.");
    if (this.step === "knockDoor" || this.step === "knocking" || this.step === "knockLamp") return H("Koi darwaze pe hai...", "Someone's at the door...");
    if (this.step === "handsWatch" || this.step === "handsGone") return H("Khidki pe... kuch hai.", "Something's at the window...");
    if (this.step === "shadows") return H("...Deewar pe... ye kaun?", "...On the wall... who is that?");
    if (this.step === "coinsTrunk") return H("Pehle sikke bakse mein rakh deta hoon.", "First I'll put the coins in the trunk.");
    if (this.step === "lampTable") return H("Pehle lalten mez pe rakh deta hoon.", "First I'll put the lantern on the table.");
    return null;
  },
  // the first time he lies down: three knocks in the dark, and her voice. (horror)
  knockNight() {
    this.knocked = true;
    this.go("knocking", true);                 // (until he goes to the door, the bed is not for sleeping)
    Player.cineHold();
    Player.holdLantern(false);
    Story.objective(null);
    World.bed.userData.label = TXT.bed;
    $("fade").classList.remove("out");
    World.setTimeOfDay(1.25); World.goTime(1.25);
    World.lanternAtHome.userData.flame.visible = false; World.tableLight.intensity = 0;     // (the lantern on the table has gone out)
    setTimeout(() => { Sound.silent = true; }, 1500);
    setTimeout(() => Sound.knock(3, 2.2), 3200);                         // three loud knocks in the dark. Only three.
    setTimeout(() => {
      $("fade").classList.add("out");
      Player.wakeUp(() => this.say([["R", "...Kaun hai?", "...Who is it?"]], () => {
        // no answer. Nothing. Too dark to see: the lantern on the table first
        setTimeout(() => this.go("knockLamp"), 1400);
      }));
    }, 5000);
  },
  // the lantern on the table: lit, and left there (he goes to the door without it)
  homeLampLabel() { return this.active && this.step === "knockLamp" ? H("Lalten jalao", "Light the lantern") : null; },
  onLightLamp() {
    if (!this.homeLampLabel()) return;
    Sound.burst(3200, 0.6, 0.18, 0.12, "highpass"); setTimeout(() => Sound.burst(700, 0.8, 0.1, 0.4, "lowpass"), 120);   // (a matchstick)
    World.lanternAtHome.userData.flame.visible = true; World.tableLight.intensity = 0.9;
    this.go("knockDoor");
  },
  atDoor() {
    this.go("knockOpen", true); Story.objective(null);
    this.farOff();
  },
  // through the open door: someone in the fog by the lane, looking at the house. The lantern blinks. No one.
  async farOff() {
    const n = Horror.ghost(World.doorSpot.x + 0.1, World.doorSpot.z - 3.8, 0); n.collider.disabled = true;
    const H_ = n.p.root.position; Horror.coldLight(new THREE.Vector3(H_.x + 0.9, 2.3, H_.z - 0.9), 3.4, 7);
    Film.rimUp = 1; Sound.hit(1); Sound.dread(3);
    await Horror.gwait(2100);
    const TL = World.tableLight, i = TL.intensity; TL.intensity = 0.04; await Horror.gwait(220);
    NPC.remove(n); Horror.coldLight(null); Film.rimUp = 0; TL.intensity = i;
    await Horror.gwait(700);
    this.prints.visible = true;                       // wet footprints: from the door, down to the road... (if he follows them: they end at the bench. Nothing there.)
    Sound.dread(5);
    this.say([["R", "...Koi nahi hai.", "...Nobody."],
              ["R", "Ye... geele pairon ke nishaan?", "These... wet footprints?"],
              ["R", "Aaj toh baarish bhi nahi hui...", "It didn't even rain today..."]], () => this.go("knockBack"));
  },
  sleepNight() {
    if (!this.knocked) { this.knockNight(); return; }
    if (!this.handsDone) {                      // (horror) he sits on the bed... at the window: her, holding the bars, two red eyes
      this.handsDone = true; this.step = "handsWatch"; Story.objective(null);
      const b = World.bed.position, H = Horror.hands;
      Player.sit(b.x + 0.32, b.z - 0.2, Math.atan2(-(H.x1 - (b.x + 0.32)), -(H.winZ - (b.z - 0.2))));   // (sitting, facing the window)
      Horror.windowOn(true);
      return;
    }
    this.nightEnd(1500);
  },
  nightEnd(wait) {
    Player.cineHold();
    Sound.silent = false;
    World.bed.userData.label = TXT.bed;
    Player.holdLantern(false);
    $("fade").classList.remove("out");
    Story.objective(null);
    setTimeout(() => {
      World.warmUp([Chapter1.ghostPerson.root]);
      Chapter.card(H("Adhyay 3", "Chapter 3"), H("Sarpanch", "The Sarpanch"), () => Chapter3.start(), 4200);
    }, wait);
  },
  // he goes to look. The lantern blinks: the window is empty. Silence. Then the lantern dies... and she is in the room.
  async windowScare() {
    this.step = "handsGone"; Story.objective(null);
    const H_ = Horror.hands, TL = World.tableLight, fl = World.lanternAtHome.userData.flame, bright = TL.intensity || 0.9, fade = $("fade");
    Player.cineHold(); Player.cine.look = new THREE.Vector3(H_.x1, 1.52, H_.winZ);
    await Horror.gwait(700);
    TL.intensity = 0.03; Sound.burst(400, 1.2, 0.25, 0.2, "lowpass");
    await Horror.gwait(200);
    Horror.windowOn(false); TL.intensity = bright; Sound.silent = true;                    // ...nobody there
    await Horror.gwait(1700);
    TL.intensity = 0; fl.visible = false; Sound.burst(260, 1.2, 0.25, 0.2, "lowpass");     // the lantern goes out by itself
    await Horror.gwait(450);
    const n = Horror.ghost(Player.pos.x, Player.pos.z, 0);
    Horror.jump(n); Sound.clip("cheekh", 1);
    await Horror.gwait(720);
    fade.style.transition = "none"; fade.classList.remove("out");                          // black. Only her laugh, dying away
    Horror.endJump(); NPC.remove(n);
    await this.faint(fade);
    fl.visible = false; TL.intensity = 0; fade.style.transition = "";
    this.nightEnd(600);
  },
  // she was in his face: his legs go. He falls on his back, and from the floor he sees her come closer between two blinks...
  // she kneels by him, her hand comes to his face, and it's black. In the morning he is in bed, with the sheet pulled over him.
  async faint(fade) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), H_ = Horror.hands;
    const blk = (on, sec = 0) => { fade.style.transition = sec ? `opacity ${sec}s ease-in-out` : "none"; fade.classList.toggle("out", !on); };
    // (a clear spot on the floor, between the bed and the window)
    const F = V(H_.x1 - 2.05, 0.17, H_.winZ - 0.1), from = V(Math.max(Player.camPos.x, H_.x1 - 1.6), Player.eye, THREE.MathUtils.clamp(Player.camPos.z, H_.winZ - 0.6, H_.winZ + 0.6));
    const look = V(H_.x1 - 0.5, 0.62, H_.winZ);
    await Horror.gwait(110);
    // down he goes: the window slides away under the roof, then the floor hits him
    Horror.shot({
      dur: 0.62, linear: true,
      posFn: (k) => from.clone().lerp(F, k).setY(from.y + (F.y - from.y) * k * k),
      lookFn: (k) => V(H_.x1, 1.5, H_.winZ).lerp(V(H_.x1 - 0.9, 2.9, H_.winZ), Math.sin(Math.min(1, k * 1.15) * Math.PI / 2)),
      rollFn: (k) => 0.35 * k * k,
    });
    Horror.coldLight(V(H_.x1 - 0.35, 1.9, H_.winZ + 0.35), 0.5, 4.5); Film.rimUp = 0.8;
    blk(false);
    await Horror.gwait(620);
    Sound.bodyFall(); blk(true);
    await Horror.gwait(500);
    // lying on the floor, his head to one side. The room swims.
    const canvas = World.renderer.domElement, blur = (px, sec) => { canvas.style.transition = sec ? `filter ${sec}s` : "none"; canvas.style.filter = px ? `blur(${px}px) brightness(1.7)` : ""; };
    $("wakeShade").classList.add("on"); blur(7, 0);
    Horror.shot({ dur: 14, linear: true, p0: F.clone(), p1: F.clone().add(V(0, 0.015, 0)), l0: look.clone(), l1: look.clone(), rollFn: (k) => 0.62 + 0.05 * Math.sin(k * 19) });
    let beating = true;
    (async () => { for (let g = 620; beating; g += 90) { Sound.heart(1); await Horror.gwait(g); } })();       // (his heart: fast, then slower and slower)
    const stand = [[0.75, 0], [1.3, -0.04]];                                                                // how far from the window she stands
    blk(false, 0.5); blur(1.2, 1.4);
    await Horror.gwait(1500);
    let her = null;
    for (const [d, dz] of stand) {
      blk(true, 0.16); await Horror.gwait(300);
      if (her) NPC.remove(her);
      her = Horror.ghost(H_.x1 - d, H_.winZ + dz, -Math.PI / 2); her.collider.disabled = true;
      await Horror.gwait(60);
      blk(false, 0.2); Sound.step("floor", 0.8);
      await Horror.gwait(1350);
    }
    // the last blink: she is kneeling right over him
    blk(true, 0.2); await Horror.gwait(420);
    NPC.remove(her);
    her = Horror.ghost(F.x + 0.72, F.z - 0.02, -Math.PI / 2); her.collider.disabled = true;
    her.lift = -0.72; her.p.stoop = 0.35;                                                                 // (kneeling: her legs are simply under the floor)
    const h0 = V(F.x + 0.5, 0.42, F.z + 0.16), hand = h0.clone(), to = V(F.x + 0.2, 0.24, F.z + 0.06);
    her.reach = { R: { pos: hand, w: 1 } };
    Horror.shot({ dur: 9, linear: true, p0: F.clone(), p1: F.clone(), l0: V(F.x + 0.8, 0.6, F.z), l1: V(F.x + 0.8, 0.6, F.z), roll: 0.5 });
    await Horror.gwait(60);
    blk(false, 0.3); Sound.whisper();
    for (let t = 0; t < 1; t += 0.02) { hand.lerpVectors(h0, to, t * t * (3 - 2 * t)); await Horror.gwait(34); }
    // his eyes close
    blk(true, 0.7);
    await Horror.gwait(1100);
    beating = false; her.lift = 0; her.p.stoop = 0; NPC.remove(her); Film.rimUp = 0; Horror.coldLight(null); blur(0, 0); $("wakeShade").classList.remove("on");
    // in the dark: a sheet, pulled softly over him. And her bangles.
    Sound.cloth(1); await Horror.gwait(900); Sound.bangles(0.6);
    await Horror.gwait(1700);
    this.fainted = true;
  },
  benchLabel() { return null; },
  onBench() {},

  /* ---------- every frame ---------- */
  update(dt) {
    if (this.lid) {                                    // the trunk lid swings open on its hinge
      const L_ = this.lid; L_.t += dt;
      const k = Math.min(1, L_.t / 1.0), e = 1 - Math.pow(1 - k, 3);
      World.trunk.lidPivot.rotation.x = L_.from + (L_.to - L_.from) * e;
      if (k >= 1) this.lid = null;
    }
    if (this.nameFx) this.updateName(dt);
    if (this.lunge) {
      const L_ = this.lunge; L_.t += dt;
      const k = Math.min(1, L_.t / 0.35);
      L_.n.p.root.position.z = L_.z0 + 0.45 * k * k;
      if (k >= 1) this.lunge = null;
    }
    if (!this.active) return;
    this.t += dt;
    const P = Player.pos;
    if (this.step === "backToThela" && Math.hypot(P.x - STALL.x, P.z - STALL.z) < 3.4) this.go("takeStall2");
    if (this.step === "wait" && Chai.inStall && World.time > 1.13) {
      this.waitT += dt;
      if (this.waitT > 12 && !Game.thinking) this.arrive();
    }
    // rule five: if he goes after her, the lantern trembles and she warns him
    if (this.step === "letGo" && !this.followWarned && (P.z < -1.5 || Math.hypot(P.x - BENCH.x, P.z - BENCH.z) < 3)) {
      this.followWarned = true;
      Chai.flicker = 2.5; Sound.whisper();
      this.say([[this.GHOST, "Peechhe mat aana, Raghu.", "Don't follow me, Raghu."], ["R", "(Uska peechha nahi karna...)", "(I mustn't follow her...)"]]);
    }
    if (this.step === "home" && World.insideHouse(P.x, P.z)) this.go("door");
    if (this.step === "knockDoor" && World.door.open) this.atDoor();
    if (this.step === "handsWatch") {                  // (he hasn't gone to look yet: nails on the iron, now and then)
      this.nailT = (this.nailT || 0) + dt; if (this.nailT > 9) { this.nailT = 0; Sound.burst(2600, 0.5, 0.12, 0.6, "highpass"); }
    }
    // her at the window: go near, and they're gone
    if (this.step === "handsWatch" && Horror.windowShown && Math.hypot(P.x - Horror.hands.x1, P.z - Horror.hands.winZ) < 2.1) {
      this.windowScare();
    }
    if (this.step === "knockBack" && !World.door.open && World.insideHouse(P.x, P.z)) {
      this.step = "sleep"; Story.objective(null); Sound.silent = false; World.bed.userData.label = TXT.sleepBed;
    }
    if (this.step === "door" && !World.door.open && World.insideHouse(P.x, P.z)) this.go(this.askedName ? "lampTable" : "coinsTrunk");
  },
};

/* ---------- a choice in the story: press 1 or 2 ---------- */
// (only the keyboard: the mouse still looks around, and never touches the choice)
const Choice = {
  cb: null, n: 0,
  show(opts, cb) {
    const el = $("choice");
    el.innerHTML = opts.map((o, i) => `<div class="opt"><b>${i + 1}</b>${L(o)}</div>`).join("") +
      `<p class="hint">${L(H("Keyboard pe 1 ya 2 dabao", "Press 1 or 2 on the keyboard"))}</p>`;
    el.classList.add("show");
    this.cb = cb; this.n = opts.length;
  },
  pick(i) {
    if (!this.cb || i >= this.n) return;
    const cb = this.cb; this.cb = null;
    $("choice").classList.remove("show");
    Sound.clink(0.2);
    cb(i);
  },
};
addEventListener("keydown", (e) => {
  if (!Choice.cb || Game.state !== "play" || e.repeat) return;            // (not while paused)
  if (e.key === "1" || e.code === "Digit1" || e.code === "Numpad1") Choice.pick(0);
  else if (e.key === "2" || e.code === "Digit2" || e.code === "Numpad2") Choice.pick(1);
});
