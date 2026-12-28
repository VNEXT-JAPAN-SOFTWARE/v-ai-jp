(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  addEventListener("scroll", () => $(".head").classList.toggle("off", scrollY > 8), { passive: true });

  /* ---- Hero: video chồng lên ảnh tĩnh, bắt đầu đúng khung của ảnh nên không giật. Lỗi hoặc giảm chuyển động thì còn ảnh. ---- */
  const film = $("#film"), still = $("#still"), one = $("#flow");
  if (film && !calm && !navigator.connection?.saveData) {
    const STILL_AT = 10.4;
    const STEPS = [[2.7, "brain"], [4.9, "kaimei"], [7.2, "zumen"], [10.6, "protect"]];
    let stopped = false, seen = true, started = false;
    const light = () => {
      const now = stopped ? undefined : STEPS.find(([end]) => film.currentTime < end)?.[1];
      one.classList.toggle("live", !!now);
      $$(".room", one).forEach(r => r.classList.toggle("on", r.dataset.c === now));
    };
    const sync = () => { if (!stopped && seen && !document.hidden) film.play().catch(() => {}); else film.pause(); };
    film.addEventListener("loadedmetadata", () => { film.currentTime = STILL_AT; });
    film.addEventListener("playing", () => {
      if (started) return;
      started = true; film.classList.add("go"); still.hidden = false;
    });
    film.addEventListener("timeupdate", () => { if (started) light(); });
    still.addEventListener("click", () => {
      stopped = !stopped;
      still.textContent = stopped ? "動きを再開する" : "動きを止める";
      sync(); light();
    });
    const load = () => {
      film.hidden = false;
      film.src = matchMedia("(max-width:760px)").matches ? "assets/hero-m.mp4" : "assets/hero.mp4";
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(film.parentElement);
      document.addEventListener("visibilitychange", sync);
    };
    if (document.readyState === "complete") load(); else addEventListener("load", load, { once: true });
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
