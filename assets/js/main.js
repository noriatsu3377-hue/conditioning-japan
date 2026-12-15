(() => {
  const button = document.querySelector('[data-menu-btn]');
  const nav = document.querySelector('#site-nav');
  const close = () => { nav?.classList.remove('is-open'); button?.setAttribute('aria-expanded', 'false'); };
  button?.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    button.querySelector('span') && (button.querySelector('span').textContent = open ? '－' : '＋');
    if (open) nav.querySelector('a')?.focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button?.getAttribute('aria-expanded') === 'true') { close(); button.focus(); }
  });
  nav?.addEventListener('click', event => { if(event.target.closest('a')) close(); });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), {threshold: .08});
    document.querySelectorAll('[data-reveal]').forEach(el => { el.classList.add('reveal-ready'); observer.observe(el); });
  }
  const hero = document.querySelector('.hero');
  let pending = false;
  const update = () => {
    if (!pending && hero && !motion.matches) {
      pending = true;
      requestAnimationFrame(() => { hero.style.setProperty('--hero-offset', `${Math.min(scrollY * .06, 32)}px`); pending = false; });
    }
  };
  window.addEventListener('scroll', update, {passive:true});
  motion.addEventListener('change', () => { if(motion.matches) { hero?.style.removeProperty('--hero-offset'); document.querySelectorAll('.reveal-ready').forEach(el=>el.classList.add('is-visible')); } });
})();

// 受付状態の表示切替（data-start / data-end、日本時間）。案内先LPと同じ境界時刻で切り替え、タブに戻ったときも更新する
(() => {
  let timer;
  const run = () => {
    const now = Date.now(); const bounds = [];
    document.querySelectorAll('[data-stage-text]').forEach(el => {
      const st = Date.parse(el.dataset.start), en = Date.parse(el.dataset.end);
      const k = now < st ? 'before' : now >= en ? 'after' : 'open';
      if (el.dataset[k] !== undefined) el.textContent = el.dataset[k];
      bounds.push(st, en);
    });
    document.querySelectorAll('[data-hide-after]').forEach(el => {
      const t = Date.parse(el.dataset.hideAfter); el.hidden = now >= t; bounds.push(t);
    });
    clearTimeout(timer);
    const next = bounds.filter(t => t > now).sort((a, b) => a - b)[0];
    if (next && next - now < 2147483647) timer = setTimeout(run, next - now + 200);
  };
  run();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  addEventListener('pageshow', run);
})();
