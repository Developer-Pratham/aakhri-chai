/* =========================================================
   AAKHRI CHAI - STORY (Prologue: "Ghar")
   The story is a list of steps. Each step has an objective
   (the task shown at the top-left) and something that moves
   it on (walking somewhere, using something, a talk ending).

     arrive -> rest -> door (Kaki knocks) -> talk
            -> feed (give Gauri hay) -> thela -> free
   ========================================================= */
"use strict";

// the tasks, in both languages. Each has the task, and what Raghu says to himself about it
// (shown under the task, and said as a caption when the task appears).
const T_ = (th, te, sh, se) => ({ task: H(th, te), say: H(sh, se) });
const OBJ = {
  inside: T_("Ghar ke andar jaao", "Go inside the house", "Chalo... andar chalta hoon.", "Well... let's go inside."),
  rest: T_("Thoda aaram karo", "Rest for a while", "Bahut thak gaya hoon. Thoda baith jaata hoon.", "I'm so tired. I'll sit down for a bit."),
  feed: T_("Gauri ko chaara khilao", "Feed Gauri", "Gauri bhookhi hai. Chaara le aata hoon.", "Gauri's hungry. Let me get her some hay."),
  trough: T_("Chaara Gauri ki naad mein daalo", "Put the hay in Gauri's trough", "Ab ise uski naad mein daal deta hoon.", "Now I'll put it in her trough."),
  thela: T_("Babuji ka thela dekho", "Go and see Babuji's cart", "Babuji ka thela dekh aata hoon.", "I'll go and see Babuji's cart."),
  arriveDoor: T_("Darwaza band karo", "Close the door", "Darwaza band kar deta hoon.", "I'll shut the door."),
  freeDoor: T_("Darwaza band karo", "Close the door", "Darwaza band kar deta hoon.", "I'll shut the door."),
  freeSleep: T_("So jao", "Go to sleep", "Kal subah jaldi uthna hai.", "Have to be up early tomorrow."),
  free: T_("Ghar jaake so jao", "Go home and sleep", "Raat ho gayi. Ghar chal ke sota hoon. Kal subah thela kholna hai.", "It's night. I'll go home and sleep. Tomorrow morning I open the cart."),
};

