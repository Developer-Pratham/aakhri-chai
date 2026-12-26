/* =========================================================
   AAKHRI CHAI - FIRST-PERSON RAGHU
   - WASD to walk, mouse to look (no running: it's a slow, creeping game)
     (the browser "Pointer Lock" hides the cursor so the mouse
     turns the head freely).
   - Smooth movement: speed eases in and out instead of jumping.
   - Head-bob + footstep sounds that change with the ground.
   - Raghu's real 3D body is under the camera, so looking down
     shows his legs and shoes, and he casts a shadow.
   - Collisions: the player is a small circle that gets pushed
     out of walls (boxes) and trees (circles).
   ========================================================= */
"use strict";

const Player = {
  pos: new THREE.Vector3(-2, 0, 15.6),
  yaw: Math.PI, pitch: -0.05,       // yaw = PI: looking at the house
  vel: new THREE.Vector3(),
  keys: {},
  sensitivity: 0.0022,
  radius: 0.28,
  eye: 1.62,
  mode: "walk",                     // walk | sit | look | talk
  bob: 0, lastStep: 0,
  view: null,                       // where the camera is going when not walking
  camPos: new THREE.Vector3(), camQuat: new THREE.Quaternion(),

  init() {
    this.body = People.create("raghu", { headScale: 0.001 });   // no head: the camera is his eyes
    World.scene.add(this.body.root);
    // eye height from the skeleton
    this.body.root.updateMatrixWorld(true);
    const hp = new THREE.Vector3();
    this.body.bones["neck03"].getWorldPosition(hp);
    this.eye = hp.y + 0.12;
    // his head is hidden (the camera is his eyes)... but his shadow still needs one. So an invisible head:
    // it draws nothing on screen (no colour, no depth) but it still casts a shadow.
    const ghostHead = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const head = new THREE.Group();
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), ghostHead); skull.scale.set(1, 1.18, 1.08); skull.position.y = 0.12;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 8), ghostHead); neck.position.y = 0.0;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), ghostHead); hair.scale.set(1.02, 0.7, 1.1); hair.position.set(0, 0.2, -0.01);
    [skull, neck, hair].forEach((m) => { m.castShadow = true; m.receiveShadow = false; head.add(m); });
    World.scene.add(head);
    this.shadowHead = head;

    addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
      if (e.code === "KeyE") Game.useKey();
    });
    addEventListener("keyup", (e) => { this.keys[e.code] = false; });
    addEventListener("mousemove", (e) => {
      if (document.pointerLockElement !== World.renderer.domElement) return;
      if (this.mode !== "walk" && this.mode !== "sit" && this.mode !== "stall") return;
      this.yaw -= e.movementX * this.sensitivity;
      this.pitch -= e.movementY * this.sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.45, 1.35);
      if (this.mode === "sit" || this.mode === "stall") {   // sitting / at the stall: you can only turn your head so far
        this.yaw = THREE.MathUtils.clamp(this.yaw, this.sitYaw - 1.3, this.sitYaw + 1.3);
      }
    });
    this.camPos.set(this.pos.x, this.eye, this.pos.z);
    this.camQuat.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));    // start already facing the house
  },

  forward() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); },

  update(dt) {
    // safety net: if anything ever made the position or camera invalid (NaN), go back to the last good state
    if (!Number.isFinite(this.pos.x + this.pos.z + this.camPos.x + this.camPos.y + this.yaw + this.pitch + this.camQuat.w)) {
      if (this.good) {
        this.pos.copy(this.good.pos); this.camPos.copy(this.good.camPos); this.camQuat.copy(this.good.camQuat);
        this.yaw = this.good.yaw; this.pitch = this.good.pitch; this.vel.set(0, 0, 0);
      }
    } else {
      this.good = this.good || { pos: new THREE.Vector3(), camPos: new THREE.Vector3(), camQuat: new THREE.Quaternion() };
      this.good.pos.copy(this.pos); this.good.camPos.copy(this.camPos); this.good.camQuat.copy(this.camQuat);
      this.good.yaw = this.yaw; this.good.pitch = this.pitch;
    }
    if (!Number.isFinite(dt)) dt = 0.016;
    const k = this.keys;
    let moving = false;

    if (this.mode === "walk") {
      // ---- movement ----
      const inX = this.frozen ? 0 : (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);      // (frozen: you can look, but not walk)
      const inZ = this.frozen ? 0 : (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
      const fwd = this.forward(), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const wish = fwd.multiplyScalar(inZ).add(right.multiplyScalar(inX));
      if (wish.lengthSq() > 0) wish.normalize();
      const speed = 2.6;                                          // (one pace: no running)
      const target = wish.multiplyScalar(speed);
      // ease towards the target speed (smooth start and stop)
      this.vel.lerp(target, Math.min(1, dt * (target.lengthSq() > 0 ? 9 : 11)));
      this.pos.addScaledVector(this.vel, dt);
      this.collide();
      const sp = this.vel.length();
      moving = sp > 0.3;

      // ---- head bob + footsteps ----
      if (moving) {
        this.bob += dt * sp * 3.1;
        const phase = Math.floor(this.bob / Math.PI);
        if (phase !== this.lastStep) {
          this.lastStep = phase; Sound.step(this.surface(), sp > 3 ? 1.3 : 1);
          if (this.echo) { const E = this.echo, surf = this.surface(); E.n++; E.last = 0; setTimeout(() => Sound.step(surf, 0.45), 330); }
        }
      }
      if (this.echo) {                     // you stop... and the steps behind you take one more step
        const E = this.echo; E.last += dt;
        if (E.n >= E.need && E.last > 0.5 && !E.fired) { E.fired = true; Sound.step("dirt", 0.55); const f = E.onStop; this.echo = null; if (f) setTimeout(f, 500); }
      }
      const bobAmt = Math.min(1, sp / 2.3);
      const bobY = Math.abs(Math.sin(this.bob)) * 0.045 * bobAmt;
      const bobX = Math.cos(this.bob) * 0.025 * bobAmt;
      const right2 = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const gy = World.groundY(this.pos.x, this.pos.z);       // a little higher on the raised road
      const want = new THREE.Vector3(this.pos.x, this.eye - 0.03 + bobY + gy, this.pos.z).addScaledVector(right2, bobX);
      this.camPos.lerp(want, Math.min(1, dt * 20));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.pitch, this.yaw, bobX * 0.15, "YXZ"));
      this.camQuat.slerp(q, Math.min(1, dt * 25));
    } else if (this.mode === "sit") {
      const want = new THREE.Vector3(this.pos.x, this.eye - 0.52, this.pos.z);
      this.camPos.lerp(want, Math.min(1, dt * 4));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));
      this.camQuat.slerp(q, Math.min(1, dt * 20));
    } else if (this.mode === "wake") {
      // waking up: lying in bed looking at the roof -> sit up -> stand, all smooth
      const W = this.wake; W.t += dt;
      const ease = (a, b, x) => { const k = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
      const lie = W.lie, sit = W.sit, stand = W.stand;
      const k1 = ease(2.4, 4.6, W.t), k2 = ease(5.0, 6.4, W.t);
      const pos = lie.pos.clone().lerp(sit.pos, k1).lerp(stand.pos, k2);
      const q = lie.q.clone().slerp(sit.q, k1).slerp(stand.q, k2);
      // a little breathing sway while lying
      pos.y += Math.sin(W.t * 1.3) * 0.01 * (1 - k1);
      this.camPos.copy(pos); this.camQuat.copy(q);
      if (W.t > 1.5 && !W.blinked) { W.blinked = true; $("fade").classList.add("blink"); setTimeout(() => $("fade").classList.remove("blink"), 180); }
      if (W.t > 6.5) {
        this.pos.set(stand.pos.x, 0, stand.pos.z);
        const e = new THREE.Euler().setFromQuaternion(stand.q, "YXZ"); this.yaw = e.y; this.pitch = e.x;
        this.mode = "walk"; const f = W.onDone; this.wake = null; if (f) f();
      }
    } else if (this.mode === "cine") {
      // a movie moment: the game moves Raghu, the player just watches
      const c = this.cine;
      if (c && c.to) {
        const dx = c.to.x - this.pos.x, dz = c.to.z - this.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.05) {
          const sp = Math.min(c.speed || 1.6, d * 2 + 0.4);
          this.pos.x += dx / d * sp * dt; this.pos.z += dz / d * sp * dt;
          this.bob += dt * sp * 3.1;
          const phase = Math.floor(this.bob / Math.PI);
          if (phase !== this.lastStep) { this.lastStep = phase; Sound.step(this.surface(), c.speed > 3 ? 1.4 : 1); }
          moving = true;
        } else if (c.onArrive) { const f = c.onArrive; c.onArrive = null; c.to = null; f(); }
      }
      const bobY = moving ? Math.abs(Math.sin(this.bob)) * ((c && c.speed > 3) ? 0.075 : 0.035) : 0;
      this.camPos.lerp(new THREE.Vector3(this.pos.x, this.eye - 0.03 + bobY + World.groundY(this.pos.x, this.pos.z), this.pos.z), Math.min(1, dt * (moving ? 20 : 6)));      // (moving: the camera keeps up, or it would fall back into his own body)
      if (c && c.look) {
        const m = new THREE.Matrix4().lookAt(this.camPos, c.look, new THREE.Vector3(0, 1, 0));
        this.camQuat.slerp(new THREE.Quaternion().setFromRotationMatrix(m), Math.min(1, dt * 3));
        const e = new THREE.Euler().setFromQuaternion(this.camQuat, "YXZ");
        this.yaw = e.y; this.pitch = e.x;
      }
    } else if (this.mode === "shot") {
      // a film shot: the camera moves from p0 to p1 while looking from l0 to l1 (or follows something)
      const S = this.shot; S.t += dt;
      const k = Math.min(1, S.t / S.dur), e = S.linear ? k : k * k * (3 - 2 * k);
      const p = S.posFn ? S.posFn(e) : S.p0.clone().lerp(S.p1, e);
      const l = S.lookFn ? S.lookFn(e) : S.l0.clone().lerp(S.l1, e);
      if (S.shake) p.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(S.shake));
      this.camPos.copy(p);
      const m = new THREE.Matrix4().lookAt(p, l, new THREE.Vector3(0, 1, 0));
      this.camQuat.setFromRotationMatrix(m);
      const roll = S.rollFn ? S.rollFn(e) : S.roll;
      if (roll) this.camQuat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
    } else if (this.mode === "stall") {
      if (this.stuckT > 0) this.stuckT -= dt;
      // standing behind the thela: you can look around, and walking (W A S D) steps away when you're free
      const want = new THREE.Vector3(this.pos.x, this.eye - 0.05, this.pos.z);
      this.camPos.lerp(want, Math.min(1, dt * 5));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));
      this.camQuat.slerp(q, Math.min(1, dt * 20));
      if ((k.KeyW || k.KeyA || k.KeyS || k.KeyD) && !Chai.order && !Game.thinking && !Game.thoughts.length) {
        // once she is there, his legs won't move (horror)
        if (NPC.list.some((n) => n.name === "savitri_ghost")) {
          if (!(this.stuckT > 0)) { this.stuckT = 25; Game.think([H("...Main hil kyun nahi pa raha?", "...Why can't I move?")]); }
        } else Chai.leaveStall();
      }
    } else if (this.mode === "talk") {
      // stand still and keep looking at the person you're talking to
      const want = new THREE.Vector3(this.pos.x, this.eye - 0.03 + World.groundY(this.pos.x, this.pos.z), this.pos.z);
      this.camPos.lerp(want, Math.min(1, dt * 4));
      const m = new THREE.Matrix4().lookAt(this.camPos, this.focus(), new THREE.Vector3(0, 1, 0));
      this.camQuat.slerp(new THREE.Quaternion().setFromRotationMatrix(m), Math.min(1, dt * 2.5));
      this.vel.set(0, 0, 0);
    } else if (this.view) {
      // camera glides to a special view (e.g. close to a photo)
      this.camPos.lerp(this.view.pos, Math.min(1, dt * 3));
      this.camQuat.slerp(this.view.quat, Math.min(1, dt * 3));
    }
    World.camera.position.copy(this.camPos);
    World.camera.quaternion.copy(this.camQuat);

    // ---- the body under the camera ----
    const b = this.body;
    const fwd = this.forward();
    // the body stands a little behind the camera, and leans back further when you look down,
    // so looking down shows the legs and shoes instead of the inside of the chest
    const back = this.mode === "sit" ? -0.1 : -0.16 - Math.max(0, -this.pitch - 0.4) * 0.28;
    b.root.position.set(this.pos.x, 0, this.pos.z).addScaledVector(fwd, back);
    if (this.bodyAt) b.root.position.set(this.bodyAt.x, 0, this.bodyAt.z);          // (a scripted move, e.g. climbing a wall)
    b.root.position.y = World.groundY(b.root.position.x, b.root.position.z) + (this.bodyLift || 0);
    b.root.rotation.y = this.bodyAt && this.bodyAt.yaw !== undefined ? this.bodyAt.yaw : this.yaw + Math.PI;
    b.state = moving ? "walk" : "idle";
    b.sit = this.mode === "sit";
    if (this.lantern && this.lantern.l.visible) {      // the lantern swings a little as you walk
      this.lantern.l.rotation.z = Math.sin(this.bob) * 0.08;
      const gk = Chai.ghostK || 0;
      this.lantern.light.intensity = (this.lanternBase ?? 1.25) * (gk > 0.01 ? (Math.random() < 0.2 * gk ? 0.3 : 1 - 0.3 * gk * Math.random()) : 1)
        + Math.sin(performance.now() * 0.013) * 0.08 + Math.sin(performance.now() * 0.031) * 0.05;
    }
    b.walkRate = 1;
    b.t = this.bob - dt;                     // legs move in step with the footsteps
    People.pose(b, dt);
    if (this.armIK) People.reach(b, this.armIK);          // hands held on a point (e.g. the top of a wall)
    // the shadow-only head sits on the neck
    b.root.updateMatrixWorld(true);
    b.bones["neck03"].getWorldPosition(this.shadowHead.position);
    this.shadowHead.rotation.y = this.yaw;
    b.root.visible = this.mode !== "look" && this.mode !== "wake" && (this.mode !== "shot" || !!this.shot.body) && !(this.mode === "cine" && this.cine && this.cine.speed > 3);   // (running in a film: only his eyes)
    this.shadowHead.visible = b.root.visible;   // (in bed the camera is not where the body stands)
  },

  // what is under your feet? (decides the footstep sound)
  surface() {
    if (World.insideHouse(this.pos.x, this.pos.z)) return "floor";
    if (this.pos.z < ROAD.near && this.pos.z > ROAD.far) return "road";
    return "dirt";
  },

  // push the player out of anything solid
  collide() {
    const p = this.pos, r = this.radius;
    for (const c of World.colliders) {
      if (c.disabled) continue;
      if (c.type === "circle") {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + r;
        if (d < min && d > 1e-6) { p.x = c.x + dx / d * min; p.z = c.z + dz / d * min; }
      } else {
        const cx = THREE.MathUtils.clamp(p.x, c.x - c.hw, c.x + c.hw);
        const cz = THREE.MathUtils.clamp(p.z, c.z - c.hd, c.z + c.hd);
        const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d < r) {
          if (d > 1e-6) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
          else {                           // centre is inside the box: push out the short way
            const ox = c.hw + r - Math.abs(p.x - c.x), oz = c.hd + r - Math.abs(p.z - c.z);
            if (ox < oz) p.x += Math.sign(p.x - c.x) * ox; else p.z += Math.sign(p.z - c.z) * oz;
          }
        }
      }
    }
    const B = World.bounds;
    p.x = THREE.MathUtils.clamp(p.x, B.x0, B.x1);
    p.z = THREE.MathUtils.clamp(p.z, B.z0, B.z1);
  },

  sit(x, z, yaw) {
    this.mode = "sit";
    this.standPos = this.pos.clone();
    this.pos.set(x, 0, z);
    this.yaw = this.sitYaw = yaw; this.pitch = -0.1;
    this.vel.set(0, 0, 0);
  },
  stand() {
    this.mode = "walk";
    this.pos.copy(this.standPos);
  },
  lookAt(target, distance) {
    // glide the camera in front of an object and face it
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(target.getWorldQuaternion(new THREE.Quaternion()));
    const wp = target.getWorldPosition(new THREE.Vector3());
    const pos = wp.clone().addScaledVector(n, distance);
    const m = new THREE.Matrix4().lookAt(pos, wp, new THREE.Vector3(0, 1, 0));
    this.view = { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
    this.prevMode = this.mode;
    this.mode = "look";
  },
  // wake up in bed (used every morning)
  wakeUp(onDone) {
    World.sheetOver(false);
    const b = World.bed.getWorldPosition(new THREE.Vector3());
    const Q = (pitch, yaw) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ"));
    this.wake = {
      t: 0, onDone,
      lie: { pos: new THREE.Vector3(b.x - 0.1, 0.78, b.z + 0.55), q: Q(1.25, -Math.PI / 2) },          // on the pillow, looking up at the roof
      sit: { pos: new THREE.Vector3(b.x + 0.32, 1.12, b.z - 0.2), q: Q(-0.12, -Math.PI / 2 + 0.25) },   // sitting on the edge
      stand: { pos: new THREE.Vector3(b.x + 0.85, this.eye, b.z - 0.35), q: Q(-0.02, -0.5) },          // standing, looking towards the door
    };
    this.mode = "wake";
    this.vel.set(0, 0, 0);
    $("wakeShade").classList.add("on");
    setTimeout(() => $("wakeShade").classList.remove("on"), 50);
  },
  // movie moments: hold still / walk somewhere by yourself, then give control back
  cineHold() { this.mode = "cine"; this.cine = { to: null, look: null }; this.vel.set(0, 0, 0); },
  cineWalk(x, z, look, onArrive) { this.mode = "cine"; this.cine = { to: { x, z }, look, onArrive }; },
  cineEnd() {
    const e = new THREE.Euler().setFromQuaternion(this.camQuat, "YXZ");
    this.yaw = e.y; this.pitch = e.x;
    this.mode = "walk"; this.cine = null;
  },
  // behind the thela
  enterStall(x, z, yaw) {
    this.mode = "stall";
    this.pos.set(x, 0, z);
    this.yaw = this.sitYaw = yaw; this.pitch = -0.3;       // looking down at the cart, the customer still in view
    this.vel.set(0, 0, 0);
  },
  leaveStall() { this.mode = "walk"; },
  // carrying Babuji's lantern at night: a little lamp in front of the camera that lights the way
  holdLantern(on) {
    this.makeLantern();
    this.lantern.l.visible = on;
    this.lantern.light.intensity = on ? 1.3 : 0;
  },
  makeLantern() {
    if (!this.lantern) {
      const l = makeLantern();
      l.userData.flame.visible = true;
      l.position.set(0.34, -0.5, -0.62);
      l.scale.setScalar(0.75);
      const light = new THREE.PointLight(0xffb25a, 1.3, 7.5, 2);      // a small circle of light; beyond it, darkness
      light.position.set(0.3, -0.25, -0.6);
      World.camera.add(l, light);
      if (!World.camera.parent) World.scene.add(World.camera);
      this.lantern = { l, light };
      l.visible = false; light.intensity = 0;
    }
  },
  // talking: the camera turns to someone and stays on them
  focusOn(getPoint) {
    this.focus = getPoint;
    this.mode = "talk";
  },
  endFocus() {
    // carry on looking where the camera ended up, so nothing jumps
    const e = new THREE.Euler().setFromQuaternion(this.camQuat, "YXZ");
    this.yaw = e.y; this.pitch = e.x;
    this.mode = "walk";
  },
  endLook() {
    this.view = null;
    this.mode = this.prevMode || "walk";
  },
};
