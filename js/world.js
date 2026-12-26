/* =========================================================
   AAKHRI CHAI - THE VILLAGE
   A small map, built in code:
     - Raghu's house (you can walk inside)
     - a dirt path to Babuji's old chai thela by the road
     - the road, with no street light anywhere (story!)
     - across the road: Kaala Van, a dense dark forest, and an
       old peepal tree with a bench under it
     - a mud lane off the road going up through the village:
       Raghu's house on one side, Kamla Kaki's house on the other,
       a chaupal (square) with a neem tree and a hand pump, a few
       small houses, and at the top, a brick road to the Sarpanch's
       bungalow, looking down on everyone

   Coordinates (metres): x = along the road, z = away from the road.
     road: z -3..3   |  forest: z < -4.5  |  stall: z ~4.6  |  house: z ~21
   Also builds:
     World.colliders     - simple boxes/circles you can't walk through
     World.interactables - things you can use with E
   ========================================================= */
"use strict";

World.colliders = [];
World.clickables = [];     // extra things you can point at (like a person you hand something to)
World.interactables = [];
World.zones = [];          // areas that trigger a thought when you walk in

const ROAD = { near: 3, far: -3 };
const HOUSE = { x: -2, z: 21, w: 5.6, d: 4.6, h: 2.7, t: 0.16 };
const STALL = { x: -11, z: 4.7 };            // Babuji's thela: by the road, to the left of the house
const BENCH = { x: -11.2, z: -4.4 };         // the old bench under the peepal, across the road from the thela
const ROAD_H = 0.14;                         // the road is a raised tar road, a little above the mud
// the village lane: a mud lane off the main road, going up past the houses to the Sarpanch's gate
const LANE = { x: 6.5, z0: 3.6, z1: 44 };
const KAKI_HOME = { x: 14, z: 21 };          // Kaki's house: next door, on the other side of the lane

// height of the ground under a point (the road is raised, with sloping edges)
World.sheetOver = function (on) { const u = World.bed.userData; u.over.visible = on; u.sheet.visible = !on; };
World.groundY = function (x, z) {
  const d = Math.abs(z);                     // the road is centred on z = 0
  if (d <= ROAD.near) return ROAD_H;
  if (d >= ROAD.near + 0.8) return 0;
  return ROAD_H * (1 - (d - ROAD.near) / 0.8);
};

// Kaki's way home from the thela: up Raghu's dirt path, across to the lane, to her door
World.kakiHomePath = () => [[-8.3, 8.2], [-5, 11.5], [-2.8, 13.4], [3.6, 13.4], [6.4, 14.6], [7.2, 16.6], [KAKI_HOME.x - 1.2, KAKI_HOME.z - 3.7], [KAKI_HOME.x - 1.2, KAKI_HOME.z - 2.6]];
function addBox(x, z, hw, hd) { World.colliders.push({ type: "box", x, z, hw, hd }); }
function addCircle(x, z, r) { World.colliders.push({ type: "circle", x, z, r }); }
function interact(obj, label, action, opts = {}) {
  obj.traverse((o) => { if (o.isMesh) o.userData.interact = obj; });
  obj.userData.interact = obj;         // (things added inside it later are found through their parent)
  obj.userData.label = label;
  obj.userData.action = action;
  obj.userData.range = opts.range || 2.2;
  World.interactables.push(obj);
  return obj;
}

/* ---------- setup ---------- */
World.init = function (container, quality) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === "low" ? 1 : 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = quality !== "low";
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf2b45e, 25, 120);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 400);

  const hemi = new THREE.HemisphereLight(0xfff0d6, 0x5f6b3a, 0.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffbf80, 0.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  // the shadow box follows the player, so it can stay small and sharp
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;          // (no speckled self-shadow on small metal things like the trunk)
  scene.add(sun, sun.target);

  Object.assign(World, { renderer, scene, camera, hemi, sun, container });
  World.steamTex = circleTexture();

  buildSky();
  buildGround();
  buildRoad();
  buildForest();
  buildHouse();
  buildPath();
  buildThela();
  buildFarAway();
  buildKitchenGarden();
  buildLane();
  buildFieldDetails();
  Film.init();
  World.bakeStatic();                 // (merge the still parts of the village: far fewer draw calls)

  World.setTimeOfDay(0.6);
  World.resize();
  window.addEventListener("resize", World.resize);
};

World.resize = function () {
  const w = World.container.clientWidth, h = World.container.clientHeight;
  World.camera.aspect = w / h;
  World.camera.updateProjectionMatrix();
  World.renderer.setSize(w, h);
};

World.setShadows = function (on) {
  World.renderer.shadowMap.enabled = on;
  World.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
};

World.setTimeOfDay = function (p) {
  let a = SKY[0], b = SKY[SKY.length - 1];
  for (let i = 0; i < SKY.length - 1; i++) if (p >= SKY[i].t && p <= SKY[i + 1].t) { a = SKY[i]; b = SKY[i + 1]; }
  const k = (p - a.t) / Math.max(0.0001, b.t - a.t);
  const c = { top: lerpHex(a.top, b.top, k), mid: lerpHex(a.mid, b.mid, k), hor: lerpHex(a.hor, b.hor, k), cloud: lerpHex(a.cloud, b.cloud, k) };
  c.stars = THREE.MathUtils.clamp((p - 1.06) / 0.08, 0, 1);
  if (Math.abs(p - lastSkyP) > 0.008) { paintSky(c); lastSkyP = p; }
  World.scene.fog.color.set(c.hor);
  World.sun.color.set(a.light).lerp(new THREE.Color(b.light), k);
  World.sun.intensity = a.int + (b.int - a.int) * k;
  // sky light, fog distance and the light inside the house follow the time too
  let A0 = AMB[0], A1 = AMB[AMB.length - 1];
  for (let i = 0; i < AMB.length - 1; i++) if (p >= AMB[i][0] && p <= AMB[i + 1][0]) { A0 = AMB[i]; A1 = AMB[i + 1]; }
  const kk = (p - A0[0]) / Math.max(0.0001, A1[0] - A0[0]);
  World.hemi.intensity = A0[1] + (A1[1] - A0[1]) * kk;
  World.scene.fog.near = A0[2] + (A1[2] - A0[2]) * kk;
  World.scene.fog.far = A0[3] + (A1[3] - A0[3]) * kk;
  if (World.houseGlow) World.houseGlow.intensity = p > 1.05 ? 0.05 : 0.6;
  World.time = p;
};

let HAY_GEO = null, HAY_MAT = null;
// a village haystack: a round dome that narrows to a little top knot
function haystackGeometry() {
  const pts = [];
  const prof = [[1.25, 0], [1.32, 0.35], [1.28, 0.8], [1.12, 1.3], [0.85, 1.75], [0.5, 2.1], [0.22, 2.3], [0.16, 2.45], [0.08, 2.55], [0, 2.58]];
  prof.forEach(([r, y]) => pts.push(new THREE.Vector2(r, y)));
  const g = new THREE.LatheGeometry(pts, 18);
  // make it a little uneven, like real piled straw
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    const k = 1 + 0.05 * Math.sin(a * 5 + y * 2) + 0.03 * Math.sin(a * 11);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------- ground, fields ---------- */
function buildGround() {
  const s = World.scene;
  const ground = mesh(new THREE.PlaneGeometry(400, 300), mat(0xffffff, { map: dirtTexture() }), false);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, ROAD.near + 150);
  s.add(ground);
  // forest floor across the road: dark earth and dead leaves
  const leafTex = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = "#3b3324"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = `rgba(${rand(60, 110)},${rand(50, 80)},${rand(25, 45)},${rand(0.4, 0.9)})`;
      c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(1, 4), rand(1, 2.5), rand(0, 3), 0, 7); c.fill();
    }
  }, 40, 20);
  const floor = mesh(new THREE.PlaneGeometry(400, 220), mat(0xffffff, { map: leafTex, roughness: 1 }), false);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.005, ROAD.far - 110);
  s.add(floor);
  // farm fields behind the house, with raised earth borders (mend)
  const fields = [[-28, 34, 36, 30], [31, 34, 26, 26], [-27, 62, 40, 22], [36, 62, 30, 22]];
  fields.forEach(([x, z, w, d]) => {
    const f = mesh(new THREE.PlaneGeometry(w, d), mat(0xffffff, { map: fieldTexture() }), false);
    f.rotation.x = -Math.PI / 2;
    f.position.set(x, 0.01, z);
    s.add(f);
    const edge = mat(0x8a6a45);
    [[0, -d / 2, w, 0.35], [0, d / 2, w, 0.35], [-w / 2, 0, 0.35, d], [w / 2, 0, 0.35, d]].forEach(([dx, dz, ww, dd]) => {
      const b = box(ww, 0.18, dd, edge); b.position.set(x + dx, 0.09, z + dz); b.castShadow = false; s.add(b);
    });
  });
  // haystacks and a cow
  World.haystacks = [];
  [[0.3, 7.4], [10.6, 12.4], [-16, 22]].forEach(([x, z]) => {
    const h = mesh(HAY_GEO || (HAY_GEO = haystackGeometry()), HAY_MAT || (HAY_MAT = mat(0xffffff, { map: strawTexture(), roughness: 1 })));
    h.position.set(x, 0, z); h.rotation.y = rand(0, 6); s.add(h); addCircle(x, z, 1.25);
    for (let k = 0; k < 7; k++) {          // loose straw lying around the bottom
      const a = rand(0, 6.28), r = rand(1.25, 1.7);
      const t = mesh(new THREE.ConeGeometry(rand(0.18, 0.3), rand(0.08, 0.16), 6), HAY_MAT, false);
      t.position.set(x + Math.cos(a) * r, 0.04, z + Math.sin(a) * r); s.add(t);
    }
    interact(h, TXT.hay, () => Cow.takeHay(), { range: 2.6 });
    World.haystacks.push(h);
  });
  Cow.build(2.8, 10.6, Math.PI - 0.3);      // Gauri's khoonta: between the house and the lane
  // stones lying around the village and along the forest edge
  [[-5.5, 6.2, 0.35], [9.6, 7.6, 0.5], [-14.5, 15.5, 0.45], [3.6, 19, 0.3], [-7.5, 22.5, 0.4], [13, 9, 0.35],
   [-18, 4.6, 0.55], [-6.5, 4.4, 0.3], [21, 12, 0.6], [-25, 18, 0.5], [-9.6, -5.3, 0.3], [-13, -5.6, 0.4], [8, -5.4, 0.45], [2, -5.2, 0.3]]
    .forEach(([x, z, sz]) => { s.add(makeRock(x, z, sz)); if (sz > 0.4) addCircle(x, z, sz * 1.1); });
}

