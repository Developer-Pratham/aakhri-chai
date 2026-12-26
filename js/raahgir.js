/* =========================================================
   AAKHRI CHAI - CUSTOMERS AND JAGGI'S TRUCK
   A customer is a 3D person with a small "state":
     walk (along a list of points) -> wait -> sip -> walk away
   People.pose() animates them; here we only move them around.
   ========================================================= */
"use strict";

const NPC = {
  list: [],

  // make a person and start them walking along a path of [x, z] points
  spawn(name, path, opts = {}) {
    const p = opts.person || People.create(name);
    p.root.visible = true;
    if (!p.root.parent) World.scene.add(p.root);
    p.root.position.set(path[0][0], World.groundY(path[0][0], path[0][1]), path[0][1]);
    const n = { name, p, path: path.slice(1), speed: opts.speed || 1.1, state: "walk", onArrive: opts.onArrive, sipT: 0, face: null, held: [] };
    p.walkRate = opts.walkRate || 6.4;
    p.stoop = opts.stoop || 0;
    if (p.look) Ghost.reset(p);
    p.stride = name === "bhola" ? 0.62 : name === "kamla" ? 0.75 : 1;
    n.collider = { type: "circle", x: 0, z: 0, r: 0.3 };
    World.colliders.push(n.collider);
    this.list.push(n);
    return n;
  },
  walk(n, path, onArrive) { n.path = path.slice(); n.state = "walk"; n.onArrive = onArrive; },
  // put something in a hand (it stays upright)
  hold(n, obj, side) {
    obj.position.set(0, -0.12, 0.03);
    n.p.bones["wrist." + side].add(obj);
    n.held.push(obj);
    n.p.grip[side] = 1;
  },
  remove(n) {
    n.held.forEach((h) => h.parent && h.parent !== Chai.items && h.parent.remove(h)); n.held = [];
    n.p.grip.L = n.p.grip.R = 0;
    n.p.root.visible = false;
    if (n.kulhad) { n.kulhad.parent && n.kulhad.parent.remove(n.kulhad); n.kulhad = null; }
    n.collider.disabled = true;
    this.list = this.list.filter((x) => x !== n);
  },
  // put a kulhad of chai in their right hand
  giveKulhad(n) {
    const k = new THREE.Group();
    const cup = new THREE.Mesh(Chai.kulhadGeo, mat(0xa0522d, { side: THREE.DoubleSide })); k.add(cup);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.031, 12), mat(0x8a5a32)); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.03; k.add(tea);
    k.position.set(0, -0.085, 0.04);
    (n.p.look ? Ghost.G.hand.R : n.p.bones["wrist.R"]).add(k);          // (hers: in the bony hand)
    if (n.p.look) { k.position.set(0, -0.105, 0.048); n.p.grip.R = 0.9; }
    n.kulhad = k;
  },

  // climb from one point to another (in or out of the truck cab), then call onDone
  climb(n, from, to, dur, onDone) { n.climb = { from, to, t: 0, dur, onDone }; n.state = "climb"; },

  update(dt, time) {
    this.list.forEach((n) => {
      const p = n.p, pos = p.root.position;
      if (n.climb) {
        const c = n.climb; c.t += dt;
        const k = Math.min(1, c.t / c.dur), e = k * k * (3 - 2 * k);
        pos.set(c.from.x + (c.to.x - c.from.x) * e, c.from.y + (c.to.y - c.from.y) * e + Math.sin(k * Math.PI) * 0.12, c.from.z + (c.to.z - c.from.z) * e);
        p.state = k < 1 ? "walk" : "idle";
        if (k >= 1) { n.climb = null; n.state = "idle"; if (c.onDone) c.onDone(n); }
        People.pose(p, dt);
        return;
      }
      if (n.bike) { Cycle.ride(n, dt); People.pose(p, dt); return; }
      if (n.state === "walk" && n.path.length) {
        const [tx, tz] = n.path[0];
        const dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
        if (d < 0.12) {
          n.path.shift();
          if (!n.path.length) { n.state = "idle"; p.state = "idle"; if (n.onArrive) { const f = n.onArrive; n.onArrive = null; f(n); } }
        } else {
          pos.x += (dx / d) * n.speed * dt; pos.z += (dz / d) * n.speed * dt;
          turnTo(p.root, Math.atan2(dx, dz), dt * 6);
          p.state = "walk";
        }
      } else {
        p.state = "idle";
        if (n.face != null) turnTo(p.root, n.face, dt * 4);
      }
      pos.y = World.groundY(pos.x, pos.z) + (n.lift || 0);
      // looking: at someone (lookAt = another person) or, when standing at the stall, at Raghu
      let target = null;
      if (n.noLook) target = null;
      else if (n.lookAt) target = n.lookAt.p ? n.lookAt.p.root.position : n.lookAt;
      else if (n.state !== "walk" && Math.hypot(pos.x - STALL.x, pos.z - STALL.z) < 3) target = World.camera.position;
      let wantYaw = 0;
      if (target) {
        let d = Math.atan2(target.x - pos.x, target.z - pos.z) - p.root.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        wantYaw = THREE.MathUtils.clamp(d, -0.9, 0.9);
      }
      p.lookYaw += (wantYaw - p.lookYaw) * Math.min(1, dt * 4);
      p.lookPitch += ((n.lookDown ? 0.4 : 0) - p.lookPitch) * Math.min(1, dt * 4);
      p.point += ((n.scold ? 1 : 0) - p.point) * Math.min(1, dt * 5);
      // sipping: lift the cup now and then
      if (n.state === "sip") {
        n.sipT += dt;
        const c = n.sipT % 4.2;
        p.sip += ((c > 1.2 && c < 2.8 ? 1 : 0.35) - p.sip) * Math.min(1, dt * 3);
      } else p.sip += (0 - p.sip) * Math.min(1, dt * 3);
      People.pose(p, dt);
      if (n.reach) People.reach(p, n.reach);           // (an arm out: handing something over)
      // things held in a hand stay upright
      n.held = n.held.filter((h) => h.parent);          // (anything taken out of their hand is no longer held)
      n.held.forEach((h) => {
        const pq = h.parent.getWorldQuaternion(new THREE.Quaternion());
        h.quaternion.copy(pq.invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.root.rotation.y, 0))));
      });
      // keep the kulhad upright in the hand (tipped a little when sipping)
      if (n.kulhad) {
        const pq = n.kulhad.parent.getWorldQuaternion(new THREE.Quaternion());
        const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(-p.sip * 0.5, p.root.rotation.y, 0, "YXZ"));
        n.kulhad.quaternion.copy(pq.invert().multiply(want));
      }
    });
    // people keep a little distance from each other (nobody stands inside anybody)
    for (let i = 0; i < this.list.length; i++) for (let j = i + 1; j < this.list.length; j++) {
      const a = this.list[i].p.root.position, b = this.list[j].p.root.position;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = 0.75;
      if (d < min && d > 1e-4) {
        const push = (min - d) / 2;
        a.x -= dx / d * push; a.z -= dz / d * push; b.x += dx / d * push; b.z += dz / d * push;
      }
    }
    this.list.forEach((n) => { n.collider.x = n.p.root.position.x; n.collider.z = n.p.root.position.z; });
  },
};
function turnTo(obj, want, k) {
  let diff = want - obj.rotation.y;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  obj.rotation.y += diff * Math.min(1, k);
}

