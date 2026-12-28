(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  addEventListener("scroll", () => $(".head").classList.toggle("off", scrollY > 8), { passive: true });

  /* ---- Hero: 4 cảnh. HTML mang sẵn trạng thái CUỐI; chạy cảnh = lùi về đầu rồi mở từng bước. ---- */
  const hero = $(".hero"), tabs = $$('.tabs [role="tab"]'), scenes = $$(".scene"), bgs = $$(".hero .bg"), verbs = $$(".hero h1 b"), pause = $("#pause");
  const HOLD = 3200;
  let now = 0, run = 0, auto = !calm, visible = true;
  const waitVisible = async id => { while (!visible && id === run) await new Promise(r => setTimeout(r, 200)); };
  const sleep = async (ms, id) => { await new Promise(r => setTimeout(r, ms)); await waitVisible(id); return id === run; };

  function show(i) {
    now = i;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; t.classList.remove("run"); });
    [scenes, bgs, verbs].forEach(l => l.forEach((e, k) => e.classList.toggle("on", k === i)));
    hero.dataset.c = scenes[i].dataset.c;
  }
  function finish(sc) {
    $$(".off", sc).forEach(e => e.classList.remove("off"));
    $$("[data-late]", sc).forEach(e => e.classList.remove(e.dataset.late));
    $$("[data-swap]", sc).forEach(e => { e.textContent = e.dataset.to; });
    const ask = $(".ask", sc);
    if (ask) { ask.textContent = ask.dataset.text; ask.classList.remove("typing"); }
  }
  async function play(i) {
    const id = ++run, sc = scenes[i];
    scenes.forEach(finish);
    show(i);
    if (calm) return;
    const parts = $$("[data-at]", sc), last = Math.max(...parts.map(p => +p.dataset.at)), ask = $(".ask", sc), text = ask ? ask.dataset.text : "";
    const total = 500 + text.length * 55 + last * 800 + HOLD;
    parts.forEach(p => p.classList.add("off"));
    $$("[data-late]", sc).forEach(e => e.classList.add(e.dataset.late));
    $$("[data-swap]", sc).forEach(e => { e.textContent = e.dataset.from; });
    if (ask) { ask.textContent = ""; ask.classList.add("typing"); }
    if (auto) { tabs[i].style.setProperty("--dur", total + "ms"); void tabs[i].offsetWidth; tabs[i].classList.add("run"); }
    if (!await sleep(500, id)) return;
    for (let n = 1; n <= text.length; n++) { ask.textContent = text.slice(0, n); if (!await sleep(55, id)) return; }
    ask?.classList.remove("typing");
    for (let k = 1; k <= last; k++) {
      parts.filter(p => +p.dataset.at === k).forEach(p => p.classList.remove("off"));
      $$(`[data-when="${k}"]`, sc).forEach(e => {
        if (e.dataset.late) e.classList.remove(e.dataset.late);
        $$("[data-swap]", e).forEach(t => { t.textContent = t.dataset.to; });
      });
      if (!await sleep(800, id)) return;
    }
    if (!auto || !await sleep(HOLD, id)) return;
    /* Chạy hết một lượt rồi đứng yên ở cảnh đầu, không lặp vô hạn. */
    if (i < scenes.length - 1) play(i + 1); else { stop(); show(0); }
  }
  function stop() { auto = false; pause.textContent = "もう一度再生"; tabs.forEach(t => t.classList.remove("run")); }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { stop(); play(i); });
    t.addEventListener("keydown", e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); const n = (i + d + tabs.length) % tabs.length; tabs[n].focus(); stop(); play(n);
    });
  });
  pause.addEventListener("click", () => {
    if (auto) { run++; finish(scenes[now]); stop(); } else { auto = !calm; pause.textContent = "止める"; play(calm ? now : 0); }
  });
  if (calm) pause.hidden = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .15 }).observe($(".hero .stage"));
  play(0);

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
