/* Hero: một đường xoắn ốc duy nhất.
   Đường bắt đầu từ VNEXT AI ở tâm, xoáy ra ngoài và bằng độ đậm nhạt của nét vẽ nên cả bốn sản phẩm
   (theo cách Claude Mellan khắc năm 1649). Shader tính từng điểm ảnh: không có mảnh rời, không có điểm nối.
   hero-ink.webp: trên = trước khi AI làm, dưới = sau; trái = màu mực, phải = độ đậm. */
(() => {
  const box = document.getElementById("flow"), cv = document.getElementById("flow-canvas"), still = document.getElementById("still");
  const gl = cv && cv.getContext("webgl", { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false });
  if (!gl) { document.documentElement.classList.add("flat"); return; }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;
uniform sampler2D ink;uniform vec2 res;uniform float t,open,R,pitch,px;uniform vec2 mouse;uniform float pull;uniform vec4 focus;
const float TAU=6.2831853,CORE=.315;
vec4 tex(vec2 q,float row){q=clamp(q,vec2(.002),vec2(.998));vec2 u=vec2(q.x*.5,(q.y+row)*.5);return vec4(texture2D(ink,u).rgb,texture2D(ink,u+vec2(.5,0.)).r);}
void main(){
  vec2 p=vec2(gl_FragCoord.x-res.x*.5,res.y*.5-gl_FragCoord.y);
  float r0=length(p),th=atan(p.y,p.x);
  /* mặt giấy thở: vòng sóng rất dài chạy từ tâm ra, và nhích theo con trỏ */
  float sw=smoothstep(CORE,.62,r0/R);
  float bend=pitch*(1.15*sin(r0/R*9.-t*.9+sin(th*2.+t*.23)*1.1)+.8*sin(th*3.-t*.31+r0/R*4.))*sw;
  vec2 m=p-mouse;float mg=exp(-dot(m,m)/(R*R*.035))*pull;
  float r=r0+bend+mg*pitch*2.6*sin(length(m)/R*26.-t*3.);
  /* đường xoắn: chảy ra ngoài liên tục */
  float ph=r/pitch-th/TAU-t*.55;
  float d=abs(fract(ph)-.5)*pitch;
  float rl=r0+(floor(ph)+.5-ph)*pitch;                      // điểm nằm đúng trên tim nét
  vec2 q=vec2(cos(th),sin(th))*rl/R*.5+.5;
  /* việc của AI hiện ra theo một làn sóng mềm lan từ tâm, cả bốn phần cùng lúc */
  float cyc=mod(t,13.),front=mix(CORE-.25,1.45,smoothstep(1.2,6.2,cyc)),back=mix(CORE-.35,1.55,smoothstep(9.6,13.,cyc));
  float n=.035*sin(th*2.+t*.35)+.02*sin(th*3.-t*.25),rr=r0/R+n;
  float done=smoothstep(front+.12,front-.12,rr)*(1.-smoothstep(back+.12,back-.12,rr));
  float crest=exp(-pow((rr-front)/.055,2.))*smoothstep(CORE,.45,r0/R);
  vec4 a=tex(q,0.),b=tex(q,1.),c=mix(a,b,done);
  vec2 k=smoothstep(.47,.53,q);float side=mix(mix(focus.x,focus.y,k.x),mix(focus.z,focus.w,k.x),k.y);
  float w=c.a*mix(.45,1.,side);
  w=mix(w,max(w,.6),crest*.6);
  vec3 col=mix(c.rgb,vec3(.98,.60,.08),min(1.,crest*1.15));
  /* ngoài đĩa đường vẫn đi tiếp rồi mảnh dần */
  float out_=smoothstep(.955,1.015,r0/R);
  float tail=.24*pow(1.-smoothstep(1.,1.6,r0/R),1.4)*(1.-smoothstep(.93,1.1,abs(p.y)/R));   // không lấn vào chữ phía trên, nút phía dưới
  w=mix(w,tail,out_);col=mix(col,mix(c.rgb,vec3(.78,.80,.84),.62),out_);
  w*=smoothstep(CORE-.004,CORE+.03,r0/R);
  /* mở màn: đường được vẽ dần từ tâm */
  float tip=mix(CORE,1.75,open);w*=smoothstep(tip,tip-.10,r0/R);
  float h=w*pitch*.5,al=smoothstep(h+px*.6,h-px*.6,d)*step(.012,w)*smoothstep(.0,.5,h/px);
  gl_FragColor=vec4(col*al,al);
}`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["res", "t", "open", "R", "pitch", "px", "mouse", "pull", "focus"].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });

  let R = 1, dpr = 1, clock = 0, last = 0, on = false, shown = true, halted = false, ready = false;
  const focus = [1, 1, 1, 1], want = [1, 1, 1, 1], mouse = [0, 0, 0], to = [0, 0, 0];
  function size() {
    const r = cv.getBoundingClientRect(), d = document.querySelector(".disc").getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, cv.width, cv.height); R = d.width / 2;
  }
  function draw(t, open) {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.t, t); gl.uniform1f(U.open, open); gl.uniform1f(U.R, R * dpr);
    gl.uniform1f(U.pitch, Math.max(2.7, R / 80) * dpr); gl.uniform1f(U.px, 1); gl.uniform2f(U.mouse, mouse[0] * dpr, mouse[1] * dpr); gl.uniform1f(U.pull, mouse[2]); gl.uniform4fv(U.focus, focus);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const open = () => { const k = Math.min(1, clock / 2.6); return 1 - Math.pow(1 - k, 2.2); };
  function frame(now) {
    if (!shown || halted) { on = false; return; }
    clock += Math.min(.05, (now - last) / 1000 || 0); last = now;
    for (let i = 0; i < 4; i++) focus[i] += (want[i] - focus[i]) * .1;
    for (let i = 0; i < 3; i++) mouse[i] += (to[i] - mouse[i]) * .09;
    draw(clock, open()); requestAnimationFrame(frame);
  }
  const go = () => { if (!ready) return; if (calm) { draw(8.5, 1); return; } if (!on && shown && !halted) { on = true; last = performance.now(); requestAnimationFrame(frame); } };
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    ready = true; box.classList.add("drawn"); size(); go();
    new ResizeObserver(() => { size(); draw(calm ? 8.5 : clock, calm ? 1 : open()); }).observe(cv);
  };
  img.src = cv.dataset.ink;
  if (calm) return;
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; go(); }).observe(cv);
  still.hidden = false;
  still.addEventListener("click", () => { halted = !halted; still.textContent = halted ? "動きを再開する" : "動きを止める"; go(); });
  if (matchMedia("(hover:hover)").matches) {
    box.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); to[0] = e.clientX - r.left - r.width / 2; to[1] = e.clientY - r.top - r.height / 2; to[2] = 1; });
    box.addEventListener("pointerleave", () => { to[2] = 0; });
    const ORDER = ["brain", "kaimei", "zumen", "protect"];
    box.querySelectorAll("a[data-c]").forEach(a => {
      const k = ORDER.indexOf(a.dataset.c);
      a.addEventListener("pointerenter", () => { for (let i = 0; i < 4; i++) want[i] = i === k ? 1 : 0; });
      a.addEventListener("pointerleave", () => want.fill(1));
    });
  }
})();
