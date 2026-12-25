(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const head = $(".head"), hero = $(".hero");
  new IntersectionObserver(([e]) => head.classList.toggle("is-off", !e.isIntersecting), { rootMargin: "-73px 0px 0px" }).observe(hero);

  /* Sợi chỉ: nối [data-wire=from] với [data-wire=to] trong cùng một .demo. */
  const NS = "http://www.w3.org/2000/svg";
  function drawWire(demo, animate) {
    let svg = $(".wire", demo);
    if (!svg) {
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "wire");
      svg.setAttribute("aria-hidden", "true");
      demo.append(svg);
    }
    svg.replaceChildren();
    const box = demo.getBoundingClientRect();
    const from = $('[data-wire="from"]', demo);
    if (!from) return;
    const rects = from.getClientRects(), a = rects[rects.length - 1];
    $$('[data-wire="to"]', demo).forEach(to => {
      const b = to.getBoundingClientRect();
      const stacked = b.top > a.bottom + 40 && b.left < a.right;
      const x1 = (stacked ? a.left : a.right) - box.left, y1 = a.bottom - 1.5 - box.top;
      const x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
      const path = document.createElementNS(NS, "path");
      if (stacked) {
        /* Điện thoại: đi xuống theo lề trái để không cắt ngang chữ. */
        const g = Math.min(x1, x2) - 12, r = 8;
        path.setAttribute("d", `M${x1} ${y1}H${g + r}Q${g} ${y1} ${g} ${y1 + r}V${y2 - r}Q${g} ${y2} ${g + r} ${y2}H${x2}`);
      } else {
        const m = (x1 + x2) / 2;
        path.setAttribute("d", `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`);
      }
      const end = document.createElementNS(NS, "circle");
      end.setAttribute("cx", x2); end.setAttribute("cy", y2); end.setAttribute("r", 6);
      svg.append(path, end);
      if (animate && !calm.matches && path.animate) {
        const len = path.getTotalLength();
        path.style.strokeDasharray = len;
        path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 700, easing: "ease-out" });
        end.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: 750 });
      }
    });
  }

  const brain = $("#brain-demo"), protect = $("#protect-demo");
  const ROLES = {
    exec: { read: ["finance", "board", "sales", "rules"], src: ["finance", "sales"], text: "会社の営業利益は計画比102%、営業部の売上は計画比104%", tail: "です。", more: "財務データと営業部 月次報告をもとに回答しました。" },
    sales: { read: ["sales", "rules"], src: ["sales"], text: "営業部の売上は計画比104%", tail: "です。", more: "会社全体の利益は、閲覧権限がないため回答に含めていません。" },
    new: { read: ["rules"], src: [], text: "", tail: "お答えできる資料がありません。", more: "閲覧できる資料に、利益と売上の情報は含まれていません。" },
  };
  function setRole(name, animate) {
    const r = ROLES[name], out = $("#brain-a");
    $$("[data-role]", brain).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.role === name)));
    out.replaceChildren();
    if (r.text) {
      const c = document.createElement("span");
      c.className = "cite"; c.dataset.wire = "from"; c.textContent = r.text;
      out.append(c);
    }
    const small = document.createElement("small");
    small.textContent = r.more;
    out.append(r.tail, small);
    $$("#brain-docs li").forEach(li => {
      const src = r.src.includes(li.dataset.d), ok = r.read.includes(li.dataset.d);
      li.className = src ? "is-src" : ok ? "" : "is-no";
      $("span", li).textContent = src ? "出典" : ok ? "閲覧可" : "閲覧不可";
      if (src) li.dataset.wire = "to"; else delete li.dataset.wire;
    });
    drawWire(brain, animate);
  }
  $$("[data-role]", brain).forEach(b => b.addEventListener("click", () => setRole(b.dataset.role, true)));
  setRole("sales", false);
  drawWire(protect, false);

  const redraw = () => { drawWire(brain, false); drawWire(protect, false); };
  new ResizeObserver(redraw).observe(document.body);
  document.fonts?.ready.then(redraw);
  document.fonts?.addEventListener?.("loadingdone", redraw);
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { seen.unobserve(e.target); drawWire(e.target, true); }
  }), { threshold: .4 });
  [brain, protect].forEach(d => seen.observe(d));

  /* Zumen-Agent: 原本 → 下書き → 承認済み → 原本 */
  const zumen = $("#zumen-demo"), go = $("#zumen-go"), verdict = $("#zumen-v");
  const STEPS = [
    { dia: "φ150", btn: "この指示を試す", title: "原本 Rev.1", text: "平面図、縦断図、詳細図、数量表の管径はすべてφ150です。" },
    { dia: "φ200", btn: "変更を承認する", title: "下書き：4か所をφ200に変更。確認が1件あります", text: "社内設計基準 第4.2条では、1号マンホールの接続管径はφ150まで。MH-3を2号マンホールに変える案があります。" },
    { dia: "φ200", btn: "前の版に戻す", title: "承認済み Rev.2（MH-3は2号マンホールに変更）", text: "Rev.1の原本はそのまま残っています。" },
  ];
  let step = 0;
  go.addEventListener("click", () => {
    step = (step + 1) % STEPS.length;
    const s = STEPS[step];
    zumen.classList.toggle("is-draft", step === 1);
    $$("[data-dia]", zumen).forEach(t => { t.textContent = s.dia; });
    go.textContent = s.btn;
    const b = document.createElement("b");
    b.textContent = s.title;
    verdict.replaceChildren(b, s.text);
  });

  $("#protect-fix").addEventListener("click", e => {
    const on = $("#protect-code").classList.toggle("is-fixed");
    e.currentTarget.setAttribute("aria-pressed", String(on));
    drawWire(protect, false);
  });

  /* お問い合わせ: V-Brain の /api/contact へ送る（送信先は <meta name="contact-endpoint">）。
     Chỉ báo thành công khi máy chủ trả ok. */
  const form = $("#contact-form"), result = $("#form-result"), f = form.elements;
  $$("[data-product]").forEach(a => a.addEventListener("click", () => { f.product.value = a.dataset.product; }));
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const RULES = {
    company: "会社名を入力してください。", name: "お名前を入力してください。", email: "メールアドレスを入力してください。",
    message: "ご相談内容を入力してください。", agree: "個人情報の取り扱いへの同意が必要です。",
  };
  const problem = n => {
    const el = f[n];
    if (el.type === "checkbox" ? !el.checked : !el.value.trim()) return RULES[n];
    return n === "email" && !EMAIL.test(el.value.trim()) ? "メールアドレスの形式をご確認ください。" : "";
  };
  const mark = n => {
    const msg = problem(n);
    f[n].setAttribute("aria-invalid", String(!!msg));
    $("#e-" + n).textContent = msg;
    return !msg;
  };
  Object.keys(RULES).forEach(n => f[n].addEventListener("input", () => { if (f[n].getAttribute("aria-invalid") === "true") mark(n); }));
  const say = (text, bad, link) => {
    result.classList.toggle("is-bad", !!bad);
    result.replaceChildren(text);
    if (link) {
      const a = document.createElement("a");
      a.href = "https://vnext.co.jp/contact.html"; a.textContent = "VNEXT公式サイトの窓口";
      result.append(a, "もご利用いただけます。");
    }
  };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = Object.keys(RULES).filter(n => !mark(n));
    if (bad.length) { say(""); f[bad[0]].focus(); return; }
    const v = n => f[n].value.trim();
    const btn = $('button[type="submit"]', form);
    btn.disabled = true; say("送信しています。");
    try {
      const r = await fetch($('meta[name="contact-endpoint"]').content, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          company: v("company"), name: v("name"), email: v("email"), phone: v("phone"), lang: "ja", source: "v-ai", website: f.website.value,
          message: ["【V-AI LP】お問い合わせ", "ご関心の製品: " + v("product"), "部署名・役職: " + (v("dept") || "（未記入）"), "", v("message")].join("\n"),
        }),
      });
      if (r.ok) { form.reset(); say("送信しました。2営業日以内に担当者からご連絡します。"); }
      else if (r.status === 429) say("短い時間に送信が続いたため、受け付けできませんでした。時間をおいてもう一度お試しください。", true);
      else say("送信できませんでした。入力内容は残っています。", true, true);
    } catch { say("送信できませんでした。入力内容は残っています。", true, true); }
    finally { btn.disabled = false; }
  });
})();
