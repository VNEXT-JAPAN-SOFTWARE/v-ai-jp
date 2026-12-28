/* Hero: một mặt bàn, một câu chuyện. Một hồ sơ đi một vòng quanh VNEXT AI và lần lượt được bốn sản phẩm xử lý:
   V-Brain tìm đoạn trả lời trong tài liệu → V-Kaimei biến mã cũ thành sơ đồ → Zumen-Agent dựng cây cầu từ bản vẽ
   → V-Protect quét, bắt dòng nguy hiểm. Mọi vật thể là hình khối Three.js; nhịp do một timeline GSAP duy nhất giữ.
   Bundle ra assets/hero3d.js, xem README. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";

const box = document.getElementById("flow"), cv = document.getElementById("hero-canvas"), still = document.getElementById("still");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const C = { white: 0xffffff, paper: 0xfdfbf6, line: 0xc9ced8, ink: 0x1b2233, gold: 0xf79a1c, brain: 0x1b55c4, brainL: 0x8fb2f2, kaimei: 0xd9660f, kaimeiL: 0xf3b98a, zumen: 0x16805a, zumenD: 0x0f5a40, zumenL: 0x9fd9c0, protect: 0x6b4fc8, protectD: 0x2c2350, protectL: 0xc3b5f3, red: 0xe5412d, ok: 0x1fa871 };

function make() {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(6, 1, 60, 180), root = new THREE.Group(); scene.add(root);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .43;
  const sun = new THREE.DirectionalLight(0xfff4e8, 1.7); sun.position.set(-6, 13, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.normalBias = .03; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 30 }); scene.add(sun);

  const mats = {}, M = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: c, roughness: .62, ...o })); };
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o });
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const rb = (p, w, h, d, m, x, y, z, r = .05) => add(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), typeof m === "number" ? M(m) : m, x, y, z);
  const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  /* Thanh chữ: gốc ở mép trái để "gõ" ra được */
  const strip = (p, x, y, z, w, m, h = .075, d = .03) => { const g = group(p, x, y, z); rb(g, w, h, d, m, w / 2, 0, 0, .02); return g; };
  const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
  const ext = (s, d, b = .02) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 32 });
  const rrect = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const flat = (p, g, m, y) => { const o = add(p, g, typeof m === "number" ? M(m) : m, 0, y, 0); o.rotation.x = -Math.PI / 2; return o; };

  /* ---- Mặt bàn, đường ray, lõi ---- */
  const TR = 2.3;
  flat(root, ext(rrect(11.2, 7.9, 2.5), .26, .05), 0xdfe6f3, -.36);
  const ringS = new THREE.Shape(); ringS.absarc(0, 0, TR + .56, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absarc(0, 0, TR - .56, 0, Math.PI * 2, true); ringS.holes.push(hole);
  flat(root, ext(ringS, .02, .015), 0xc3cfe6, -.045);
  const core = group(root); rb(core, 2.1, .62, 1.7, 0xffffff, 0, .3, 0, .16);
  const gem = group(core, 0, .72, 0);
  const wires = {};
  const POS = { brain: [-3.55, -2.35], kaimei: [3.45, -2.35], zumen: [3.45, 2.2], protect: [-3.55, 2.2] };
  Object.entries(POS).forEach(([k, [x, z]]) => {
    const a = Math.atan2(z, x), L = 2.5, w = group(root, Math.cos(a) * 1.0, -.005, Math.sin(a) * 1.0); w.rotation.y = -a;
    rb(w, L, .035, .07, 0xb9c4d8, L / 2, 0, 0, .015); const g = group(w); const m = rb(g, L, .05, .085, own(C.gold, { emissive: C.gold, emissiveIntensity: .45 }), L / 2, .005, 0, .02); m.castShadow = false; wires[k] = g;
  });

  /* ---- V-Brain: hồ sơ xếp chồng, trang được rút lên, đoạn được tô, bong bóng trả lời ---- */
  const B = group(root, ...[POS.brain[0], 0, POS.brain[1]]), b = {};
  for (let i = 0; i < 4; i++) { rb(B, 1.75, .17, 1.15, i % 2 ? C.brainL : C.brain, -.35, .09 + i * .2, -.25, .04); rb(B, 1.66, .13, 1.1, C.paper, -.31, .09 + i * .2, -.21, .02); }
  for (let i = 0; i < 4; i++) { rb(B, .27, 1.25, .95, i % 2 ? C.brainL : C.brain, -1.62 + 0 * i, .62, -.25, .05).position.x = 1.0 + i * .31; rb(B, .15, .3, .02, C.white, 1.0 + i * .31, .82, .235, .01); }
  b.page = group(B, -.35, .82, -.2); rb(b.page, 1.36, 1.5, .05, C.paper, 0, .75, 0, .03);
  [1.28, 1.12, .52, .36, .2].forEach((y, i) => strip(b.page, -.52, y, .04, [1.04, .82, .98, 1.04, .6][i], C.line));
  b.m1 = strip(b.page, -.52, .9, .05, 1.04, own(C.gold), .13); b.m2 = strip(b.page, -.52, .72, .05, .8, own(C.gold), .13);
  b.say = group(B, .62, 1.85, .22);                                       // gốc ở đuôi bong bóng
  { const s = rrect(1.5, .92, .24), m = add(b.say, ext(s, .1, .025), M(C.brain), .62, .72, 0); add(b.say, ext(shape([[-.02, 0], [.26, .34], [.62, .34]]), .1, .02), M(C.brain)); m.castShadow = true; }
  b.l1 = strip(b.say, .08, .94, .15, 1.08, own(C.gold), .11); b.l2 = strip(b.say, .08, .72, .15, .92, C.white, .09); b.l3 = strip(b.say, .08, .52, .15, .64, C.white, .09);

  /* ---- V-Kaimei: máy đời cũ, mã trên màn hình, bảng sơ đồ ---- */
  const K = group(root, POS.kaimei[0], 0, POS.kaimei[1]), k = { code: [], n: [], c: [] };
  rb(K, 1.75, .3, 1.35, C.kaimei, -.85, .15, -.25, .08); rb(K, 1.7, 1.36, 1.05, C.kaimei, -.85, 1.05, -.2, .14); rb(K, 1.25, 1.0, .5, 0xb9530a, -.85, 1.05, -.85, .14);
  rb(K, 1.44, 1.1, .06, 0xf8d9bd, -.85, 1.1, .32, .12); rb(K, 1.24, .9, .05, 0x2a1a12, -.85, 1.1, .35, .1);
  [[0, .8], [.12, .62], [.12, .88], [.24, .5], [.12, .74], [0, .56]].forEach(([x, w], i) => k.code.push(strip(K, -1.38 + x, 1.44 - i * .135, .385, w, own(0xffd9a8, { emissive: 0xffb45e, emissiveIntensity: .35 }), .06, .02)));
  rb(K, 1.55, .1, .5, 0xf8d9bd, -.85, .06, .85, .04); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) rb(K, .125, .06, .11, r === 2 && i > 2 && i < 6 ? C.kaimei : C.white, -1.45 + i * .15, .13, .71 + r * .14, .02);
  k.board = group(K, 1.05, 0, -.35); rb(k.board, 1.65, 2.05, .07, C.paper, 0, 1.08, 0, .05); rb(k.board, 1.0, .08, .55, C.kaimei, 0, .04, 0, .03);
  { const n = own(C.gold), at = (w, h, x, y, dia) => { const g = group(k.board, x, y, .08); const m = rb(g, w, h, .13, n, 0, 0, 0, .035); if (dia) m.rotation.z = Math.PI / 4; k.n.push(g); }, ln = (x1, y1, x2, y2) => { const g = group(k.board, x1, y1, .05), L = Math.hypot(x2 - x1, y2 - y1); g.rotation.z = Math.atan2(y2 - y1, x2 - x1); rb(g, L, .035, .03, C.kaimei, L / 2, 0, 0, .01); k.c.push(g); };
    at(.62, .26, 0, 1.82); ln(0, 1.68, 0, 1.52); at(.3, .3, 0, 1.3, 1); ln(-.21, 1.3, -.48, 1.3); ln(.21, 1.3, .48, 1.3); ln(-.48, 1.3, -.48, .97); ln(.48, 1.3, .48, .97); at(.54, .26, -.46, .84); at(.54, .26, .46, .84); ln(-.46, .7, -.46, .54); ln(.46, .7, .46, .54); ln(-.46, .54, .46, .54); at(.62, .26, 0, .36); }

  /* ---- Zumen-Agent: bản vẽ nằm trên bàn, hình chiếu đứng của cầu bật dậy thành cầu thật ---- */
  const Z = group(root, POS.zumen[0], 0, POS.zumen[1]), z = {};
  rb(Z, 3.3, .07, 2.1, C.zumenD, 0, .035, .1, .03); rb(Z, 3.44, .04, 2.24, C.white, 0, .01, .1, .02);
  { const g = []; for (let x = -1.5; x <= 1.51; x += .25) g.push(x, .075, -.88, x, .075, 1.08); for (let q = -.85; q <= 1.1; q += .24) g.push(-1.58, .075, q, 1.58, .075, q); const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(g, 3)), new THREE.LineBasicMaterial({ color: 0x3f8f72 })); Z.add(l); }
  { const d = group(Z, 0, .08, .86), w = M(0xe9fff6); rb(d, 2.7, .015, .02, w, 0, 0, 0, .005); [-1.35, 1.35].forEach(x => { rb(d, .02, .015, .2, w, x, 0, 0, .005); const t = flat(d, new THREE.ShapeGeometry(shape([[0, 0], [.13, .05], [.13, -.05]])), 0xe9fff6, .01); t.position.x = x; if (x > 0) t.rotation.z = Math.PI; }); }
  z.bridge = group(Z, 0, .08, .42);
  { const W = M(C.white), L = M(C.zumenL), y0 = .42, rise = .98, half = 1.32, Y = x => y0 + rise * (1 - (x / half) ** 2);
    rb(z.bridge, 3.0, .09, .62, W, 0, y0, 0, .03); rb(z.bridge, 3.0, .05, .66, M(C.zumen), 0, y0 - .07, 0, .02);
    [-.27, .27].forEach(s => {
      const cu = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const x = -half + 2 * half * i / 24; return new THREE.Vector3(x, Y(x), s); })); add(z.bridge, new THREE.TubeGeometry(cu, 60, .052, 10), W);
      for (let i = -4; i <= 4; i++) { const x = i * .26, h = Y(x) - y0; add(z.bridge, new THREE.CylinderGeometry(.014, .014, h, 6), L, x, y0 + h / 2, s); }
      rb(z.bridge, 3.0, .03, .03, L, 0, y0 + .15, s * 1.1, .01);
    });
    for (let i = -2; i <= 2; i++) { const x = i * .3; rb(z.bridge, .05, .04, .54, W, x, Y(x), 0, .015); }
    [-1.18, 1.18].forEach(x => { rb(z.bridge, .2, .4, .56, 0xdfe6ea, x, .2, 0, .03); rb(z.bridge, .36, .07, .7, 0xcfd8dd, x, .035, 0, .02); });
    const cu = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = .06 + .78 * i / 12; return new THREE.Vector3(x, Y(x), .27); })); z.fix = add(z.bridge, new THREE.TubeGeometry(cu, 30, .078, 12), own(C.gold));
  }
  z.cur = group(Z, .9, 1.5, .85); add(z.cur, ext(shape([[0, 0], [0, -.46], [.11, -.36], [.19, -.53], [.27, -.49], [.19, -.33], [.33, -.32]]), .05, .015), M(C.ink));

  /* ---- V-Protect: cửa sổ mã, thanh quét, dòng nguy hiểm, khiên ---- */
  const V = group(root, POS.protect[0], 0, POS.protect[1]), v = { rows: [] };
  const win = group(V, -.1, .12, .1); win.rotation.x = -.42;
  rb(win, 2.6, 1.62, .1, C.protect, 0, .81, 0, .09); rb(win, 2.42, 1.26, .05, C.protectD, 0, .72, .045, .05); [-1.1, -.95, -.8].forEach(x => { const o = add(win, new THREE.CylinderGeometry(.045, .045, .03, 20), M(C.white), x, 1.49, .06); o.rotation.x = Math.PI / 2; });
  [[0, 1.3], [.16, .9], [.16, 1.5], [.16, 1.72], [.32, .8], [0, 1.1]].forEach(([x, w], i) => v.rows.push(strip(win, -1.05 + x, 1.2 - i * .185, .08, w, i === 3 ? own(C.protectL) : C.protectL, .085)));
  v.scan = group(win, 0, 1.36, .16); rb(v.scan, 2.8, .05, .09, own(C.gold, { emissive: C.gold, emissiveIntensity: .7 }), 0, 0, 0, .02);
  [-1.42, 1.42].forEach(x => rb(win, .09, 1.6, .14, C.protectL, x, .8, .12, .04));
  v.warn = group(win, 1.02, .66, .13); add(v.warn, ext(shape([[-.2, -.15], [.2, -.15], [0, .2]]), .07, .03), own(C.red), 0, 0, 0); rb(v.warn, .04, .14, .03, C.white, 0, .02, .11, .01); rb(v.warn, .04, .04, .03, C.white, 0, -.1, .11, .01);
  v.shield = group(V, 1.42, .06, 1.02);
  { const s = new THREE.Shape(); s.moveTo(0, 1.0); s.quadraticCurveTo(.2, .88, .42, .86); s.quadraticCurveTo(.46, .28, 0, 0); s.quadraticCurveTo(-.46, .28, -.42, .86); s.quadraticCurveTo(-.2, .88, 0, 1.0); add(v.shield, ext(s, .14, .04), M(C.protect)); const t = own(C.white); const a = rb(v.shield, .24, .075, .05, t, -.11, .45, .2, .02), c = rb(v.shield, .42, .075, .05, t, .08, .54, .2, .02); a.rotation.z = -.8; c.rotation.z = .9; }

  /* ---- Tờ hồ sơ đi vòng ---- */
  const card = group(root, 0, .1, 0), cd = {}; rb(card, 1.12, .06, .82, C.white, 0, 0, 0, .03); rb(card, 1.16, .03, .86, C.gold, 0, -.03, 0, .015);
  const lay = (x, z2, w, m, d = .07) => { const g = group(card, x, .045, z2); rb(g, w, .035, d, m, w / 2, 0, 0, .012); return g; };
  cd.base = [lay(-.42, -.26, .5, C.line), lay(-.42, -.12, .36, C.line)];
  cd.t = [lay(-.42, .06, .4, own(C.brain)), lay(-.42, .2, .28, own(C.brain))];
  cd.f = group(card, .22, .05, -.2); rb(cd.f, .2, .07, .12, C.kaimei, 0, .02, 0, .02); rb(cd.f, .2, .07, .12, C.kaimei, .24, .02, 0, .02); rb(cd.f, .1, .03, .03, C.kaimei, .12, .01, 0, .01);
  cd.g = group(card, .33, .045, .1); { const cu = new THREE.CatmullRomCurve3([[-.2, 0], [-.12, .13], [0, .18], [.12, .13], [.2, 0]].map(([x, y]) => new THREE.Vector3(x, y, 0))); add(cd.g, new THREE.TubeGeometry(cu, 24, .022, 8), M(C.zumen)); rb(cd.g, .46, .03, .1, C.zumen, 0, .02, 0, .01); }
  cd.k = group(card, .02, .05, .27); { const s = add(cd.k, new THREE.CylinderGeometry(.095, .095, .05, 28), M(C.protect), 0, .015, 0); s.castShadow = true; }

  /* ---- Logo VNEXT: đúng ảnh logo gốc, xếp lớp để có độ dày ---- */
  const mark = new Image(); mark.onload = () => {
    const c = document.createElement("canvas"), W = 1000, H = 1056; c.width = W; c.height = H; c.getContext("2d").drawImage(mark, 0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.PlaneGeometry(1.5 * W / H, 1.5), n = 16;
    for (let i = 0; i <= n; i++) { const top = i === n, m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: top, alphaTest: top ? .02 : .6, color: top ? 0xffffff : 0xd9730f })); m.position.set(0, .78, (i - n) * .011 + .08); m.castShadow = i === 0; gem.add(m); }
    paint();
  }; mark.src = "assets/vnext/vnext-mark.svg";
  const label = () => { const c = document.createElement("canvas"); c.width = 1024; c.height = 220; const g = c.getContext("2d"); g.fillStyle = "#14171f"; g.font = "700 176px Barlow, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("VNEXT AI", 512, 118); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.76, .378), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, .3, .856); core.add(m); paint(); };
  (document.fonts?.load ? document.fonts.load("700 100px Barlow").then(label, label) : label());

  function size() {
    const r = cv.getBoundingClientRect(); if (!r.width) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(r.width, r.height, false);
    cam.aspect = r.width / r.height; const D = 110, el = .64; cam.position.set(0, Math.sin(el) * D, Math.cos(el) * D); cam.lookAt(0, .62, 0);
    cam.fov = 2 * Math.atan(Math.max(5.9 / cam.aspect, 3.9) / D) * 180 / Math.PI; cam.updateProjectionMatrix(); paint();
  }
  function paint() { renderer.render(scene, cam); }
  return { root, gem, card, cd, wires, b, k, z, v, B, K, Z, V, TR, size, paint };
}

