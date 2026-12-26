/* =========================================================
   AAKHRI CHAI - GAURI, BABUJI'S COW
   Built from smooth shapes (capsules, spheres and curved tubes)
   with the same cartoon look as the people: "toon" shading in
   3 flat tones + a dark outline.
   She is alive: she chews, flicks her ears, swishes her tail,
   turns her head to look at you, and eats from her trough.
   You can pet her, and feed her hay from the haystacks.

   Her body points along local +x (head) and stands on y = 0.
   ========================================================= */
"use strict";

const Cow = {
  carrying: false,      // is Raghu holding a bundle of hay?
  fedOnce: false,
  state: "idle",        // idle | eat | pet
  stateT: 0,
  look: 0, lookV: 0,    // head turn (left/right)
  dip: 0,               // head down (eating)
  nextMoo: 25,
};

(function () {
  /* ---------- materials ---------- */
  let grad = null;
  let toonM = null;
  function toonMat() {
    if (!toonM) {   // the same 3 tones the characters use
      grad = new THREE.DataTexture(new Uint8Array([115, 190, 255]), 3, 1, THREE.RedFormat);
      grad.minFilter = grad.magFilter = THREE.NearestFilter;
      grad.needsUpdate = true;
      toonM = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
    }
    return toonM;
  }
  // outline: the same shape drawn again, only its back faces, pushed out a little along the normals
  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x1e120c, side: THREE.BackSide });
  outlineMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * 0.009;");
  };

  // Every moving piece (body, neck, head, jaw, ears, tail) is ONE mesh: all its parts are merged,
  // with their colours stored per vertex. Few meshes = few draw calls = fast.
  const buckets = new Map();
  function part(geo, color, parent, x = 0, y = 0, z = 0, rz = 0) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone());
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), new THREE.Vector3(1, 1, 1)));
    if (!buckets.has(parent)) buckets.set(parent, []);
    buckets.get(parent).push([g, new THREE.Color(color)]);
  }
  function mergeInto(parent) {
    const list = buckets.get(parent) || [];
    let n = 0;
    list.forEach(([g]) => { n += g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let o = 0;
    list.forEach(([g, c]) => {
      const lin = c.clone().convertSRGBToLinear();
      pos.set(g.attributes.position.array, o * 3);
      nrm.set(g.attributes.normal.array, o * 3);
      for (let i = 0; i < g.attributes.position.count; i++) col.set([lin.r, lin.g, lin.b], (o + i) * 3);
      o += g.attributes.position.count;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, toonMat());
    m.castShadow = true;
    m.add(new THREE.Mesh(geo, outlineMat));
    parent.add(m);
    return m;
  }
  function ellipsoid(rx, ry, rz, seg = 18) {
    const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
    g.scale(rx, ry, rz);
    return g;
  }
  // a capsule lying along x
  function capsuleX(r, len, sy = 1, sz = 1) {
    const g = new THREE.CapsuleGeometry(r, len, 6, 16);
    g.rotateZ(Math.PI / 2);
    g.scale(1, sy, sz);
    return g;
  }
  // a capsule from point a to point b (for legs)
  function limb(r, a, b) {
    const d = new THREE.Vector3().subVectors(b, a);
    const g = new THREE.CapsuleGeometry(r, Math.max(0.01, d.length()), 4, 12);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return g;
  }
  // a smooth closed body through a row of oval slices: [x, middle y, height above it, depth below it, half width]
  function torso(S, rings = 44, radial = 30) {
    const at = (t) => {                                               // a soft curve through the slices
      const f = t * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), k = f - i, q = (n) => S[Math.max(0, Math.min(S.length - 1, n))];
      return S[0].map((_, m) => { const a = q(i - 1)[m], b = q(i)[m], c = q(i + 1)[m], d = q(i + 2)[m]; return Math.max(m > 1 ? 0 : -9, b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)))); });
    };
    const pos = [], idx = [];
    for (let i = 1; i < rings; i++) {
      const [x, y, up, down, w] = at(i / rings);
      for (let j = 0; j < radial; j++) { const a = (j / radial) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(x, y + c * (c > 0 ? up : down), s * w); }
    }
    const n = rings - 1, A = pos.length / 3, B = A + 1;
    pos.push(S[0][0], S[0][1], 0, S[S.length - 1][0], S[S.length - 1][1], 0);         // the two ends
    for (let j = 0; j < radial; j++) {
      const k = (j + 1) % radial;                                     // (the last point joins the first: the same point, not a copy)
      for (let i = 0; i < n - 1; i++) { const a = i * radial + j, b = i * radial + k, c = a + radial, d = b + radial; idx.push(a, b, c, b, d, c); }
      idx.push(A, k, j, B, (n - 1) * radial + j, (n - 1) * radial + k);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  // a tube along a curve that gets thinner towards the end (horns, tail)
  function taperTube(points, r0, r1, seg = 16, radial = 8) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const frames = curve.computeFrenetFrames(seg, false);
    const pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, c = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).add(frames.binormals[i].clone().multiplyScalar(Math.sin(a)));
        pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);        // (facing outwards)
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  /* ---------- build ---------- */
  Cow.build = function (x, z, yaw) {
    const cream = 0xeee6d8, grey = 0xcfc5b6, muzzleC = 0x8d7a72, dark = 0x221a15, hornC = 0xcdbf9f, pink = 0xc9a49a;
    const cow = new THREE.Group();
    cow.position.set(x, 0, z);
    cow.rotation.y = yaw;

    // body: one closed, smooth skin from the hips to the chest (no seam, so nothing can open up)
    part(torso([ // [along her, middle height, up, down, half width]
      [-0.755, 1.03, 0, 0, 0], [-0.74, 1.03, 0.12, 0.13, 0.11], [-0.68, 1.02, 0.235, 0.24, 0.2], [-0.58, 1.0, 0.32, 0.31, 0.262], [-0.44, 0.99, 0.355, 0.335, 0.287],
      [-0.22, 0.98, 0.352, 0.37, 0.296], [0, 0.98, 0.35, 0.402, 0.3], [0.22, 0.98, 0.358, 0.39, 0.296], [0.44, 0.985, 0.362, 0.36, 0.275],
      [0.6, 1.0, 0.32, 0.31, 0.235], [0.7, 1.03, 0.23, 0.235, 0.172], [0.755, 1.05, 0.12, 0.125, 0.09], [0.77, 1.05, 0, 0, 0]]), cream, cow);
    // zebu hump on the shoulders
    part(ellipsoid(0.21, 0.19, 0.16, 24), grey, cow, 0.38, 1.27, 0);

    // legs: thigh/upper leg, thin lower leg, dark hoof
    const legs = [];
    [[0.47, 0.17], [0.47, -0.17], [-0.5, 0.18], [-0.5, -0.18]].forEach(([lx, lz], i) => {
      const back = i > 1;
      const g = new THREE.Group(); g.position.set(lx, 0.78, lz); cow.add(g);
      const knee = new THREE.Vector3(back ? -0.05 : 0.02, -0.38, 0);
      part(limb(back ? 0.085 : 0.075, new THREE.Vector3(0, 0, 0), knee), cream, g);
      part(limb(0.047, knee, new THREE.Vector3(back ? 0.02 : 0, -0.7, 0)), cream, g);
      part(new THREE.CylinderGeometry(0.05, 0.062, 0.08, 10), dark, g, back ? 0.02 : 0, -0.74, 0);
      legs.push(g);
    });

    // tail: from the hips, hanging down, with a dark tuft
    // (it starts well inside her body, so it can swing without ever coming away)
    const tail = new THREE.Group(); tail.position.set(-0.69, 1.19, 0); cow.add(tail);
    part(taperTube([[0.09, -0.01, 0], [-0.03, 0.015, 0], [-0.1, -0.06, 0], [-0.135, -0.22, 0], [-0.14, -0.46, 0], [-0.11, -0.72, 0]], 0.036, 0.013, 24, 10), cream, tail);
    part(ellipsoid(0.045, 0.12, 0.045, 12), dark, tail, -0.105, -0.79, 0);

    // neck + head turn and dip from a pivot at the shoulders
    const neck = new THREE.Group(); neck.position.set(0.6, 1.13, 0); cow.add(neck);
    part(capsuleX(0.17, 0.28, 1.05, 0.85), cream, neck, 0.16, 0, 0, -0.15);
    part(ellipsoid(0.2, 0.17, 0.05), grey, neck, 0.12, -0.2, 0);                  // dewlap (loose skin under the neck)
    const head = new THREE.Group(); head.position.set(0.38, -0.02, 0); neck.add(head);
    part(ellipsoid(0.16, 0.15, 0.135), cream, head, 0, 0.04, 0);                  // skull
    part(capsuleX(0.105, 0.17, 1, 0.92), cream, head, 0.12, -0.07, 0, -0.62);
    part(ellipsoid(0.1, 0.085, 0.105), muzzleC, head, 0.23, -0.19, 0);           // muzzle
    [-1, 1].forEach((s) => part(ellipsoid(0.018, 0.012, 0.012, 8), dark, head, 0.31, -0.19, s * 0.04));
    const jaw = new THREE.Group(); jaw.position.set(0.12, -0.17, 0); head.add(jaw);
    part(ellipsoid(0.1, 0.045, 0.075), muzzleC, jaw, 0.08, -0.04, 0);
    // eyes, with a tiny light dot
    [-1, 1].forEach((s) => {
      part(ellipsoid(0.03, 0.026, 0.02, 10), dark, head, 0.09, 0.05, s * 0.115);
      part(new THREE.SphereGeometry(0.008, 6, 6), 0xffffff, head, 0.102, 0.06, s * 0.129);
    });
    // long drooping ears
    const ears = [];
    [-1, 1].forEach((s) => {
      const ep = new THREE.Group(); ep.position.set(-0.02, 0.06, s * 0.13); head.add(ep);
      part(ellipsoid(0.055, 0.15, 0.025, 12), cream, ep, 0, -0.12, s * 0.03);
      part(ellipsoid(0.035, 0.11, 0.01, 10), pink, ep, 0.005, -0.12, s * 0.047);
      ep.rotation.x = -s * 0.8;                                        // (outwards, away from her head)
      ep.userData.base = -s * 0.8;
      ears.push(ep);
    });
    // horns: thick at the base, curving out and up, ending in a sharp dark point
    [-1, 1].forEach((s) => {
      const pts = [[-0.02, 0.12, s * 0.07], [-0.04, 0.17, s * 0.15], [-0.04, 0.25, s * 0.2], [-0.01, 0.32, s * 0.21]];
      part(taperTube(pts, 0.036, 0.011, 16, 10), hornC, head);
      // the tip: a short dark cone continuing the curve to a point
      const tip = new THREE.ConeGeometry(0.011, 0.07, 8);
      tip.translate(0, 0.035, 0);
      tip.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.35, 0.92, -s * 0.12).normalize()));
      part(tip, dark, head, -0.01, 0.315, s * 0.21);
    });

    // merge every piece's parts into one mesh
    const body = mergeInto(cow);
    legs.forEach(mergeInto); mergeInto(tail); mergeInto(neck); mergeInto(head); mergeInto(jaw); ears.forEach(mergeInto);

    // her clay trough (naad) on a small mud platform, in front of her
    const naad = new THREE.Group();
    const front = new THREE.Vector3(1.12, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    naad.position.set(x + front.x, 0, z + front.z);
    naad.rotation.y = yaw;
    const mud = mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.32, 18), mat(0x9a7556)); mud.position.y = 0.16; naad.add(mud);
    const basin = mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.17, 18, 1, true), mat(0x8a4a2c, { side: THREE.DoubleSide })); basin.position.y = 0.4; naad.add(basin);
    const rim = mesh(new THREE.TorusGeometry(0.36, 0.035, 6, 20), mat(0x7a3f24)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.48; naad.add(rim);
    const inside = mesh(new THREE.CircleGeometry(0.3, 16), mat(0x3a2418), false); inside.rotation.x = -Math.PI / 2; inside.position.y = 0.36; naad.add(inside);
    // hay inside the trough (shown when she's been fed)
    const hay = new THREE.Group(); hay.position.y = 0.38; naad.add(hay);
    const hayM = mat(0xd4b05a, { flatShading: true });
    for (let i = 0; i < 9; i++) {
      const h = mesh(new THREE.IcosahedronGeometry(0.09 + Math.random() * 0.05, 0), hayM, false);
      h.position.set(rand(-0.18, 0.18), rand(0, 0.06), rand(-0.18, 0.18)); h.scale.y = 0.6; hay.add(h);
    }
    hay.visible = false;

    Object.assign(Cow, { group: cow, body, neck, head, jaw, tail, ears, legs, naad, hay, yaw });
    World.scene.add(cow, naad);
    // two circles so you can't walk through her (she's long)
    const ax = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    addCircle(x + ax.x * 0.45, z + ax.z * 0.45, 0.55);
    addCircle(x - ax.x * 0.45, z - ax.z * 0.45, 0.55);
    addCircle(naad.position.x, naad.position.z, 0.5);

    interact(cow, Cow.label(), () => Cow.use(), { range: 2.6 });
    interact(naad, Cow.label(), () => Cow.use(), { range: 2.4 });
    return cow;
  };

  /* ---------- what E does ---------- */
  const petLines = [
    [H("Gauri... yaad hai main? Raghu.", "Gauri... remember me? It's Raghu.")],
    [H("Babuji tujhse baatein karte the na.", "Babuji used to talk to you, didn't he?"), H("Ab mujhse kar liya kar.", "Talk to me now.")],
    [H("Tu bhi akeli ho gayi, haan?", "You're alone now too, huh?")],
    [H("Kitni shaant hai tu. Is gaon jaisi.", "You're so calm. Like this village.")],
  ];
  Cow.label = function () {
    if (Cow.state === "eat") return H("Gauri (kha rahi hai)", "Gauri (eating)");
    return Cow.carrying ? H("Gauri ko chaara do", "Feed Gauri") : H("Gauri ko sehlao", "Pet Gauri");
  };
  Cow.use = function () {
    if (Cow.state === "eat") { Game.think([H("Kha rahi hai. Pet bhar ke kha le.", "She's eating. Eat your fill, girl.")]); return; }
    if (Cow.carrying) {
      Cow.carrying = false;
      Cow.hand.visible = false;
      Cow.hay.visible = true;
      Cow.hay.children.forEach((h) => (h.visible = true));
      Cow.state = "eat"; Cow.stateT = 0;
      if (!Cow.refuse) Sound.moo(0.6);
      const first = !Cow.fedOnce;
      Cow.fedOnce = true;
      const ch = curChap(), morning = ch.active && ch.step === "feed";
      if (Cow.refuse && morning) { Cow.stare = Cow.refuse; Cow.state = "idle"; Cow.refuse = null; Cow.hay.visible = true; Cow.hay.children.forEach((h) => (h.visible = true)); ch.onCowFed(); return; }
      Game.think(first ? [H("Le, Gauri. Kha le.", "Here, Gauri. Eat."), H("Babuji ke baad... sirf Kaki ne sambhala tujhe.", "After Babuji... only Kaki looked after you.")]
                       : morning ? [H("Le, Gauri. Subah ka chaara.", "Here, Gauri. Your breakfast.")] : [H("Aur kha le.", "Have some more.")],
        () => { if (first) Story.onCowFed(); else if (morning && ch.onCowFed) ch.onCowFed(); });
      return;
    }
    // petting
    Cow.state = "pet"; Cow.stateT = 0;
    if (Math.random() < 0.6 && (World.time || 0) < 0.85) setTimeout(() => Sound.moo(0.8), 500);
    Game.think(petLines[Math.floor(Math.random() * petLines.length)]);
  };
  // a new morning: Gauri is hungry again, the trough is empty
  Cow.newDay = function () {
    Cow.carrying = false; Cow.hand.visible = false;
    Cow.hay.visible = false;
    Cow.state = "idle"; Cow.stateT = 0;
  };
  // picking up hay from a haystack
  Cow.takeHay = function () {
    if (Cow.carrying) { Game.think([H("Haath mein pehle se hai.", "I'm already holding some.")]); return; }
    Cow.carrying = true;
    Cow.hand.visible = true;
    Sound.step("dirt", 1.4);
    Story.onHayTaken();
  };
  // a bundle of hay held in front of the camera
  Cow.buildHand = function () {
    const g = new THREE.Group();
    const m = mat(0xd4b05a, { flatShading: true });
    for (let i = 0; i < 14; i++) {
      const s = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 4), m, false);
      s.rotation.set(rand(-0.4, 0.4), 0, Math.PI / 2 + rand(-0.35, 0.35));
      s.position.set(rand(-0.03, 0.03), rand(-0.03, 0.03), rand(-0.03, 0.03));
      g.add(s);
    }
    const knot = mesh(new THREE.TorusGeometry(0.035, 0.008, 4, 10), mat(0x7a5a2a), false);
    knot.rotation.y = Math.PI / 2; g.add(knot);
    g.position.set(0.24, -0.25, -0.5);
    g.rotation.set(0.3, -0.5, 0.2);
    g.visible = false;
    World.camera.add(g);
    if (!World.camera.parent) World.scene.add(World.camera);
    Cow.hand = g;
  };

  /* ---------- animation ---------- */
  const tmp = new THREE.Vector3();
  Cow.update = function (dt, time, player) {
    if (!Cow.group) return;
    Cow.stateT += dt;
    const g = Cow.group;
    // where is Raghu, in her own frame? (to turn her head towards him)
    tmp.set(player.x, 0, player.z);
    g.worldToLocal(tmp);
    const dist = Math.hypot(tmp.x, tmp.z);
    let wantLook = 0, wantDip = 0;
    if (Cow.stare) {
      // frozen, head up, staring at something (horror: the forest)
      const s = Cow.stare.clone(); g.worldToLocal(s);
      wantLook = THREE.MathUtils.clamp(Math.atan2(-s.z, s.x), -1.1, 1.1);
      wantDip = -0.35;
    } else if (Cow.state === "eat") {
      wantDip = 1;
      // the hay slowly disappears
      const left = Math.max(0, 1 - Cow.stateT / 14);
      Cow.hay.children.forEach((h, i) => { h.visible = i / Cow.hay.children.length < left; });
      if (Math.floor(Cow.stateT / 1.6) !== Math.floor((Cow.stateT - dt) / 1.6) && dist < 12) Sound.munch(Math.max(0.15, 1 - dist / 12));
      if (Cow.stateT > 14) { Cow.state = "idle"; Cow.hay.visible = false; }
    } else if (Cow.state === "pet") {
      wantLook = THREE.MathUtils.clamp(Math.atan2(-tmp.z, tmp.x), -0.8, 0.8);
      wantDip = -0.15;
      if (Cow.stateT > 3) Cow.state = "idle";
    } else {
      // idle: look at Raghu when he's close, otherwise slowly look around
      if (dist < 5 && tmp.x > -0.5) wantLook = THREE.MathUtils.clamp(Math.atan2(-tmp.z, tmp.x), -0.7, 0.7);
      else wantLook = Math.sin(time * 0.13) * 0.45 + Math.sin(time * 0.31) * 0.15;
      wantDip = 0.15 + 0.1 * Math.sin(time * 0.2);
    }
    Cow.look += (wantLook - Cow.look) * Math.min(1, dt * 2);
    Cow.dip += (wantDip - Cow.dip) * Math.min(1, dt * 1.5);
    Cow.neck.rotation.set(0, Cow.look, -0.2 - Cow.dip * 0.95);
    Cow.head.rotation.z = -Cow.dip * 0.45;
    // chewing (faster while eating)
    const chew = Cow.stare ? 0 : Cow.state === "eat" ? 9 : 4;
    Cow.jaw.rotation.z = -(0.5 + 0.5 * Math.sin(time * chew)) * 0.13;
    Cow.jaw.position.x = 0.12 + Math.sin(time * chew * 0.5) * 0.006;
    // tail swish, ear flicks, breathing
    Cow.tail.rotation.x = Math.sin(time * 1.3) * 0.25 + Math.sin(time * 3.1) * 0.08 * (Math.sin(time * 0.4) > 0.6 ? 1 : 0);
    Cow.tail.rotation.z = -0.05 + Math.sin(time * 0.9) * 0.05;
    Cow.ears.forEach((e, i) => {
      const flick = Math.max(0, Math.sin(time * 0.7 + i * 2.1)) ** 30;
      e.rotation.x = e.userData.base * (1 + 0.35 * flick);
      e.rotation.z = 0.15 * Math.sin(time * 0.5 + i);
    });
    Cow.body.scale.set(1, 1 + Math.sin(time * 1.4) * 0.012, 1 + Math.sin(time * 1.4) * 0.018);
    // a moo now and then
    Cow.nextMoo -= dt;
    if (Cow.nextMoo < 0) {
      Cow.nextMoo = 45 + Math.random() * 60;
      const quiet = (World.time || 0) > 0.85 || Game.thinking || ["door", "talk"].includes(Story.step);
      if (dist < 40 && !quiet) Sound.moo(Math.max(0.12, 1 - dist / 40));
    }
    // the interaction label changes with what you're holding
    g.userData.label = Cow.naad.userData.label = Cow.label();
  };
})();