/* ---------- road + poles (no street light!) ---------- */
function buildRoad() {
  const s = World.scene;
  // a raised tar road: a flat top a little above the ground, with sloping gravel edges
  const road = mesh(new THREE.PlaneGeometry(400, ROAD.near - ROAD.far), mat(0xffffff, { map: roadTexture(), roughness: 0.9 }), false);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, ROAD_H, 0);
  s.add(road);
  const gravel = canvasTexture(256, 32, (c, w, h) => {
    c.fillStyle = "#6e6553"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const v = rand(70, 150); c.fillStyle = `rgba(${v},${v - 8},${v - 20},${rand(0.4, 0.9)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3)); }
  }, 60, 1);
  const slopeW = 0.8, slopeA = Math.atan2(ROAD_H, slopeW), slopeL = Math.hypot(ROAD_H, slopeW);
  [1, -1].forEach((sd) => {
    const e = mesh(new THREE.PlaneGeometry(400, slopeL), mat(0xffffff, { map: gravel, roughness: 1 }), false);
    e.rotation.x = -Math.PI / 2 + sd * slopeA;
    e.position.set(0, ROAD_H / 2 + 0.003, sd * (ROAD.near + slopeW / 2));
    s.add(e);
  });
  const stripes = canvasTexture(16, 64, (g, w, h) => {
    g.fillStyle = "#f1efe8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1e1e22"; g.fillRect(0, 10, w, 12); g.fillRect(0, 34, w, 12);
  });
  // striped bollards on the forest side of the road (one draw call for all)
  const n = 70;
  const bollards = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.1, 0.75, 10), mat(0xffffff, { map: stripes }), n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m4.makeTranslation(-56 + i * 1.6, 0.375 + World.groundY(0, ROAD.far - 0.4), ROAD.far - 0.4); bollards.setMatrixAt(i, m4); }
  bollards.castShadow = true;
  s.add(bollards);
  // old electric poles along the near side - wires, but not a single light
  const poleMat = mat(0x8a8a86);
  const xs = [-48, -32, -16, 0, 16, 32, 48];
  xs.forEach((px) => {
    const p = cyl(0.08, 0.11, 7, poleMat, 8); p.position.set(px + 7, 3.5, ROAD.near + 1.2); s.add(p);
    const arm = box(1.1, 0.07, 0.07, poleMat); arm.position.set(px + 7, 6.7, ROAD.near + 1.2); s.add(arm);
    addCircle(px + 7, ROAD.near + 1.2, 0.2);
  });
  const wireMat = new THREE.LineBasicMaterial({ color: 0x2a2a2a });
  for (let i = 0; i < xs.length - 1; i++) {
    [-0.45, 0.45].forEach((off) => {
      const a = new THREE.Vector3(xs[i] + 7 + off, 6.74, ROAD.near + 1.2), b = new THREE.Vector3(xs[i + 1] + 7 + off, 6.74, ROAD.near + 1.2);
      const mid = a.clone().lerp(b, 0.5); mid.y -= 1.2;
      s.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(20)), wireMat));
    });
  }
}

/* ---------- Kaala Van: the dense forest across the road ----------
   Hundreds of trees drawn with InstancedMesh: one draw call for all trunks
   and one for all leaves, so it stays fast. */
function buildForest() {
  const s = World.scene;
  const N = 700;
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, 1, 6);
  trunkGeo.translate(0, 0.5, 0);
  const leafG = new THREE.IcosahedronGeometry(1, 1);
  const trunks = new THREE.InstancedMesh(trunkGeo, mat(0x6a5a4a, { map: barkTexture() }), N);
  const leaves = new THREE.InstancedMesh(leafG, mat(0xffffff, { map: leafTexture(), flatShading: true, roughness: 1 }), N * 2);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  const col = new THREE.Color();
  let li = 0;
  const trees = [];                                         // (kept so a trail can be cleared through the forest later)
  for (let i = 0; i < N; i++) {
    let x = rand(-110, 110);
    const z = -5.4 - Math.pow(Math.random(), 1.5) * 72;     // thickest near the road
    if (Math.abs(x - BENCH.x) < 3.2 && z > -9.5) x += x > BENCH.x ? 3.2 : -3.2;   // a small clearing around the bench
    const h = rand(4, 9);
    m4.compose(p.set(x, 0, z), q.identity(), sc.set(1, h, 1)); trunks.setMatrixAt(i, m4);
    trees.push({ x, z, i, l0: li });
    for (let k = 0; k < 2; k++) {
      const r = rand(1.6, 2.8);
      q.setFromEuler(new THREE.Euler(rand(0, 3), rand(0, 3), 0));
      m4.compose(p.set(x + rand(-0.8, 0.8), h + k * 1.1, z + rand(-0.8, 0.8)), q, sc.set(r, r * rand(0.8, 1.1), r));
      leaves.setMatrixAt(li, m4);
      // deeper in the forest = darker
      const dark = THREE.MathUtils.clamp((-z - 5) / 40, 0, 1);
      leaves.setColorAt(li, col.setHex(TREE_GREENS[Math.floor(Math.random() * TREE_GREENS.length)]).multiplyScalar(1.15 - 0.55 * dark));
      li++;
    }
  }
  trunks.castShadow = leaves.castShadow = true;
  s.add(trunks, leaves);
  World.forest = { trunks, leaves, trees };
  // a dark wall of far trees so you never see through the forest
  const wallTex = canvasTexture(512, 64, (c, w, h) => {
    c.fillStyle = "#1c2e1c"; c.fillRect(0, 20, w, h);
    for (let x = 0; x < w; x += 6) { const r = rand(10, 26); c.beginPath(); c.arc(x, 26, r, 0, 7); c.fill(); }
  }, 6, 1);
  const wallM = new THREE.MeshLambertMaterial({ map: wallTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(400, 16), wallM);
  fw.position.set(0, 7, -80);
  s.add(fw);
  // the forest is dense: a few steps in, it's just darkness. Three black curtains among the trees
  // (solid at the bottom, fading out above the trunks) so you never see through to the far side.
  const darkTex = canvasTexture(4, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(3,5,3,0)"); g.addColorStop(0.35, "rgba(3,5,3,0.75)"); g.addColorStop(0.55, "rgba(3,5,3,1)"); g.addColorStop(1, "rgba(3,5,3,1)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, 1, 1);
  [[-8.8, 0.65], [-11, 0.92], [-13, 1]].forEach(([z, op]) => {
    const m = new THREE.MeshBasicMaterial({ map: darkTex, transparent: true, opacity: op, depthWrite: op >= 1, fog: false, side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(260, 11), m);
    p.position.set(0, 5.5, z);
    s.add(p);
    (World.forestCurtains = World.forestCurtains || []).push(p);
  });

  // undergrowth along the forest edge
  for (let i = 0; i < 90; i++) {
    const bx = rand(-60, 60);
    if (Math.abs(bx - BENCH.x) < 3.5) continue;          // keep the bench clear so you can see it
    s.add(makeBush(bx, rand(-6.5, -4.6), rand(0.4, 0.9)));
  }

  // the old peepal tree and the bench under it, right at the forest edge
  const peepal = new THREE.Group();
  const trunk = cyl(0.45, 0.75, 6, mat(0x4a3a2c), 9); trunk.position.y = 3; peepal.add(trunk);
  for (let k = 0; k < 7; k++) {
    const f = mesh(new THREE.IcosahedronGeometry(rand(2, 2.8), 0), mat(TREE_GREENS[k % 5], { flatShading: true }));
    f.position.set(rand(-2.5, 2.5), rand(6, 8.5), rand(-2.5, 1.5)); peepal.add(f);
  }
  peepal.position.set(BENCH.x - 0.2, 0, BENCH.z - 2.4);
  s.add(peepal);
  const bench = new THREE.Group();
  const wood = mat(0xffffff, { map: woodTexture("#7a5634", "#4e321a", 3) });
  const seat = box(1.6, 0.07, 0.42, wood); seat.position.y = 0.46; bench.add(seat);
  const back = box(1.6, 0.35, 0.06, wood); back.position.set(0, 0.75, -0.2); bench.add(back);
  [-0.7, 0.7].forEach((x) => { const l = box(0.07, 0.46, 0.38, mat(0x3f2a18)); l.position.set(x, 0.23, 0); bench.add(l); });
  bench.position.set(BENCH.x, 0, BENCH.z);
  s.add(bench);
  addBox(BENCH.x, BENCH.z, 0.85, 0.3);
  const benchFree = () => curChap() === Chapter0 &&
    !(Chapter0.active && ["takeDabbaBack", "returnDabba", "atKaki", "backToThela", "lamp", "lit", "close", "takeLamp", "inspectBench", "benchChecked", "home", "door", "lampTable", "sleep"].includes(Chapter0.step));
  interact(bench, () => {
      if (Chapter1.active) return Chapter1.step === "bench" ? H("Kulhad dekho", "Look at the kulhad") : null;
      if (Chapter0.active && Chapter0.step === "inspectBench") return Chapter0.benchLabel();
      if (curChap() !== Chapter0) return curChap().benchLabel ? curChap().benchLabel() : null;
      return benchFree() ? TXT.bench : null;
    }, () => {
      if (Chapter1.active) { if (Chapter1.step === "bench") Chapter1.onBenchKulhad(); return; }
      if (Chapter0.active && Chapter0.step === "inspectBench") { Chapter0.onBench(); return; }
      if (curChap() !== Chapter0) { if (curChap().onBench) curChap().onBench(); return; }
      if (benchFree()) Game.think(TXT.benchLines);
    });
  World.bench = bench;
  // a kulhad that will appear on the bench one night... (hidden for now)
  const bk = new THREE.Group();
  const cup = mesh(new THREE.CylinderGeometry(0.035, 0.026, 0.075, 12, 1, true), mat(0xa0522d, { side: THREE.DoubleSide }));
  bk.add(cup);
  const tea = mesh(new THREE.CircleGeometry(0.031, 12), mat(0x7a4a2a), false); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.03; bk.add(tea);
  bk.position.set(0.35, 0.53, 0.02); bk.visible = false;
  bench.add(bk);
  // a very faint, cold light falls on the bench when the kulhad appears - just enough to notice it
  const bl = new THREE.PointLight(0x8a9ccc, 0, 3.2, 2); bl.position.set(0.3, 1.4, 0.4); bench.add(bl);
  World.benchLight = bl;
  World.benchKulhad = bk;

  // walking into the forest isn't allowed (yet)
  World.zones.push({ x0: -200, x1: 200, z0: -6, z1: -4.2, once: false, cooldown: 0,
    lines: TXT.forest });

  // far mountains behind the forest (flat colour, like the reference art)
  const mm = new THREE.MeshBasicMaterial({ color: 0x6e7aa0, fog: false });
  [[-60, -150, 46, 30], [-15, -165, 55, 42], [35, -158, 50, 36], [85, -150, 44, 28]].forEach(([x, z, r, h]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 1), mm); m.position.set(x, h / 2 - 1, z); s.add(m);
  });
}

/* ---------- Raghu's house ---------- */
function buildHouse() {
  const s = World.scene;
  const H = HOUSE, g = new THREE.Group();
  const plaster = plasterTexture("#d9c6a2", "#7a5a32");
  const wallMat = mat(0xffffff, { map: plaster, roughness: 1 });
  const inside = mat(0xe8dcc2, { roughness: 1 });
  const x0 = H.x - H.w / 2, x1 = H.x + H.w / 2, z0 = H.z - H.d / 2, z1 = H.z + H.d / 2;
  const doorW = 1.05, doorH = 2.05, doorX = H.x;

  // walls (front wall has a door gap; right wall has a window gap)
  function wall(cx, cz, w, h, d, y = h / 2) {
    const b = box(w, h, d, [wallMat, wallMat, wallMat, wallMat, wallMat, wallMat]);
    b.position.set(cx, y, cz); g.add(b);
    return b;
  }
  const fl = (doorX - doorW / 2) - x0, fr = x1 - (doorX + doorW / 2);
  wall(x0 + fl / 2, z0, fl, H.h, H.t); addBox(x0 + fl / 2, z0, fl / 2, H.t / 2 + 0.02);
  wall(x1 - fr / 2, z0, fr, H.h, H.t); addBox(x1 - fr / 2, z0, fr / 2, H.t / 2 + 0.02);
  wall(doorX, z0, doorW, H.h - doorH, H.t, doorH + (H.h - doorH) / 2);
  wall(H.x, z1, H.w, H.h, H.t); addBox(H.x, z1, H.w / 2, H.t / 2 + 0.02);
  wall(x0, H.z, H.t, H.h, H.d); addBox(x0, H.z, H.t / 2 + 0.02, H.d / 2);
  // right wall with a window
  const winZ = H.z + 0.4, winW = 1.0, winY0 = 1.0, winY1 = 1.9;
  wall(x1, (z0 + winZ - winW / 2) / 2, H.t, H.h, (winZ - winW / 2) - z0);
  wall(x1, (z1 + winZ + winW / 2) / 2, H.t, H.h, z1 - (winZ + winW / 2));
  wall(x1, winZ, H.t, winY0, winW, winY0 / 2);
  wall(x1, winZ, H.t, H.h - winY1, winW, winY1 + (H.h - winY1) / 2);
  addBox(x1, H.z, H.t / 2 + 0.02, H.d / 2);
  // window bars
  for (let i = 0; i < 4; i++) { const bar = cyl(0.015, 0.015, winY1 - winY0, mat(0x333333), 5); bar.position.set(x1, (winY0 + winY1) / 2, winZ - 0.36 + i * 0.24); g.add(bar); }

  // floor (lipa hua - smooth mud floor) and raised front platform
  const floor = box(H.w, 0.08, H.d, mat(0x9b7a55, { roughness: 1 })); floor.position.set(H.x, 0.04, H.z); g.add(floor);
  const plat = box(H.w + 0.6, 0.22, 1.3, mat(0xa58a68)); plat.position.set(H.x, 0.11, z0 - 0.65); g.add(plat);

  // tiled roof (two slopes) + wooden beams seen from inside
  const tiles = tileTexture();
  const roofMat = mat(0xffffff, { map: tiles, side: THREE.DoubleSide });
  const slope = 0.5, over = 0.6, half = H.d / 2 + over, rl = half / Math.cos(slope);
  // the roof sits right on top of the walls (lowered by the overhang, so there's no gap)
  const drop = Math.tan(slope) * over;
  [-1, 1].forEach((sd) => {
    const r = box(H.w + 1.0, 0.06, rl, roofMat);
    r.position.set(H.x, H.h - drop + Math.tan(slope) * half / 2, H.z + sd * half / 2);
    r.rotation.x = sd * slope;           // each side slopes down away from the ridge
    g.add(r);
  });
  const gable = new THREE.Shape([new THREE.Vector2(-H.d / 2, 0), new THREE.Vector2(H.d / 2, 0), new THREE.Vector2(0, Math.tan(slope) * H.d / 2)].map((v) => v));
  // gables (the triangles under the roof at both ends): dark wooden planks
  const planks = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#4a3120"; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      c.fillStyle = `hsl(25, 35%, ${rand(16, 24)}%)`; c.fillRect(x, 0, 15, h);
      c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(x + 15, 0, 1, h);
    }
  }, 2, 1);
  [x0, x1].forEach((x) => {
    const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), mat(0xffffff, { map: planks, side: THREE.DoubleSide }));
    gm.rotation.y = Math.PI / 2; gm.position.set(x, H.h, H.z); g.add(gm);
  });
  // dark wooden boards along the roof edges
  const trim = mat(0x3a2414);
  [-1, 1].forEach((sd) => {
    [x0 - 0.5, x1 + 0.5].forEach((x) => {
      const b = box(0.08, 0.14, rl, trim);
      b.position.set(x, H.h - drop + Math.tan(slope) * half / 2 + 0.02, H.z + sd * half / 2);
      b.rotation.x = sd * slope; g.add(b);
    });
    const eave = box(H.w + 1.0, 0.12, 0.08, trim);
    eave.position.set(H.x, H.h - drop - 0.02, H.z + sd * half); g.add(eave);
  });
  const ridge = box(H.w + 1.05, 0.12, 0.16, trim); ridge.position.set(H.x, H.h + Math.tan(slope) * H.d / 2 + 0.04, H.z); g.add(ridge);
  for (let i = -2; i <= 2; i++) {
    const beam = box(0.1, 0.1, H.d, mat(0x5a3d24)); beam.position.set(H.x + i * 1.1, H.h - 0.07, H.z); beam.castShadow = false; g.add(beam);
  }

  // the door: wooden, old blue paint, swings open
  const doorPivot = new THREE.Group();
  doorPivot.position.set(doorX - doorW / 2, 0, z0);
  const doorTex = canvasTexture(64, 128, (c, w, h) => {
    c.fillStyle = "#3d6b7a"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(i * 16, 0, 2, h); }
    for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(140,100,60,${rand(0.2, 0.6)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 6), rand(1, 4)); }
  });
  const door = box(doorW, doorH, 0.06, mat(0xffffff, { map: doorTex }));
  door.position.set(doorW / 2, doorH / 2, 0);
  doorPivot.add(door);
  const knob = cyl(0.03, 0.03, 0.08, mat(0x8a7a5a, { metalness: 0.6 }), 8); knob.rotation.x = Math.PI / 2; knob.position.set(doorW - 0.12, 1.0, -0.05); doorPivot.add(knob);
  g.add(doorPivot);
  // two colliders: the closed door (across the doorway) and the open door (swung inside, along the wall)
  World.door = {
    pivot: doorPivot, open: false, angle: 0,
    collider: { type: "box", x: doorX, z: z0, hw: doorW / 2, hd: 0.1 },
    openCollider: { type: "box", x: doorX - doorW / 2 + 0.03, z: z0 + doorW / 2, hw: 0.06, hd: doorW / 2, disabled: true },
  };
  World.colliders.push(World.door.collider, World.door.openCollider);
  interact(doorPivot, TXT.door, () => World.toggleDoor(), { range: 2.4 });
  World.doorSpot = { x: doorX, z: z0 };

  // ---- inside ----
  // bed (takht) with a striped mattress and pillow
  const bed = new THREE.Group();
  const bwood = mat(0xffffff, { map: woodTexture("#6e4a2a", "#4a2e16", 3) });
  const frame = box(1.0, 0.36, 1.95, bwood); frame.position.y = 0.26; bed.add(frame);
  [[-0.45, -0.9], [0.45, -0.9], [-0.45, 0.9], [0.45, 0.9]].forEach(([x, z]) => { const l = box(0.08, 0.1, 0.08, bwood); l.position.set(x, 0.05, z); bed.add(l); });
  const mattTex = canvasTexture(64, 64, (c, w, h) => { for (let x = 0; x < w; x += 8) { c.fillStyle = x % 16 ? "#c7b8d6" : "#e9e1ef"; c.fillRect(x, 0, 8, h); } });
  const matt = box(0.92, 0.1, 1.85, mat(0xffffff, { map: mattTex })); matt.position.y = 0.49; bed.add(matt);
  const pillow = mesh(new THREE.SphereGeometry(0.3, 12, 8), mat(0xf1ece2)); pillow.scale.set(1.2, 0.35, 0.65); pillow.position.set(0, 0.6, 0.7); bed.add(pillow);
  const sheet = box(0.95, 0.03, 0.7, mat(0x9b4a3a)); sheet.position.set(0, 0.555, -0.5); bed.add(sheet);
  // the same sheet pulled up over a sleeper (Adhyay 3, the morning after he fainted: he didn't do that himself)
  const pulled = box(1.0, 0.2, 1.4, mat(0x9b4a3a)); pulled.position.set(0, 0.52, -0.22); pulled.visible = false; bed.add(pulled);
  bed.userData.sheet = sheet; bed.userData.over = pulled;
  bed.position.set(x0 + 0.65, 0, H.z + 0.4);
  g.add(bed);
  addBox(bed.position.x, bed.position.z, 0.52, 1.0);
  World.bed = bed;
  interact(bed, TXT.bed, () => Game.sitOnBed(), { range: 2.0 });

  // tin trunk at the foot of the bed
  const trunk = new THREE.Group();
  const tinM = mat(0x4a5c6a, { metalness: 0.4, roughness: 0.5 });
  const tbody = box(0.8, 0.38, 0.5, tinM); tbody.position.y = 0.19; trunk.add(tbody);
  const hollow = box(0.74, 0.02, 0.44, mat(0x2a2420)); hollow.position.y = 0.345; trunk.add(hollow);   // (below the rim, not level with it)
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.385, -0.255); trunk.add(lidPivot);    // hinged at the back
  const tlid = box(0.83, 0.08, 0.53, tinM); tlid.position.set(0, 0.04, 0.255); lidPivot.add(tlid);
  const hasp = box(0.08, 0.1, 0.02, mat(0xb08d3c, { metalness: 0.7 })); hasp.position.set(0, -0.02, 0.51); lidPivot.add(hasp);
  [-0.25, 0.25].forEach((x) => { const band = box(0.04, 0.37, 0.515, mat(0x3a4852, { metalness: 0.5 })); band.position.set(x, 0.185, 0); trunk.add(band); });
  const diary = box(0.2, 0.04, 0.26, mat(0x5a3a22)); diary.position.set(-0.15, 0.376, 0.02); trunk.add(diary);
  const tinBox = cyl(0.08, 0.08, 0.1, mat(0x8a7a52, { metalness: 0.6, roughness: 0.4 }), 14); tinBox.position.set(0.18, 0.406, 0.02); trunk.add(tinBox);
  trunk.position.set(x0 + 0.65, 0, z0 + 0.55); g.add(trunk);
  addBox(x0 + 0.65, z0 + 0.55, 0.42, 0.27);
  // Babuji's trunk. Up to the end of Adhyay 1 it's locked: the first try says where could the key be, after that only "Band hai."
  // From Adhyay 2 on, the chapter itself decides (no label = nothing there for him: the morning before Kaki gives him the key, and while the lid opens)
  interact(trunk, () => (curChap().trunkLabel ? curChap().trunkLabel() : TXT.trunk),
    () => {
      if (curChap().onTrunk) { curChap().onTrunk(); return; }
      Game.think(World.trunkTried ? TXT.trunkShut : TXT.trunkLines); World.trunkTried = true;
    });
  World.trunk = { g: trunk, lidPivot, diary, tin: tinBox };
  // a glass bottle of kerosene (mitti ka tel) for the lantern, on the floor by the table
  const oil = new THREE.Group();
  const bottle = cyl(0.055, 0.06, 0.24, mat(0x9ab0a0, { transparent: true, opacity: 0.55, roughness: 0.2 }), 12); bottle.position.y = 0.12; oil.add(bottle);
  const fill = cyl(0.05, 0.055, 0.15, mat(0xb08a3a, { transparent: true, opacity: 0.7 }), 12); fill.position.y = 0.08; oil.add(fill);
  const cap = cyl(0.022, 0.022, 0.04, mat(0x5a3a22), 8); cap.position.y = 0.26; oil.add(cap);
  oil.position.set(x1 - 1.05, 0, z1 - 0.3); g.add(oil);
  interact(oil, () => (curChap().oilLabel ? curChap().oilLabel() : null) || H("Mitti ka tel", "Kerosene"),
    () => { if (curChap().onOil) curChap().onOil(); });
  World.oil = oil;

  // small table with a lantern, and a clay matka with water
  const table = new THREE.Group();
  const top = box(0.9, 0.05, 0.5, bwood); top.position.y = 0.75; table.add(top);
  [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]].forEach(([x, z]) => { const l = box(0.05, 0.75, 0.05, bwood); l.position.set(x, 0.37, z); table.add(l); });
  table.position.set(x1 - 0.5, 0, z1 - 0.55); table.rotation.y = Math.PI / 2;
  g.add(table);
  const lampNow = () => (typeof Chapter2 !== "undefined" && Chapter2.homeLampLabel ? Chapter2.homeLampLabel() : null);
  interact(table, () => lampNow() || Chapter0.tableLabel(), () => (lampNow() ? Chapter2.onLightLamp() : Chapter0.onTable()), { range: 2.2 });
  const tl = new THREE.PointLight(0xffb25a, 0, 6, 2); tl.position.set(x1 - 0.5, 1.2, z1 - 0.55); g.add(tl);
  World.tableLight = tl;
  addBox(x1 - 0.5, z1 - 0.55, 0.28, 0.48);
  const lantern = makeLantern(); lantern.position.set(x1 - 0.5, 0.78, z1 - 0.35); g.add(lantern);
  World.lantern = lantern;
  interact(lantern, () => lampNow() || TXT.lantern, () => (lampNow() ? Chapter2.onLightLamp() : Game.think(TXT.lanternLines)));
  World.lanternAtHome = lantern;
  const matka = mesh(new THREE.SphereGeometry(0.26, 14, 10), mat(0xa0522d, { roughness: 1 })); matka.scale.set(1, 1.1, 1); matka.position.set(x1 - 0.45, 0.29, z0 + 0.5); g.add(matka);
  const lid = cyl(0.14, 0.14, 0.03, mat(0x8b4513), 12); lid.position.set(x1 - 0.45, 0.6, z0 + 0.5); g.add(lid);
  addCircle(x1 - 0.45, z0 + 0.5, 0.3);
  interact(matka, TXT.matka, () => Game.think(TXT.matkaLines));

  // wall clock, stopped
  const clock = new THREE.Group();
  const face = cyl(0.17, 0.17, 0.04, mat(0xf3ead6), 20); face.rotation.x = Math.PI / 2; clock.add(face);
  const rim = mesh(new THREE.TorusGeometry(0.17, 0.02, 6, 20), mat(0x3a2a1a)); clock.add(rim);
  const hh = box(0.015, 0.09, 0.01, mat(0x111111)); hh.position.set(0.02, 0.03, 0.03); hh.rotation.z = -0.6; clock.add(hh);
  const mh_ = box(0.01, 0.13, 0.01, mat(0x111111)); mh_.position.set(-0.03, 0.05, 0.03); mh_.rotation.z = 0.5; clock.add(mh_);
  clock.position.set(x1 - H.t / 2 - 0.03, 2.0, z1 - 1.4); clock.rotation.y = -Math.PI / 2;
  g.add(clock);
  interact(clock, TXT.clock, () => Game.think(TXT.clockLines));

  // ---- the two photos with marigold malas ----
  World.photos = [];
  [["babuji", H.x - 0.75], ["savitri", H.x + 0.75]].forEach(([who, px]) => {
    const ph = makePhotoFrame(who);
    ph.position.set(px, 1.75, z1 - H.t / 2 - 0.03);
    ph.rotation.y = Math.PI;
    g.add(ph);
    World.photos.push(ph);
    const lines = who === "babuji" ? TXT.babujiLines : TXT.maaLines;
    const fix = () => (who === "savitri" && typeof Chapter2 !== "undefined" && Chapter2.photoLabel ? Chapter2.photoLabel() : null);
    interact(ph, () => fix() || (who === "babuji" ? TXT.babujiPhoto : TXT.maaPhoto),
      () => { if (fix() && Chapter2.onPhoto()) return; Game.lookAtPhoto(who, lines); }, { range: 2.6 });
  });

  // a warm light inside (daylight bouncing in through the door)
  const glow = new THREE.PointLight(0xffd9a8, 0.6, 7, 1.5);
  glow.position.set(H.x, 2.2, H.z);
  g.add(glow);
  World.houseGlow = glow;

  s.add(g);
  World.house = g;
  World.insideHouse = (x, z) => x > x0 && x < x1 && z > z0 && z < z1;
}

function makePhotoFrame(who) {
  const g = new THREE.Group();
  const frame = box(0.5, 0.62, 0.04, mat(0x3a2414)); g.add(frame);
  const img = new Image();
  const tex = new THREE.Texture(img);
  img.onload = () => { tex.needsUpdate = true; };
  img.src = ASSETS.photos[who];
  tex.encoding = THREE.sRGBEncoding;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.53), new THREE.MeshLambertMaterial({ map: tex }));
  pic.position.z = 0.022; g.add(pic);
  // marigold mala: orange and yellow flowers hanging in a U around the frame
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, a = Math.PI * t;
    const x = -Math.cos(a) * 0.3, y = 0.26 - Math.sin(a) * 0.5;
    const f = mesh(new THREE.IcosahedronGeometry(0.032, 0), mat(i % 3 ? 0xf28c1c : 0xf7c232, { flatShading: true }), false);
    f.position.set(x, y, 0.05); g.add(f);
  }
  return g;
}

/* ---------- the dirt path from the house to the stall ---------- */
function buildPath() {
  const pts = [new THREE.Vector3(-2, 0, 18), new THREE.Vector3(-2.6, 0, 15), new THREE.Vector3(-5, 0, 11.5), new THREE.Vector3(-8.3, 0, 8.2), new THREE.Vector3(-10.6, 0, 5.6)];
  const curve = new THREE.CatmullRomCurve3(pts);
  const N = 40, w = 1.3, posArr = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPoint(t), tan = curve.getTangent(t);
    const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    const ww = w * (0.9 + 0.2 * Math.sin(i * 1.3));
    posArr.push(p.x + side.x * ww / 2, 0.02, p.z + side.z * ww / 2, p.x - side.x * ww / 2, 0.02, p.z - side.z * ww / 2);
    uv.push(0, t * 8, 1, t * 8);
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(posArr, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const tex = canvasTexture(64, 128, (c, ww, hh) => {
    c.fillStyle = "#a88a62"; c.fillRect(0, 0, ww, hh);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${rand(90, 140)},${rand(70, 100)},${rand(40, 60)},${rand(0.3, 0.6)})`; c.fillRect(rand(0, ww), rand(0, hh), rand(1, 4), rand(1, 4)); }
    const gr = c.createLinearGradient(0, 0, ww, 0); gr.addColorStop(0, "rgba(110,130,70,0.8)"); gr.addColorStop(0.18, "rgba(0,0,0,0)"); gr.addColorStop(0.82, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(110,130,70,0.8)");
    c.fillStyle = gr; c.fillRect(0, 0, ww, hh);
  });
  tex.wrapT = THREE.RepeatWrapping;
  const path = new THREE.Mesh(geo, mat(0xffffff, { map: tex }));
  path.receiveShadow = true;
  World.scene.add(path);
  // a few bushes and trees along the path
  [[-0.5, 12], [-7.8, 13.2], [-2.5, 8], [-13.5, 9.5], [-8.3, 17.3], [4.2, 17.6]].forEach(([x, z], i) => {
    if (i % 2) { World.scene.add(makeBush(x, z, rand(0.5, 0.8))); addCircle(x, z, 0.6); }
    else { World.scene.add(makeTree(x, z, rand(1.4, 1.8))); addCircle(x, z, 0.35); }
  });
  [[-16.5, 6], [-14, 13.5], [4, 6], [11, 10], [-8, 26], [2.4, 25], [-11, 19], [9.2, 26.5], [-21, 9], [-19, 15], [-24, 5.5]].forEach(([x, z]) => {
    World.scene.add(Math.random() < 0.4 ? makePalm(x, z, rand(1.2, 1.6)) : makeTree(x, z, rand(1.5, 2.1))); addCircle(x, z, 0.4);
  });
}

