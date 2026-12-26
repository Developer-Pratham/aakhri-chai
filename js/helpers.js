/* =========================================================
   AAKHRI CHAI - 3D HELPERS
   Small tools for making shapes, textures, the sky, trees and
   houses. Used by world.js to build the village.
   ========================================================= */
"use strict";
const World = { tweens: [] };
/* ---------- 1. Small helpers to make shapes quickly ---------- */
function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0 }, opts));
}
function mesh(geometry, material, shadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}
function box(w, h, d, material) { return mesh(new THREE.BoxGeometry(w, h, d), material); }
function cyl(rTop, rBottom, h, material, seg = 24, open = false) {
  return mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open), material);
}
// Draw on a 2D canvas and use it as a texture (no image files needed).
function canvasTexture(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;            // keeps ground textures sharp when seen at a low angle
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}
function rand(a, b) { return a + Math.random() * (b - a); }

/* ---------- 2. Procedural textures ---------- */
function woodTexture(base = "#8a5a2b", dark = "#5e3a18", planks = 4) {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const plankH = h / planks;
    for (let p = 0; p < planks; p++) {
      // grain lines: wavy darker strokes
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = `rgba(60,30,10,${rand(0.08, 0.25)})`;
        g.lineWidth = rand(1, 3);
        g.beginPath();
        const y0 = p * plankH + rand(0, plankH);
        const amp = rand(1, 5), freq = rand(0.01, 0.03), off = rand(0, 10);
        for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * freq + off) * amp);
        g.stroke();
      }
      // a knot
      g.fillStyle = "rgba(50,25,8,.35)";
      g.beginPath(); g.ellipse(rand(40, w - 40), p * plankH + plankH / 2, rand(6, 14), rand(3, 6), 0, 0, 7); g.fill();
      // gap between planks
      g.fillStyle = dark; g.fillRect(0, p * plankH, w, 3);
    }
  });
}
function grainTexture(hex, grain = 0.35) {
  // granules for patti / cheeni / masala inside the dabbas
  return canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = hex; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = Math.random() < 0.5 ? 0 : 255;
      g.fillStyle = `rgba(${v},${v},${v},${rand(0.05, grain)})`;
      g.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3));
    }
  });
}
function circleTexture() {
  return canvasTexture(64, 64, (g) => {
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  });
}


/* ---------- 4b. Sky dome: a painted gradient with soft clouds ---------- */
const SKY = [
  { t: 0.0,  top: "#6fa8d6", mid: "#b9d4df", hor: "#ffd9a8", cloud: "#fff3e0", light: 0xffd2a0, int: 0.75 },  // morning
  { t: 0.35, top: "#3f8fd2", mid: "#8cc3e6", hor: "#d8ecf0", cloud: "#ffffff", light: 0xfff4e0, int: 0.9 },   // day
  { t: 0.72, top: "#2c6e99", mid: "#8faf9c", hor: "#f2b45e", cloud: "#c4865a", light: 0xffbf80, int: 0.8 },  // golden (like the reference)
  { t: 1.0,  top: "#26305e", mid: "#6a5a8a", hor: "#d9786a", cloud: "#8a5a7a", light: 0xd9b0ff, int: 0.6 },   // dusk
  { t: 1.08, top: "#0c1024", mid: "#1c1d36", hor: "#3a2a3a", cloud: "#26243a", light: 0x6a70a8, int: 0.18 },  // last light
  { t: 1.16, top: "#020309", mid: "#04050c", hor: "#06070c", cloud: "#0b0d16", light: 0x3a4670, int: 0.02 },  // night: pitch dark
];
// how bright the sky light is, and how far you can see, at each time (night = very dark, short sight)
const AMB = [[0, 0.55, 25, 120], [0.35, 0.6, 25, 120], [0.72, 0.55, 25, 120], [1.0, 0.4, 18, 90], [1.08, 0.14, 8, 45], [1.16, 0.018, 2, 18]];
let skyCanvas, skyTex, skyClouds, lastSkyP = -1;

