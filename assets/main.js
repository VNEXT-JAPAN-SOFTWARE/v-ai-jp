(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  addEventListener("scroll", () => $(".head").classList.toggle("off", scrollY > 8), { passive: true });

  /* ---- Hero: mỗi phần tư diễn đúng việc của sản phẩm, lần lượt 知る → 解く → 創る → 守る.
     HTML/CSS mang sẵn trạng thái cuối; mỗi lượt lùi về đầu rồi diễn lại. Dừng khi ra khỏi màn hình hoặc bấm nút. ---- */
  const one = $("#art"), disc = $("#disc"), still = $("#still");
  if (!calm && disc.animate && CSS.supports("translate", "1px")) {
    const EASE = "cubic-bezier(.2,.7,.2,1)", BACK = "cubic-bezier(.3,1.5,.5,1)", G = 6;           // 1 đơn vị bản vẽ = 1/600 phần tư
    const el = id => document.getElementById(id);
    const at = (id, x, y) => `translate(${(x / el(id).dataset.w) * 100}%,${(y / el(id).dataset.h) * 100}%)`;
    $$(".quad i[id]", disc).forEach(i => { i.dataset.w = parseFloat(i.style.width) * G; i.dataset.h = parseFloat(i.style.height) * G; });
    const wipe = (id, t, d, from = "0 100% 0 0") => [id, t, d, [{ clipPath: `inset(${from})` }, { clipPath: "inset(0 0 0 0)" }], "ease-in-out"];
    const pop = (id, t, d = 420, origin = "50% 50%") => [id, t, d, [{ transform: "scale(0)", opacity: 0, transformOrigin: origin }, { opacity: 1, offset: .35, transformOrigin: origin }, { transform: "scale(1)", opacity: 1, transformOrigin: origin }], BACK];
    const DOWN = "0 0 100% 0";
    const ACTS = {
      brain: [wipe("b-m1", 200, 520), wipe("b-m2", 640, 520), pop("b-bubble", 1150, 620, "2% 99%"), wipe("b-l1", 1750, 420), wipe("b-l2", 2100, 380), wipe("b-l3", 2400, 380)],
      kaimei: [["k-scan", 100, 1000, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .88 }, { opacity: 0, transform: "translateY(1250%)" }], "ease-in-out"],
        wipe("k-arrow", 900, 520), pop("k-n1", 1350), wipe("k-c1", 1600, 340, DOWN), pop("k-n2", 1850), pop("k-n3", 1950), wipe("k-c2", 2200, 340, DOWN), pop("k-n4", 2450), wipe("k-c3", 2700, 340, DOWN), pop("k-n5", 2950), pop("k-n6", 3050)],
      zumen: [["z-cursor", 0, 2300, [
          { transform: at("z-cursor", 40, 190), opacity: 0 }, { transform: at("z-cursor", 20, 150), opacity: 1, offset: .08 },
          { transform: at("z-cursor", -136, -56), offset: .4, easing: "ease-in" }, { transform: at("z-cursor", -136, -56) + " scale(.84)", offset: .46 }, { transform: at("z-cursor", -136, -56), offset: .52 },
          { transform: at("z-cursor", -88, -48), offset: .66 }, { transform: at("z-cursor", -42, -26), offset: .82 }, { transform: "none", opacity: 1 }], "linear"],
        pop("z-h1", 1040, 300), wipe("z-arc", 1200, 1060), pop("z-h2", 2200, 340)],
      protect: [["p-lens", 0, 2100, [
          { transform: at("p-lens", 60, -260), opacity: 0 }, { transform: at("p-lens", -40, -150), opacity: 1, offset: .22 }, { transform: at("p-lens", 60, -110), offset: .46 },
          { transform: at("p-lens", -70, -50), offset: .72 }, { transform: "none", opacity: 1 }], "ease-in-out"],
        wipe("p-m1", 2050, 520), pop("p-alert", 2500, 460)],
    };
    const NAMES = Object.keys(ACTS), LEN = { brain: 2800, kaimei: 3500, zumen: 2550, protect: 2960 }, FROM = { brain: 270, kaimei: 0, zumen: 180, protect: 90 };
    let live = [], halted = false, shown = true, turn = 0;
    const run = (id, delay, duration, frames, easing) => { const a = el(id).animate(frames, { delay, duration, easing, fill: "backwards" }); live.push(a); return a; };
    /* Trước lượt đầu: giấu kết quả của cả bốn phần. Giữ bằng animation tạm dừng nên bỏ đi là về trạng thái cuối. */
    const held = {};
    NAMES.forEach(n => { held[n] = ACTS[n].map(([id, , , frames]) => { const a = el(id).animate([frames[0], frames[0]], { duration: 1, fill: "both" }); a.pause(); return a; }); });
    const wait = ms => new Promise(done => { let left = ms, last = performance.now(); const tick = now => { if (shown && !halted) left -= Math.min(now - last, 100); last = now; left <= 0 ? done() : requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const mark = n => { one.classList.toggle("live", !!n); $$("[data-c]", one).forEach(e => e.classList.toggle("on", e.dataset.c === n)); };
    async function act(n) {
      const quad = $(`.quad-${n}`, disc);
      if (!held[n]) {                                       // lượt sau: rút kết quả cũ đi trước khi diễn lại
        const ids = [...new Set(ACTS[n].map(a => a[0]))].filter(id => id !== "k-scan");
        live = ids.map(id => el(id).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "forwards" }));
        const fade = live; mark(n); await wait(330); live = [];
        ACTS[n].forEach(a => run(...a)); fade.forEach(a => a.cancel());
      } else { mark(n); live = []; ACTS[n].forEach(a => run(...a)); held[n].forEach(a => a.cancel()); held[n] = null; }
      const orbit = $("#orbit"); orbit.style.setProperty("--from", FROM[n] + "deg");
      live.push(orbit.animate([{ "--p": "0deg", opacity: 1 }, { "--p": "90deg", opacity: 1, offset: .9 }, { "--p": "90deg", opacity: 0 }], { duration: LEN[n] + 700, easing: "linear" }));
      await wait(LEN[n] + 700);
    }
    const sync = () => live.forEach(a => { if (a.playState === "finished") return; shown && !halted ? a.play() : a.pause(); });
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; sync(); }, { threshold: .2 }).observe(disc);
    still.hidden = false;
    still.addEventListener("click", () => {
      halted = !halted; still.textContent = halted ? "動きを再開する" : "動きを止める";
      sync();
    });
    (async () => { await wait(1500); for (;;) { await act(NAMES[turn]); turn = (turn + 1) % 4; if (!turn) { mark(null); await wait(5000); } } })();
    /* Chiều sâu: mảnh ở lớp trên nhích nhẹ theo con trỏ chuột */
    if (matchMedia("(hover:hover)").matches) one.addEventListener("pointermove", e => {
      const b = disc.getBoundingClientRect();
      disc.style.setProperty("--mx", (Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1)) * 3).toFixed(2));
      disc.style.setProperty("--my", (Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height * 2 - 1)) * 3).toFixed(2));
    });
  }

  /* ---- Cảnh chạy của từng sản phẩm. HTML mang sẵn trạng thái CUỐI; chạy = lùi về đầu rồi mở từng bước. ---- */
  const runs = new Map();
  const sleep = async (ms, sc, id) => { await new Promise(r => setTimeout(r, ms)); return runs.get(sc) === id; };
  function finish(sc) {
    $$(".off", sc).forEach(e => e.classList.remove("off"));
    $$("[data-late]", sc).forEach(e => e.classList.remove(e.dataset.late));
    $$("[data-swap]", sc).forEach(e => { e.textContent = e.dataset.to; });
    const ask = $(".ask", sc);
    if (ask) { ask.textContent = ask.dataset.text; ask.classList.remove("typing"); }
  }
  function rewind(sc) {
    $$("[data-at]", sc).forEach(p => p.classList.add("off"));
    $$("[data-late]", sc).forEach(e => e.classList.add(e.dataset.late));
    $$("[data-swap]", sc).forEach(e => { e.textContent = e.dataset.from; });
    const ask = $(".ask", sc);
    if (ask) { ask.textContent = ""; ask.classList.add("typing"); }
  }
  async function play(sc) {
    const id = (runs.get(sc) || 0) + 1; runs.set(sc, id);
    finish(sc);
    if (calm) return;
    const parts = $$("[data-at]", sc), last = Math.max(...parts.map(p => +p.dataset.at)), ask = $(".ask", sc), text = ask ? ask.dataset.text : "";
    rewind(sc);
    if (!await sleep(500, sc, id)) return;
    for (let n = 1; n <= text.length; n++) { ask.textContent = text.slice(0, n); if (!await sleep(50, sc, id)) return; }
    ask?.classList.remove("typing");
    for (let k = 1; k <= last; k++) {
      parts.filter(p => +p.dataset.at === k).forEach(p => p.classList.remove("off"));
      $$(`[data-when="${k}"]`, sc).forEach(e => { e.classList.remove(e.dataset.late); $$("[data-swap]", e).forEach(t => { t.textContent = t.dataset.to; }); });
      if (!await sleep(800, sc, id)) return;
    }
  }
  const scenes = $$(".prod .scene");
  if (!calm) {
    const enter = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { enter.unobserve(e.target); play(e.target); } }), { rootMargin: "-35% 0px -35% 0px" });
    scenes.forEach(sc => { rewind(sc); enter.observe(sc); });
  }
  $$(".mode button").forEach(b => b.addEventListener("click", () => {
    const art = b.closest(".prod"), sc = $(".scene", art), see = b.dataset.mode === "see";
    $$(".mode button", art).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    sc.hidden = !see; $(".try", art).hidden = see;
    if (see) play(sc);
  }));

  /* ---- Mục lục dính ---- */
  const links = $$(".idx a");
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$(".prod").forEach(p => spy.observe(p));

  /* ---- Hiện dần ---- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); e.target.classList.remove("wait"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  if (calm) $$(".rise").forEach(e => e.classList.add("in"));
  else { $$(".time .grid").forEach(e => e.classList.add("wait")); $$(".rise,.time .grid").forEach(e => io.observe(e)); }

  /* ---- V-Brain: đổi người hỏi ---- */
  const ROLES = {
    exec: { ok: ["finance", "board", "sales", "rules"], src: ["finance", "sales"], hit: "会社の営業利益は計画比102%、営業部の売上は計画比104%", tail: "です。", more: "財務データと営業部の月次報告をもとに回答しました。" },
    sales: { ok: ["sales", "rules"], src: ["sales"], hit: "営業部の売上は計画比104%", tail: "です。", more: "会社全体の利益は、閲覧権限がないため回答に含めていません。" },
    fresh: { ok: ["rules"], src: [], hit: "", tail: "お答えできる資料がありません。", more: "閲覧できる資料に、利益と売上の情報は含まれていません。" },
  };
  $$("[data-role]").forEach(b => b.addEventListener("click", () => {
    const r = ROLES[b.dataset.role], out = $("#brain-a");
    $$("[data-role]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const hit = document.createElement("strong"), more = document.createElement("small");
    hit.textContent = r.hit; more.textContent = r.more;
    out.replaceChildren(...(r.hit ? [hit] : []), r.tail, more);
    if (!calm) out.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "ease-out" });
    $$("#brain-docs li").forEach(li => {
      const src = r.src.includes(li.dataset.d), ok = r.ok.includes(li.dataset.d);
      li.className = src ? "src-on" : ok ? "" : "no";
      $("span", li).textContent = src ? "出典" : ok ? "閲覧できる" : "閲覧できない";
    });
  }));

  /* ---- V-Kaimei: ô trong sơ đồ → dòng nguồn ---- */
  const SAY = { 1: "受注データを1件読み込んでいます。", 2: "在庫数が受注数より少ないかを調べ、処理を分けています。", 3: "足りないときは、取り寄せとして登録します。", 5: "足りるときは、在庫を受注に割り当てます。", 7: "最後に、出荷の伝票を書き出します。" };
  $$("[data-l]").forEach(b => b.addEventListener("click", () => {
    const n = +b.dataset.l, line = document.createElement("b");
    $$("[data-l]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    $$("#kaimei-src li").forEach((li, k) => li.classList.toggle("hot", k === n));
    line.textContent = `${n + 1}行目`; $("#kaimei-say").replaceChildren(line, SAY[n]);
  }));

  /* ---- Zumen-Agent: 原本 → 下書き → 承認済み ---- */
  const zd = $("#zumen-demo"), go = $("#zumen-go"), verdict = $("#zumen-v");
  const STEPS = [
    { d: "φ150", btn: "この指示を試す", b: "原本 Rev.1", t: "平面図、縦断図、詳細図、数量表の管径は、すべてφ150です。" },
    { d: "φ200", btn: "変更を承認する", b: "下書き：4か所をφ200に変更しました。確認が1件あります", t: "社内設計基準 第4.2条では、1号マンホールの接続管径はφ150まで。MH-3を2号マンホールに変える案があります。" },
    { d: "φ200", btn: "前の版に戻す", b: "承認済み Rev.2（MH-3は2号マンホールに変更）", t: "Rev.1の原本は、そのまま残っています。" },
  ];
  let step = 0;
  go.addEventListener("click", () => {
    const s = STEPS[step = (step + 1) % STEPS.length];
    zd.classList.toggle("old", step === 0);
    $$("[data-dia]", zd).forEach(t => { t.textContent = s.d; });
    go.textContent = s.btn;
    const b = document.createElement("b"); b.textContent = s.b; verdict.replaceChildren(b, s.t);
  });

  /* ---- V-Protect: 修正案 ---- */
  $$("[data-fix]").forEach(b => b.addEventListener("click", () => {
    $("#protect-code").classList.toggle("fixed", b.dataset.fix === "1");
    $$("[data-fix]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  }));

  /* ---- Form: gửi tới API của V-Brain (<meta name="contact-endpoint">); chỉ báo thành công khi máy chủ trả OK. ---- */
  const form = $("#contact-form"), thanks = $("#contact-thanks"), failed = $("#form-failed"), send = $("#form-submit"), f = form.elements;
  $$("[data-product]").forEach(a => a.addEventListener("click", () => { f.product.value = a.dataset.product; }));
  const NEED = { company: "会社名を入力してください。", name: "お名前を入力してください。", email: "メールアドレスを入力してください。", message: "ご相談内容を入力してください。", consent: "個人情報の取り扱いへの同意をお願いいたします。" };
  const check = n => {
    const el = f[n], v = el.type === "checkbox" ? el.checked : el.value.trim();
    const msg = !v ? NEED[n] : n === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "メールアドレスの形式をご確認ください。" : "";
    el.setAttribute("aria-invalid", String(!!msg)); $(`#f-${n}-err`).textContent = msg;
    return !msg;
  };
  Object.keys(NEED).forEach(n => f[n].addEventListener("input", () => { if (f[n].getAttribute("aria-invalid") === "true") check(n); }));
  const fail = busy => {
    failed.replaceChildren(busy ? "短い時間に送信が続いたため、受け付けできませんでした。時間をおいてもう一度お試しください。" : "送信できませんでした。入力内容は残っています。");
    if (!busy) { const a = document.createElement("a"); a.href = "https://vnext.co.jp/contact.html"; a.textContent = "VNEXT公式サイトの窓口"; failed.append(a, "もご利用いただけます。"); }
  };
  form.addEventListener("submit", async e => {
    e.preventDefault(); failed.replaceChildren();
    const bad = Object.keys(NEED).filter(n => !check(n));
    if (bad.length) { f[bad[0]].focus(); return; }
    const v = n => f[n].value.trim();
    send.disabled = true; send.textContent = "送信中…";
    try {
      const r = await fetch($('meta[name="contact-endpoint"]').content, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          company: v("company"), name: v("name"), email: v("email"), phone: v("phone"), lang: "ja", source: "v-ai", website: f.website.value,
          message: ["【V-AI LP】お問い合わせ", "ご関心のプロダクト: " + f.product.selectedOptions[0].textContent.trim(), "部署名: " + (v("department") || "（未記入）"), "役職: " + (v("jobtitle") || "（未記入）"), "", v("message")].join("\n"),
        }),
      });
      if (r.ok) { form.hidden = true; thanks.hidden = false; thanks.scrollIntoView({ block: "center" }); } else fail(r.status === 429);
    } catch { fail(false); } finally { send.disabled = false; send.textContent = "送信する"; }
  });
})();