/* ---------- Babuji's old thela, covered with a tarpaulin ---------- */
function buildThela() {
  const g = new THREE.Group();
  const wood = mat(0xffffff, { map: woodTexture("#7a5634", "#4e321a", 4) });
  const top = box(2.0, 0.06, 0.8, wood); top.position.y = 0.9; g.add(top);
  const body = box(1.9, 0.6, 0.72, mat(0x3f5f7a)); body.position.y = 0.55; g.add(body);
  [-0.8, 0.8].forEach((x) => { const wh = mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18), mat(0x2b2b2b)); wh.position.set(x, 0.25, -0.38); g.add(wh); });
  // dusty blue tarp over the cart, tied down
  const tarp = mesh(new THREE.BoxGeometry(2.15, 0.45, 0.95, 6, 2, 3), mat(0x2f5f9a, { roughness: 0.9, flatShading: true }));
  const pa = tarp.geometry.attributes.position;
  for (let i = 0; i < pa.count; i++) {         // make it lumpy like cloth over things
    const y = pa.getY(i);
    if (y > 0) pa.setY(i, y + Math.sin(pa.getX(i) * 4) * 0.05 + Math.cos(pa.getZ(i) * 6) * 0.04);
    else { pa.setX(i, pa.getX(i) * 1.02); pa.setZ(i, pa.getZ(i) * 1.04); }
  }
  tarp.geometry.computeVertexNormals();
  tarp.position.y = 1.15;
  g.add(tarp);
  const rope = mat(0xb89a64);
  const ropes = [];
  [-0.6, 0.6].forEach((x) => { const r = mesh(new THREE.TorusGeometry(0.5, 0.015, 4, 20), rope); r.scale.set(1, 1.1, 0.9); r.rotation.y = Math.PI / 2; r.position.set(x, 0.95, 0); g.add(r); ropes.push(r); });
  World.tarp = { tarp, ropes };
  g.position.set(STALL.x, 0, STALL.z);
  World.scene.add(g);
  addBox(STALL.x, STALL.z, 1.05, 0.45);
  World.thela = g;
  interact(g, () => curChap().thelaLabel(),
    () => (curChap() !== Chapter0 || Chapter0.active ? curChap().onThela() : Story.onThela()), { range: 2.6 });
}