/* ---------- Jaggi's truck: a painted Indian goods truck ----------
   Orange cab with painted flowers, a wooden cargo body painted in bands,
   a tarp roped on top, "HORN OK PLEASE" on the back, mud flaps, tassels.
   The cab door (on the stall side) opens so Jaggi can climb down. */
const Truck = {
  build() {
    const g = new THREE.Group();
    // painted cab side: orange with a border, flowers and a small name plate
    const cabTex = canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = "#e0701c"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#1f5a9a"; c.fillRect(0, h - 40, w, 40);
      c.fillStyle = "#f2c12e"; c.fillRect(0, h - 44, w, 4);
      for (let x = 12; x < w; x += 34) {           // little painted flowers
        c.fillStyle = "#c8262c"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 6, h - 20 + Math.sin(k * 1.26) * 6, 4, 0, 7); c.fill(); }
        c.fillStyle = "#f2c12e"; c.beginPath(); c.arc(x, h - 20, 3, 0, 7); c.fill();
      }
      c.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i < 40; i++) c.fillRect(rand(0, w), rand(0, h), rand(2, 18), rand(1, 3));   // dust and scratches
    });
    // cargo sides: wooden planks painted in coloured bands with a name
    const cargoTex = canvasTexture(512, 128, (c, w, h) => {
      const bands = ["#1f5a9a", "#f2c12e", "#c8262c", "#2f7a3a", "#f2c12e", "#1f5a9a"];
      bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * h / 6, w, h / 6); });
      c.fillStyle = "rgba(0,0,0,0.35)"; for (let y = 0; y < h; y += h / 6) c.fillRect(0, y, w, 2);     // plank lines
      c.fillStyle = "#ffffff"; c.font = "bold 30px serif"; c.textAlign = "center"; c.fillText("JAGGI ROADLINES", w / 2, h / 2 + 10);
      c.fillStyle = "rgba(90,60,30,0.35)"; for (let i = 0; i < 80; i++) c.fillRect(rand(0, w), rand(0, h), rand(4, 30), rand(1, 3));   // wear
    });
    const backTex = canvasTexture(256, 128, (c, w, h) => {
      c.fillStyle = "#f2c12e"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#c8262c"; c.fillRect(0, 0, w, 16); c.fillRect(0, h - 16, w, 16);
      for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 2 ? "#2f7a3a" : "#1f5a9a"; c.beginPath(); c.moveTo(x, 16); c.lineTo(x + 8, 28); c.lineTo(x + 16, 16); c.fill(); }
      c.fillStyle = "#1a1a1a"; c.font = "bold 28px sans-serif"; c.textAlign = "center";
      c.fillText("HORN OK", w / 2, 64); c.fillText("PLEASE", w / 2, 96);
      c.fillStyle = "#c8262c"; c.font = "16px serif"; c.fillText("use dipper at night", w / 2, 110);
    });
    const tarpTex = canvasTexture(128, 64, (c, w, h) => {
      c.fillStyle = "#3a5a3a"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${rand(20, 60)},${rand(60, 90)},${rand(30, 50)},0.6)`; c.fillRect(rand(0, w), rand(0, h), rand(4, 20), rand(2, 6)); }
    });
    const dark = mat(0x1c1c1c), chrome = mat(0xb0b0b0, { metalness: 0.7, roughness: 0.3 });
    // chassis + cargo
    const chassis = box(6.0, 0.3, 1.5, dark); chassis.position.set(-0.1, 0.72, 0); g.add(chassis);
    const cargoFloor = box(4.3, 0.12, 2.35, mat(0x6a4a2a)); cargoFloor.position.set(-1.05, 0.93, 0); g.add(cargoFloor);
    const sideM = mat(0xffffff, { map: cargoTex });
    [-1, 1].forEach((sd) => { const p = box(4.3, 1.2, 0.08, sideM); p.position.set(-1.05, 1.6, sd * 1.15); g.add(p); });
    const front = box(0.08, 1.4, 2.35, mat(0xf2c12e)); front.position.set(1.08, 1.7, 0); g.add(front);
    const back = box(0.08, 1.2, 2.35, mat(0xffffff, { map: backTex })); back.position.set(-3.18, 1.6, 0); g.add(back);
    const tarp = box(4.25, 0.55, 2.3, mat(0xffffff, { map: tarpTex, roughness: 1 }));
    const tp = tarp.geometry.attributes.position;
    for (let i = 0; i < tp.count; i++) if (tp.getY(i) > 0) tp.setY(i, tp.getY(i) + 0.15);
    tarp.geometry.computeVertexNormals(); tarp.position.set(-1.05, 2.45, 0); g.add(tarp);
    for (let i = 0; i < 4; i++) { const r = box(0.03, 0.7, 2.4, mat(0xc8a060)); r.position.set(-2.8 + i * 1.2, 2.45, 0); g.add(r); }   // ropes
    // cab: orange, painted, with windows, roof carrier, grill, bumper, lights
    const cabM = mat(0xffffff, { map: cabTex });
    const cab = box(1.6, 1.55, 2.2, [mat(0xe0701c), mat(0xe0701c), mat(0xd4651a), mat(0x1f5a9a), cabM, cabM]);
    cab.position.set(1.95, 1.6, 0); g.add(cab);
    const roof = box(1.7, 0.12, 2.3, mat(0xf2c12e)); roof.position.set(1.95, 2.44, 0); g.add(roof);
    const carrier = box(1.2, 0.18, 2.0, dark); carrier.position.set(1.9, 2.6, 0); g.add(carrier);
    const glassM = mat(0x2a3a48, { metalness: 0.5, roughness: 0.15 });
    const wind = box(0.05, 0.62, 1.9, glassM); wind.position.set(2.77, 1.98, 0); g.add(wind);
    Truck.wind = wind; Truck.sideM = sideM; Truck.sideMap = cargoTex;
    [-1, 1].forEach((sd) => { const w = box(0.7, 0.5, 0.04, glassM); w.position.set(2.05, 2.0, sd * 1.115); g.add(w); });
    const grill = box(0.08, 0.55, 1.5, chrome); grill.position.set(2.78, 1.15, 0); g.add(grill);
    for (let i = 0; i < 6; i++) { const bar = box(0.09, 0.03, 1.45, dark); bar.position.set(2.79, 0.93 + i * 0.09, 0); g.add(bar); }
    const bumper = box(0.18, 0.22, 2.35, mat(0x1f5a9a)); bumper.position.set(2.82, 0.72, 0); g.add(bumper);
    // black tassels hanging from the front (to keep away the evil eye)
    for (let i = 0; i < 5; i++) { const t = mesh(new THREE.ConeGeometry(0.03, 0.22, 5), dark); t.rotation.x = Math.PI; t.position.set(2.83, 0.5, -0.9 + i * 0.45); g.add(t); }
    // mud flaps
    [-1, 1].forEach((sd) => { const f = box(0.04, 0.4, 0.5, mat(0x1f1f1f)); f.position.set(-3.0, 0.5, sd * 0.95); g.add(f); });
    // headlights (lit at dusk) and their light
    const lights = [];
    [-0.8, 0.8].forEach((z) => {
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), new THREE.MeshBasicMaterial({ color: 0x777766 }));
      l.rotation.y = Math.PI / 2; l.position.set(2.82, 1.1, z); g.add(l); lights.push(l);
      const ring = mesh(new THREE.TorusGeometry(0.14, 0.02, 5, 14), chrome); ring.rotation.y = Math.PI / 2; ring.position.set(2.82, 1.1, z); g.add(ring);
    });
    // the headlight beam lives in the scene all the time (switched off when not needed), so the
    // number of lights never changes - a change makes every material rebuild = a stutter
    const beam = new THREE.SpotLight(0xfff2c8, 0, 30, 0.5, 0.5, 1.2);
    World.scene.add(beam, beam.target);
    // the cab door on the stall side (+z): it swings open on a hinge at its front edge
    const doorPivot = new THREE.Group(); doorPivot.position.set(2.7, 0, 1.11); g.add(doorPivot);
    const door = box(1.3, 1.25, 0.05, cabM); door.position.set(-0.65, 1.5, 0.01); doorPivot.add(door);
    const handle = box(0.12, 0.03, 0.04, chrome); handle.position.set(-1.15, 1.6, 0.05); doorPivot.add(handle);
    const step = box(0.5, 0.06, 0.3, chrome); step.position.set(2.0, 0.62, 1.2); g.add(step);
    // six wheels with rims
    const wheels = [];
    [[2.0, 1.05], [2.0, -1.05], [-1.6, 1.05], [-1.6, -1.05], [-2.6, 1.05], [-2.6, -1.05]].forEach(([x, z]) => {
      const w = cyl(0.45, 0.45, 0.3, dark, 16); w.rotation.x = Math.PI / 2; w.position.set(x, 0.45, z); g.add(w); wheels.push(w);
      const hub = cyl(0.2, 0.2, 0.32, mat(0xc8262c, { metalness: 0.3 }), 10); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.45, z); g.add(hub);
    });
    g.visible = false;
    World.scene.add(g);
    Truck.buildCab(g);
    Object.assign(Truck, { g, lights, beam, wheels, doorPivot, doorAngle: 0, doorOpen: false, x: -90, target: null, speed: 0, onArrive: null });
    Truck.collider = { type: "box", x: 0, z: -1.4, hw: 3.1, hd: 1.25, disabled: true };
    World.colliders.push(Truck.collider);
  },
  // which lane and which way the truck drives (+1 = towards +x)
  lane: -1.4, dir: 1,
  /* the inside of the cab, only for the 2006 flashback (seen from the driver's seat):
     dashboard with two dim dials, steering wheel, pillars, a nimbu-mirchi charm from the mirror,
     rain running down the glass and two wipers going across */
  buildCab(g) {
    const c = new THREE.Group(); c.visible = false; g.add(c);
    const panel = mat(0x3a2418, { roughness: 0.9 }), dark = mat(0x161412), paint = mat(0x8a4416);
    const hide = new THREE.MeshBasicMaterial({ visible: false });
    const shell = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.45, 2.1), [hide, panel, panel, panel, panel, panel]);
    shell.material.forEach((m) => { if (m !== hide) m.side = THREE.BackSide; });
    shell.position.set(1.95, 1.6, 0); c.add(shell);
    const dash = box(0.45, 0.3, 2.0, dark); dash.position.set(2.52, 1.48, 0); c.add(dash);
    [0.35, 0.62].forEach((z) => {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), new THREE.MeshBasicMaterial({ color: 0x6fae6a }));
      d.rotation.y = -Math.PI / 2; d.position.set(2.29, 1.6, z); c.add(d);
      const n = box(0.005, 0.045, 0.006, new THREE.MeshBasicMaterial({ color: 0x111111 })); n.position.set(2.285, 1.61, z); n.rotation.x = 0.7; c.add(n);
    });
    const wheel = mesh(new THREE.TorusGeometry(0.21, 0.022, 6, 22), dark, false);
    wheel.position.set(2.3, 1.74, 0.48); wheel.lookAt(2.0, 2.05, 0.48); c.add(wheel);
    const spoke = box(0.02, 0.4, 0.03, dark); spoke.position.copy(wheel.position); spoke.quaternion.copy(wheel.quaternion); c.add(spoke);
    [-0.98, 0.98].forEach((z) => { const p = box(0.08, 0.72, 0.09, paint); p.position.set(2.72, 1.98, z); c.add(p); });
    const top = box(0.12, 0.12, 2.0, paint); top.position.set(2.72, 2.33, 0); c.add(top);
    const sill = box(0.12, 0.07, 2.0, paint); sill.position.set(2.72, 1.65, 0); c.add(sill);
    const mirror = box(0.04, 0.09, 0.22, dark); mirror.position.set(2.6, 2.2, 0.05); c.add(mirror);
    const charm = new THREE.Group(); charm.position.set(2.6, 2.15, 0.05); c.add(charm);
    const thread = box(0.004, 0.2, 0.004, mat(0x222222)); thread.position.y = -0.1; charm.add(thread);
    const lemon = mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0xd8c43a), false); lemon.position.y = -0.21; charm.add(lemon);
    for (let i = 0; i < 4; i++) { const ch = mesh(new THREE.ConeGeometry(0.01, 0.08, 5), mat(0x2f6a22), false); ch.position.set(0, -0.27 - i * 0.02, (i - 1.5) * 0.012); ch.rotation.x = Math.PI; charm.add(ch); }
    // rain on the glass: drops and streaks on a see-through layer that slides slowly down
    const drops = canvasTexture(256, 128, (cx, w, h) => {
      cx.clearRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = rand(0, w), y = rand(0, h), r = rand(1, 3.5);
        const gr = cx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
        gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(200,210,220,0.1)");
        cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
      }
      cx.strokeStyle = "rgba(220,225,230,0.3)";
      for (let i = 0; i < 26; i++) { const x = rand(0, w); cx.lineWidth = rand(0.6, 1.6); cx.beginPath(); cx.moveTo(x, rand(0, h)); cx.lineTo(x + rand(-3, 3), rand(0, h)); cx.stroke(); }
    }, 2, 1);
    drops.wrapS = drops.wrapT = THREE.RepeatWrapping;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.62), new THREE.MeshBasicMaterial({ map: drops, transparent: true, opacity: 0.8, depthWrite: false }));
    glass.rotation.y = -Math.PI / 2; glass.position.set(2.7, 1.98, 0); c.add(glass);
    const wipers = [-0.42, 0.42].map((z) => {
      const pv = new THREE.Group(); pv.position.set(2.68, 1.68, z); c.add(pv);
      const arm = box(0.015, 0.58, 0.03, dark); arm.position.y = 0.29; pv.add(arm);
      return pv;
    });
    Truck.cab = { g: c, drops, wipers, charm };
  },
  // the 2006 truck: the same old cab, but plain green cargo boards with the Sarpanch's transport name
  as2006(on) {
    if (!Truck.oldMap) Truck.oldMap = canvasTexture(512, 128, (c, w, h) => {
      c.fillStyle = "#5a684a"; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(0,0,0,0.3)"; for (let y = 0; y < h; y += h / 6) c.fillRect(0, y, w, 2);
      c.fillStyle = "#d8d0b0"; c.font = "bold 28px serif"; c.textAlign = "center"; c.fillText("B. S. TRANSPORT", w / 2, h / 2 - 2);
      c.font = "20px sans-serif"; c.fillText("UP65 4417", w / 2, h / 2 + 30);
      c.fillStyle = "rgba(60,40,20,0.4)"; for (let i = 0; i < 90; i++) c.fillRect(rand(0, w), rand(0, h), rand(4, 30), rand(1, 3));
    });
    Truck.sideM.map = on ? Truck.oldMap : Truck.sideMap; Truck.sideM.needsUpdate = true;
  },
  // sitting in the driver's seat: hide the windscreen (the cab inside has its own glass)
  inside(on) { Truck.cab.g.visible = on; Truck.wind.visible = !on; },
  setLane(z, dir) { Truck.lane = z; Truck.dir = dir; Truck.g.rotation.y = dir > 0 ? 0 : Math.PI; Truck.collider.z = z; },
  // where the driver gets in and out (just outside the cab door), and his seat inside
  doorSpot() { return { x: Truck.x + Truck.dir * 2.0, z: Truck.lane + Truck.dir * 1.65 }; },
  cabSpot() { return { x: Truck.x + Truck.dir * 1.9, y: 0.75, z: Truck.lane + Truck.dir * 0.9 }; },
  setDoor(open) { Truck.doorOpen = open; Sound.door(open); },
  // drive from x0 and stop at x1 (on the far lane, facing +x)
  driveTo(x0, x1, onArrive) {
    Truck.g.visible = true;
    Truck.x = x0; Truck.target = x1; Truck.speed = 12; Truck.onArrive = onArrive;
    Truck.collider.disabled = true;
    Sound.engine(true);
  },
  headlights(on) {
    Truck.lights.forEach((l) => l.material.color.set(on ? 0xfff6d0 : 0x777766));
    Truck.beam.intensity = on ? 2.2 : 0;
  },
  update(dt, player) {
    if (!Truck.g) return;
    if (Truck.target != null) {
      const left = Truck.target - Truck.x;
      const want = Math.min(12, Math.max(1.2, Math.abs(left) * 1.1));   // (brakes later and harder)
      Truck.speed += (want - Truck.speed) * Math.min(1, dt * 2);
      Truck.x += Math.sign(left) * Truck.speed * dt;
      Truck.wheels.forEach((w) => { w.rotation.y += Truck.speed * dt / 0.45 * Math.sign(left); });
      if (Math.abs(left) < 0.1) {
        Truck.x = Truck.target; Truck.target = null;
        Sound.engine(false);
        Truck.collider.disabled = false;
        if (Truck.onArrive) { const f = Truck.onArrive; Truck.onArrive = null; f(); }
      }
    }
    Truck.doorAngle += ((Truck.doorOpen ? 1.2 : 0) - Truck.doorAngle) * Math.min(1, dt * 4);
    Truck.doorPivot.rotation.y = Truck.doorAngle;
    Truck.g.position.set(Truck.x, World.groundY(0, Truck.lane), Truck.lane);
    Truck.g.updateMatrixWorld();
    if (!Truck.beamFree) {                    // (Chapter 5 borrows this spotlight for a torch and a jeep)
      Truck.beam.position.copy(Truck.g.localToWorld(new THREE.Vector3(2.9, 1.1, 0)));
      Truck.beam.target.position.copy(Truck.g.localToWorld(new THREE.Vector3(12, 0, 0)));
    }
    Truck.collider.x = Truck.x;
    Sound.engineVolume(Math.max(0, 1 - Math.abs(Truck.x - player.x) / 45));
  },
};

/* ---------- the postman's bicycle ----------
   A black village cycle with a carrier. While someone rides it, the
   wheels turn with the speed, the pedals turn slower (gears), and the
   rider's feet follow the pedals (see People.pose "cycle"). */
const Cycle = {
  build() {
    const g = new THREE.Group();
    const frameM = mat(0x1a1a1e, { metalness: 0.4, roughness: 0.4 }), chrome = mat(0xb8b8b8, { metalness: 0.7, roughness: 0.3 });
    const tube = (a, b, r = 0.018, m = frameM) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
      const t = cyl(r, r, d.length(), m, 6);
      t.position.copy(A).add(B).multiplyScalar(0.5);
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      g.add(t); return t;
    };
    const crank = [0, 0.3, 0], seat = [0, 0.9, -0.14], head = [0, 0.86, 0.38], rear = [0, 0.33, -0.52], front = [0, 0.33, 0.52];
    tube(crank, seat); tube(seat, head); tube(crank, head, 0.022); tube(crank, rear, 0.012); tube(seat, rear, 0.012);
    tube([0, 0.86, 0.38], [0, 0.98, 0.36], 0.02); tube(head, front, 0.014);
    tube([-0.28, 1.0, 0.33], [0.28, 1.0, 0.33], 0.014, chrome);          // handlebar
    [-0.28, 0.28].forEach((x) => tube([x - 0.06 * Math.sign(x), 1.0, 0.33], [x, 1.0, 0.33], 0.022, mat(0x2a2a2a)));
    const saddle = box(0.14, 0.05, 0.24, mat(0x2a1a12)); saddle.position.set(0, 0.95, -0.16); g.add(saddle);
    const carrier = box(0.2, 0.02, 0.34, chrome); carrier.position.set(0, 0.8, -0.42); g.add(carrier);
    tube([0, 0.8, -0.58], rear, 0.008, chrome);
    const bag = box(0.18, 0.2, 0.3, mat(0x6b4426)); bag.position.set(0, 0.92, -0.42); g.add(bag);
    const bell = mesh(new THREE.SphereGeometry(0.025, 8, 6), chrome); bell.position.set(0.18, 1.03, 0.33); g.add(bell);
    // wheels with spokes
    const wheels = [];
    [front, rear].forEach((c) => {
      const w = new THREE.Group(); w.position.set(...c); g.add(w);
      const tyre = mesh(new THREE.TorusGeometry(0.33, 0.022, 6, 28), mat(0x151515)); tyre.rotation.y = Math.PI / 2; w.add(tyre);
      const rim = mesh(new THREE.TorusGeometry(0.31, 0.008, 4, 28), chrome); rim.rotation.y = Math.PI / 2; w.add(rim);
      for (let i = 0; i < 12; i++) {
        const sp = cyl(0.002, 0.002, 0.6, chrome, 3); sp.rotation.x = (i / 12) * Math.PI; w.add(sp);
      }
      wheels.push(w);
    });
    // crank with two pedals
    const cr = new THREE.Group(); cr.position.set(...crank); g.add(cr);
    const gear = mesh(new THREE.TorusGeometry(0.08, 0.01, 4, 16), chrome); gear.rotation.y = Math.PI / 2; gear.position.x = 0.05; cr.add(gear);
    [1, -1].forEach((sd) => {
      const arm = box(0.015, 0.17, 0.02, chrome); arm.position.set(sd * 0.08, -0.085 * sd, 0); cr.add(arm);
      const pedal = box(0.09, 0.02, 0.05, mat(0x2a2a2a)); pedal.position.set(sd * 0.12, -0.17 * sd, 0); cr.add(pedal);
    });
    g.visible = false;
    World.scene.add(g);
    Object.assign(Cycle, { g, wheels, cr });
  },
  // put a person on the cycle and ride along a path of [x, z] points
  mount(n, path, onArrive, ring) {
    const g = Cycle.g;
    g.visible = true;
    n.bike = { path: path.slice(), onArrive, speed: 0, phase: 0 };
    n.p.cycle = { phase: 0 };
    g.rotation.z = 0;
    if (ring) Sound.bell();
  },
  ride(n, dt) {
    const b = n.bike, g = Cycle.g, p = n.p;
    if (b.path.length) {
      const [tx, tz] = b.path[0];
      const dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz);
      const last = b.path.length === 1;
      const want = last ? Math.min(4.4, d * 1.4 + 0.15) : 4.4;            // slow down before stopping
      b.speed += (want - b.speed) * Math.min(1, dt * 2);
      if (d < 0.08) { b.path.shift(); if (!b.path.length) { b.speed = 0; if (b.onArrive) { const f = b.onArrive; b.onArrive = null; f(n); } } }
      else {
        g.position.x += dx / d * b.speed * dt; g.position.z += dz / d * b.speed * dt;
        turnTo(g, Math.atan2(dx, dz), dt * 3);
      }
    }
    g.position.y = World.groundY(g.position.x, g.position.z);
    // wheels roll with the speed; pedals turn slower (about 2.5 wheel turns per pedal turn)
    const roll = b.speed * dt / 0.33;
    Sound.chain(b.speed > 0.3);
    Sound.chainVolume(Math.max(0, 1 - g.position.distanceTo(World.camera.position) / 25));
    Cycle.wheels.forEach((w) => { w.rotation.x += roll; });
    b.phase += roll / 2.5;
    Cycle.cr.rotation.x = b.phase;
    if (p.cycle) p.cycle.phase = b.phase;
    p.state = "idle";
    // the rider sits on the saddle (hips over the seat)
    const off = new THREE.Vector3(0, 0, -0.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y);
    p.root.position.set(g.position.x + off.x, g.position.y + 0.96 - p.legLen.hipY, g.position.z + off.z);
    p.root.rotation.y = g.rotation.y;
    n.collider.x = g.position.x; n.collider.z = g.position.z;
  },
  // get off: stand next to the cycle, which leans on its stand
  dismount(n) {
    const g = Cycle.g;
    n.bike = null; n.p.cycle = null;
    const side = new THREE.Vector3(0.55, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y);
    n.p.root.position.set(g.position.x + side.x, World.groundY(g.position.x, g.position.z), g.position.z + side.z);
    g.rotation.z = 0.12;
    Sound.chain(false);
    Sound.bell();                       // tring tring - "the postman is here"
  },
};