const Story = {
  step: "arrive",
  t: 0,               // seconds in the current step
  kaki: null,

  /* ---------- the task at the top-left ----------
     The very first task appears big in the middle of the screen, then
     shrinks and slides to the top-left corner - so the player learns
     where every next task will show up. */
  objRaw: null,
  firstShown: false,
  objective(o, quiet) {
    const el = $("objective");
    if (!o) { el.classList.remove("show"); this.objRaw = null; return; }
    if (this.objRaw === o && el.classList.contains("show")) return;
    this.objRaw = o;
    el.classList.remove("show", "new");
    // Raghu says the line out loud too (as a caption)
    if (o.say && !quiet) Game.think([o.say]);
    setTimeout(() => {
      if (this.objRaw !== o) return;            // (another objective, or none, came in the meantime)
      this.refreshLanguage();
      if (!this.firstShown) { this.firstShown = true; this.bigFirst(el); return; }
      el.classList.add("show", "new");
    }, 350);
  },
  bigFirst(el) {
    // start in the centre, 2x bigger...
    el.style.transition = "none";
    el.classList.add("show", "intro");
    const r = el.getBoundingClientRect();
    const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight * 0.4 - (r.top + r.height / 2);
    el.style.transform = `translate(${dx}px, ${dy}px) scale(2)`;
    el.getBoundingClientRect();                     // (makes the browser apply the start position now)
    el.style.transition = "";
    // ...then after a moment glide to the corner
    setTimeout(() => {
      el.style.transition = "transform 1.1s cubic-bezier(.6,0,.2,1), opacity .6s";
      el.style.transform = "";
      el.classList.remove("intro");
      setTimeout(() => { el.style.transition = ""; }, 1200);
    }, 2800);
  },
  refreshLanguage() {
    const o = this.objRaw;
    if (!o) return;
    $("obj-text").textContent = L(o.task || o);
    $("obj-say").textContent = o.say ? "\u201C" + L(o.say) + "\u201D" : "";
  },
  go(step, objective) {
    this.step = step;
    this.t = 0;
    if (objective !== undefined) this.objective(objective);
  },

  init() {
    this.go("arrive");
  },
  // called once the opening thoughts are done
  begin() { this.objective(OBJ.inside); },

  /* ---------- Kamla Kaki ---------- */
  async loadKaki() {
    await ASSETS.loadCharacters(["kamla"]);
    const k = People.create("kamla");
    k.stoop = 0.12;                 // she bends forward a little
    k.stride = 0.75;                // short steps in a saree
    k.walkRate = 5.6;
    k.root.visible = false;
    World.scene.add(k.root);
    k.collider = { type: "circle", x: 0, z: 0, r: 0.32, disabled: true };
    World.colliders.push(k.collider);
    this.kaki = k;
  },
  placeKaki(x, z, yaw) {
    const k = this.kaki;
    k.root.position.set(x, 0, z);
    k.root.rotation.y = yaw;
    k.root.visible = true;
    k.collider.disabled = false;
  },
  kakiHead() {
    const v = new THREE.Vector3();
    this.kaki.bones.head.getWorldPosition(v);
    v.y -= 0.12;               // aim a little below her eyes, so she sits above the caption
    return v;
  },

  /* ---------- the knock (a short movie scene) ---------- */
  knockScene() {
    this.go("door", null);
    Story.objective(null);
    World.closeDoorQuietly();                 // the door has shut by itself
    const D = World.doorSpot;
    this.placeKaki(D.x, D.z - 0.6, 0);
    document.body.classList.add("cine");
    Player.cineHold();
    setTimeout(() => {
      Sound.knock();
      setTimeout(() => Game.think([{ who: NAMES.outside, text: H("Raghu? Beta... andar hai?", "Raghu? Beta... are you in there?") },
        H("Is waqt... kaun?", "Who could it be... now?")], () => {
        // Raghu gets up, walks to the door and opens it
        if (Player.mode === "sit") Player.stand();
        Player.cineHold();
        Player.cineWalk(D.x + 0.15, D.z + 0.85, new THREE.Vector3(D.x, 1.5, D.z), () => {
          World.toggleDoor();
          setTimeout(() => this.startTalk(), 900);
        });
      }), 700);
    }, 900);
  },

  /* ---------- the talk ---------- */
  startTalk() {
    this.go("talk", null);
    Game.clearThoughts();
    if (Player.mode === "sit") Player.stand();
    if (Player.mode === "look") Player.endLook();
    document.body.classList.add("cine");            // black bars top and bottom
    Player.focusOn(() => this.kakiHead());
    const K = (hi, en) => ({ who: NAMES.kaki, text: H(hi, en) });
    const R = (hi, en) => H(hi, en);
    Game.think([
      K("Raghu? Arre... tu aa gaya, beta.", "Raghu? Oh... you've come, beta."),
      R("Namaste, Kaki.", "Namaste, Kaki."),
      K("Babuji roz tera naam lete the. Tu aa nahi paaya... koi baat nahi.", "Babuji spoke of you every day. You couldn't make it... it's alright."),
      R("Naukri bhi chali gayi, Kaki.", "I lost my job too, Kaki."),
      K("Toh Babuji ka thela khol le. Gaon wale aaj bhi unki chai yaad karte hain.", "Then open Babuji's cart. The village still misses his chai."),
      K("Jaise woh banate the... kam cheeni, kulhad mein.", "The way he made it... less sugar, in a kulhad."),
      K("Bas andhera hone se pehle dukaan band kar dena. Us sadak pe ek batti tak nahi jalti.", "Just close up before dark. There isn't a single light on that road."),
      R("Babuji bhi jaldi band karte the?", "Did Babuji close early too?"),
      K("...Woh toh poori raat baithe rehte the. Lalten jala ke.", "...He sat there all night. With his lantern lit."),
      K("Khair. Gauri ko chaara daal dena, subah se bhookhi hai. Main chalti hoon.", "Anyway. Give Gauri some hay, she hasn't eaten since morning. I'll be going."),
    ], () => this.endTalk());
  },
  endTalk() {
    document.body.classList.remove("cine");
    Player.endFocus();
    World.goTime(0.93, 0.02);                // by the time Kaki has gone, it's evening
    // Kaki walks home: around the house, across the lane to her door
    const D = World.doorSpot;
    this.kakiPath = [[D.x + 0.2, D.z - 1.6], [-1.6, 13.6], ...World.kakiHomePath().slice(3)];   // (around Babuji's vegetable plots)
    this.kakiLeg = 0;
    Game.think([H("Kam cheeni, kulhad mein...", "Less sugar, in a kulhad..."), H("Babuji ki chai. Raat bhar...? Kiske liye?", "Babuji's chai. All night...? For whom?")],
      () => this.go("feed", OBJ.feed));
  },

  /* ---------- events from the world ---------- */
  onHayTaken() {
    if (this.step === "feed") this.objective(OBJ.trough);
  },
  onCowFed() {
    if (this.step === "feed") {
      this.go("thela", OBJ.thela);
      World.goTime(1.1, 0.0035);          // after Gauri, the night comes slowly (about 50 seconds)
    }
  },
  onThela() {
    if (this.step === "thela") {
      Game.think([H("Babuji ka thela...", "Babuji's cart..."), H("Bees saal. Har roz. Isi jagah.", "Twenty years. Every day. Right here."),
        H("Ab is par dhool jami hai.", "Now it's covered in dust."), H("Kal subah. Babuji ki tarah.", "Tomorrow morning. Just like Babuji.")],
        () => this.go("free", OBJ.free));
    } else {
      Game.think([H("Babuji ka thela.", "Babuji's cart."), H("Kal se... main.", "From tomorrow... it's me.")]);
    }
  },

  /* ---------- every frame ---------- */
  update(dt) {
    this.t += dt;
    const P = Player.pos;
    const inside = World.insideHouse(P.x, P.z);

    switch (this.step) {
      case "free":
        if (inside) { if (World.door.open) this.go("freeDoor", OBJ.freeDoor); else { this.go("freeSleep", OBJ.freeSleep); World.bed.userData.label = TXT.sleepBed; } }
        break;
      case "freeDoor":
        if (!World.door.open && inside) { this.go("freeSleep", OBJ.freeSleep); World.bed.userData.label = TXT.sleepBed; }
        break;
      case "arrive":
        if (inside) { if (World.door.open) this.go("arriveDoor", OBJ.arriveDoor); else this.go("rest", OBJ.rest); }
        break;
      case "arriveDoor":
        if (!World.door.open && inside) this.go("rest", OBJ.rest);
        break;

      case "rest":
        // Kaki comes once Raghu has sat down and said his lines (or after a while)
        if (!this.kaki) break;
        if ((Game.satOnce && !Game.thinking && !Game.thoughts.length && (this.restT = (this.restT || 0) + dt) > 1.5) || this.t > 75) {
          this.knockScene();
        }
        break;

      case "talk":
        this.faceKaki(P, dt);
        break;

      default:
        break;
    }

    // Kaki walking home
    const k = this.kaki;
    if (k && this.kakiPath) {
      const [tx, tz] = this.kakiPath[this.kakiLeg];
      const pos = k.root.position;
      const dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
      if (d < 0.15) {
        this.kakiLeg++;
        if (this.kakiLeg >= this.kakiPath.length) {       // she's home
          this.kakiPath = null;
          k.root.visible = false;
          k.collider.disabled = true;
        }
      } else {
        const sp = 1.0;
        pos.x += (dx / d) * sp * dt; pos.z += (dz / d) * sp * dt;
        const want = Math.atan2(dx, dz);
        let diff = want - k.root.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        k.root.rotation.y += diff * Math.min(1, dt * 5);
        k.state = "walk";
      }
    }
    if (k && k.root.visible && !Chapter0.active) {
      if (!this.kakiPath) k.state = "idle";
      People.pose(k, dt);
      // a small nod while she speaks
      if (Game.thinking && Game.thinking.who === NAMES.kaki && Game.thinking.shown < Game.thinking.len)
        k.bones.head.rotation.x += Math.sin(this.t * 7) * 0.05;
      k.collider.x = k.root.position.x; k.collider.z = k.root.position.z;
    }
  },
  // turn Kaki (body, then head) towards Raghu
  faceKaki(P, dt) {
    const k = this.kaki;
    const want = Math.atan2(P.x - k.root.position.x, P.z - k.root.position.z);
    let diff = want - k.root.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    if (Math.abs(diff) > 0.5 || this.step === "talk") k.root.rotation.y += diff * Math.min(1, dt * 2.5);
  },
};