/* ---------- far away: Kamla Kaki's house and the Sarpanch's house ---------- */
function buildFarAway() {
  const s = World.scene;
  buildKakiHouse(KAKI_HOME.x, KAKI_HOME.z);
  buildSarpanchHouse();
  const S = SARPANCH;
  for (let i = 0; i < 18; i++) {
    const px = rand(-50, 50), pz = rand(50, 82);
    if (px > S.x0 - 4 && px < S.x1 + 4 && pz < S.z1 + 4) continue;     // (not in or against the Sarpanch's compound)
    if (Math.abs(px - LANE.x) < 6) continue;
    s.add(makePalm(px, pz, rand(1.4, 2.0)));
  }
  for (let i = 0; i < 26; i++) s.add(makeTree(rand(-70, 70), rand(76, 96), rand(1.8, 2.6), true));
  // invisible edge of the map
  World.bounds = { x0: -58, x1: 48, z0: -4.6, z1: 74 };
}

/* ---------- Babuji's little vegetable plots, either side of the path in front of the house ----------
   He grew them alone, and ate alone. Tomatoes on the left, leafy greens on the right. */
function buildKitchenGarden() {
  const s = World.scene;
  const soil = mat(0xffffff, { map: soilTexture(), roughness: 1 });
  const mendh = mat(0x8a6a45, { roughness: 1 });
  const bamboo = mat(0xb8a06a);
  const plots = [{ x0: -6.0, x1: -3.8, z0: 14.4, z1: 17.2, kind: "tomato" }, { x0: -0.2, x1: 2.2, z0: 14.4, z1: 17.2, kind: "greens" }];
  const leafG = lumpy(new THREE.IcosahedronGeometry(1, 1), 0.22);          // rounder, uneven little plants
  const plantMat = { tomato: mat(0x5f8f45, { map: leafTexture(), flatShading: true, roughness: 1 }),
                     greens: mat(0x7fb04e, { map: leafTexture(), flatShading: true, roughness: 1 }) };
  plots.forEach((P) => {
    const w = P.x1 - P.x0, d = P.z1 - P.z0, cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2;
    const bed = box(w, 0.08, d, soil); bed.position.set(cx, 0.04, cz); bed.castShadow = false; s.add(bed);
    // raised earth edges and furrows between the rows
    [[0, -d / 2, w, 0.2], [0, d / 2, w, 0.2], [-w / 2, 0, 0.2, d], [w / 2, 0, 0.2, d]].forEach(([dx, dz, ww, dd]) => {
      const b = box(ww, 0.14, dd, mendh); b.position.set(cx + dx, 0.07, cz + dz); b.castShadow = false; s.add(b);
    });
    // a low bamboo fence on the three outer sides
    for (let x = P.x0; x <= P.x1 + 0.01; x += 0.4) [P.z0, P.z1].forEach((z) => { const st = cyl(0.015, 0.02, 0.55, bamboo, 5); st.position.set(x, 0.27, z); s.add(st); });
    [P.z0, P.z1].forEach((z) => { const r = box(w, 0.025, 0.025, bamboo); r.position.set(cx, 0.42, z); s.add(r); });
    // the plants, in rows (one InstancedMesh for all the leaves = one draw call)
    const rows = 4, per = Math.round(w / 0.35);
    const n = rows * per;
    const leaves = new THREE.InstancedMesh(leafG, plantMat[P.kind], n);
    const fruit = P.kind === "tomato" ? new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0xc8321e, { roughness: 0.35 }), n * 2) : null;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    let i = 0, fi = 0;
    for (let r = 0; r < rows; r++) for (let k = 0; k < per; k++) {
      const x = P.x0 + 0.25 + k * ((w - 0.5) / (per - 1)), z = P.z0 + 0.45 + r * ((d - 0.9) / (rows - 1));
      const size = P.kind === "tomato" ? rand(0.16, 0.22) : rand(0.1, 0.14);
      q.setFromEuler(new THREE.Euler(0, rand(0, 6), 0));
      m4.compose(new THREE.Vector3(x, 0.08 + size * (P.kind === "tomato" ? 1.1 : 0.5), z), q, sc.set(size, size * (P.kind === "tomato" ? 1.4 : 0.6), size));
      leaves.setMatrixAt(i++, m4);
      if (fruit) for (let f = 0; f < 2; f++) {
        m4.makeTranslation(x + rand(-0.12, 0.12), 0.18 + rand(0, 0.2), z + rand(-0.12, 0.12));
        fruit.setMatrixAt(fi++, m4);
      }
    }
    leaves.castShadow = true;
    s.add(leaves); if (fruit) s.add(fruit);
    // tomato plants are tied to little sticks
    if (P.kind === "tomato") for (let r = 0; r < rows; r += 1) for (let k = 0; k < per; k += 2) {
      const st = cyl(0.008, 0.01, 0.7, bamboo, 4);
      st.position.set(P.x0 + 0.25 + k * ((w - 0.5) / (per - 1)) + 0.05, 0.35, P.z0 + 0.45 + r * ((d - 0.9) / (rows - 1))); s.add(st);
    }
    addBox(cx, cz, w / 2 + 0.05, d / 2 + 0.05);
    // you can look at it
    const marker = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), new THREE.MeshBasicMaterial({ visible: false }));
    marker.position.set(cx, 0.3, cz); World.house.add(marker);
    marker.position.set(cx - World.house.position.x, 0.3, cz - World.house.position.z);
    interact(marker, H("Babuji ki kyari", "Babuji's vegetable patch"), () => Game.think(P.kind === "tomato"
      ? [H("Babuji ki kyari. Tamatar abhi bhi lage hain.", "Babuji's patch. There are still tomatoes on the plants."), H("Akele ugaate the... akele khaate the.", "He grew it alone... and ate alone.")]
      : [H("Palak aur dhaniya. Babuji ko dhaniye wali chutney bahut pasand thi.", "Spinach and coriander. Babuji loved his coriander chutney."), H("Kisi ne paani diya hai. Kaki ne shayad.", "Someone's been watering it. Kaki, maybe.")]), { range: 3.2 });
  });
  // a hand pump by the house, on a cement platform
  const pump = new THREE.Group();
  const cement = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#9a948a"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { const v = rand(120, 175); c.fillStyle = `rgba(${v},${v - 4},${v - 12},0.5)`; c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3)); }
    const wet = c.createRadialGradient(w * 0.5, h * 0.75, 0, w * 0.5, h * 0.75, 40);   // wet patch under the spout
    wet.addColorStop(0, "rgba(40,45,45,0.55)"); wet.addColorStop(1, "rgba(40,45,45,0)"); c.fillStyle = wet; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(50,45,40,0.6)"; c.lineWidth = 1;
    for (let i = 0; i < 4; i++) { let x = rand(0, w), y = rand(0, h); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rand(-14, 14); y += rand(-14, 14); c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = "rgba(70,100,50,0.35)"; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(rand(0, w), rand(0, h), rand(2, 6), 0, 7); c.fill(); }   // moss
  });
  const base = box(1.0, 0.12, 1.0, mat(0xffffff, { map: cement, roughness: 1 })); base.position.y = 0.06; pump.add(base);
  const paint = canvasTexture(64, 128, (c, w, h) => {
    c.fillStyle = "#2f5a3a"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {                     // paint chipped off: rust showing
      const x = rand(0, w), y = rand(0, h), r = rand(2, 7);
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(130,65,25,0.9)"); g.addColorStop(1, "rgba(130,65,25,0)");
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(rand(0, w), rand(0, h), 1, rand(3, 12)); }
    const drip = c.createLinearGradient(0, h * 0.6, 0, h); drip.addColorStop(0, "rgba(110,55,20,0)"); drip.addColorStop(1, "rgba(110,55,20,0.6)");
    c.fillStyle = drip; c.fillRect(0, h * 0.6, w, h * 0.4);                         // rust running down at the bottom
  });
  const green = mat(0xffffff, { map: paint, metalness: 0.3, roughness: 0.6 });
  const body = cyl(0.07, 0.08, 0.95, green, 10); body.position.y = 0.6; pump.add(body);
  const head = cyl(0.09, 0.09, 0.2, green, 10); head.position.y = 1.12; pump.add(head);
  const spout = cyl(0.03, 0.03, 0.28, green, 6); spout.rotation.x = Math.PI / 2; spout.position.set(0, 0.9, 0.15); pump.add(spout);
  const handle = box(0.04, 0.04, 0.7, green); handle.position.set(0, 1.25, -0.3); handle.rotation.x = -0.35; pump.add(handle);
  const bucket = cyl(0.12, 0.1, 0.2, mat(0x8a8e92, { metalness: 0.5 }), 12); bucket.position.set(0, 0.22, 0.25); pump.add(bucket);
  pump.position.set(-5.9, 0, 19.2); pump.rotation.y = -0.4;
  s.add(pump); addCircle(-5.9, 19.2, 0.4);
  interact(pump, H("Haath pump", "Hand pump"), () => { Sound.pour(); Game.think([H("Thanda paani. Bachpan wala swaad.", "Cold water. Tastes like childhood.")]); }, { range: 2.2 });
  World.clickables.push(pump);
  World.pump = pump;
}

