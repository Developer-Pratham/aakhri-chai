/* =========================================================
   AAKHRI CHAI - THE NIGHT SCARES AT HOME
   Pieces that the chapters call at night:
     the mirror over the matka   (Adhyay 1: she stands behind him... only in the mirror)
     her at the window           (Adhyay 2: after the knocks)
     the dead face               (Adhyay 2: when he goes to look at the window)
     closer in the dark          (Adhyay 3: every time the lantern comes back)
     the two shadows             (Adhyay 3: on the wall by the bed, one is not his)
   Everything is built once at the start and hidden, so nothing new is made
   (or compiled) in the middle of a scene.
   ========================================================= */
"use strict";

const Horror = {
  // put an object (and everything in it) on a camera layer: layer 1 is seen only by the mirror
  layer(obj, n) { obj.traverse((o) => o.layers.set(n)); },

  build() {
    const H = HOUSE, x0 = H.x - H.w / 2, x1 = H.x + H.w / 2, z0 = H.z - H.d / 2;
    this.x0 = x0; this.x1 = x1;

    /* ---- the mirror: a small one with a wooden frame, on the wall above the matka ---- */
    const MW = 0.36, MH = 0.46;
    const M = new THREE.Vector3(x1 - H.t / 2 - 0.012, 1.62, z0 + 0.6);
    const g = new THREE.Group();
    const wood = mat(0x4a2e18, { roughness: 0.8 });
    const fr = box(0.03, MH + 0.08, MW + 0.08, wood); fr.position.set(M.x + 0.021, M.y, M.z); g.add(fr);       // (just behind the glass)
    const nail = box(0.02, 0.02, 0.02, mat(0x222222)); nail.position.set(M.x - 0.01, M.y + MH / 2 + 0.09, M.z); g.add(nail);
    // when nothing is being reflected: old, dark glass with a little shine
    const idle = canvasTexture(64, 80, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#5a636c"); gr.addColorStop(0.5, "#2a3036"); gr.addColorStop(1, "#3c444c");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,255,255,0.12)"; c.beginPath(); c.moveTo(w * 0.1, 0); c.lineTo(w * 0.35, 0); c.lineTo(w * 0.05, h * 0.5); c.lineTo(0, h * 0.4); c.fill();
    });
    const rt = World.sameLook(new THREE.WebGLRenderTarget(320, 410));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: idle }));
    const idleM = glass.material, liveM = new THREE.MeshBasicMaterial({ map: rt.texture });
    liveM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb = pow(diffuseColor.rgb, vec3(2.2));"); };      // (stored as screen colours: read back as light)
    glass.rotation.y = -Math.PI / 2; glass.position.copy(M); g.add(glass);
    World.scene.add(g);
    const cam = new THREE.PerspectiveCamera(50, MW / MH, 0.05, 40);
    cam.layers.enable(1);                                       // (the mirror sees layer 1: things that are only "in the mirror")
    this.mirror = { M, MW, MH, glass, rt, cam, idleM, liveM, on: false, frame: fr };
    // usable with E (Adhyay 1): until then it is only dark old glass
    [g, fr, glass, nail].forEach((o) => (o.userData.interact = g));
    g.userData.label = () => (typeof Chapter1 !== "undefined" && Chapter1.mirrorLabel ? Chapter1.mirrorLabel() : null);
    g.userData.action = () => Chapter1.onMirror();
    g.userData.range = 2.2;
    World.clickables.push(g);
    World.preRender = () => this.mirrorRender();

    /* ---- outside the window: only the night behind her (she herself comes from ghost.js) ---- */
    const winZ = H.z + 0.4;
    // the night outside the window, a little moonlit: only shown for this scene, so she is a dark shape against it
    const moon = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.4), new THREE.MeshBasicMaterial({ color: 0x010204, fog: false }));
    moon.rotation.y = -Math.PI / 2; moon.position.set(x1 + 1.3, 1.5, winZ); moon.visible = false; World.scene.add(moon);
    this.hands = { winZ, x1, moon };

    /* ---- two shadows on the wall by the bed: his, and one more ---- */
    const sh = (draw, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: canvasTexture(128, 192, draw), transparent: true, opacity: 0, depthWrite: false, color: 0x000000 }));
    const blur = (c) => { c.filter = "blur(5px)"; c.fillStyle = "#fff"; };
    const his = sh((c, w, h) => {           // a man: head, neck, shoulders
      c.clearRect(0, 0, w, h); blur(c);
      c.beginPath(); c.ellipse(w * 0.5, h * 0.2, w * 0.13, h * 0.1, 0, 0, 7); c.fill();
      c.fillRect(w * 0.44, h * 0.27, w * 0.12, h * 0.08);
      c.beginPath(); c.moveTo(w * 0.12, h); c.quadraticCurveTo(w * 0.14, h * 0.38, w * 0.5, h * 0.34); c.quadraticCurveTo(w * 0.86, h * 0.38, w * 0.88, h); c.fill();
    }, 1.3, 1.95);
    const hers = sh((c, w, h) => {          // a woman, the shawl over her head and falling over her shoulders
      c.clearRect(0, 0, w, h); blur(c);
      c.beginPath(); c.moveTo(w * 0.5, h * 0.08); c.quadraticCurveTo(w * 0.7, h * 0.09, w * 0.68, h * 0.3);
      c.quadraticCurveTo(w * 0.86, h * 0.42, w * 0.84, h); c.lineTo(w * 0.16, h); c.quadraticCurveTo(w * 0.14, h * 0.42, w * 0.32, h * 0.3);
      c.quadraticCurveTo(w * 0.3, h * 0.09, w * 0.5, h * 0.08); c.fill();
    }, 1.2, 1.95);
    const arm = sh((c, w, h) => {           // her arm, reaching
      c.clearRect(0, 0, w, h); blur(c);
      c.beginPath(); c.moveTo(w * 0.05, h * 0.55); c.quadraticCurveTo(w * 0.5, h * 0.4, w * 0.92, h * 0.47); c.lineTo(w * 0.95, h * 0.56); c.quadraticCurveTo(w * 0.5, h * 0.55, w * 0.05, h * 0.66); c.fill();
    }, 0.9, 0.5);
    const wx = x0 + H.t / 2 + 0.006;
    [his, hers, arm].forEach((m) => { m.rotation.y = Math.PI / 2; m.position.x = wx; m.renderOrder = 2; World.scene.add(m); m.visible = false; });
    this.shadows = { his, hers, arm, wx };
  },

  /* ---------- the mirror: render what it reflects (only while a scene uses it) ---------- */
  mirrorOn(on) {
    const m = this.mirror; m.on = on;
    m.glass.material = on ? m.liveM : m.idleM; m.n = 0;
    // what the mirror can't show (the whole village outside a shut door) isn't drawn for it. (anything with a lamp in it is left alone)
    if (on) m.skip = World.scene.children.filter((o) => { if (o.isLight || o.isCamera || o === World.house || o === Chapter1.ghostPerson.root) return false;      /* (she comes in later, while it's on) */ let l = false, near = false; o.traverse((q) => { if (q.isLight) l = true; if (q.layers.mask & 2) near = true; }); return !l && !near; });
  },
  mirrorRender() {
    const m = this.mirror; if (!m || !m.on) return;
    const C = World.camera.position, cam = m.cam, M = m.M;
    if (m.n++ % 2) return;                                      // (the reflection is redrawn every other frame: nobody can see the difference)
    const d = M.x - C.x; if (d <= 0.02) return;                 // (behind the wall: nothing to reflect)
    // the camera's twin on the other side of the glass, looking straight back into the room
    cam.position.set(M.x + d, C.y, C.z);
    cam.up.set(0, 1, 0); cam.lookAt(cam.position.x - 1, cam.position.y, cam.position.z);
    cam.updateMatrixWorld(true);
    // a frustum that ends exactly at the edges of the glass (so the picture fits the frame)
    const near = d - 0.004, k = near / d;
    const left = -((M.z + m.MW / 2) - cam.position.z) * k, right = -((M.z - m.MW / 2) - cam.position.z) * k;
    const top = (M.y + m.MH / 2 - cam.position.y) * k, bottom = (M.y - m.MH / 2 - cam.position.y) * k;
    cam.near = near; cam.projectionMatrix.makePerspective(left, right, top, bottom, near, 40);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const r = World.renderer, sAuto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    const off = (m.skip || []).filter((o) => o.visible); off.forEach((o) => (o.visible = false));
    m.glass.visible = false; m.frame.visible = false;          // (its own frame would sit in front of the twin camera)
    r.setRenderTarget(m.rt); r.render(World.scene, cam); r.setRenderTarget(null);
    m.glass.visible = true; m.frame.visible = true; r.shadowMap.autoUpdate = sAuto;
    off.forEach((o) => (o.visible = true));
  },
  // a whole Raghu (for the mirror and the films): made once, while the title screen is up
  raghu() {
    if (!this.raghuP) { this.raghuP = People.create("raghu"); this.raghuP.root.visible = false; World.scene.add(this.raghuP.root); }
    return this.raghuP;
  },
  // draw the mirror once with both of them in front of it, behind the title screen: everything it needs is on the graphics card before the scene
  prepare() {
    const m = this.mirror, r = World.renderer, me = this.raghu(), her = Chapter1.ghostPerson, was = [me.root.visible, her.root.visible];
    me.root.visible = her.root.visible = true;
    m.glass.material = m.liveM; r.compile(World.scene, World.camera); m.glass.material = m.on ? m.liveM : m.idleM;
    m.cam.position.set(m.M.x + 0.7, m.M.y, m.M.z); m.cam.lookAt(m.M.x - 1, m.M.y, m.M.z); m.cam.updateMatrixWorld(true);
    r.setRenderTarget(m.rt); r.render(World.scene, m.cam); r.setRenderTarget(null);
    me.root.visible = was[0]; her.root.visible = was[1];
  },

  /* ---------- Adhyay 2: at the window: her face against the bars, two red eyes, long fingers closed round the iron.
     She doesn't move... until he speaks. Then her head tips over to one side. ---------- */
  windowShown: false, winT: 0,
  windowOn(on) {
    const H = this.hands, p = Chapter1.ghostPerson; this.windowShown = on; this.winT = 0;
    H.moon.visible = on; p.root.visible = on;
    if (!on) { Ghost.reset(p); p.root.position.y = 0; return; }
    Ghost.reset(p); Object.assign(p, { sit: false, sitDrop: 0, state: "idle", blend: 0, stoop: 0, lookPitch: 0.08 });
    Object.assign(p.look, { red: true, wind: 0.15, curl: 0.95, roll: 0.05 });
    p.root.position.set(H.x1 + 0.44, 0.05, H.winZ); p.root.rotation.set(0, -Math.PI / 2, 0);
    this.windowPose(0.016);
    this.winCrack = false;
    Sound.dread(6); Sound.burst(2600, 0.5, 0.1, 0.5, "highpass");                // (nails on the iron)
  },
  windowPose(dt) {
    const H = this.hands, p = Chapter1.ghostPerson; p.t = 3;                      // (no breathing, no looking about: still)
    People.pose(p, dt);
    // both hands: each one beside its bar, fingers through the gap and closed around it
    People.reach(p, { L: { pos: new THREE.Vector3(H.x1 + 0.095, 1.355, H.winZ + 0.152), w: 1 }, R: { pos: new THREE.Vector3(H.x1 + 0.095, 1.325, H.winZ - 0.152), w: 1 } });
    p.root.updateMatrixWorld(true);
    ["L", "R"].forEach((sd) => {
      const h = Ghost.G.hand[sd], z = sd === "L" ? -1 : 1, q = h.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
      h.quaternion.copy(q.multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -z, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, z)))));
    });
  },

  /* ---------- the dead face: she is suddenly right in front of his eyes. Half a second, then black. ---------- */
  jumpT: -1,
  jump(n) {
    this.jumpT = 0; this.jumpN = n; const p = n.p, L = Player.lantern.light;
    Object.assign(p.look, { dead: true, jaw: 0.15, wind: 2, curl: 0.25, roll: 0.1 }); p.lookPitch = 0; p.lookYaw = 0;
    n.lookDown = false; n.noLook = true; n.path = []; n.state = "idle"; n.onArrive = null; n.collider.disabled = true;
    this.jumpKeep = { i: L.intensity, d: L.distance, c: L.color.clone(), p: L.position.clone() };
    this.jumpDir = World.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    this.updateJump(0);
  },
  endJump() {
    const L = Player.lantern.light, k = this.jumpKeep; this.jumpT = -1; if (!k) return;
    L.intensity = k.i; L.distance = k.d; L.color.copy(k.c); L.position.copy(k.p); this.jumpKeep = null; this.jumpN.reach = null; this.jumpN.lift = 0;
  },
  updateJump(dt) {
    const t = (this.jumpT += dt), n = this.jumpN, p = n.p, C = World.camera.position, d = this.jumpDir, sm = THREE.MathUtils.smoothstep, rnd = Math.random;
    const k = Math.pow(Math.min(1, t / 0.32), 0.55), far = 1.15 - 0.62 * k, side = new THREE.Vector3(-d.z, 0, d.x);
    p.look.jaw = 0.15 + 0.85 * sm(t, 0, 0.24); p.look.roll = 0.1 + 0.14 * (rnd() - 0.5);
    n.face = Math.atan2(-d.x, -d.z); p.root.rotation.y = n.face;
    n.lift = C.y - 1.47; p.root.position.set(C.x + d.x * far, World.groundY(C.x, C.z) + n.lift, C.z + d.z * far); n.lift -= World.groundY(p.root.position.x, p.root.position.z) - World.groundY(C.x, C.z);
    const at = (s) => new THREE.Vector3(C.x, C.y - 0.1, C.z).addScaledVector(d, far - 0.36).addScaledVector(side, s);
    n.reach = { L: { pos: at(0.25), w: 1 }, R: { pos: at(-0.25), w: 1 } };
    // lit hard from just below, flickering (the hand lantern's own light, borrowed for this half second)
    const L = Player.lantern.light; L.color.set(0xffe6cc); L.distance = 3; L.position.set(-0.24, -0.36, -0.12); L.intensity = 1.35 * (rnd() < 0.2 ? 0.55 : 1);
    World.camera.rotateZ(0.07 * (rnd() - 0.5)); World.camera.rotateX(0.03 * (rnd() - 0.5));
    if (Player.mode === "stall" || Player.mode === "walk") Player.pitch += (0 - Player.pitch) * Math.min(1, dt * 18);        // (his eyes jerk up to hers)
  },

  update(dt) {
    this.gt += dt;
    if (this.windowShown) {
      this.winT += dt; const L = Chapter1.ghostPerson.look, r = 0.05 + 0.32 * THREE.MathUtils.smoothstep(this.winT, 3.0, 3.12);
      if (this.winT > 3.0 && !this.winCrack) { this.winCrack = true; Sound.crack(); }
      L.roll = r; this.windowPose(Math.min(dt, 0.033));
    }
    if (this.jumpT >= 0) this.updateJump(dt);
    if (this.shadowT >= 0) this.updateShadows(dt);
    if (this.sl) this.updateLive(dt);
  },

  // a cold light from behind her (the bench's faint light, borrowed: no new light is ever made). off = put it back
  coldLight(at, i, d = 5) {
    const B = World.benchLight;
    if (!at) { const k = this.clKeep; if (k) { B.position.copy(k.p); B.intensity = k.i; B.distance = k.d; this.clKeep = null; } return; }
    this.clKeep = this.clKeep || { p: B.position.clone(), i: B.intensity, d: B.distance };
    B.position.copy(B.parent.worldToLocal(at.clone())); B.intensity = i; B.distance = d;
  },

  /* ---------- film helpers (game time, so a slow computer never cuts a moment short) ---------- */
  gt: 0,
  gwait(ms) { const end = this.gt + ms / 1000; return new Promise((r) => { const f = () => (this.gt >= end ? r() : setTimeout(f, 30)); f(); }); },
  shot(o) { Player.mode = "shot"; Player.shot = Object.assign({ t: 0, dur: 6 }, o); return Player.shot; },
  sayA(list, auto = 1.2) { return Chapter4.sayA(list, auto); },
  // a smooth move from where the camera is now, to a spot, looking at a point
  glide(to, look, dur) {
    const p0 = Player.camPos.clone(), l0 = p0.clone().add(World.camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(2));
    return this.shot({ p0, p1: to.clone(), l0, l1: look.clone(), dur });
  },
  // back to walking, from wherever the film left the camera
  release(at) {
    const e = new THREE.Euler().setFromQuaternion(Player.camQuat, "YXZ");
    Player.mode = "walk"; Player.yaw = e.y; Player.pitch = THREE.MathUtils.clamp(e.x, -1.2, 1.2);
    if (at) Player.pos.set(at.x, 0, at.z);
  },
  ghost(x, z, face, opts = {}) {
    const g = Chapter1.ghostPerson;
    const n = NPC.spawn("savitri_ghost", [[x, z]], { person: g });
    g.sit = !!opts.sit; g.sitDrop = opts.sitDrop || 0; g.stride = 0.6;
    n.face = face; n.p.root.rotation.y = face; n.noLook = true; n.lookDown = opts.lookDown !== false;
    return n;
  },

  /* ---------- Adhyay 1: the mirror ---------- */
  async mirrorScene(done) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), m = this.mirror, M = m.M;
    const eye = V(M.x - 0.72, Player.eye, M.z);
    // Raghu himself, standing where the camera is: only the mirror can see him (layer 1)
    const me = NPC.spawn("raghu", [[eye.x - 0.06, eye.z]], { person: this.raghu() });
    me.face = Math.PI / 2; me.p.root.rotation.y = Math.PI / 2; me.noLook = true; me.collider.disabled = true;
    this.layer(me.p.root, 1);
    this.mirrorOn(true);
    const TL = World.tableLight, fl = World.lanternAtHome.userData.flame, full = TL.intensity || 0.9, fade = $("fade");
    const black = (on) => { fade.style.transition = "none"; fade.classList.toggle("out", !on); fl.visible = !on; };
    // up to the mirror: his own tired face. Only his.
    this.glide(eye, M, 1.0);
    await this.gwait(1000);
    this.shot({ p0: eye.clone(), p1: eye.clone().add(V(0.12, 0, 0)), l0: M.clone(), l1: M.clone(), dur: 7.0 });
    await this.gwait(2200);
    // the lantern starts to shiver, lower and lower...
    Sound.silent = true;
    for (let t = 0; t < 1.7; t += 0.07) {
      TL.intensity = full * Math.max(0.05, (1 - t / 2.1) * (Math.random() < 0.38 ? 0.25 : 0.7 + 0.3 * Math.random()));
      if (Math.random() < 0.3) Sound.burst(1800, 1, 0.05, 0.04, "bandpass");
      await this.gwait(70);
    }
    // ...and goes out. Nothing at all.
    TL.intensity = 0; black(true); Sound.burst(260, 1.2, 0.25, 0.2, "lowpass");
    await this.gwait(1300);
    // it tries to catch, twice. Only him.
    for (const [on, off] of [[90, 260], [130, 420]]) {
      TL.intensity = full * 0.3; black(false); Sound.burst(1800, 1, 0.07, 0.05, "bandpass"); await this.gwait(on);
      TL.intensity = 0; black(true); await this.gwait(off);
    }
    // the light comes back. She is standing behind him.
    const her = this.ghost(eye.x - 0.85, eye.z + 0.37, Math.PI / 2 + 0.12);
    her.collider.disabled = true; this.layer(her.p.root, 1);
    Film.rimUp = 0.8; this.coldLight(V(eye.x - 0.1, 2.0, eye.z + 0.95), 0.5, 3.2);       // (a cold light on her side, only while she's there)
    await this.gwait(120);
    m.n = 0; TL.intensity = full; black(false); Sound.hit(1); Sound.whisper();      // (m.n = 0: the reflection is drawn fresh for this very frame)
    await this.gwait(950);
    // he spins round, at once: the room is empty
    const cam = Player.camPos.clone();
    this.shot({ p0: cam, p1: cam.clone().add(V(0.05, 0, 0)), l0: M.clone(), l1: cam.clone().add(V(-3, -0.1, 0.4)), dur: 0.24 });
    await this.gwait(290);
    NPC.remove(her); this.layer(her.p.root, 0); Film.rimUp = 0; this.coldLight(null);
    this.shot({ p0: cam.clone(), p1: cam.clone(), l0: cam.clone().add(V(-3, -0.1, 0.4)), l1: cam.clone().add(V(-3, -0.15, 0.2)), dur: 1.7 });
    await this.gwait(1700);
    // slowly back to the mirror: only him
    this.shot({ p0: cam.clone(), p1: cam.clone(), l0: cam.clone().add(V(-3, -0.15, 0.2)), l1: M.clone(), dur: 1.1 });
    await this.gwait(1600);
    Sound.silent = false; fade.style.transition = "";
    await this.sayA([["R", "...Koi nahi hai.", "...There's no one."], ["R", "Thak gaya hoon. Bas.", "I'm tired. That's all."]], 1.0);
    NPC.remove(me); this.layer(me.p.root, 0); me.p.root.visible = false;
    this.mirrorOn(false);
    this.release(eye);
    done && done();
  },

  /* ---------- Adhyay 3: the lantern on the thela dies. Every time it comes back, she's closer ---------- */
  async lanternDies(n) {
    const LL = Chai.lampLight, dist = LL.distance, V = World.groundY;
    const place = (x, z, roll, pitch) => { const r = n.p.root.position; n.p.root.visible = true; r.set(x, V(x, z), z); n.p.look.roll = roll; n.p.lookPitch = pitch; n.path = []; n.state = "idle"; n.p.root.rotation.y = 0; n.face = 0; };
    const out = async (ms) => { n.p.root.visible = false; Chai.lampOver = null; Chai.lightLamp(false); Sound.burst(260, 1.2, 0.25, 0.2, "lowpass"); await this.gwait(ms); };
    const on = (i, d) => { LL.distance = d; Chai.lightLamp(true); Chai.lampOver = i; Sound.hit(0.8); };
    Chai.flicker = 0; Film.rimUp = 0.8;
    await out(1300);                                                                      // (the flame goes out)
    place(STALL.x + 0.15, -2.6, 0, 0.4); on(3.4, 17); await this.gwait(850);              // far away, across the road
    await out(550);
    Sound.step("road", 0.6);
    place(STALL.x + 0.1, 0.9, 0.25, 0.3); on(2.4, 11); await this.gwait(650);             // on the road
    await out(700);
    Sound.step("dirt", 0.6);
    place(STALL.x + 0.05, STALL.z - 0.86, -0.3, 0.12);                                    // right at the counter
    Chai.lampOver = null; LL.distance = dist; Chai.lightLamp(true); Chai.flicker = 2.0; Sound.hit(1); Sound.crack();
    Film.rimUp = 0; Sound.whisper();
    await this.sayA([["R", "...!", "...!"]], 0.6);
    n.p.look.roll = 0;
  },

  /* ---------- Adhyay 3: two shadows on the wall by the bed. He walks; his shadow walks. One more is there. ---------- */
  startShadows(done) {
    const S = this.shadows;
    this.sl = { t: 0, phase: "wait", k: 0, reach: 0, ts: 0, tg: 0, done, lamp: World.lanternAtHome.getWorldPosition(new THREE.Vector3()) };
    // the lantern on the table throws its light right across the room, onto that wall
    const TL = World.tableLight; this.tlKeep = { d: TL.distance, dec: TL.decay, i: TL.intensity };
    TL.distance = 11; TL.decay = 1.1; TL.intensity = 1.25;
    [S.his, S.hers, S.arm].forEach((m) => { m.visible = true; m.material.opacity = 0; m.scale.setScalar(1); });
  },
  updateLive(dt) {
    const L = this.sl, S = this.shadows, P = Player.pos, sm = THREE.MathUtils.smoothstep, cl = THREE.MathUtils.clamp;
    L.t += dt;
    const z0 = HOUSE.z - HOUSE.d / 2, z1 = HOUSE.z + HOUSE.d / 2;
    // his shadow: the lantern (on the table) throws him onto the left wall
    const dx = Math.min(-0.35, P.x - L.lamp.x), s = cl((S.wx - L.lamp.x) / dx, 1, 2.6);
    const zc = cl(L.lamp.z + (P.z - L.lamp.z) * s, z0 + 0.7, z1 - 0.7);
    const inside = World.insideHouse(P.x, P.z), moving = Player.vel ? Math.hypot(Player.vel.x, Player.vel.z) : 0;
    S.his.position.set(S.wx, 1.38 + Math.sin(L.t * 7) * 0.02 * Math.min(1, moving), zc);
    S.his.scale.setScalar(cl(0.75 + s * 0.18, 0.95, 1.3));
    S.his.material.opacity = inside ? Math.min(0.62, S.his.material.opacity + dt) : 0;
    // hers: just behind his... closer, closer
    const hz = zc - 0.62 + L.k * 0.42;
    S.hers.position.set(S.wx + 0.001, 1.36, hz); S.hers.scale.setScalar(1 + L.k * 0.12);
    S.arm.position.set(S.wx + 0.002, 1.55 + L.reach * 0.12, hz + 0.25 + L.reach * 0.32);
    S.arm.rotation.set(0, Math.PI / 2, 0.5 - L.reach * 0.55);
    const herOn = L.phase !== "gone" && L.phase !== "after" && inside;
    S.hers.material.opacity = herOn ? Math.min(0.6, S.hers.material.opacity + dt * 0.5) : 0;
    S.arm.material.opacity = herOn ? 0.6 * sm(L.reach, 0, 0.12) : 0;
    // is he looking at that wall?
    const dir = World.camera.getWorldDirection(new THREE.Vector3()), looking = dir.x < -0.72;
    if (L.phase === "wait") {
      if (looking && inside && L.t > 1.0) L.phase = "seen";
      else if (L.t > 3.5 && inside && Player.mode === "walk") {        // (he hasn't noticed: his eyes are drawn to it. Not a turn: a glance.)
        let d = Math.PI / 2 - Player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
        Player.yaw += d * Math.min(1, dt * 2.4); Player.pitch += (0.02 - Player.pitch) * Math.min(1, dt * 2.4);
      }
    } else if (L.phase === "seen") {
      L.ts += dt;
      L.k = sm(L.ts, 0, 2.2); L.reach = sm(L.ts, 1.8, 3.2);
      if (L.ts > 1.8 && !L.w) { L.w = true; Sound.silent = true; Sound.whisper(); }
      if (L.ts > 3.3) { L.phase = "turn"; L.tt = 0; Game.think([H("...Ye... kaun?", "...Who... is that?")]); }
    } else if (L.phase === "turn") {
      L.tt += dt;
      if (!looking && dir.x > -0.2) { L.phase = "gone"; Sound.burst(400, 1.2, 0.2, 0.2, "lowpass"); }    // he turns round on his own: nobody
      else if (L.tt > 7 && !L.hint) { L.hint = true; Game.think([H("(Peechhe... koi khada hai?)", "(Is someone... standing behind me?)")]); }
    } else if (L.phase === "gone") {
      L.tg += dt;
      if (L.tg > 1.4) {
        L.phase = "after"; Sound.silent = false;
        Game.clearThoughts();
        Game.think([H("...Koi nahi tha.", "...There was no one."), H("Lalten ki roshni hai. Bas. So ja.", "It's just the lantern light. Go to sleep.")], () => L.done && L.done());
      }
    }
  },

  /* ---------- the two shadows on the wall ---------- */
  shadowT: -1,
  showShadows() {
    const S = this.shadows; this.shadowT = 0;
    [S.his, S.hers, S.arm].forEach((m) => { m.visible = true; m.material.opacity = 0; });
  },
  hideHer() { const S = this.shadows; S.hers.visible = S.arm.visible = false; },
  hideShadows() {
    if (this.tlKeep) { const TL = World.tableLight, k = this.tlKeep; TL.distance = k.d; TL.decay = k.dec; TL.intensity = k.i; this.tlKeep = null; }
    this.shadowT = -1; this.sl = null; const S = this.shadows; [S.his, S.hers, S.arm].forEach((m) => (m.visible = false)); },
  updateShadows(dt) {
    const S = this.shadows, t = (this.shadowT += dt), Z = HOUSE.z + 0.4;
    const sm = THREE.MathUtils.smoothstep;
    // his shadow: walking towards the bed, then still
    const walk = 1 - sm(t, 0, 2.2);
    S.his.position.set(S.wx, 1.38 + Math.sin(t * 7) * 0.02 * walk, Z + 0.55 + walk * 0.5);
    S.his.material.opacity = 0.55 * sm(t, 0, 0.6);
    // hers: there beside his... and when he stops, she doesn't
    const come = sm(t, 2.4, 4.4);
    S.hers.position.set(S.wx + 0.001, 1.36, Z - 0.55 + walk * 0.3 + come * 0.42);
    S.hers.scale.setScalar(1 + come * 0.12);                   // (closer to the lantern, so a little bigger)
    S.hers.material.opacity = S.hers.visible ? 0.5 * sm(t, 0.8, 1.8) : 0;
    // her arm rises towards his shoulder
    const reach = sm(t, 3.6, 5.0);
    S.arm.position.set(S.wx + 0.002, 1.55 + reach * 0.12, Z - 0.3 + come * 0.42 + reach * 0.32);
    S.arm.rotation.set(0, Math.PI / 2, 0.5 - reach * 0.55);
    S.arm.material.opacity = S.arm.visible ? 0.5 * sm(t, 3.4, 3.9) : 0;
  },
};
