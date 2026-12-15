// LP用スクリプト。失敗しても本文・CTAはそのまま表示される。
(function () {
  "use strict";
  try {
    // 固定CTA：無料メルマガの登録ボタン（高さだけ計測）
    var bar = document.querySelector("[data-sticky-cta]");
    if (bar) {
      var size = function () { document.documentElement.style.setProperty("--sticky-cta-height", bar.offsetHeight + "px"); };
      size();
      if ("ResizeObserver" in window) new ResizeObserver(size).observe(bar);
      else window.addEventListener("resize", size);
      // ファーストビュー（ヒーロー内のCTA）が見えている間は固定CTAを隠す
      // ファーストビュー・よくある質問・最後の登録ボタン・フッターが見えている間は固定ボタンを隠す（本文やFAQに重ねない）
      if ("IntersectionObserver" in window) {
        var vis = new Set();
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
          bar.classList.toggle("is-hidden", vis.size > 0);
        });
        document.querySelectorAll(".hero, .mid-cta, #faq, .final, .lp-footer").forEach(function (el) { io.observe(el); });
      }
    }
    // クリック計測（GA4設定時のみ）。登録フォームへ移るクリックであり、登録完了ではない（完了数はオートビズ側の登録数で確認する）。
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-cta]");
      if (a && typeof window.gtag === "function") {
        window.gtag("event", "cta_click", { cta_placement: a.getAttribute("data-cta"), link_url: a.href });
      }
    });
  } catch (err) { if (window.console) console.error(err); }
})();

// 申込フォーム：締切（data-closes-at）を過ぎたら表示を消す（公開ページの更新までの補助）
const hideClosedApply = () => document.querySelectorAll("[data-closes-at]").forEach((el) => {
  const t = Date.parse(el.dataset.closesAt);
  if (t && Date.now() >= t) { const g = el.closest("[data-apply-group]"); el.remove(); if (g && !g.querySelector("[data-closes-at]")) g.remove(); }
});
hideClosedApply();
setInterval(hideClosedApply, 60000);
addEventListener("pageshow", hideClosedApply);
document.addEventListener("visibilitychange", () => { if (!document.hidden) hideClosedApply(); });

// スクロールに合わせて、各パートの見出し・本文・カードをふわっと表示する
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var targets = document.querySelectorAll("main .section .eyebrow, main .section .h2, main .section .lead, main .section .issues li, main .section .roles li, main .section .benefit-grid li, main .section .edu-list li, main .section .areas li, main .section .faq details, main .section .photo, main .cycle-figure, main .section .statement, main .section .pain-box, main .section .ba-list li, main .section .mini-list li, main .section .chips, main .section .checklist li");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  targets.forEach(function (el) {
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.classList.add("fade-up");
    el.style.transitionDelay = Math.min(sib, 5) * 80 + "ms";
    io.observe(el);
  });
})();

// 読み進め具合のバー（07）と、大事な言葉のマーカー（08）
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var marks = document.querySelectorAll("mark.marker");
  if (reduce || !("IntersectionObserver" in window)) { marks.forEach(function (m) { m.classList.add("is-in"); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -15% 0px" });
  marks.forEach(function (m) { io.observe(m); });
  var bar = document.querySelector("[data-progress]");
  if (!bar) return;
  var tick = false;
  var update = function () { var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")"; tick = false; };
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

// 印刷時はよくある質問をすべて開く
addEventListener("beforeprint", function () { document.querySelectorAll(".faq details").forEach(function (d) { d.open = true; }); });
