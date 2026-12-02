(() => {
  const button = document.querySelector('[data-menu-btn]');
  const nav = document.querySelector('#site-nav');
  const close = () => { nav?.classList.remove('is-open'); button?.setAttribute('aria-expanded', 'false'); };
  button?.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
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
