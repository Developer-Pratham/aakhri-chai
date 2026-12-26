/* =========================================================
   AAKHRI CHAI - THE JEEP
   One jeep, used twice in the endings: the Sarpanch's white jeep
   (ending 2) and the police jeep (ending 3) - the same body, only
   the colours and a few extras change.
   It is hollow inside (seats, dashboard, steering wheel) so a film
   can be shot from inside it.
   Front = +x, ground at y = 0, middle at x = z = 0.
   Right-hand drive, like in India: the driver sits at +z.
   ========================================================= */
"use strict";

// o: { body, roof, trim, police: true, plate: "UP 65 ..." }
function makeJeep(o = {}) {
  const BODY = o.body ?? 0xeceae4, ROOF = o.roof ?? BODY;
  const j = new THREE.Group();
  const paint = mat(BODY, { roughness: 0.38, metalness: 0.25 });
  const roofPaint = ROOF === BODY ? paint : mat(ROOF, { roughness: 0.38, metalness: 0.25 });
  const black = mat(0x1a1a1a, { roughness: 0.7 });
  const rubber = mat(0x121212, { roughness: 0.95 });
  const chrome = mat(0xd8dade, { roughness: 0.22, metalness: 0.9 });
  const steel = mat(0x9a9ea4, { roughness: 0.4, metalness: 0.7 });
  const inside = mat(0x2a2622, { roughness: 0.9 });
  const seatMat = mat(0x3a2e26, { roughness: 0.85 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x2a3a42, roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const L = 3.9, W = 1.66, BELT = 1.08, ROOFY = 1.9, WR = 0.38, WX = 1.22;
  const add = (m, x, y, z) => { m.position.set(x, y, z); j.add(m); return m; };
  const ext = (shape, depth, bevel, material) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 });
    g.translate(0, 0, -depth / 2);
    return mesh(g, material);
  };

  // ---- the body's side outline: hood sloping down at the front, wheel arches cut out ----
  const side = new THREE.Shape();
  const arch = (cx, r) => side.absarc(cx, 0.4, r, 0, Math.PI, false);
  side.moveTo(-L / 2, 0.44);
  side.lineTo(-L / 2, BELT);
  side.lineTo(0.98, BELT);
  side.quadraticCurveTo(1.15, BELT, 1.3, 1.035);
  side.lineTo(L / 2 - 0.06, 0.98);
  side.quadraticCurveTo(L / 2, 0.97, L / 2, 0.88);
  side.lineTo(L / 2, 0.44);
  side.lineTo(WX + 0.5, 0.44);
  arch(WX, 0.5);                                      // front wheel arch (drawn right to left)
  side.lineTo(-WX + 0.5, 0.44);
  arch(-WX, 0.5);                                     // rear wheel arch
  side.lineTo(-L / 2, 0.44);
  // the two side panels (thin, so the inside stays open), and the solid nose (engine) in front of the windscreen
  [-1, 1].forEach((s) => { const p = ext(side, 0.07, 0.025, paint); p.position.z = s * (W / 2 - 0.035); j.add(p); });
  const nose = new THREE.Shape();
  nose.moveTo(0.92, 0.55); nose.lineTo(0.92, BELT); nose.quadraticCurveTo(1.15, BELT, 1.3, 1.035);
  nose.lineTo(L / 2 - 0.06, 0.98); nose.quadraticCurveTo(L / 2, 0.97, L / 2, 0.88); nose.lineTo(L / 2, 0.55); nose.lineTo(0.92, 0.55);
  j.add(ext(nose, W - 0.1, 0.03, paint));
  add(box(L - 0.1, 0.06, W - 0.06, inside), -0.05, 0.5, 0);                         // floor
  add(box(0.07, BELT - 0.46, W - 0.06, paint), -L / 2 + 0.035, (BELT + 0.46) / 2, 0); // the back door (lower half)
  // a dark line round each door, and chrome handles
  const lineMat = mat(0x2a2a2a, { roughness: 0.9 });
  [-1, 1].forEach((s) => {
    const z = s * (W / 2 + 0.03);          // (just outside the rounded edge of the side panel)
    [0.86, -0.12, -1.02].forEach((x) => { const l = box(0.012, 0.56, 0.01, lineMat); l.position.set(x, 0.79, z); j.add(l); });
    [0.45, -0.55].forEach((x) => { const h = box(0.16, 0.035, 0.03, chrome); h.position.set(x, 0.98, z + s * 0.012); j.add(h); });
    const step = box(1.8, 0.05, 0.16, black); step.position.set(-0.15, 0.4, s * (W / 2 + 0.06)); j.add(step);
  });

  // ---- the cabin: roof, pillars and glass (open inside) ----
  const CW = W - 0.12;
  const roof = new THREE.Shape();                    // a roof slab with rounded corners, seen from above
  const rr = 0.12, rx0 = -L / 2 + 0.04, rx1 = 0.28, rz = CW / 2;
  roof.moveTo(rx0 + rr, -rz); roof.lineTo(rx1 - rr, -rz); roof.quadraticCurveTo(rx1, -rz, rx1, -rz + rr);
  roof.lineTo(rx1, rz - rr); roof.quadraticCurveTo(rx1, rz, rx1 - rr, rz); roof.lineTo(rx0 + rr, rz);
  roof.quadraticCurveTo(rx0, rz, rx0, rz - rr); roof.lineTo(rx0, -rz + rr); roof.quadraticCurveTo(rx0, -rz, rx0 + rr, -rz);
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 });
  rg.rotateX(Math.PI / 2); rg.translate(0, ROOFY + 0.07, 0);
  j.add(mesh(rg, roofPaint));
  // windscreen: from the bonnet up to the roof, leaning back
  const wsB = new THREE.Vector3(0.95, BELT + 0.02, 0), wsT = new THREE.Vector3(0.3, ROOFY, 0);
  const wsLen = wsB.distanceTo(wsT), wsAng = Math.atan2(wsT.y - wsB.y, wsT.x - wsB.x);
  const wsBox = new THREE.Mesh(new THREE.BoxGeometry(wsLen, 0.012, CW - 0.06), glass);
  wsBox.position.copy(wsB).lerp(wsT, 0.5); wsBox.rotation.z = wsAng; j.add(wsBox);
  j.userData.windscreen = wsBox;
  const pillar = (a, b, z, t = 0.07) => {
    const len = a.distanceTo(b), m = box(t, len, t, roofPaint);
    m.position.copy(a).lerp(b, 0.5); m.position.z = z;
    m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    j.add(m); return m;
  };
  [-1, 1].forEach((s) => {
    const z = s * (CW / 2 - 0.02);
    pillar(new THREE.Vector3(0.95, BELT, 0), new THREE.Vector3(0.3, ROOFY, 0), z, 0.08);          // A pillar
    pillar(new THREE.Vector3(-0.12, BELT, 0), new THREE.Vector3(-0.12, ROOFY, 0), z, 0.09);        // B
    pillar(new THREE.Vector3(-1.02, BELT, 0), new THREE.Vector3(-1.02, ROOFY, 0), z, 0.07);        // C
    pillar(new THREE.Vector3(-L / 2 + 0.06, BELT, 0), new THREE.Vector3(-L / 2 + 0.06, ROOFY, 0), z, 0.12);   // D (back corner)
    // the side glass, in one piece behind the pillars
    const sg = new THREE.Shape();
    sg.moveTo(-L / 2 + 0.06, BELT); sg.lineTo(0.92, BELT); sg.lineTo(0.32, ROOFY - 0.02); sg.lineTo(-L / 2 + 0.06, ROOFY - 0.02); sg.lineTo(-L / 2 + 0.06, BELT);
    const g = new THREE.Mesh(new THREE.ShapeGeometry(sg), glass); g.position.z = z; j.add(g);
    // a mirror on a stalk by the A pillar
    const mir = box(0.05, 0.13, 0.2, black); mir.position.set(0.86, BELT + 0.17, s * (W / 2 + 0.13)); j.add(mir);
    const stalk = box(0.04, 0.03, 0.14, black); stalk.position.set(0.88, BELT + 0.1, s * (W / 2 + 0.05)); j.add(stalk);
    const mg = box(0.01, 0.1, 0.16, chrome); mg.position.set(0.83, BELT + 0.17, s * (W / 2 + 0.13)); j.add(mg);
  });
  // back window
  const bw = box(0.012, ROOFY - BELT - 0.06, CW - 0.16, glass); bw.position.set(-L / 2 + 0.02, (ROOFY + BELT) / 2, 0); j.add(bw);
  const bwTop = box(0.06, 0.06, CW, roofPaint); bwTop.position.set(-L / 2 + 0.05, ROOFY - 0.02, 0); j.add(bwTop);
  // the rubber strip under the windows
  [-1, 1].forEach((s) => { const b2 = box(2.95, 0.03, 0.02, black); b2.position.set(-0.5, BELT + 0.005, s * (W / 2 + 0.03)); j.add(b2); });

  // ---- wheels: tyre, steel rim, hub - and black arches over them ----
  const wheels = [];
  [[WX, 1], [WX, -1], [-WX, 1], [-WX, -1]].forEach(([x, s]) => {
    const w = new THREE.Group();
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(WR - 0.1, 0.11, 10, 22), rubber); w.add(tyre);
    const tread = cyl(WR - 0.02, WR - 0.02, 0.24, rubber, 22); tread.rotation.x = Math.PI / 2; w.add(tread);
    const rim = cyl(0.2, 0.2, 0.26, steel, 18); rim.rotation.x = Math.PI / 2; w.add(rim);
    const hub = cyl(0.07, 0.08, 0.28, chrome, 12); hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let k = 0; k < 6; k++) {                    // wheel nuts, so the turning can be seen
      const nut = cyl(0.018, 0.018, 0.29, chrome, 6); nut.rotation.x = Math.PI / 2;
      nut.position.set(Math.cos(k * Math.PI / 3) * 0.12, Math.sin(k * Math.PI / 3) * 0.12, 0); w.add(nut);
    }
    w.position.set(x, WR, s * (W / 2 - 0.08)); j.add(w); wheels.push(w);
    const flare = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 6, 16, Math.PI), black);
    flare.position.set(x, 0.4, s * (W / 2 + 0.02)); j.add(flare);
  });
  j.userData.wheels = wheels; j.userData.wheelR = WR;

  // ---- the front: grille, round lamps in chrome rings, bumper ----
  const FX = L / 2 + 0.005;
  add(box(0.04, 0.3, 0.9, black), FX, 0.74, 0);                                     // grille
  for (let k = -3; k <= 3; k++) add(box(0.03, 0.27, 0.025, chrome), FX + 0.02, 0.74, k * 0.12);
  add(box(0.035, 0.04, 0.96, chrome), FX + 0.015, 0.905, 0);
  j.userData.lamps = [];
  [-1, 1].forEach((s) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.025, 8, 20), chrome); ring.rotation.y = Math.PI / 2; ring.position.set(FX + 0.02, 0.76, s * 0.6); j.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshBasicMaterial({ color: 0xfff3c8 })); lens.rotation.y = Math.PI / 2; lens.position.set(FX + 0.025, 0.76, s * 0.6); j.add(lens);
    j.userData.lamps.push(lens);
    const ind = box(0.03, 0.06, 0.12, new THREE.MeshBasicMaterial({ color: 0xd08a20 })); ind.position.set(FX + 0.01, 0.6, s * 0.62); j.add(ind);
  });
  // a glow round the headlights (and the tail lights) at night: flat, facing out, so it only shows from in front (behind)
  const glowTex = canvasTexture(64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const flare = (color, size, x, y, z, ry) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); f.position.set(x, y, z); f.rotation.y = ry; f.visible = false; j.add(f); return f; };   // (fog: false - seen from far off in the dark)
  j.userData.flares = [flare(0xfff0c0, 1.1, FX + 0.06, 0.76, 0.6, Math.PI / 2), flare(0xfff0c0, 1.1, FX + 0.06, 0.76, -0.6, Math.PI / 2),
                       flare(0xff2a1a, 0.5, -L / 2 - 0.06, 0.85, W / 2 - 0.08, -Math.PI / 2), flare(0xff2a1a, 0.5, -L / 2 - 0.06, 0.85, -W / 2 + 0.08, -Math.PI / 2)];
  add(box(0.16, 0.2, W + 0.08, black), L / 2 + 0.06, 0.5, 0);                         // front bumper
  add(box(0.05, 0.05, W + 0.02, chrome), L / 2 + 0.15, 0.58, 0);
  const plateTex = (txt, bg = "#f4f1e6", fg = "#111") => canvasTexture(256, 64, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = fg; c.font = "bold 38px sans-serif"; c.textAlign = "center"; c.fillText(txt, w / 2, 46); });
  const plate = (x, ry, txt) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), new THREE.MeshStandardMaterial({ map: plateTex(txt), roughness: 0.6 })); p.position.set(x, 0.5, 0); p.rotation.y = ry; j.add(p); };
  plate(L / 2 + 0.145, Math.PI / 2, o.plate || "UP 65 S 4420");
  plate(-L / 2 - 0.125, -Math.PI / 2, o.plate || "UP 65 S 4420");
  // ---- the back: lamps, bumper, the spare wheel on the door ----
  [-1, 1].forEach((s) => {
    const tl = box(0.03, 0.22, 0.1, new THREE.MeshBasicMaterial({ color: 0x8a1010 })); tl.position.set(-L / 2 - 0.02, 0.85, s * (W / 2 - 0.08)); j.add(tl);
  });
  add(box(0.14, 0.18, W + 0.06, black), -L / 2 - 0.05, 0.5, 0);
  const spare = new THREE.Group();
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.1, 10, 20), rubber); st.rotation.y = Math.PI / 2; spare.add(st);
  const sc = cyl(0.29, 0.29, 0.2, o.police ? mat(0x1a1a1a) : paint, 20); sc.rotation.z = Math.PI / 2; spare.add(sc);
  spare.position.set(-L / 2 - 0.14, 1.12, 0.1); j.add(spare);

  // ---- inside: dashboard, steering wheel (right side), seats ----
  add(box(0.32, 0.22, W - 0.16, inside), 0.86, BELT - 0.05, 0);                       // dashboard
  const dash = box(0.03, 0.08, 0.32, new THREE.MeshBasicMaterial({ color: 0x3a3022 })); dash.position.set(0.7, BELT + 0.02, 0.38); j.add(dash);   // the dials (a faint glow)
  const wheelG = new THREE.Group();
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 24), black); wheelG.add(sw);
  const spoke = box(0.36, 0.03, 0.03, black); wheelG.add(spoke);
  const spoke2 = box(0.03, 0.18, 0.03, black); spoke2.position.y = -0.09; wheelG.add(spoke2);
  const col = cyl(0.03, 0.03, 0.4, black, 8); col.rotation.x = Math.PI / 2; col.position.z = -0.2; wheelG.add(col);
  wheelG.position.set(0.5, BELT + 0.1, 0.38); wheelG.rotation.y = Math.PI / 2; wheelG.rotateX(-0.45);
  j.add(wheelG); j.userData.steering = wheelG;
  const seat = (x, z, w2) => {
    const base = box(0.5, 0.14, w2, seatMat); base.position.set(x, 0.82, z); j.add(base);
    const back = box(0.12, 0.6, w2, seatMat); back.position.set(x - 0.26, 1.12, z); back.rotation.z = -0.12; j.add(back);
    const head = box(0.1, 0.18, w2 * 0.6, seatMat); head.position.set(x - 0.32, 1.5, z); j.add(head);
  };
  seat(-0.05, 0.38, 0.5); seat(-0.05, -0.38, 0.5);                                       // driver (right) and passenger
  seat(-1.25, 0, W - 0.3);                                                                // the back bench
  j.userData.driverSeat = new THREE.Vector3(-0.05, 0.89, 0.38);                           // (top of the driver's seat)

  // ---- extras ----
  if (o.police) {
    // the light bar on the roof: red and blue, flashing (see flashPolice)
    const bar = new THREE.Group();
    bar.add(box(0.36, 0.08, 1.12, black));
    const red = new THREE.MeshBasicMaterial({ color: 0xff2a2a }), blue = new THREE.MeshBasicMaterial({ color: 0x2a5aff });
    const lr = box(0.3, 0.13, 0.46, red); lr.position.set(0, 0.09, 0.28); bar.add(lr);
    const lb = box(0.3, 0.13, 0.46, blue); lb.position.set(0, 0.09, -0.28); bar.add(lb);
    // a soft glow around each lamp (flat sprites - no real light, so nothing costs more to draw)
    const glowTex = canvasTexture(64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const glow = (color, z) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(1.3, 1.3, 1); s.position.set(0, 0.12, z); bar.add(s); return s; };
    const gr = glow(0xff3030, 0.3), gb = glow(0x3060ff, -0.3);
    bar.position.set(-0.6, ROOFY + 0.18, 0); j.add(bar);
    j.userData.siren = { red, blue, gr, gb, redOn: new THREE.Color(0xff2a2a), redOff: new THREE.Color(0x3a0606), blueOn: new THREE.Color(0x2a5aff), blueOff: new THREE.Color(0x060a2a) };
    // POLICE on both front doors and on the bonnet
    const word = canvasTexture(512, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.font = "bold 92px sans-serif"; c.textAlign = "center"; c.fillText("POLICE", w / 2, 98); });
    const wm = new THREE.MeshBasicMaterial({ map: word, transparent: true, depthWrite: false });
    [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), wm); p.position.set(0.0, 0.78, s * (W / 2 + 0.034)); p.rotation.y = s > 0 ? 0 : Math.PI; j.add(p); });
    const hood = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), wm); hood.rotation.set(-Math.PI / 2, 0, Math.PI / 2); hood.position.set(1.55, 1.02, 0); hood.rotation.y = -0.06; j.add(hood);
    // a white stripe along each side
    [-1, 1].forEach((s) => { const sp = box(3.3, 0.06, 0.008, mat(0xf2f2ee)); sp.position.set(-0.1, 0.58, s * (W / 2 + 0.032)); j.add(sp); });
  } else {
    // the Sarpanch's jeep: roof rails, and the red name board over the grille
    [-1, 1].forEach((s) => { const r = cyl(0.025, 0.025, 2.0, chrome, 8); r.rotation.z = Math.PI / 2; r.position.set(-0.85, ROOFY + 0.12, s * (CW / 2 - 0.08)); j.add(r);
      [-1.75, 0.05].forEach((x) => { const f = box(0.05, 0.08, 0.05, chrome); f.position.set(x, ROOFY + 0.08, s * (CW / 2 - 0.08)); j.add(f); }); });
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.13), new THREE.MeshStandardMaterial({ map: canvasTexture(256, 56, (c, w, h) => { c.fillStyle = "#b01818"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe9a8"; c.font = "bold 34px sans-serif"; c.textAlign = "center"; c.fillText("SARPANCH", w / 2, 40); }), roughness: 0.5 }));
    nb.position.set(L / 2 + 0.152, 0.66, 0); nb.rotation.y = Math.PI / 2; j.add(nb);
  }
  return j;
}

// spin the wheels for a jeep that moved `dist` metres
function rollJeep(j, dist) {
  const w = j.userData.wheels; if (!w) return;
  const a = -dist / j.userData.wheelR;
  w.forEach((wh) => (wh.rotation.z += a));
}
// the police lights: red and blue, flash-flash in turns
function flashPolice(j, t) {
  const S = j.userData.siren; if (!S) return;
  const ph = (t * 6) % 8;                    // red, red, (dark), blue, blue, (dark)...
  const r = (ph < 1 || (ph >= 2 && ph < 3)), b = (ph >= 4 && ph < 5) || (ph >= 6 && ph < 7);
  S.red.color.copy(r ? S.redOn : S.redOff); S.blue.color.copy(b ? S.blueOn : S.blueOff);
  S.gr.visible = r; S.gb.visible = b;
}
