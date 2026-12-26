/* =========================================================
   AAKHRI CHAI - THE STALL AND MAKING CHAI
   Setting up Babuji's thela (take off the tarp, clean the dust,
   put out the things) and the chai-making game.

   Making chai, step by step (look at a thing and press E):
     doodh (milk) -> patti (tea leaves) -> cheeni (sugar, one
     spoon per press) -> chulha on (boil) -> kulhad (pour) -> serve
   The "pot" is a small set of numbers (how much milk, sugar,
   how long it boiled). The customer checks them at the end.
   ========================================================= */
"use strict";

const Chai = {
  ready: false,          // is the stall set up?
  inStall: false,        // is Raghu standing behind the thela?
  order: null,           // { who, count, sugar, kadak }
  pot: null,
  poured: 0,
  served: false,
  dust: 1,               // 1 = dusty, 0 = clean
  setupStep: 0,
  lampLit: false,
};

const MAX_SUGAR = 5;        // the most spoons of sugar one pot can take
const SUGAR_WORDS = [H("bina cheeni", "no sugar"), H("kam cheeni", "less sugar"), H("normal cheeni", "normal sugar"), H("zyada cheeni", "extra sugar")];

// --- textures for old, used things (drawn once in code) ---
// a painted tin: faded paint, rust, scratches, and a hand-painted paper label
function tinTexture(paint, label, sub, chalk) {
  return canvasTexture(256, 128, (c, w, h) => {
    c.fillStyle = paint; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${rand(0.02, 0.08)})`; c.fillRect(rand(0, w), rand(0, h), rand(2, 12), rand(1, 4)); }   // faded
    for (let i = 0; i < 40; i++) {                                                                                                     // rust
      const x = rand(0, w), y = Math.random() < 0.6 ? rand(h * 0.75, h) : rand(0, h);
      const g = c.createRadialGradient(x, y, 0, x, y, rand(4, 14));
      g.addColorStop(0, "rgba(120,60,20,0.75)"); g.addColorStop(1, "rgba(120,60,20,0)");
      c.fillStyle = g; c.fillRect(x - 15, y - 15, 30, 30);
    }
    for (let i = 0; i < 30; i++) { c.strokeStyle = "rgba(200,200,200,0.35)"; c.beginPath(); const x = rand(0, w), y = rand(0, h); c.moveTo(x, y); c.lineTo(x + rand(-12, 12), y + rand(-3, 3)); c.stroke(); }  // scratches
    c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6);       // rims
    // the label, in the middle (it faces the front)
    const lw = 104, lh = 60, lx = w / 2 - lw / 2, ly = h / 2 - lh / 2;
    if (!chalk) {
      c.fillStyle = "#e8dcb8"; c.fillRect(lx, ly, lw, lh);
      c.fillStyle = "rgba(120,90,50,0.25)"; for (let i = 0; i < 40; i++) c.fillRect(lx + rand(0, lw), ly + rand(0, lh), rand(2, 8), rand(1, 4));
      c.strokeStyle = "#7a2a1e"; c.lineWidth = 2; c.strokeRect(lx + 4, ly + 4, lw - 8, lh - 8);
    }
    c.fillStyle = chalk ? "rgba(245,245,240,0.9)" : "#2a1a12";
    c.textAlign = "center";
    c.font = `bold ${label.length > 7 ? 15 : 21}px serif`;
    c.fillText(label, w / 2, ly + 33);
    c.font = "italic 12px serif";
    c.fillText(sub, w / 2, ly + 52);
  });
}
function rustTexture(paint) {
  return canvasTexture(64, 64, (c, w, h) => {
    c.fillStyle = paint; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(110,55,20,${rand(0.3, 0.7)})`; c.beginPath(); c.arc(rand(0, w), rand(0, h), rand(2, 6), 0, 7); c.fill(); }
  });
}
// small random dents: push some points of the shape inwards
function dented(geo, amt) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const a = Math.atan2(z, x);
    const k = 1 - amt * (Math.max(0, Math.sin(a * 3 + y * 20)) * 2 + Math.max(0, Math.sin(a * 7 - 1)) );
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