/* ---------- scarecrows standing in the big fields ---------- */
function makeScarecrow(x, z, ry) {
  const g = new THREE.Group();
  const bamboo = mat(0x9a7a4a);
  const pole = cyl(0.03, 0.035, 2.0, bamboo, 6); pole.position.y = 1.0; g.add(pole);
  const arms = cyl(0.025, 0.025, 1.4, bamboo, 6); arms.rotation.z = Math.PI / 2; arms.position.y = 1.45; g.add(arms);
  // an old checked kurta
  const cloth = canvasTexture(64, 64, (c, w, h) => {
    c.fillStyle = "#8a3a2a"; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(230,210,170,0.5)"; for (let i = 0; i < w; i += 12) { c.fillRect(i, 0, 4, h); c.fillRect(0, i, w, 4); }
    c.fillStyle = "rgba(0,0,0,0.3)"; for (let i = 0; i < 20; i++) c.fillRect(rand(0, w), rand(0, h), rand(3, 10), rand(3, 10));   // holes and stains
  }, 2, 2);
  const shirt = mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.75, 8), mat(0xffffff, { map: cloth })); shirt.position.y = 1.15; g.add(shirt);
  const sleeves = mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.1, 6), mat(0xffffff, { map: cloth })); sleeves.rotation.z = Math.PI / 2; sleeves.position.y = 1.45; g.add(sleeves);
  // straw coming out of the sleeves
  [-1, 1].forEach((sd) => { const st = mesh(new THREE.ConeGeometry(0.07, 0.22, 6), mat(0xd8b860, { flatShading: true })); st.rotation.z = -sd * Math.PI / 2; st.position.set(sd * 0.66, 1.45, 0); g.add(st); });
  // a clay pot for a head, with a face painted in white and black
  const face = canvasTexture(128, 64, (c, w, h) => {
    c.fillStyle = "#a0522d"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#f2efe6"; [[54, 26], [74, 26]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); });
    c.fillStyle = "#111"; [[54, 27], [74, 27]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); });
    c.strokeStyle = "#111"; c.lineWidth = 3; c.beginPath(); c.moveTo(50, 42); c.quadraticCurveTo(64, 36, 78, 42); c.stroke();  // moustache
    c.strokeStyle = "#f2efe6"; c.lineWidth = 2; c.beginPath(); c.moveTo(56, 50); c.lineTo(72, 50); c.stroke();
  });
  const head = mesh(new THREE.SphereGeometry(0.17, 14, 10), mat(0xffffff, { map: face })); head.position.y = 1.78; head.rotation.y = -Math.PI / 2; g.add(head);
  const hat = mesh(new THREE.ConeGeometry(0.26, 0.18, 10), mat(0xc8a860, { flatShading: true })); hat.position.y = 1.98; g.add(hat);
  // a few strips of cloth fluttering from the arms
  [-0.45, 0.4].forEach((x) => { const r = mesh(new THREE.PlaneGeometry(0.05, 0.35), mat(0xd0402a, { side: THREE.DoubleSide }), false); r.position.set(x, 1.27, 0); g.add(r); });
  g.position.set(x, 0, z); g.rotation.y = ry;
  return g;
}
function buildFieldDetails() {
  const s = World.scene;
  [[-27, 33, 0.4], [30, 33, -0.6], [-24, 60, 0.1]].forEach(([x, z, r]) => { s.add(makeScarecrow(x, z, r)); addCircle(x, z, 0.3); });
}

