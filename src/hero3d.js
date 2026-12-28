/* Hero: đoá hoa động học quanh VNEXT AI (ý tưởng và hình mẫu: Codex; dựng: Three.js + GSAP).
   Một vật thể duy nhất: N cánh giống hệt nhau, hình dạng tính bằng công thức trong vertex shader.
   Cánh quay chậm qua bốn vùng màu; màu gắn với vị trí nên cánh đi tới đâu thành màu sản phẩm ở đó.
   Bundle ra assets/hero3d.js, xem README. */
import * as THREE from "three";
import gsap from "gsap";

const box = document.getElementById("flow"), cv = document.getElementById("hero-canvas"), disc = document.querySelector(".disc"), still = document.getElementById("still");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = 20, TAU = Math.PI * 2;

const BLADE = /* glsl */`
uniform float uT,uBloom,uSpin,uFocus,uAmt;
attribute float aI;
varying float vU,vV,vF;varying vec2 vD;
float bump(float a){float d=abs(mod(a-uFocus+PI,2.*PI)-PI);return exp(-d*d/.42)*uAmt;}
vec3 blade(float u,float v,float ph,out float ang){
  float k=uBloom;
  ang=ph+(1.26+.08*sin(uT*.5))*pow(u,1.1)*k;
  float f=bump(ang);
  float r=mix(.76,mix(1.02,2.33,k),u);
  /* mặt cánh xoay dần từ dựng đứng ở gốc tới nằm nghiêng ở ngọn; sóng 4 nhịp nên luôn đối xứng */
  float tw=mix(1.10,.42,smoothstep(0.,.85,u))+.10*sin(uT*.8-u*2.6)*u;
  float w=(.26+1.22*smoothstep(0.,.66,u))*sqrt(max(1.-pow(u,4.2),.0004))*mix(.45,1.,k);
  vec3 er=vec3(cos(ang),sin(ang),0.),et=vec3(-er.y,er.x,0.);
  float s=v-.5;
  vec3 c=er*r+vec3(0.,0.,(.36*sin(PI*u*.90)+.08*f*u)*k-.12);
  vec3 b=et*cos(tw)+vec3(0.,0.,1.)*sin(tw),n=normalize(cross(er,b));
  return c+b*s*w+n*(.25-s*s)*.58*w;
}`;
const PLACE = /* glsl */`
  float uu=1.-pow(1.-uv.x,1.7);
  float a0;float ph=aI*${(TAU / N).toFixed(8)}+uSpin;vec3 P=blade(uu,uv.y,ph,a0);`;