function buildSky() {
  skyCanvas = document.createElement("canvas");
  skyCanvas.width = 1024; skyCanvas.height = 512;
  skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.encoding = THREE.sRGBEncoding;
  skyTex.wrapS = THREE.RepeatWrapping;
  // fixed cloud layout, repainted in new colours through the day
  skyClouds = [];
  for (let i = 0; i < 140; i++) {
    skyClouds.push({ x: rand(0, 1024), y: rand(170, 238), r: rand(10, 24), sx: rand(2.2, 4.5), a: rand(0.4, 0.8) });
  }
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1;
  dome.renderOrder = -1;
  World.scene.add(dome);
  World.skyDome = dome;
}

function paintSky(c) {
  const g = skyCanvas.getContext("2d"), w = skyCanvas.width, h = skyCanvas.height;
  const grd = g.createLinearGradient(0, 0, 0, h / 2);
  // we mostly see the sky just above the horizon, so the colours change fast near it
  grd.addColorStop(0, c.top); grd.addColorStop(0.62, c.top); grd.addColorStop(0.8, c.mid); grd.addColorStop(0.95, c.hor); grd.addColorStop(1, c.hor);
  g.fillStyle = grd; g.fillRect(0, 0, w, h / 2);
  g.fillStyle = c.hor; g.fillRect(0, h / 2, w, h / 2);
  // stars, only when the sky is dark
  if (c.stars > 0) {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 380; i++) {
      g.fillStyle = `rgba(230,230,255,${(0.25 + rnd() * 0.6) * c.stars})`;
      g.fillRect(rnd() * w, rnd() * h * 0.42, rnd() < 0.9 ? 1 : 2, 1);
    }
  }
  // soft painterly clouds. One that crosses the left or right edge is painted on both sides, so the sky has no seam
  skyClouds.forEach((cl) => [-w, 0, w].forEach((dx) => {
    if (cl.x + dx + cl.r * cl.sx < 0 || cl.x + dx - cl.r * cl.sx > w) return;
    const rg = g.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, cl.r);
    rg.addColorStop(0, hexA(c.cloud, cl.a));
    rg.addColorStop(1, hexA(c.cloud, 0));
    g.save(); g.translate(cl.x + dx, cl.y); g.scale(cl.sx, 1); g.translate(-cl.x, -cl.y);
    g.fillStyle = rg; g.beginPath(); g.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2); g.fill();
    g.restore();
  }));
  skyTex.needsUpdate = true;
}
function hexA(hex, a) {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
}
function lerpHex(a, b, k) { return "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(); }

/* ---------- 4c. Nature + buildings ---------- */
const TREE_GREENS = [0x0f2414, 0x14301a, 0x183a1c, 0x0c1f10, 0x1d3f1d];
// shared textures/materials for all plants and rocks (made once, reused = less memory, faster)
let _leafTex = null, _barkTex = null, _rockTex = null;
function leafTexture() {
  // leafy speckle: dark gaps and light leaf tips on white (the material colour tints it green)
  return _leafTex || (_leafTex = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#d8d8d8"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      const v = Math.random();
      c.fillStyle = v < 0.45 ? `rgba(40,40,40,${rand(0.25, 0.5)})` : `rgba(255,255,255,${rand(0.4, 0.8)})`;
      c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(1.5, 4), rand(1, 2.5), rand(0, 3), 0, 7); c.fill();
    }
  }, 2, 2));
}
function barkTexture() {
  return _barkTex || (_barkTex = canvasTexture(64, 128, (c, w, h) => {
    c.fillStyle = "#5a4330"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {           // long vertical bark grooves
      c.fillStyle = `rgba(${rand(25, 45)},${rand(18, 30)},${rand(10, 20)},${rand(0.4, 0.8)})`;
      c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(20, 70));
    }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(150,130,100,${rand(0.1, 0.3)})`; c.fillRect(rand(0, w), rand(0, h), rand(2, 5), rand(4, 14)); }
  }, 1, 2));
}
function rockTexture() {
  return _rockTex || (_rockTex = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#8a847a"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const v = rand(90, 170); c.fillStyle = `rgba(${v},${v - 5},${v - 14},${rand(0.2, 0.6)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 4)); }
    for (let i = 0; i < 25; i++) { c.fillStyle = `rgba(80,100,50,${rand(0.2, 0.5)})`; c.beginPath(); c.arc(rand(0, w), rand(0, h), rand(2, 7), 0, 7); c.fill(); }   // lichen
  }));
}
const _leafGeo = [], _leafMats = {};
function leafGeo(i) { return _leafGeo[i] || (_leafGeo[i] = new THREE.IcosahedronGeometry(1, 1)); }
function leafMat(color) {
  return _leafMats[color] || (_leafMats[color] = mat(color, { map: leafTexture(), flatShading: true, roughness: 1 }));
}
// a little uneven: push each corner of a ball in or out a bit
function lumpy(geo, amt) {
  const g = geo.clone(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 + (Math.sin(p.getX(i) * 7.1 + p.getY(i) * 3.3) * 0.5 + Math.sin(p.getZ(i) * 5.7) * 0.5) * amt;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

const LEAF_TINTS = [0x5f8f45, 0x4f7f3c, 0x6b9a4a, 0x48733a, 0x7aa352];
function makeTree(x, z, s, far = false) {
  const g = new THREE.Group();
  const bark = mat(0xffffff, { map: barkTexture() });
  const trunk = cyl(0.08 * s, 0.14 * s, 1.4 * s, bark, 7);
  trunk.position.y = 0.7 * s; g.add(trunk);
  // a couple of branches going up into the leaves
  if (!far) for (let b = 0; b < 2; b++) {
    const br = cyl(0.025 * s, 0.05 * s, 0.7 * s, bark, 5);
    const a = rand(0, 6.28);
    br.position.set(Math.cos(a) * 0.15 * s, 1.35 * s, Math.sin(a) * 0.15 * s);
    br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    g.add(br);
  }
  // the crown: several round leafy clumps in slightly different greens
  const tint = LEAF_TINTS[Math.floor(rand(0, LEAF_TINTS.length))];
  const n = far ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + rand(-0.4, 0.4), r = i === 0 ? 0 : rand(0.3, 0.55) * s;
    const f = mesh(leafGeo(0), leafMat(i % 2 ? tint : LEAF_TINTS[(LEAF_TINTS.indexOf(tint) + 1) % LEAF_TINTS.length]), !far);
    const sz = (i === 0 ? 0.75 : rand(0.42, 0.6)) * s;
    f.scale.set(sz, sz * rand(0.75, 0.95), sz);
    f.position.set(Math.cos(a) * r, (i === 0 ? 1.85 : rand(1.45, 2.05)) * s, Math.sin(a) * r);
    f.rotation.set(rand(0, 3), rand(0, 3), 0);
    g.add(f);
  }
  if (far) g.traverse((o) => { o.castShadow = false; });
  g.position.set(x, 0, z);
  return g;
}
function makePalm(x, z, s) {
  const g = new THREE.Group();
  const trunkMat = mat(0xffffff, { map: barkTexture(), color: 0xb8a58a });
  const lean = rand(-0.25, 0.25);
  let px = 0, py = 0;
  for (let i = 0; i < 6; i++) {                 // slightly curved trunk, with rings
    const seg = cyl(0.065 * s, 0.085 * s, 0.62 * s, trunkMat, 7);
    px += lean * 0.1 * s * i;
    seg.position.set(px, py + 0.31 * s, 0);
    seg.rotation.z = -lean * 0.25 * i;
    g.add(seg);
    py += 0.6 * s;
  }
  const leafMatP = mat(0x4f7a38, { side: THREE.DoubleSide, flatShading: true });
  for (let i = 0; i < 10; i++) {                // drooping fronds
    const frond = mesh(new THREE.ConeGeometry(0.15 * s, 1.6 * s, 4, 2), leafMatP, false);
    const a = (i / 10) * Math.PI * 2 + rand(-0.2, 0.2);
    frond.position.set(px + Math.cos(a) * 0.6 * s, py - 0.08 * s, Math.sin(a) * 0.6 * s);
    frond.rotation.set(0, -a, Math.PI / 2 + rand(0.35, 0.6));
    frond.scale.z = 0.22;
    g.add(frond);
  }
  const nuts = mat(0x5a4a24);
  for (let i = 0; i < 3; i++) { const c = mesh(new THREE.SphereGeometry(0.07 * s, 6, 5), nuts, false); c.position.set(px + rand(-0.1, 0.1) * s, py - 0.18 * s, rand(-0.1, 0.1) * s); g.add(c); }
  g.position.set(x, 0, z);
  return g;
}
// a bush: a few leafy clumps together, not one ball
function makeBush(x, z, s, color) {
  const g = new THREE.Group();
  const tint = color || LEAF_TINTS[Math.floor(rand(0, LEAF_TINTS.length))];
  const n = 3 + Math.floor(rand(0, 2));
  for (let i = 0; i < n; i++) {
    const b = mesh(leafGeo(0), leafMat(i === 0 ? tint : LEAF_TINTS[Math.floor(rand(0, LEAF_TINTS.length))]), false);
    const sz = s * (i === 0 ? 1 : rand(0.55, 0.8));
    b.scale.set(sz, sz * 0.7, sz);
    b.position.set(i === 0 ? 0 : rand(-0.7, 0.7) * s, sz * 0.5, i === 0 ? 0 : rand(-0.7, 0.7) * s);
    b.rotation.y = rand(0, 3);
    g.add(b);
  }
  g.position.set(x, 0, z);
  return g;
}
// a grey stone, uneven, half sunk in the ground
let _rockGeo = null;
function makeRock(x, z, s) {
  if (!_rockGeo) _rockGeo = [0, 1, 2].map((k) => lumpy(new THREE.DodecahedronGeometry(1, 1), 0.18 + k * 0.05));
  const r = mesh(_rockGeo[Math.floor(rand(0, 3))], mat(0xffffff, { map: rockTexture(), flatShading: true, roughness: 1 }));
  r.scale.set(s * rand(0.9, 1.4), s * rand(0.5, 0.8), s * rand(0.9, 1.3));
  r.position.set(x, s * 0.15, z);
  r.rotation.y = rand(0, 6.28);
  return r;
}
function makeHouse(x, z, w, d, h, wall, roofColor, windowColor = 0x8a8fa3) {
  const g = new THREE.Group();
  const body = box(w, h, d, mat(wall, { roughness: 1 })); body.position.y = h / 2; g.add(body);
  const roofGeo = new THREE.CylinderGeometry(1, 1, 1, 3);
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.rotateY(Math.PI / 2);
  const roof = mesh(roofGeo, mat(roofColor, { flatShading: true }), false);
  roof.scale.set(w * 1.08, h * 0.45, (d / Math.sqrt(3)) * 1.15);
  roof.position.y = h + 0.5 * roof.scale.y;
  g.add(roof);
  const win = box(0.5, 0.8, 0.05, mat(windowColor, { emissive: windowColor, emissiveIntensity: 0.15 }));
  win.position.set(w * 0.2, h * 0.5, d / 2 + 0.03); g.add(win);
  const door = box(0.7, 1.4, 0.05, mat(0x2b2b33)); door.position.set(-w * 0.2, 0.7, d / 2 + 0.03); g.add(door);
  g.position.set(x, 0, z);
  return g;
}
function makeShop(x, z) {
  const g = new THREE.Group();
  const body = box(2.2, 2.2, 2, mat(0xc2338f)); body.position.y = 1.1; g.add(body);
  const top = box(2.4, 0.15, 2.2, mat(0x8a1f63)); top.position.y = 2.25; g.add(top);
  const sign = box(1.4, 0.5, 0.06, mat(0xe8eef5)); sign.position.set(0.1, 1.6, 1.04); g.add(sign);
  const shutter = box(1.2, 1.1, 0.05, mat(0x9a9aa6)); shutter.position.set(-0.2, 0.6, 1.03); g.add(shutter);
  const crate = box(0.8, 0.6, 0.8, mat(0xd8d2c4)); crate.position.set(1.6, 0.3, 0.6); g.add(crate);
  g.position.set(x, 0, z);
  return g;
}
function makeFlag(x, z) {
  const g = new THREE.Group();
  const p = cyl(0.03, 0.04, 5, mat(0x5a4632), 5); p.position.y = 2.5; g.add(p);
  const f = mesh(new THREE.PlaneGeometry(0.5, 1.4), mat(0xd9343a, { side: THREE.DoubleSide }), false);
  f.position.set(0.26, 4.2, 0); g.add(f);
  g.position.set(x, 0, z);
  return g;
}


/* ---------- 4d. Ground textures ---------- */
function dirtTexture() {
  // dry village ground: big soft patches of earth and grass, then small grass tufts, pebbles and cracks
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = "#8f8a5a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {           // large soft patches (so the repeat is harder to see)
      const x = rand(0, w), y = rand(0, h), r = rand(30, 90);
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      const c = Math.random() < 0.5 ? "120,110,70" : "100,120,62";
      grd.addColorStop(0, `rgba(${c},0.35)`); grd.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 2600; i++) {
      const grass = Math.random() < 0.55;
      g.fillStyle = grass ? `rgba(${rand(60, 90)},${rand(110, 140)},${rand(50, 70)},${rand(0.3, 0.7)})`
                          : `rgba(${rand(120, 160)},${rand(100, 125)},${rand(70, 90)},${rand(0.3, 0.6)})`;
      g.fillRect(rand(0, w), rand(0, h), rand(2, 7), rand(2, 7));
    }
    g.lineWidth = 1;
    for (let i = 0; i < 500; i++) {          // little grass blades
      const x = rand(0, w), y = rand(0, h);
      g.strokeStyle = `rgba(${rand(55, 85)},${rand(100, 130)},${rand(45, 60)},0.7)`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-2, 2), y - rand(3, 7)); g.stroke();
    }
    for (let i = 0; i < 260; i++) {          // pebbles
      const v = rand(140, 190);
      g.fillStyle = `rgba(${v},${v - 10},${v - 30},0.8)`;
      g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.8, 2), 0, 7); g.fill();
    }
  }, 60, 38);
}
function soilTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = "#8a6a45"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = `rgba(${rand(90, 140)},${rand(65, 100)},${rand(40, 60)},${rand(0.3, 0.7)})`;
      g.fillRect(rand(0, w), rand(0, h), rand(2, 6), rand(2, 6));
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(80,120,60,${rand(0.4, 0.8)})`;
      g.fillRect(rand(0, w), rand(0, h), 3, rand(4, 9));
    }
  }, 4, 4);
}
function roadTexture() {
  // an old village tar road: grainy asphalt, patches, cracks, faded and broken lines, dusty edges
  return canvasTexture(1024, 128, (g, w, h) => {
    g.fillStyle = "#48434f"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {           // repair patches, a bit darker or lighter
      g.fillStyle = Math.random() < 0.6 ? "rgba(30,28,36,0.35)" : "rgba(110,104,110,0.18)";
      g.fillRect(rand(0, w), rand(10, h - 30), rand(30, 120), rand(14, 40));
    }
    for (let i = 0; i < 5000; i++) {         // grit
      const v = Math.random() < 0.5 ? rand(20, 50) : rand(110, 160);
      g.fillStyle = `rgba(${v},${v},${v + 8},${rand(0.15, 0.4)})`;
      g.fillRect(rand(0, w), rand(0, h), 1, 1);
    }
    g.strokeStyle = "rgba(20,18,24,0.6)"; g.lineWidth = 1;
    for (let i = 0; i < 18; i++) {           // cracks
      let x = rand(0, w), y = rand(15, h - 15);
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += rand(-12, 12); y += rand(-6, 6); g.lineTo(x, y); }
      g.stroke();
    }
    g.fillStyle = "rgba(232,230,224,0.85)";
    g.fillRect(0, 7, w, 4); g.fillRect(0, h - 11, w, 4);                       // edge lines
    for (let x = 0; x < w; x += 128) g.fillRect(x + 20, h / 2 - 3, 64, 6);     // dashed centre line
    g.fillStyle = "#48434f";                                                     // worn gaps in the paint
    for (let i = 0; i < 90; i++) g.fillRect(rand(0, w), Math.random() < 0.5 ? rand(5, 12) : rand(h - 13, h - 6), rand(3, 14), 3);
    const dust = g.createLinearGradient(0, 0, 0, h);                             // dusty edges
    dust.addColorStop(0, "rgba(140,120,90,0.45)"); dust.addColorStop(0.08, "rgba(140,120,90,0)");
    dust.addColorStop(0.92, "rgba(140,120,90,0)"); dust.addColorStop(1, "rgba(140,120,90,0.45)");
    g.fillStyle = dust; g.fillRect(0, 0, w, h);
  }, 18, 1);
}
// lime/mud plaster for village walls, with stains and a dirty band at the bottom
function plasterTexture(base, dark) {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(120,90,50,${rand(0.03, 0.1)})`; c.fillRect(rand(0, w), rand(0, h), rand(4, 30), rand(2, 14)); }
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,250,235,${rand(0.04, 0.12)})`; c.fillRect(rand(0, w), rand(0, h), rand(3, 16), rand(2, 8)); }
    for (let i = 0; i < 5; i++) {            // a few faint rain stains from the roof
      const x = rand(0, w), ww = rand(10, 30);
      const gr = c.createLinearGradient(0, 0, 0, h * 0.5);
      gr.addColorStop(0, "rgba(80,60,40,0.1)"); gr.addColorStop(1, "rgba(80,60,40,0)");
      c.fillStyle = gr; c.fillRect(x, 0, ww, h * 0.5);
    }
    c.strokeStyle = "rgba(70,50,30,0.35)"; c.lineWidth = 1;
    for (let i = 0; i < 6; i++) {            // hairline cracks
      let x = rand(0, w), y = rand(0, h);
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += rand(-8, 8); y += rand(4, 12); c.lineTo(x, y); }
      c.stroke();
    }
    const band = c.createLinearGradient(0, h * 0.72, 0, h);
    band.addColorStop(0, "rgba(0,0,0,0)"); band.addColorStop(0.3, dark + "55"); band.addColorStop(1, dark + "88");
    c.fillStyle = band; c.fillRect(0, h * 0.72, w, h * 0.28);
  }, 2, 1);
}
// rows of curved clay tiles (khaprail): each tile has a light top and a shadow under it
function tileTexture() {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = "#3a1c12"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = -11; x < w; x += 22) {
      const ox = x + ((y / 16) % 2) * 11;
      const l = rand(28, 40);
      const gr = c.createLinearGradient(ox, 0, ox + 21, 0);
      gr.addColorStop(0, `hsl(${rand(10, 20)}, 55%, ${l - 8}%)`);
      gr.addColorStop(0.45, `hsl(${rand(12, 22)}, 55%, ${l + 6}%)`);
      gr.addColorStop(1, `hsl(${rand(10, 20)}, 55%, ${l - 10}%)`);
      c.fillStyle = gr; c.fillRect(ox, y, 21, 14);
      c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(ox, y + 13, 21, 3);
      if (Math.random() < 0.12) { c.fillStyle = "rgba(70,90,50,0.35)"; c.fillRect(ox + 2, y + 2, rand(4, 12), rand(3, 8)); }   // moss
    }
  }, 3, 3);
}
// dark wooden planks (for gables)
function plankTexture() {
  return canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = "#4a3120"; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      c.fillStyle = `hsl(25, 35%, ${rand(16, 24)}%)`; c.fillRect(x, 0, 15, h);
      c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(x + 15, 0, 1, h);
    }
  }, 2, 1);
}
// piled straw: many thin strokes in yellows and browns, mostly running downwards
function strawTexture() {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = "#b8913f"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const x = rand(0, w), y = rand(0, h), len = rand(8, 26), a = Math.PI / 2 + rand(-0.5, 0.5);
      const v = rand(0, 1);
      c.strokeStyle = v < 0.5 ? `rgba(${rand(200, 235)},${rand(170, 200)},${rand(80, 110)},0.8)`
                    : v < 0.85 ? `rgba(${rand(150, 180)},${rand(115, 140)},${rand(50, 70)},0.8)` : "rgba(90,70,35,0.7)";
      c.lineWidth = rand(0.8, 2);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    }
  }, 3, 2);
}
function fieldTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    // rows of crops in different greens, with a few ploughed brown strips
    const greens = ["#4f8a3c", "#5d9a45", "#457d36", "#6aa14e", "#3e7232", "#7fae55"];
    let y = 0;
    while (y < h) {
      const bh = rand(14, 46);
      g.fillStyle = Math.random() < 0.13 ? "#9a7a45" : greens[Math.floor(rand(0, greens.length))];
      g.fillRect(0, y, w, bh);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = `rgba(0,0,0,${rand(0.02, 0.07)})`;
        g.fillRect(rand(0, w), y + rand(0, bh), rand(6, 30), 2);
      }
      y += bh;
    }
  }, 4, 1);
}




// the chapter being played right now (Chapter 0 when none of the later ones is running)
function curChap() {
  if (typeof Chapter5 !== "undefined" && Chapter5.active) return Chapter5;
  if (typeof Chapter4 !== "undefined" && Chapter4.active) return Chapter4;
  if (typeof Chapter3 !== "undefined" && Chapter3.active) return Chapter3;
  if (typeof Chapter2 !== "undefined" && Chapter2.active) return Chapter2;
  if (typeof Chapter1 !== "undefined" && Chapter1.active) return Chapter1;
  return Chapter0;
}