/* ---------- the Sarpanch's bungalow ----------
   A two-floor pakka house, painted, with a portico, a balcony and grilled windows, inside a high boundary
   wall. The front has an iron gate (locked). At the back, a pile of bricks against the wall. */
const SARPANCH = { x0: LANE.x - 10, x1: LANE.x + 10, z0: 50, z1: 68, gateX: LANE.x };
function buildSarpanchHouse() {
  const s = World.scene, S = SARPANCH;
  const g = new THREE.Group();
  const plaster = mat(0xffffff, { map: plasterTexture("#e4c7b0", "#c9a68c"), roughness: 0.95 });
  const trim = mat(0xf1ebde), cap = mat(0xb9a68e), iron = mat(0x26282a, { metalness: 0.6, roughness: 0.5 });
  const wallM = mat(0xffffff, { map: plasterTexture("#d8cdb8", "#b5a78e"), roughness: 1 });
  const H_ = 2.4, T = 0.3;
  // boundary wall (four sides; a gap in the front for the gate)
  const seg = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const w = box(along ? len : T, H_, along ? T : len, wallM); w.position.set(cx, H_ / 2, cz); g.add(w);
    const c = box(along ? len + 0.1 : T + 0.12, 0.12, along ? T + 0.12 : len + 0.1, cap); c.position.set(cx, H_ + 0.06, cz); g.add(c);
    addBox(cx, cz, along ? len / 2 : T / 2 + 0.1, along ? T / 2 + 0.1 : len / 2);
  };
  seg(S.x0, S.z0, S.gateX - 1.8, S.z0); seg(S.gateX + 1.8, S.z0, S.x1, S.z0);     // front, either side of the gate
  seg(S.x0, S.z1, S.x1, S.z1);                                                   // back
  seg(S.x0, S.z0, S.x0, S.z1); seg(S.x1, S.z0, S.x1, S.z1);                      // sides
  // gate pillars with a nameplate, and the iron gate (two leaves of bars with spikes)
  [-1.8, 1.8].forEach((dx) => {
    const p = box(0.6, 2.9, 0.6, wallM); p.position.set(S.gateX + dx, 1.45, S.z0); g.add(p);
    const top = box(0.75, 0.15, 0.75, cap); top.position.set(S.gateX + dx, 2.98, S.z0); g.add(top);
  });
  const plate = mesh(new THREE.PlaneGeometry(0.55, 0.32), mat(0xffffff, { map: canvasTexture(256, 150, (c, w, h) => {
    c.fillStyle = "#e9e1cf"; c.fillRect(0, 0, w, h); c.strokeStyle = "#6a1f1a"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#3a2a1c"; c.textAlign = "center"; c.font = "bold 30px serif"; c.fillText("Bhairav Singh", w / 2, 62);
    c.font = "22px serif"; c.fillText("Gram Pradhan", w / 2, 104);
  }) }), false);
  plate.position.set(S.gateX - 1.8, 1.9, S.z0 - 0.31); plate.rotation.y = Math.PI; g.add(plate);
  const gate = new THREE.Group();
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 9; i++) {
      const x = side * (0.12 + i * 0.165);
      const bar = box(0.035, 2.0, 0.035, iron); bar.position.set(x, 1.1, 0); gate.add(bar);
      const spike = mesh(new THREE.ConeGeometry(0.04, 0.12, 4), iron); spike.position.set(x, 2.16, 0); gate.add(spike);
    }
    [0.25, 1.05, 1.95].forEach((y) => { const r = box(1.45, 0.06, 0.05, iron); r.position.set(side * 0.78, y, 0); gate.add(r); });
  });
  const lock = box(0.1, 0.14, 0.08, mat(0x8a7a3a, { metalness: 0.7 })); lock.position.set(0, 1.05, -0.06); gate.add(lock);
  gate.position.set(S.gateX, 0, S.z0); g.add(gate);
  addBox(S.gateX, S.z0, 1.6, 0.25);
  interact(gate, () => H("Lohe ka gate", "Iron gate"), () => {
    Sound.clink(0.6); Sound.burst(900, 1.2, 0.08, 0.25, "bandpass");
    Game.think([H("Ye toh band hai.", "It's locked."), H("Bada sa taala laga hai.", "A big padlock on it.")]);
  }, { range: 2.6 });
  World.clickables.push(gate);

  // the bungalow: two floors
  const bx = S.gateX, bz = S.z0 + 8.5, BW = 10, BD = 7, F = 3.2;
  const b1 = box(BW, F * 2, BD, plaster); b1.position.set(bx, F, bz); g.add(b1);
  const band = box(BW + 0.3, 0.22, BD + 0.3, trim); band.position.set(bx, F, bz); g.add(band);              // between the floors
  const roof = box(BW + 0.5, 0.25, BD + 0.5, trim); roof.position.set(bx, F * 2 + 0.1, bz); g.add(roof);
  const para = box(BW + 0.5, 0.6, 0.15, plaster); para.position.set(bx, F * 2 + 0.5, bz - BD / 2 - 0.15); g.add(para);
  const paraB = para.clone(); paraB.position.z = bz + BD / 2 + 0.15; g.add(paraB);
  // windows with grills on both floors, front and back
  const glass = mat(0x2b3440, { roughness: 0.3 }), frameM = mat(0x5a3a22);
  const windowAt = (x, y, z, face) => {
    const f = box(1.3, 1.4, 0.08, frameM); f.position.set(x, y, z); g.add(f);
    const gl = box(1.1, 1.2, 0.05, glass); gl.position.set(x, y, z + face * 0.03); g.add(gl);
    for (let i = 0; i < 5; i++) { const b = box(0.025, 1.2, 0.025, iron); b.position.set(x - 0.44 + i * 0.22, y, z + face * 0.07); g.add(b); }
    const sh = box(1.5, 0.08, 0.3, trim); sh.position.set(x, y + 0.8, z + face * 0.14); g.add(sh);       // a little shade on top
  };
  const front = bz - BD / 2 - 0.04, back = bz + BD / 2 + 0.04;
  [-3.4, 3.4].forEach((dx) => { windowAt(bx + dx, 1.6, front, -1); windowAt(bx + dx, 4.8, front, -1); windowAt(bx + dx, 4.8, back, 1); });
  windowAt(bx - 3.4, 1.6, back, 1);
  windowAt(bx + 0.4, 4.8, front, -1);
  // the front door in a portico with four pillars, and a balcony above it
  const door = box(1.4, 2.3, 0.1, mat(0xffffff, { map: woodTexture("#6a4426", "#3e2614", 1) })); door.position.set(bx, 1.15, front - 0.03); g.add(door);
  const portico = box(4.6, 0.25, 2.2, trim); portico.position.set(bx, 3.05, front - 1.1); g.add(portico);
  [-2.1, -0.8, 0.8, 2.1].forEach((dx) => { const p = cyl(0.13, 0.15, 3.0, trim, 10); p.position.set(bx + dx, 1.5, front - 2.05); g.add(p); });
  const steps = box(3.2, 0.3, 1.0, cap); steps.position.set(bx, 0.15, front - 0.5); g.add(steps);
  for (let i = 0; i < 12; i++) { const r = box(0.05, 0.75, 0.05, iron); r.position.set(bx - 2.2 + i * 0.4, 3.55, front - 2.15); g.add(r); }
  const rail = box(4.6, 0.06, 0.06, iron); rail.position.set(bx, 3.95, front - 2.15); g.add(rail);
  addBox(bx, bz, BW / 2 + 0.1, BD / 2 + 0.1);
  // a tulsi planter and a parked jeep in the front yard (a rich man's house)
  const tulsi = box(0.6, 0.7, 0.6, mat(0xd96a3a)); tulsi.position.set(bx - 4.2, 0.35, front - 3.2); g.add(tulsi);
  const jeep = new THREE.Group();
  const jb = box(1.7, 0.9, 3.4, mat(0x3b4a3a)); jb.position.y = 0.85; jeep.add(jb);
  const jt = box(1.6, 0.7, 1.8, mat(0x2e3a2e)); jt.position.set(0, 1.6, 0.4); jeep.add(jt);
  [[-0.85, -1.1], [0.85, -1.1], [-0.85, 1.1], [0.85, 1.1]].forEach(([x, z]) => { const w = cyl(0.35, 0.35, 0.25, mat(0x151515), 12); w.rotation.z = Math.PI / 2; w.position.set(x, 0.35, z); jeep.add(w); });
  jeep.position.set(bx + 6.5, 0, front - 2.6); jeep.rotation.y = 0.2; g.add(jeep);
  addBox(bx + 6.5, front - 2.6, 1.0, 1.8);
  // at the back, outside the wall: loose bricks piled up - a way over
  const bricks = new THREE.Group();
  const brickM = mat(0x9a4a32);
  for (let i = 0; i < 14; i++) { const b = box(0.24, 0.09, 0.12, brickM); b.position.set(rand(-0.35, 0.35), 0.05 + Math.floor(i / 4) * 0.09, rand(-0.15, 0.15)); b.rotation.y = rand(-0.4, 0.4); bricks.add(b); }
  bricks.position.set(bx - 3.4, 0, S.z1 + 0.45); g.add(bricks);          // (right behind the lit back window)
  // his upstairs front window is lit every night: from anywhere in the lane, you can see it
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.MeshBasicMaterial({ color: 0xffc46a, fog: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  glow.position.set(bx + 0.4, 4.8, front - 0.062); glow.rotation.y = Math.PI; glow.visible = false; g.add(glow);
  s.add(g);
  World.sarpanch = { gate, bricks, glow, backWindow: { x: bx - 3.4, y: 1.6, z: back } };
}
// is (x, z) right outside the Sarpanch's boundary wall?
World.nearSarpanchWall = (x, z) => {
  const S = SARPANCH, d = 1.3;
  const inX = x > S.x0 - d && x < S.x1 + d, inZ = z > S.z0 - d && z < S.z1 + d;
  if (!inX || !inZ) return false;
  return x < S.x0 + 0.2 || x > S.x1 - 0.2 || z < S.z0 + 0.2 || z > S.z1 - 0.2;
};

/* ---------- Kamla Kaki's house: a mud-plastered village house with a clay tile roof ---------- */
function buildKakiHouse(x, z, o = {}) {
  const g = new THREE.Group();
  const W = o.w || 6, D = 5, Hh = 2.6;
  const walls = mat(0xffffff, { map: plasterTexture(o.wall || "#b98a63", o.wallDark || "#7a5236"), roughness: 1 });
  const body = box(W, Hh, D, walls); body.position.y = Hh / 2; g.add(body);
  // clay tile roof, two slopes, with dark wooden gables and edges (like Raghu's house)
  const tiles = mat(0xffffff, { map: tileTexture(), side: THREE.DoubleSide });
  const slope = 0.5, over = 0.5, half = D / 2 + over, rl = half / Math.cos(slope), drop = Math.tan(slope) * over;
  const trim = mat(0x3a2414);
  [-1, 1].forEach((sd) => {
    const r = box(W + 0.8, 0.06, rl, tiles);
    r.position.set(0, Hh - drop + Math.tan(slope) * half / 2, sd * half / 2);
    r.rotation.x = sd * slope; g.add(r);
    const e = box(W + 0.8, 0.1, 0.07, trim); e.position.set(0, Hh - drop - 0.02, sd * half); g.add(e);
  });
  const gable = new THREE.Shape();
  gable.moveTo(-D / 2, 0); gable.lineTo(D / 2, 0); gable.lineTo(0, Math.tan(slope) * D / 2); gable.closePath();
  const gm = mat(0xffffff, { map: plankTexture(), side: THREE.DoubleSide });
  [-W / 2, W / 2].forEach((gx) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(gable), gm); m.rotation.y = Math.PI / 2; m.position.set(gx, Hh, 0); g.add(m); });
  const ridge = box(W + 0.85, 0.1, 0.14, trim); ridge.position.y = Hh + Math.tan(slope) * D / 2 + 0.03; g.add(ridge);
  // front (facing the road, -z): wooden door, a barred window, a raised mud platform
  const wood = mat(0xffffff, { map: woodTexture("#6a4426", "#3c2414", 2) });
  const door = box(0.95, 1.95, 0.06, wood); door.position.set(-1.2, 0.98, -D / 2 - 0.03); g.add(door);
  const frame = box(1.15, 2.1, 0.04, trim); frame.position.set(-1.2, 1.05, -D / 2 - 0.01); g.add(frame);
  const win = box(0.9, 0.75, 0.04, mat(0x2a221c)); win.position.set(1.3, 1.5, -D / 2 - 0.02); g.add(win);
  for (let i = 0; i < 4; i++) { const b = box(0.025, 0.75, 0.025, mat(0x55585c, { metalness: 0.4 })); b.position.set(1.0 + i * 0.2, 1.5, -D / 2 - 0.06); g.add(b); }
  const plat = box(W + 0.4, 0.22, 1.2, mat(0xffffff, { map: plasterTexture("#a47a55", "#6e4a30"), roughness: 1 }));
  plat.position.set(0, 0.11, -D / 2 - 0.6); g.add(plat);
  if (!o.plain) {
  // a charpai on the platform and a matka by the door
  const cp = new THREE.Group();
  const weave = mat(0xffffff, { map: canvasTexture(64, 64, (c, w, h) => {
    c.fillStyle = "#b99a64"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a6c3e"; c.lineWidth = 2;
    for (let i = -h; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); }
  }, 3, 2) });
  const top = box(1.9, 0.05, 0.9, weave); top.position.y = 0.45; cp.add(top);
  [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]].forEach(([lx, lz]) => { const l = box(0.07, 0.45, 0.07, wood); l.position.set(lx, 0.22, lz); cp.add(l); });
  cp.position.set(1.5, 0.22, -D / 2 - 0.75); g.add(cp);
  const pot = mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(0xa0522d)); pot.scale.y = 0.9; pot.position.set(-2.3, 0.42, -D / 2 - 0.5); g.add(pot);
  // a clothes line with her olive saree drying in the sun
  const pole = mat(0x5a3d24);
  [[-3.6, -4.8], [-3.6, -0.6]].forEach(([px, pz]) => { const p = cyl(0.04, 0.05, 2, pole, 6); p.position.set(px, 1, pz); g.add(p); });
  const saree = mesh(new THREE.PlaneGeometry(2.6, 1.1, 8, 2), mat(0x6f7440, { side: THREE.DoubleSide }));
  const sp = saree.geometry.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin(sp.getX(i) * 2.4) * 0.06);
  saree.geometry.computeVertexNormals();
  saree.rotation.y = Math.PI / 2; saree.position.set(-3.6, 1.38, -2.7); g.add(saree);
  const border = box(0.02, 0.1, 2.6, mat(0x6e2620)); border.position.set(-3.6, 0.88, -2.7); g.add(border);
  } else {
    // a neighbour's house: a matka, a cycle leaning on the wall, cow-dung cakes drying on the side wall
    const pot = mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0x9a4c2a)); pot.scale.y = 0.9; pot.position.set(1.8, 0.4, -D / 2 - 0.5); g.add(pot);
    const cakes = mat(0x5a4a36, { roughness: 1 });
    for (let i = 0; i < 12; i++) { const c = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 8), cakes, false); c.rotation.z = Math.PI / 2; c.position.set(W / 2 + 0.02, 0.5 + (i % 3) * 0.3, -1.6 + Math.floor(i / 3) * 0.32); g.add(c); }
  }
  g.position.set(x, 0, z);
  g.rotation.y = o.rot || 0;
  World.scene.add(g);
  const side = Math.abs(Math.sin(o.rot || 0)) > 0.5;
  addBox(x, z, (side ? D : W) / 2 + 0.2, (side ? W : D) / 2 + 0.2);
  return g;
}