/* Phòng chụp: nền xám sáng và các hộp đèn dài, để kính có vệt phản chiếu sắc và sạch */
function studio() {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x8b8f98, side: THREE.BackSide })));
  const lamp = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp(14, 2.2, -5, 9, 8, 9); lamp(2, 12, -12, 0, 6, 5); lamp(2, 12, 12, 2, 6, 4); lamp(9, 1.2, 5, -9, 8, 3.5); lamp(12, 1.1, -3, 6.5, 13, 8); lamp(1, 10, 7, 1, 13, 5); lamp(6, .8, 3, -7, 12, 4);
  return s;
}
export function make() {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 50); cam.position.z = 13.4;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(studio(), .012).texture; scene.environmentIntensity = .85;

  const key = new THREE.DirectionalLight(0xfff6ec, 1.9); key.position.set(-3.4, 5, 6.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 2, far: 16 });
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.1); rim.position.set(5, -3, 3);
  const heart = new THREE.PointLight(0xff9a2a, 9, 4.2, 1.6); heart.position.set(0, 0, .5);
  const root = new THREE.Group(); scene.add(root, key, rim); root.add(heart);

  /* ---- Cánh ---- */
  const U = { uT: { value: 0 }, uBloom: { value: calm ? 1 : 0 }, uSpin: { value: 0 }, uFocus: { value: 2.36 }, uAmt: { value: 0 } };
  const geo = new THREE.PlaneGeometry(1, 1, 110, 34);
  geo.setAttribute("aI", new THREE.InstancedBufferAttribute(Float32Array.from({ length: N }, (_, i) => i), 1));
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .13, metalness: 0, ior: 1.5, clearcoat: 1, clearcoatRoughness: .03, specularIntensity: 1, side: THREE.DoubleSide });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + BLADE)
      .replace("#include <beginnormal_vertex>", PLACE + `
  float z;vec3 du=blade(min(uu+.004,.985),uv.y,ph,z)-blade(min(uu,.981)-.004,uv.y,ph,z),dv=blade(min(uu,.98),uv.y+.01,ph,z)-blade(min(uu,.98),uv.y-.01,ph,z);
  vec3 objectNormal=normalize(cross(du,dv));
  vU=uu;vV=uv.y;vD=P.xy;vF=bump(a0);`)
      .replace("#include <begin_vertex>", "vec3 transformed=P;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying float vU,vV,vF;varying vec2 vD;
/* bốn màu ở bốn góc 135°, 45°, −45°, −135°, tan vào nhau ở ranh giới */
vec3 hue(vec2 d){
  d=normalize(d);
  vec3 B=vec3(.012,.085,.62),O=vec3(.90,.17,.006),G=vec3(.004,.235,.105),V=vec3(.165,.055,.56);
  float x=smoothstep(-.30,.30,d.x),y=smoothstep(-.30,.30,d.y);
  return mix(mix(G,V,x),mix(B,O,x),y);
}`).replace("#include <color_fragment>", `
  vec3 h=hue(vD);
  float m=min(vV,1.-vV)*2.;
  vec3 c=h*mix(.55,1.18,smoothstep(0.,.55,vU));
  c=mix(c,h*1.35+.06,(1.-smoothstep(.0,.55,m))*.55);          // ánh sáng xuyên qua chỗ mỏng gần mép
  c=mix(c,vec3(1.,.47,.07),(1.-smoothstep(0.,.26,vU))*.9);     // gốc cánh nhận sáng từ lõi
  float d=min(vV,1.-vV)*(.26+1.22*smoothstep(0.,.66,vU))*sqrt(max(1.-pow(vU,4.2),.0004));
  d=min(d,(1.-vU)*1.5);
  float bevel=smoothstep(.040,.012,d);
  c=mix(c,mix(h,vec3(1.),.55),bevel*.8);
  diffuseColor.rgb=c*(1.+.55*vF);`);
  };
  const blades = new THREE.InstancedMesh(geo, mat, N); const id = new THREE.Matrix4(); for (let i = 0; i < N; i++) blades.setMatrixAt(i, id);
  blades.frustumCulled = false; blades.castShadow = blades.receiveShadow = true;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  depth.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + BLADE).replace("#include <begin_vertex>", PLACE + "vec3 transformed=P;"); };
  blades.customDepthMaterial = depth; root.add(blades);

  /* ---- Khung hình ---- */
  function size() {
    const r = cv.getBoundingClientRect(), d = disc.getBoundingClientRect(); if (!r.width) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height;
    /* đường kính hoa ≈ đường kính .disc */
    cam.fov = 2 * Math.atan((2.42 * r.height / d.height) / cam.position.z) * 180 / Math.PI; cam.updateProjectionMatrix();
  }
  const paint = () => renderer.render(scene, cam);
  return { U, root, heart, size, paint, renderer };
}

const ANG = { brain: Math.PI * .75, kaimei: Math.PI * .25, protect: -Math.PI * .25, zumen: -Math.PI * .75 };
let api; try { api = make(); } catch { document.documentElement.classList.add("flat"); }
if (api) {
  const { U, root, heart, size, paint } = api;
  size(); new ResizeObserver(() => { size(); paint(); }).observe(cv);
  document.documentElement.classList.add("gl");
  if (calm) { paint(); } else {
    const rooms = [...box.querySelectorAll(".room")], pose = { rx: -.95, ry: .5, s: .55, spin: 0 }, look = { x: 0, y: 0 };
    let shown = true, halted = false, held = null, now = null;
    const light = k => { if (k === now) return; now = k; box.classList.toggle("live", !!k); rooms.forEach(r => r.classList.toggle("on", r.dataset.c === k)); };
    /* Mở màn: nụ khép → nở, xoay mặt về phía người xem */
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(U.uBloom, { value: 1, duration: 3.2 }, .15).to(pose, { rx: 0, ry: 0, s: 1, duration: 3.4 }, 0).from(pose, { spin: -2.6, duration: 3.8 }, 0)
      .from(".core", { opacity: 0, scale: .6, duration: 1.6, ease: "expo.out" }, .5).to(U.uAmt, { value: 1, duration: 2.4, ease: "sine.inOut" }, 2.2);
    const lx = gsap.quickTo(look, "x", { duration: 1.4, ease: "power3" }), ly = gsap.quickTo(look, "y", { duration: 1.4, ease: "power3" });
    let t = 0, f = ANG.brain;
    gsap.ticker.add((_, ms) => {
      if (!shown || halted) return;
      const dt = Math.min(ms, 50) / 1000; t += dt;
      U.uT.value = t; U.uSpin.value = pose.spin - t * .085;
      /* Vùng nổi lên đi một vòng liên tục theo chiều kim đồng hồ; đang chỉ vào sản phẩm nào thì đứng ở đó */
      if (held === null) f -= dt * .42; else { const d = Math.atan2(Math.sin(held - f), Math.cos(held - f)); f += d * Math.min(1, dt * 4.5); }
      U.uFocus.value = f;
      if (t > 3) { const a = Math.atan2(Math.sin(f), Math.cos(f)); light(a > Math.PI / 2 ? "brain" : a > 0 ? "kaimei" : a > -Math.PI / 2 ? "protect" : "zumen"); }
      root.rotation.set(pose.rx + look.y * .22, pose.ry + look.x * .26, 0); root.scale.setScalar(pose.s);
      heart.intensity = 9 + Math.sin(t * 1.4) * 2.2;
      paint();
    });
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; }).observe(cv);
    still.hidden = false; still.addEventListener("click", () => { halted = !halted; still.textContent = halted ? "動きを再開する" : "動きを止める"; });
    if (matchMedia("(hover:hover)").matches) {
      box.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); lx((e.clientX - r.left) / r.width * 2 - 1); ly((e.clientY - r.top) / r.height * 2 - 1); });
      box.addEventListener("pointerleave", () => { lx(0); ly(0); });
      box.querySelectorAll("a[data-c]").forEach(a => { a.addEventListener("pointerenter", () => { held = ANG[a.dataset.c]; }); a.addEventListener("pointerleave", () => { held = null; }); });
    }
  }
}