let S; try { S = make(); } catch (e) { document.documentElement.classList.add("flat"); }
if (S) {
  document.documentElement.classList.add("gl");
  const { root, gem, card, cd, wires, b, k, z, v, TR, size, paint } = S;
  const rooms = [...box.querySelectorAll(".room")], mark = n => { box.classList.toggle("live", !!n); rooms.forEach(r => r.classList.toggle("on", r.dataset.c === n)); };
  /* Hồ sơ trượt trên ray theo góc; bốn trạm ở TL → TR → BR → BL */
  const st = { a: -138 }, put = () => { const a = st.a * Math.PI / 180; card.position.x = Math.cos(a) * TR; card.position.z = Math.sin(a) * TR; };
  const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "power3.out" } });
  const grow = (o, t, d = .5, e = "power3.inOut") => tl.fromTo(o.scale, { x: .001 }, { x: 1, duration: d, ease: e }, t);
  const pop = (o, t, d = .6, e = "back.out(1.5)") => tl.fromTo(o.scale, { x: .001, y: .001, z: .001 }, { x: 1, y: 1, z: 1, duration: d, ease: e }, t);
  const go = (a, t, d = 1.7) => tl.to(st, { a, duration: d, ease: "sine.inOut" }, t);
  const wire = (n, t) => grow(wires[n], t, .7, "power2.inOut");
  tl.set(st, { a: -138 }, 0);
  /* 1. 知る */
  tl.call(mark, ["brain"], .1); wire("brain", .1);
  tl.fromTo(b.page.position, { y: -.75 }, { y: .82, duration: 1.3, ease: "power3.inOut" }, .3);
  grow(b.m1, 1.35, .55); grow(b.m2, 1.7, .45); pop(b.say, 2.0, .75); grow(b.l1, 2.45, .45); grow(b.l2, 2.65, .4); grow(b.l3, 2.85, .4); grow(cd.t[0], 2.6, .4); grow(cd.t[1], 2.8, .4);
  /* 2. 解く */
  go(-42, 3.0); tl.call(mark, ["kaimei"], 4.0); wire("kaimei", 3.9);
  k.code.forEach((c, i) => grow(c, 3.7 + i * .13, .35)); k.n.concat().forEach((n, i) => pop(n, 4.75 + i * .24, .5)); k.c.forEach((c, i) => grow(c, 4.95 + i * .11, .3)); pop(cd.f, 5.9);
  /* 3. 創る: hình chiếu nằm trên giấy đứng dậy và có bề dày */
  go(52, 6.3); tl.call(mark, ["zumen"], 7.3); wire("zumen", 7.2);
  tl.fromTo(z.bridge.scale, { x: .001, z: .04 }, { x: 1, duration: 1, ease: "power2.inOut" }, 7.0).fromTo(z.bridge.rotation, { x: -Math.PI / 2 }, { x: 0, duration: 1.4, ease: "power3.inOut" }, 7.9).to(z.bridge.scale, { z: 1, duration: 1.1, ease: "power3.inOut" }, 8.5);
  tl.fromTo(z.bridge.position, { z: .74 }, { z: .3, duration: 1.4, ease: "power3.inOut" }, 7.9);
  tl.fromTo(z.cur.position, { x: 1.9, y: 1.1, z: 1.3 }, { x: .12, y: 1.62, z: .7, duration: .9, ease: "power3.inOut" }, 8.9).to(z.cur.position, { x: .9, y: 1.2, duration: .8, ease: "sine.inOut" }, 9.85);
  pop(z.cur, 8.8, .4, "power2.out"); tl.fromTo(z.fix.geometry.drawRange, { count: 0 }, { count: z.fix.geometry.index.count, duration: .8, ease: "sine.inOut" }, 9.85); pop(cd.g, 9.8);
  /* 4. 守る */
  go(128, 10.2); tl.call(mark, ["protect"], 11.2); wire("protect", 11.1);
  v.rows.forEach((r, i) => grow(r, 10.8 + i * .1, .4));
  tl.fromTo(v.scan.position, { y: 1.36 }, { y: .12, duration: 1.9, ease: "sine.inOut" }, 11.5);
  const danger = v.rows[3].children[0].material.color, lil = new THREE.Color(C.protectL), red = new THREE.Color(C.red), ok = new THREE.Color(C.ok);
  tl.fromTo(danger, { r: lil.r, g: lil.g, b: lil.b }, { r: red.r, g: red.g, b: red.b, duration: .25, ease: "none" }, 12.45); pop(v.warn, 12.6, .5);
  tl.to(v.scan.position, { y: 1.36, duration: 1.3, ease: "sine.inOut" }, 13.6).to(danger, { r: ok.r, g: ok.g, b: ok.b, duration: .3, ease: "none" }, 14.2).to(v.warn.scale, { x: .001, y: .001, z: .001, duration: .3, ease: "power2.in" }, 14.1);
  pop(v.shield, 14.3, .8); pop(cd.k, 14.6);
  /* Bốn kết quả cùng đứng đó một lúc; hồ sơ quay về chồng tài liệu, thành tri thức cho vòng sau */
  tl.call(mark, [null], 15.4); go(222, 15.3, 1.8); tl.addLabel("all", 15.35);
  const back = [b.say, ...k.n, z.cur, v.shield, cd.f, cd.g, cd.k], thin = [b.m1, b.m2, b.l1, b.l2, b.l3, ...k.code, ...k.c, ...v.rows, ...cd.t, ...Object.values(wires)];
  const tiny = [...back, ...thin, z.bridge, v.warn], tidy = () => tiny.forEach(o => { o.visible = o.scale.x > .02; });
  tl.to(back.map(o => o.scale), { x: .001, y: .001, z: .001, duration: .7, ease: "power2.in", stagger: .012 }, 18.6).to(thin.map(o => o.scale), { x: .001, duration: .6, ease: "power2.in", stagger: .006 }, 18.6)
    .to(z.fix.geometry.drawRange, { count: 0, duration: .4 }, 18.6).to(z.bridge.scale, { z: .04, duration: .6, ease: "power2.in" }, 18.7).to(z.bridge.rotation, { x: -Math.PI / 2, duration: .7, ease: "power2.inOut" }, 18.9).to(z.bridge.scale, { x: .001, duration: .4, ease: "power2.in" }, 19.3).to(b.page.position, { y: -.75, duration: .9, ease: "power3.inOut" }, 18.8);

  if (calm || new URLSearchParams(location.search).has("still")) { tl.seek("all"); mark(null); put(); tidy(); size(); new ResizeObserver(size).observe(cv); }
  else {
    let shown = true, halted = false, t = 0; const look = { x: 0, y: 0 }, lx = gsap.quickTo(look, "x", { duration: 1.2, ease: "power3" }), ly = gsap.quickTo(look, "y", { duration: 1.2, ease: "power3" });
    size(); new ResizeObserver(size).observe(cv);
    gsap.from(root.position, { y: -1.2, duration: 1.8, ease: "expo.out" }); gsap.from(gem.scale, { x: .001, y: .001, z: .001, duration: 1.4, ease: "back.out(1.6)", delay: .2 }); gsap.from(cv, { opacity: 0, duration: .8 });
    tl.play(0);
    gsap.ticker.add((_, ms) => { if (!shown || halted) return; t += Math.min(ms, 50) / 1000; put(); tidy(); gem.rotation.y = Math.sin(t * .8) * .38; gem.position.y = .72 + Math.sin(t * 1.3) * .035; root.rotation.set(look.y * .07, look.x * .16, 0); paint(); });
    const sync = () => { shown && !halted ? tl.play() : tl.pause(); };
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; sync(); }).observe(cv);
    still.hidden = false; still.addEventListener("click", () => { halted = !halted; still.textContent = halted ? "動きを再開する" : "動きを止める"; sync(); });
    if (matchMedia("(hover:hover)").matches) { box.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); lx((e.clientX - r.left) / r.width * 2 - 1); ly((e.clientY - r.top) / r.height * 2 - 1); }); box.addEventListener("pointerleave", () => { lx(0); ly(0); }); }
  }
}