(function () {
  const T = {   // labels and lines for the stall
    take: H("Dukaan sambhalo", "Take the stall"),
    tarp: H("Tirpaal hatao", "Take off the tarp"),
    clean: H("Saaf karo", "Clean it"),
    setup: H("Saaman lagao", "Set things out"),
    milk: H("Doodh daalo", "Pour milk"),
    patti: H("Patti daalo", "Add tea leaves"),
    sugar: H("Cheeni daalo", "Add sugar"),
    sugarFull: H("Bas, aur cheeni nahi", "That's enough sugar"),
    stoveOn: H("Chulha jalao", "Light the stove"),
    stoveOff: H("Chulha bujhao", "Turn off the stove"),
    pour: H("Kulhad mein daalo", "Pour into a kulhad"),
    serve: H("Chai do", "Serve the chai"),
    lamp: H("Lalten jalao", "Light the lantern"),
    lampTake: H("Lalten uthao", "Take the lantern"),
    closeUp: H("Saaman samet lo", "Pack everything up"),
  };
  Chai.T = T;

  /* ---------- building the things on the thela ---------- */
  Chai.build = function () {
    const g = World.thela;
    const items = new THREE.Group();
    items.visible = false;
    g.add(items);
    Chai.items = items;
    const steel = mat(0xc9cdd2, { metalness: 0.6, roughness: 0.35 });
    const dark = mat(0x202020, { metalness: 0.3 });
    const Y = 0.93;   // top of the cart

    // dust on the cart top: a see-through dusty layer that fades as you clean
    const dustTex = canvasTexture(128, 64, (c, w, h) => {
      c.fillStyle = "rgba(175,165,145,0.9)"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(${rand(70, 110)},${rand(70, 100)},${rand(40, 60)},0.8)`; c.save(); c.translate(rand(0, w), rand(0, h)); c.rotate(rand(0, 3)); c.fillRect(-4, -1.5, 8, 3); c.restore(); }   // dry leaves
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rand(120, 180)},${rand(105, 150)},${rand(80, 110)},${rand(0.2, 0.6)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 5), rand(1, 4)); }
      for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(60,50,40,0.35)"; c.beginPath(); c.arc(rand(0, w), rand(0, h), rand(4, 10), 0, 7); c.fill(); }   // old tea rings
    });
    const dust = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 0.78), new THREE.MeshStandardMaterial({ map: dustTex, transparent: true, opacity: 1, roughness: 1 }));
    dust.rotation.x = -Math.PI / 2; dust.position.y = Y + 0.012;
    dust.material.polygonOffset = true; dust.material.polygonOffsetFactor = -2;
    dust.raycast = () => {};      // you click through the dust onto the thela
    dust.visible = false;
    g.add(dust);
    Chai.dustMesh = dust;

    // ---- old, village-style things: a brass kerosene stove, a sooty aluminium patila,
    //      rusty painted tins with hand-painted labels, a dented milk can, kulhads in a basket
    const brass = mat(0xb5893a, { metalness: 0.55, roughness: 0.45 });

    // brass kerosene stove (three legs, round tank, three pan supports)
    const stove = new THREE.Group(); stove.position.set(-0.55, Y, 0.02); items.add(stove);
    const tank = mesh(new THREE.SphereGeometry(1, 18, 10), brass); tank.scale.set(0.12, 0.06, 0.12); tank.position.y = 0.075; stove.add(tank);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = cyl(0.008, 0.008, 0.08, dark, 5); leg.position.set(Math.cos(a) * 0.09, 0.03, Math.sin(a) * 0.09); leg.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); stove.add(leg);
      const arm = box(0.11, 0.012, 0.016, dark); arm.position.set(Math.cos(a) * 0.07, 0.165, Math.sin(a) * 0.07); arm.rotation.y = -a; stove.add(arm);
      const up = box(0.012, 0.05, 0.016, dark); up.position.set(Math.cos(a) * 0.12, 0.145, Math.sin(a) * 0.12); up.rotation.y = -a; stove.add(up);
    }
    const burner = cyl(0.035, 0.04, 0.05, dark, 10); burner.position.y = 0.14; stove.add(burner);
    const pump = cyl(0.012, 0.012, 0.06, brass, 6); pump.rotation.z = Math.PI / 2; pump.position.set(0.14, 0.08, 0); stove.add(pump);
    const knob = cyl(0.02, 0.02, 0.02, mat(0x6a1f1a), 8); knob.rotation.z = Math.PI / 2; knob.position.set(0.175, 0.08, 0); stove.add(knob);
    const flame = new THREE.Group(); flame.position.y = 0.16; stove.add(flame);
    const fm = new THREE.MeshBasicMaterial({ color: 0x4a8cff, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 10; i++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 5), fm);
      const a = (i / 10) * Math.PI * 2; f.position.set(Math.cos(a) * 0.045, 0.02, Math.sin(a) * 0.045); flame.add(f);
    }
    flame.visible = false;
    const flameLight = new THREE.PointLight(0x6aa0ff, 0, 1.5); World.scene.add(flameLight);    // (lives in the scene: see Chai.update)

    // the patila: aluminium, blackened with soot at the bottom, a bit dented
    const potTex = canvasTexture(64, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#c8ccd0"); g.addColorStop(0.45, "#a8acb0"); g.addColorStop(0.75, "#4a4a48"); g.addColorStop(1, "#141414");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(0,0,0,${rand(0.05, 0.25)})`; c.fillRect(rand(0, w), rand(h * 0.4, h), rand(1, 6), rand(1, 10)); }
      for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(rand(0, w), rand(0, h * 0.5), 1, rand(4, 20)); }
    });
    const pot = new THREE.Group(); pot.position.y = 0.17; stove.add(pot);
    const potGeo = dented(new THREE.CylinderGeometry(0.13, 0.115, 0.15, 22, 3, true), 0.006);
    const potM = mesh(potGeo, mat(0xffffff, { map: potTex, metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide })); potM.position.y = 0.075; pot.add(potM);
    const potRim = mesh(new THREE.TorusGeometry(0.13, 0.007, 5, 22), mat(0xc0c4c8, { metalness: 0.6 })); potRim.rotation.x = Math.PI / 2; potRim.position.y = 0.15; pot.add(potRim);
    const potB = cyl(0.115, 0.115, 0.01, mat(0x161616), 20); pot.add(potB);
    // a pair of old iron tongs (sandasi) to hold the hot patila
    const tong = box(0.2, 0.012, 0.02, dark); tong.position.set(0.22, 0.13, 0.04); tong.rotation.y = 0.3; pot.add(tong);
    const liquidMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.4 });
    const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.122, 20), liquidMat);
    liquid.rotation.x = -Math.PI / 2; liquid.visible = false; pot.add(liquid);
    const bubbles = new THREE.Group(); pot.add(bubbles);
    for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), liquidMat);
      b.position.set(rand(-0.08, 0.08), 0, rand(-0.08, 0.08)); b.userData.ph = rand(0, 6); bubbles.add(b);
    }
    bubbles.visible = false;
    // a steel tea strainer lying next to the stove
    const strainer = new THREE.Group();
    const sr = mesh(new THREE.TorusGeometry(0.035, 0.004, 4, 14), steel); sr.rotation.x = Math.PI / 2; strainer.add(sr);
    const sm = mesh(new THREE.CircleGeometry(0.034, 14), mat(0x7a7a7a, { side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); sm.rotation.x = -Math.PI / 2; strainer.add(sm);
    const sh = box(0.1, 0.006, 0.012, dark); sh.position.x = 0.08; strainer.add(sh);
    strainer.position.set(-0.32, Y + 0.006, -0.18); strainer.rotation.y = 0.6; items.add(strainer);
    Object.assign(Chai, { stove, flame, flameLight, potGroup: pot, liquid, liquidMat, bubbles });

    // rusty painted tins with a hand-painted label facing Raghu
    function tin(x, z, paint, label, sub, r = 0.075, h = 0.17) {
      const d = new THREE.Group(); d.position.set(x, Y, z); items.add(d);
      const body = mesh(dented(new THREE.CylinderGeometry(r, r, h, 20, 3, true), 0.004), mat(0xffffff, { map: tinTexture(paint, label, sub), roughness: 0.75, metalness: 0.2, side: THREE.DoubleSide }));
      body.position.y = h / 2; body.rotation.y = Math.PI; d.add(body);      // (label turned towards Raghu)
      const bottom = cyl(r, r, 0.006, mat(0x5a4a3a), 20); bottom.position.y = 0.003; d.add(bottom);
      const lid = cyl(r + 0.006, r + 0.006, 0.028, mat(0xffffff, { map: rustTexture(paint), metalness: 0.3 }), 20); lid.position.y = h + 0.012; lid.rotation.z = 0.04; d.add(lid);
      return d;
    }
    Chai.patti = tin(-0.16, 0.27, "#7a2a1e", "CHAI PATTI", "tea leaves");
    Chai.cheeni = tin(0.06, 0.27, "#2f5a6a", "CHEENI", "sugar");
    // an old dented aluminium milk can with a chalk label
    const milk = new THREE.Group(); milk.position.set(0.34, Y, 0.22); items.add(milk);
    const mc = mesh(dented(new THREE.CylinderGeometry(0.095, 0.105, 0.27, 20, 4, true), 0.007), mat(0xffffff, { map: tinTexture("#9a9ea2", "DOODH", "milk", true), metalness: 0.45, roughness: 0.5, side: THREE.DoubleSide }));
    mc.position.y = 0.135; mc.rotation.y = Math.PI; milk.add(mc);
    const mneck = cyl(0.055, 0.095, 0.06, mat(0x9a9ea2, { metalness: 0.5 }), 18); mneck.position.y = 0.3; milk.add(mneck);
    const mlid = cyl(0.06, 0.06, 0.03, mat(0x8a8e92, { metalness: 0.5 }), 18); mlid.position.y = 0.345; milk.add(mlid);
    const mh = mesh(new THREE.TorusGeometry(0.075, 0.007, 5, 14, Math.PI), dark); mh.position.y = 0.33; mh.rotation.y = Math.PI / 2; milk.add(mh);
    Chai.milkCan = milk;
    // clay kulhads in a woven bamboo basket
    const clay = mat(0xa0522d, { roughness: 1 });
    const kulhadGeo = new THREE.CylinderGeometry(0.035, 0.026, 0.075, 12, 1, true);
    Chai.kulhadGeo = kulhadGeo; Chai.clay = clay;
    const stack = new THREE.Group(); stack.position.set(0.68, Y, -0.04); items.add(stack);
    const weave = canvasTexture(128, 64, (c, w, h) => {
      c.fillStyle = "#8a6a38"; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
        c.fillStyle = ((x + y) / 8) % 2 ? "#b8955a" : "#9c7a42"; c.fillRect(x + 1, y + 1, 6, 6);
      }
    }, 3, 1);
    const basket = mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.13, 20, 1, true), mat(0xffffff, { map: weave, side: THREE.DoubleSide, roughness: 1 }));
    basket.position.y = 0.065; stack.add(basket);
    const brim = mesh(new THREE.TorusGeometry(0.16, 0.012, 5, 20), mat(0x7a5a2e)); brim.rotation.x = Math.PI / 2; brim.position.y = 0.13; stack.add(brim);
    const floor = cyl(0.12, 0.12, 0.01, mat(0x6a4a24), 16); floor.position.y = 0.005; stack.add(floor);
    [[0, 0, 0], [0.07, 0, 0.04], [-0.07, 0, 0.03], [0.02, 0, -0.07], [-0.04, 0, -0.06], [0.06, 0, -0.04], [0, 1, 0.02], [0.05, 1, -0.02], [-0.05, 1, 0]].forEach(([x, layer, z]) => {
      const c = mesh(kulhadGeo, mat(0xa0522d, { side: THREE.DoubleSide }));
      c.position.set(x, 0.045 + layer * 0.06, z); c.rotation.z = layer ? rand(-0.2, 0.2) : 0; stack.add(c);
    });
    Chai.stack = stack;
    // served kulhads appear here, at the front edge (customer side)
    Chai.servedGroup = new THREE.Group(); Chai.servedGroup.position.set(-0.05, Y, -0.2); items.add(Chai.servedGroup);
    // a bamboo pole with a hook for the lantern
    const pole = cyl(0.025, 0.03, 1.4, mat(0x9a7a4a), 8); pole.position.set(0.97, Y + 0.7, 0.33); items.add(pole);
    const hook = box(0.2, 0.02, 0.02, dark); hook.position.set(0.88, Y + 1.38, 0.33); items.add(hook);
    const lamp = makeLantern(); lamp.position.set(0.8, Y + 1.08, 0.33); items.add(lamp);
    const lampLight = new THREE.PointLight(0xffb25a, 0, 8, 2); World.scene.add(lampLight);
    Chai.lamp = lamp; Chai.lampLight = lampLight;
    // a wooden bench for customers, on the road side
    const benchG = new THREE.Group();
    const wood = mat(0xffffff, { map: woodTexture("#7a5634", "#4e321a", 2) });
    const seat = box(1.5, 0.06, 0.38, wood); seat.position.y = 0.44; benchG.add(seat);
    [-0.65, 0.65].forEach((x) => { const l = box(0.06, 0.44, 0.34, mat(0x3f2a18)); l.position.set(x, 0.22, 0); benchG.add(l); });
    benchG.position.set(STALL.x - 2.2, 0, STALL.z - 0.45); benchG.rotation.y = -0.45; benchG.visible = false;   // (clear of the electric pole)
    World.scene.add(benchG);
    Chai.custBench = benchG;

    // every part of the stall is usable with E; what it does depends on the moment
    const use = (fn, label) => (obj) => interact(obj, label, fn, { range: 2.4 });
    use(() => Chai.useStove(), () => Chai.label("stove"))(stove);
    use(() => Chai.usePatti(), () => Chai.label("patti"))(Chai.patti);
    use(() => Chai.useSugar(), () => Chai.label("sugar"))(Chai.cheeni);
    use(() => Chai.useMilk(), () => Chai.label("milk"))(milk);
    use(() => Chai.usePour(), () => Chai.label("pour"))(stack);
    use(() => Chai.useServe(), () => Chai.label("serve"))(Chai.servedGroup);
    use(() => Chai.useLamp(), () => Chai.label("lamp"))(lamp);
    lamp.userData.clickOnly = true;
    Chai.resetPot();
  };

  /* ---------- what E says when you look at each thing ---------- */
  Chai.label = function (what) {
    if (what === "lamp") return curChap().lampLabel();
    if (what === "dabba") return Chapter0.dabbaLabel();
    if (what === "coins") return curChap().coinsLabel ? curChap().coinsLabel() : null;
    if (!Chai.ready) return curChap().thelaLabel();
    if (!Chai.inStall) return T.take;
    if (!Chai.order) return null;
    const p = Chai.pot;
    const o = Chai.order;
    // the label at the crosshair also shows how far along you are (e.g. sugar 1/2)
    const plus = (t, extra) => H(L(t) + "   " + extra, L(t) + "   " + extra);
    switch (what) {
      case "milk": return p.milk ? null : T.milk;
      case "patti": return p.patti ? null : T.patti;
      case "sugar": return p.sugar >= MAX_SUGAR ? T.sugarFull : plus(T.sugar, `${p.sugar}/${o.sugar}`);
      case "stove": return p.stove ? plus(T.stoveOff, (p.boil >= 1 ? "✓ " : "") + Math.min(100, Math.round(p.boil * 100)) + "%") : T.stoveOn;
      case "pour": return Chai.poured < o.count ? plus(T.pour, `${Chai.poured}/${o.count}`) : null;
      case "serve": return Chai.poured >= Chai.order.count && !Chai.served ? T.serve : null;
    }
    return null;
  };

  /* ---------- the pot ---------- */
  Chai.resetPot = function () {
    Chai.pot = { milk: 0, patti: false, sugar: 0, stove: false, boil: 0, spilled: false };
    Chai.poured = 0; Chai.served = false;
    if (Chai.liquid) { Chai.liquid.visible = false; Chai.bubbles.visible = false; Chai.flame.visible = false; Chai.flameLight.intensity = 0; }
    Sound.boil(false);
  };
  function guard() {
    if (!Chai.ready) { curChap().onThela(); return false; }
    if (!Chai.inStall) { Chai.enterStall(); return false; }
    if (!Chai.order) { Game.think([H("Abhi koi grahak nahi hai.", "No customer yet.")]); return false; }
    return true;
  }
  Chai.useMilk = function () {
    if (!guard()) return;
    if (Chai.pot.milk) return;
    Chai.pot.milk = 1;
    Chai.liquid.visible = true; Chai.liquid.position.y = 0.09;
    Sound.pour(); Chai.refresh();
  };
  Chai.usePatti = function () {
    if (!guard()) return;
    if (!Chai.pot.milk) { Game.think([H("Pehle doodh.", "Milk first.")]); return; }
    if (Chai.pot.patti) return;
    Chai.pot.patti = true; Sound.leaves(); Chai.refresh();
  };
  Chai.useSugar = function () {
    if (!guard()) return;
    if (!Chai.pot.milk) { Game.think([H("Pehle doodh.", "Milk first.")]); return; }
    if (Chai.pot.sugar >= MAX_SUGAR) return;                 // (the label already says: that's enough)
    Chai.pot.sugar++; Sound.sprinkle(); Chai.refresh();
  };
  Chai.useStove = function () {
    if (!guard()) return;
    const p = Chai.pot;
    p.stove = !p.stove;
    Chai.flame.visible = p.stove;
    Chai.flameLight.intensity = p.stove ? 0.8 : 0;
    Sound.stove(p.stove);
    Sound.boil(p.stove && p.milk > 0);
    Chai.refresh();
  };
  Chai.usePour = function () {
    if (!guard()) return;
    const p = Chai.pot;
    if (!p.milk) { Game.think([H("Patila khaali hai.", "The pot is empty.")]); return; }
    if (p.boil < 1) { Game.think([H("Abhi ubaal nahi aaya.", "It hasn't boiled yet.")]); return; }
    if (Chai.poured >= Chai.order.count) return;
    if (p.stove) Chai.useStove();
    Chai.poured++;
    const k = new THREE.Group();
    const cup = mesh(Chai.kulhadGeo, mat(0xa0522d, { side: THREE.DoubleSide })); cup.position.y = 0.038; k.add(cup);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.031, 12), new THREE.MeshStandardMaterial({ color: Chai.liquidMat.color.clone() }));
    tea.rotation.x = -Math.PI / 2; tea.position.y = 0.068; k.add(tea);
    k.position.x = (Chai.poured - 1) * 0.1;
    Chai.servedGroup.add(k);
    Sound.pour();
    if (Chai.poured >= Chai.order.count) { Chai.liquid.visible = false; Chai.bubbles.visible = false; }
    Chai.refresh();
  };
  Chai.useServe = function () {
    if (!guard()) return;
    if (Chai.poured < Chai.order.count || Chai.served) return;
    Chai.served = true;
    const p = Chai.pot, o = Chai.order;
    const result = {
      sugarOk: p.sugar === o.sugar,
      kadakOk: !o.kadak || p.boil >= 1.35,
      burnt: p.boil > 2.4,
    };
    result.good = result.sugarOk && result.kadakOk && !result.burnt;
    while (Chai.servedGroup.children.length) Chai.servedGroup.remove(Chai.servedGroup.children[0]);
    $("order").classList.remove("show");
    const done = Chai.order.onServed;
    Chai.order = null;
    Chai.resetPot();
    done(result);
  };

  /* ---------- an order ---------- */
  Chai.startOrder = function (o) {
    Chai.order = o;
    Chai.resetPot();
    Chai.refresh();
    $("order").classList.add("show");
  };
  // the little card at the top-right: who ordered what, and what's done
  Chai.refresh = function () {
    const o = Chai.order;
    if (!o) return;
    const p = Chai.pot;
    const row = (ok, text) => `<li class="${ok ? "ok" : ""}"><i>${ok ? "✓" : ""}</i>${L(text)}</li>`;
    $("order").innerHTML =
      `<div class="who">${L(o.name)}</div>` +
      `<div class="what">${o.count} chai · ${L(SUGAR_WORDS[o.sugar])}${o.kadak ? " · " + L(H("kadak", "strong")) : ""}</div>` +
      `<ul>` +
      row(p.milk, H("Doodh", "Milk")) +
      row(p.patti, H("Patti", "Tea leaves")) +
      row(p.sugar === o.sugar, H(`Cheeni ${p.sugar}/${o.sugar} `, `Sugar ${p.sugar}/${o.sugar} `)) +
      row(p.boil >= 1, o.kadak ? H("Achhe se ubaalo (kadak)", "Boil it well (strong)") : H("Ubaalo", "Boil")) +
      row(Chai.poured >= o.count, H(`Kulhad ${Chai.poured}/${o.count}`, `Kulhad ${Chai.poured}/${o.count}`)) +
      row(Chai.served, H("Chai do", "Serve")) +
      `</ul>`;
  };

  /* ---------- standing behind the thela ---------- */
  Chai.enterStall = function () {
    if (!Chai.ready) return;
    Chai.inStall = true;
    Player.enterStall(STALL.x, STALL.z + 0.95, 0);
    curChap().onEnterStall();
  };
  Chai.leaveStall = function () {
    Chai.inStall = false;
    Player.leaveStall();
  };

  /* ---------- the lantern on the pole ---------- */
  Chai.useLamp = function () { curChap().onLamp(); };
  Chai.lightLamp = function (on) {
    Chai.lampLit = on;
    Chai.lamp.userData.flame.visible = on;
    Chai.lampLight.intensity = on ? 1.4 : 0;
  };

  /* ---------- every frame: boiling ---------- */
  let bt = 0;
  Chai.update = function (dt, time) {
    if (!Chai.pot || !Chai.liquid) return;
    // the stove flame light and the lantern light follow their objects (they stay in the scene, see build)
    Chai.flameLight.position.copy(Chai.stove.localToWorld(new THREE.Vector3(0, 0.2, 0)));
    Chai.lampLight.position.copy(Chai.lamp.localToWorld(new THREE.Vector3(0, 0.12, 0)));
    // the closer she is, the more the lanterns shiver (so you know she's near before you see her)
    const gh = NPC.list.find((n) => n.name === "savitri_ghost" && !n.calm);
    let gk = 0;
    if (gh) {
      const at = Chai.lampLit ? Chai.lampLight.position : Player.pos;
      gk = Math.max(0, 1 - gh.p.root.position.distanceTo(at) / 10);
    }
    Chai.ghostK = gk;
    if (Chai.lampLit && Chai.flicker <= 0) {
      if (gk > 0.01) Chai.lampLight.intensity = 1.4 * (Math.random() < 0.2 * gk ? 0.25 : 1 - 0.35 * gk * Math.random());
      else if (Chai._gk > 0.01) Chai.lampLight.intensity = 1.4;
    }
    Chai._gk = gk;
    // a flickering lantern (something is near...)
    if (Chai.flicker > 0) {
      Chai.flicker -= dt;
      if (Chai.lampLit) Chai.lampLight.intensity = Chai.flicker > 0 ? 1.4 * (Math.random() < 0.3 ? 0.15 : 0.6 + Math.random() * 0.5) : 1.4;
    }
    if (Chai.lampOver != null) Chai.lampLight.intensity = Chai.lampOver;      // (a scene is driving the lantern itself)
    const p = Chai.pot;
    if (p.stove && p.milk) {
      p.boil += dt / 6;                      // about 6 seconds to come to a boil
      Sound.boil(true);
    }
    // colour: white milk -> light brown with tea -> darker the longer it boils
    const tea = p.patti ? Math.min(1, 0.45 + p.boil * 0.3) : 0;
    Chai.liquidMat.color.setRGB(0.96 - tea * 0.45, 0.93 - tea * 0.6, 0.88 - tea * 0.72).convertSRGBToLinear();
    // rising level and bubbles when boiling
    const b = Math.min(1, p.boil);
    Chai.liquid.position.y = 0.09 + (p.stove ? b * 0.035 + Math.sin(time * 9) * 0.002 : 0);
    Chai.bubbles.visible = p.stove && p.boil > 0.5 && Chai.liquid.visible;
    if (Chai.bubbles.visible) Chai.bubbles.children.forEach((s) => {
      const k = (time * 2 + s.userData.ph) % 1;
      s.position.y = Chai.liquid.position.y + k * 0.01; s.scale.setScalar(0.4 + k);
    });
    // the moment it boils, tick the card; if it boils too long, it spills a bit
    if (p.boil >= 1 && !p.boiledTick) { p.boiledTick = true; Chai.refresh(); Sound.clink(0.2); }
    if (p.boil > 2.4 && !p.spilled) { p.spilled = true; Game.think([H("Arre! Ubal ke gir gayi...", "Oh no! It's boiling over...")]); }
    bt += dt;
    if (p.stove && bt > 0.25) { bt = 0; Chai.steam(); }
  };
  // steam puffs from the pot
  const puffs = [];
  Chai.steam = function () {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: World.steamTex, transparent: true, opacity: 0.16, depthWrite: false }));
    const wp = Chai.potGroup.getWorldPosition(new THREE.Vector3());
    s.position.set(wp.x + rand(-0.05, 0.05), wp.y + 0.15, wp.z + rand(-0.05, 0.05));
    s.scale.setScalar(0.06);
    World.scene.add(s);
    puffs.push({ s, t: 0 });
  };
  Chai.updateSteam = function (dt) {
    for (let i = puffs.length - 1; i >= 0; i--) {
      const q = puffs[i]; q.t += dt;
      q.s.position.y += dt * 0.25; q.s.position.x += Math.sin(q.t * 3) * dt * 0.03; q.s.scale.setScalar(0.05 + q.t * 0.08);
      q.s.material.opacity = Math.max(0, 0.12 * (1 - q.t / 1.6)) * ((World.time || 0) > 1.04 ? 0.3 : 1);   // (faint in the dark)
      if (q.t > 1.6) { World.scene.remove(q.s); q.s.material.dispose(); puffs.splice(i, 1); }
    }
  };
})();