/* ---------- the village lane ----------
   A mud lane leaves the main road between Raghu's house and Kaki's, goes up through the village past
   the chaupal (a neem tree on a round platform, and a hand pump), past a few small houses, and turns
   into a brick road for the last bit, up to the Sarpanch's iron gate. */
function buildLane() {
  const s = World.scene, L = LANE, S = SARPANCH;
  const strip = (pts, w, tex, y, wobble) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const N = Math.round(curve.getLength() * 1.5), pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = curve.getPoint(t), tan = curve.getTangent(t);
      const sd = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const ww = w * (1 + (wobble ? 0.12 * Math.sin(i * 0.9) : 0));
      pos.push(p.x + sd.x * ww / 2, y, p.z + sd.z * ww / 2, p.x - sd.x * ww / 2, y, p.z - sd.z * ww / 2);
      uv.push(0, t * curve.getLength() / 3, 1, t * curve.getLength() / 3);
      if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(0xffffff, { map: tex, roughness: 1 })); m.receiveShadow = true; s.add(m);
  };
  // the mud lane: packed earth, two cart-wheel ruts, grass at the edges
  const mud = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#9c7d58"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rand(80, 130)},${rand(60, 95)},${rand(35, 55)},${rand(0.3, 0.6)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 4)); }
    c.fillStyle = "rgba(70,52,34,0.35)"; c.fillRect(w * 0.28, 0, 9, h); c.fillRect(w * 0.66, 0, 9, h);          // ruts
    const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(105,128,64,0.9)"); gr.addColorStop(0.14, "rgba(0,0,0,0)");
    gr.addColorStop(0.86, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(105,128,64,0.9)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  });
  mud.wrapT = THREE.RepeatWrapping;
  strip([[L.x - 0.3, L.z0], [L.x, 10], [L.x + 0.4, 18], [L.x - 0.2, 26], [L.x + 0.2, 34], [L.x, 40], [L.x, L.z1 + 0.6]], 3.2, mud, 0.025, true);
  // the last bit: a brick road (kharanja) up to the gate - the only pakka road in the village
  const brick = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#6e5242"; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let k = 0; k < 5; k++) {
      const x = k * 26 + (r % 2) * 13 - 13, y = r * 8;
      c.fillStyle = `rgb(${rand(140, 175)},${rand(70, 92)},${rand(50, 64)})`; c.fillRect(x + 1, y + 1, 24, 6);
    }
  });
  brick.wrapT = THREE.RepeatWrapping;
  strip([[L.x, L.z1], [L.x, S.z0 - 0.3]], 3.4, brick, 0.04, false);
  // the chaupal: a neem tree on a round mud platform, an open patch of earth, a hand pump across the lane
  const CX = L.x - 4.2, CZ = 30.5;
  const patch = mesh(new THREE.CircleGeometry(4.6, 24), mat(0xffffff, { map: mud, roughness: 1 }), false);
  patch.rotation.x = -Math.PI / 2; patch.position.set(L.x - 1.5, 0.02, CZ); patch.receiveShadow = true; s.add(patch);
  const chabutra = cyl(2.0, 2.15, 0.45, mat(0xffffff, { map: plasterTexture("#a8876a", "#7a5c44"), roughness: 1 }), 24);
  chabutra.position.set(CX, 0.225, CZ); s.add(chabutra);
  s.add(makeTree(CX, CZ, 2.6)); addCircle(CX, CZ, 2.1);
  if (World.pump) { const keep = []; World.pump.traverse((o) => { keep.push([o, o.userData]); o.userData = {}; }); const p2 = World.pump.clone(); keep.forEach(([o, u]) => (o.userData = u)); p2.position.set(L.x + 3.4, 0, CZ - 0.8); p2.rotation.y = Math.PI / 2 + 0.3; s.add(p2); addCircle(p2.position.x, p2.position.z, 0.4); }
  // a few small neighbours' houses along the lane, facing it
  buildKakiHouse(L.x - 8.5, 38.5, { rot: -Math.PI / 2, plain: true, w: 5, wall: "#c9a27a", wallDark: "#8e6a48" });
  buildKakiHouse(L.x + 8.0, 36.0, { rot: Math.PI / 2, plain: true, w: 5, wall: "#b0907a", wallDark: "#76584a" });
  buildKakiHouse(L.x + 8.5, 44.5, { rot: Math.PI / 2, plain: true, w: 4.6, wall: "#c4ad8c", wallDark: "#8a7356" });
  // bushes along the lane
  [[L.x - 2.4, 7], [L.x + 2.4, 22.5], [L.x - 2.3, 21], [L.x + 2.6, 27.5], [L.x - 2.5, 43], [L.x + 2.5, 41]].forEach(([x, z]) => { s.add(makeBush(x, z, rand(0.5, 0.7))); addCircle(x, z, 0.5); });
}

