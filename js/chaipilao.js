/* =========================================================
   AAKHRI CHAI - "MUJHE BHI CHAI PILAO"
   A small way for players who loved the game to support it:
   three chai-sized amounts, each with its own UPI QR code.
   The QR codes are made in the browser (lib/qrcode.js), from a
   standard UPI payment link, so any UPI app can scan them.
   On a phone, tapping "UPI app mein kholo" opens the UPI app directly.
   ========================================================= */
"use strict";

const Support = {
  UPI: "prathammaanyadav2003@okicici",
  NAME: "Pratham",
  TIERS: [
    { amt: 21, name: H("Ek Cup Chai", "A Cup of Chai"), line: H("Raghu ke thele se ek garam cup.", "One hot cup from Raghu's cart.") },
    { amt: 51, name: H("Chai Biscuit", "Chai and Biscuits"), line: H("Chai ke saath do biscuit, dubo ke.", "Chai with two biscuits, for dunking.") },
    { amt: 101, name: H("Poore Gaon ke liye Chai", "Chai for the Whole Village"), line: H("Bhola se Phoolmati tak, sabko ek cup.", "A cup for everyone, from Bhola to Phoolmati.") },
  ],
  link(t) {
    return `upi://pay?pa=${this.UPI}&pn=${encodeURIComponent(this.NAME)}${t.amt ? `&am=${t.amt}.00` : ""}&cu=INR&tn=${encodeURIComponent("Aakhri Chai - " + t.name.en)}`;
  },
  qr(text) {
    const q = qrcode(0, "M"); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  },
  // a little kulhad (clay cup) with steam, drawn in SVG
  kulhad(size = 22) {
    return `<svg class="kicon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path class="st" d="M9 6c-1-1.5 1-2.5 0-4M13 6c-1-1.5 1-2.5 0-4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M4 9h16l-2.3 11.2a1.6 1.6 0 0 1-1.6 1.3H7.9a1.6 1.6 0 0 1-1.6-1.3z" fill="#b5532f"/>
      <ellipse cx="12" cy="9" rx="8" ry="1.9" fill="#d9774a"/><ellipse cx="12" cy="9.2" rx="6.3" ry="1.2" fill="#6b3a1e"/>
      <path d="M6.6 13.5h10.8" stroke="#8e3d20" stroke-width=".8" opacity=".7"/></svg>`;
  },
  // the button (title screen and endings screen)
  button() {
    const b = document.createElement("button");
    b.className = "support-btn";
    b.innerHTML = `${this.kulhad(22)}<span data-hi="Mujhe bhi chai pilao" data-en="Buy me a chai too">${L(H("Mujhe bhi chai pilao", "Buy me a chai too"))}</span>`;
    b.addEventListener("click", (e) => { e.stopPropagation(); this.open(); });
    return b;
  },
  // first: four choices. Pick one, and only then its QR code opens.
  open() {
    if (document.pointerLockElement) document.exitPointerLock();
    let el = $("support");
    if (!el) { el = document.createElement("div"); el.id = "support"; document.body.appendChild(el); }
    const opts = [...this.TIERS.map((t, i) => ({ ...t, i })), { i: 3, custom: true, name: H("Jitna Dil Kare", "As Much As You Like"), line: H("Apni marzi ki chai.", "Your own kind of chai.") }];
    el.innerHTML = `<div class="sup-box">
      <button class="sup-close" aria-label="close">×</button>
      <h2>${L(H("Mujhe bhi chai pilao", "Buy me a chai too"))}</h2>
      <p class="sup-sub">${L(H("Game achha laga? Raghu ke thele se ek chai bhej do.", "Liked the game? Send a chai from Raghu's cart."))}</p>
      <div class="tiers">${opts.map((t) => `
        <button class="tier t${t.i}" data-i="${t.i}">
          <span class="cups">${t.custom ? this.kulhad(26).replace('fill="#b5532f"', 'fill="#8a6a4a"') : this.kulhad(26).repeat(t.i + 1)}</span>
          <b>${L(t.name)}</b>
          <span class="amt">${t.custom ? L(H("Aap chuno", "You choose")) : "₹" + t.amt}</span>
          <i>${L(t.line)}</i>
        </button>`).join("")}
      </div>
      <div class="sup-pay"></div>
      <p class="sup-thanks">${L(H("Shukriya. Lalten jalti rahegi.", "Thank you. The lantern stays lit."))}</p>
    </div>`;
    el.classList.add("show");
    const pay = el.querySelector(".sup-pay");
    const show = (t, amt) => {
      const tt = { name: t.name, amt };
      pay.innerHTML = `<div class="qr">${this.qr(this.link(tt))}</div>
        <div class="pay-side"><b>${L(t.name)}</b><span class="amt">${amt ? "₹" + amt : ""}</span>
        <p>${L(H("Kisi bhi UPI app se QR scan karo.", "Scan the QR with any UPI app."))}</p>
        <a class="pay" href="${this.link(tt)}">${L(H("Phone pe ho? UPI app mein kholo", "On a phone? Open in UPI app"))}</a>
        <p class="sup-upi">UPI: <b>${this.UPI}</b></p></div>`;
    };
    el.querySelectorAll(".tier").forEach((b) => b.addEventListener("click", () => {
      el.querySelectorAll(".tier").forEach((x) => x.classList.toggle("on", x === b));
      const t = opts[+b.dataset.i];
      Sound.clink && Sound.clink(0.25);
      if (!t.custom) { show(t, t.amt); return; }
      // your own amount: type it, and the QR follows
      pay.innerHTML = `<div class="custom"><label>${L(H("Kitne ki chai? (₹)", "How much chai? (₹)"))}</label>
        <input type="number" min="1" max="100000" step="1" value="31" inputmode="numeric"><button class="go">${L(H("QR banao", "Make QR"))}</button></div>`;
      const inp = pay.querySelector("input");
      const go = () => { const v = Math.max(1, Math.min(100000, Math.round(+inp.value || 0))); show(t, v); };
      pay.querySelector(".go").addEventListener("click", go);
      inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go(); });
      inp.focus();
    }));
    el.querySelector(".sup-close").addEventListener("click", () => el.classList.remove("show"));
    el.addEventListener("click", (e) => { if (e.target === el) el.classList.remove("show"); });
  },

  /* ---------- end credits: a slow roll over the dark, a lantern glowing at the bottom ----------
     Click, E, Space or Esc skips to the endings screen. */
  credits(onDone) {
    if (document.pointerLockElement) document.exitPointerLock();
    Game.state = "ended";
    let el = $("credits");
    if (!el) { el = document.createElement("div"); el.id = "credits"; document.body.appendChild(el); }
    const role = (a, b) => `<div class="cr-role"><span>${L(a)}</span><b>${L(b)}</b></div>`;
    el.innerHTML = `<div class="cr-lantern"><div class="cr-flame"></div></div>
      <div class="cr-roll">
        <h1><img class="logo" src="assets/logo.png" alt="Aakhri Chai"></h1>
        <p class="cr-tag">${L(H("Har raat ek chai. Bees saal se.", "One chai every night. For twenty years."))}</p>
        <div class="cr-gap"></div>
        <h3>${L(H("Kahaani, design aur code", "Story, design and code"))}</h3>
        <p class="cr-name">Pratham</p>
        <div class="cr-gap"></div>
        <h3>${L(H("Kirdaar", "Characters"))}</h3>
        ${role(H("Raghu", "Raghu"), H("Babuji ka beta", "Babuji's son"))}
        ${role(H("Savitri Devi", "Savitri Devi"), H("Laal shawl wali", "The woman in the red shawl"))}
        ${role(H("Kamla Kaki", "Kamla Kaki"), H("Padosan, aur gawah", "The neighbour, and the witness"))}
        ${role(H("Babuji", "Babuji"), H("Jo bees saal chai banate rahe", "Who made her chai for twenty years"))}
        ${role(H("Bhairav Singh", "Bhairav Singh"), H("Sarpanch", "The Sarpanch"))}
        ${role(H("Munshi", "Munshi"), H("Jisne sirf khoda tha", "Who only dug"))}
        ${role(H("Jaggi", "Jaggi"), H("Truck wala", "The truck driver"))}
        ${role(H("Bhola", "Bhola"), H("Doodhwala", "The milkman"))}
        ${role(H("Ramdeen aur Chhotu", "Ramdeen and Chhotu"), H("Dada aur pota", "Grandfather and grandson"))}
        ${role(H("Dinesh", "Dinesh"), H("Dakiya", "The postman"))}
        ${role(H("Phoolmati aur Sunita", "Phoolmati and Sunita"), H("Maa aur beti", "Mother and daughter"))}
        ${role(H("Gauri", "Gauri"), H("Sabse samajhdaar", "The wisest of them all"))}
        <div class="cr-gap"></div>
        <p class="cr-ded">${L(H("Har us chaiwale ke naam,<br>jo raat bhar lalten jalaye rakhta hai.", "For every chaiwala<br>who keeps the lantern burning all night."))}</p>
        <div class="cr-gap"></div>
        <p class="cr-name">${L(H("Khelne ke liye shukriya.", "Thank you for playing."))}</p>
      </div>
      <p class="cr-skip"><span>Space dabaye rakhein: tez aage</span><span>Hold Space to fast forward</span></p>`;
    el.classList.add("show");
    if (Sound.warm) { Sound.warm(26); this._crT = setInterval(() => Sound.warm(26), 24000); }
    // the credits can't be skipped: holding Space makes them roll 3x faster, letting go brings them back to normal
    let done = false;
    const roll = el.querySelector(".cr-roll"), hint = el.querySelector(".cr-skip");
    const speed = (r) => { roll.getAnimations().forEach((a) => (a.playbackRate = r)); hint.classList.toggle("fast", r > 1); };
    const down = (e) => { if (e.code === "Space") { e.preventDefault(); if (!e.repeat) speed(3); } };
    const up = (e) => { if (e.code === "Space") speed(1); };
    const finish = () => {
      if (done) return; done = true;
      clearInterval(this._crT);
      removeEventListener("keydown", down); removeEventListener("keyup", up);
      el.classList.remove("show");
      setTimeout(onDone, 600);
    };
    addEventListener("keydown", down); addEventListener("keyup", up);
    roll.addEventListener("animationend", () => setTimeout(finish, 1500));
  },

  /* ---------- after an ending: which endings you've found, replay, and the chai button ---------- */
  ENDINGS: [
    { n: 1, name: H("Paisa", "Money") },
    { n: 2, name: H("Har Raat", "Every Night") },
    { n: 3, name: H("Roshni", "Light") },
  ],
  endings(found, now) {
    if (document.pointerLockElement) document.exitPointerLock();
    Game.state = "ended";
    let el = $("endings");
    if (!el) { el = document.createElement("div"); el.id = "endings"; document.body.appendChild(el); }
    const got = this.ENDINGS.filter((e) => found.includes(e.n)).length;
    el.innerHTML = `<div class="grain"></div><div class="end-box">
      <p class="hindi">${L(H("Aakhri Chai", "Aakhri Chai"))}</p>
      <h2>${L(H(`Aapne ${got} / 3 ant dekhe`, `You have found ${got} of 3 endings`))}</h2>
      <div class="ends">${this.ENDINGS.map((e) => `
        <div class="end ${found.includes(e.n) ? "got" : ""} ${e.n === now ? "now" : ""}">
          <span>${L(H("Ant", "Ending"))} ${e.n}</span>
          <b>${found.includes(e.n) ? L(e.name) : "? ? ?"}</b>
        </div>`).join("")}
      </div>
      <p class="end-hint">${got < 3 ? L(H("Har faisla ek alag ant tak le jaata hai. Shuruaat screen pe <b>Faisla badlo</b> chuno, aakhri din pe wapas jaao, aur dekho doosra raasta chunte toh kya hota.",
                                         "Every choice leads to a different ending. Pick <b>Choose again</b> on the title screen to go back to the last day and see what the other path holds."))
                                    : L(H("Aapne saare ant dekh liye. Shukriya, Raghu ke saath rehne ke liye.", "You've seen every ending. Thank you for staying with Raghu."))}</p>
      <div class="end-btns"><button class="replay">${L(H("Phir se khelo", "Play again"))}</button></div>
    </div>`;
    el.querySelector(".end-btns").appendChild(this.button());
    el.querySelector(".replay").addEventListener("click", () => location.reload());
    el.classList.add("show");
  },
};