/* ---------- static batching ----------
   The village is built from ~1800 small meshes (walls, tiles, posts, rocks, leaves...). Each one is a
   separate "draw call" for the graphics card, and too many draw calls is what makes a scene heavy.
   Everything that never moves, never changes and can't be used is merged here: all pieces that share
   the same look become ONE mesh. Things the game touches later (anything in World.*, the house, the
   thela, the bench, the cow, things you can use, see-through or hidden things) are left alone. */
World.bakeStatic = function () {
  // the village outside, then the inside of Raghu's house (merged inside the house, so its walls still block your view of things)
  const a = World.bakeIn(World.scene, [World.house]), b = World.bakeIn(World.house, []);
  const st = { before: a.before + b.before, after: a.after + b.after };
  // usable things made of many small pieces (the iron gate's bars, the photo frames with their malas...):
  // their pieces are merged inside the thing itself, so it can still be pointed at and used
  const refs = World.bakeRefs();
  World.interactables.forEach((obj) => {
    let safe = obj.visible;
    obj.traverse((o) => { if (o !== obj && (refs.has(o) || !o.visible || (o.userData.interact && o.userData.interact !== obj))) safe = false; });
    if (!safe) return;
    const r = World.bakeIn(obj, [], obj, refs);
    st.before += r.before; st.after += r.after;
  });
  World.bakeStats = st;
};
// everything the game keeps a handle on (in World.*, the cow, or inside any object's userData): never merged away
World.bakeRefs = function () {
  const keep = new Set();
  const addKeep = (v) => {
    if (!v) return;
    if (v.isObject3D) keep.add(v);
    else if (Array.isArray(v)) v.forEach(addKeep);
    else if (typeof v === "object" && v.constructor === Object) Object.values(v).forEach((x) => x && x.isObject3D && keep.add(x));
  };
  Object.keys(World).forEach((k) => { if (k !== "scene") addKeep(World[k]); });
  if (typeof Cow !== "undefined") Object.values(Cow).forEach(addKeep);
  World.scene.traverse((o) => Object.values(o.userData).forEach((x) => x && x.isObject3D && x !== o && keep.add(x)));
  keep.add(World.camera);
  return keep;
};
World.bakeIn = function (scene, skip, owner, refs) {
  const keep = new Set(refs || World.bakeRefs());
  keep.delete(scene); skip.forEach((s) => keep.add(s));
  const kept = (o) => { for (let q = o; q && q !== scene; q = q.parent) if (keep.has(q) || (!owner && q.userData.interact) || q.userData.noBake || !q.visible) return true; return false; };
  const groups = new Map();
  World.scene.updateMatrixWorld(true);
  const toLocal = new THREE.Matrix4().copy(scene.matrixWorld).invert(), rel = new THREE.Matrix4();
  scene.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
    const m = o.material;
    if (m.transparent || !m.visible || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || kept(o)) return;
    const g = o.geometry, attrs = Object.keys(g.attributes).filter((a) => a === "position" || a === "normal" || a === "uv").sort().join(",");
    if (!g.attributes.position || !g.attributes.normal || Object.keys(g.morphAttributes || {}).length) return;
    // pieces that look exactly the same (same kind of material, colour, texture...) go together
    const key = [m.type, m.color && m.color.getHex(), m.map ? m.map.uuid : "-", m.emissive && m.emissive.getHex(), m.roughness, m.metalness,
                 m.flatShading, m.side, m.fog, m.vertexColors, o.castShadow, o.receiveShadow, attrs].join("|");
    if (!groups.has(key)) groups.set(key, { mat: m, list: [], cast: o.castShadow, recv: o.receiveShadow, uv: attrs.includes("uv") });
    groups.get(key).list.push(o);
  });
  let before = 0, after = 0;
  const n3 = new THREE.Matrix3();
  groups.forEach((G) => {
    before += G.list.length;
    if (G.list.length < 2) { after += G.list.length; return; }
    let count = 0;
    const geos = G.list.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; count += g.attributes.position.count; return [o, g]; });
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = G.uv ? new Float32Array(count * 2) : null;
    const v = new THREE.Vector3();
    let at = 0;
    geos.forEach(([o, g]) => {
      rel.multiplyMatrices(toLocal, o.matrixWorld);
      n3.getNormalMatrix(rel);
      const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(rel); pos.set([v.x, v.y, v.z], (at + i) * 3);
        v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); nor.set([v.x, v.y, v.z], (at + i) * 3);
        if (uv && U) uv.set([U.getX(i), U.getY(i)], (at + i) * 2);
      }
      at += P.count;
      o.parent.remove(o);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    if (uv) geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const merged = new THREE.Mesh(geo, G.mat);
    if (owner) merged.userData.interact = owner;
    merged.castShadow = G.cast; merged.receiveShadow = G.recv;
    scene.add(merged);
    after++;
  });
  return { before, after };
};

/* ---------- warm-up: get the graphics card ready before something appears ----------
   The first time an object is drawn, the browser builds its shader and uploads its
   textures - that takes a moment and causes a stutter. So we draw everything once,
   hidden things included, at a moment when the screen is black or still loading. */
World.warmUp = function (roots) {
  const hidden = [];
  (roots || [World.scene]).forEach((r) => r.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } }));
  for (let o = roots && roots[0] && roots[0].parent; o; o = o.parent) if (!o.visible) { hidden.push(o); o.visible = true; }
  World.renderer.compile(World.scene, World.camera);
  World.scene.traverse((o) => {
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    ms.forEach((m) => { if (m.map && World.renderer.initTexture) World.renderer.initTexture(m.map); });
  });
  hidden.forEach((o) => (o.visible = false));
};

// a picture drawn into a texture (the mirror, the photo) normally makes three.js build every shader a second time, because
// colours are stored differently there: a long hitch, exactly when the scene should be smooth. This makes it store them
// the same way as the screen does, so the shaders that are already there are used.
World.sameLook = function (rt) { rt.texture.encoding = THREE.sRGBEncoding; rt.isXRRenderTarget = true; return rt; };

/* ---------- door ---------- */
// the door swings shut by itself (no creak)
World.closeDoorQuietly = function () {
  const d = World.door;
  d.open = false; d.collider.disabled = false; d.openCollider.disabled = true;
};
// ...and is found open, without a sound
World.openDoorQuietly = function () {
  const d = World.door;
  d.open = true; d.collider.disabled = true; d.openCollider.disabled = false;
};
// move the time of day smoothly towards a goal (speed = how much per second)
World.goTime = function (goal, speed = 0.012) { World.timeGoal = goal; World.timeSpeed = speed; };
World.toggleDoor = function () {
  const d = World.door;
  d.open = !d.open;
  d.collider.disabled = d.open;
  d.openCollider.disabled = !d.open;
  Sound.door(d.open);
};

/* ---------- per frame ---------- */
World.update = function (dt, time, playerPos) {
  if (World.timeGoal != null && Math.abs(World.timeGoal - World.time) > 0.0005) {
    const diff = World.timeGoal - World.time;
    World.setTimeOfDay(World.time + Math.sign(diff) * Math.min(Math.abs(diff), dt * World.timeSpeed));
  }
  // door swings smoothly
  const d = World.door;
  d.angle += ((d.open ? -1.6 : 0) - d.angle) * Math.min(1, dt * 5);
  d.pivot.rotation.y = d.angle;
  // thick night fog (Chapter 4): the world closes in
  if (World.fogBoost) { const f = World.scene.fog; f.near = Math.min(f.near, 4); f.far = Math.min(f.far, 30); }
  // the Sarpanch's upstairs light comes on at night
  if (World.sarpanch) World.sarpanch.glow.visible = World.time > 1.0;
  // keep the sun's shadow box around the player
  // (the shadow box moves in whole shadow-pixel steps, so shadows don't shimmer as you walk)
  const step = 36 / 2048 * 4;
  const sx = Math.round(playerPos.x / step) * step, sz = Math.round(playerPos.z / step) * step;
  World.sun.position.set(sx + 12, 22, sz - 10);
  World.sun.target.position.set(sx, 0, sz);
  if (World.preRender) World.preRender();              // (e.g. the mirror at home draws its reflection first)
  Film.tick(dt);
  Film.draw();                                          // (the scene, then at night the film look on top)
};
