/* How we take it from here: adds .is-in as the section scrolls into view (plays once).
   Desktop: the line draws across all four steps and each circle lights as the line reaches it.
   Tablet and phone: each step plays as it enters, then the segment down to the next circle draws.
   Under reduced motion, or without IntersectionObserver, everything is shown at once. */
(() => {
  const sec = document.getElementById('how');
  if (!sec || !sec.classList.contains('hw')) return;
  const head = sec.querySelector('.hw-head'), list = sec.querySelector('.hw-steps');
  const steps = [...sec.querySelectorAll('.hw-step')];
  const showAll = () => { [head, list, ...steps].forEach(el => el.classList.add('is-in')); steps.forEach(s => s.classList.add('drawn')); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return showAll();

  const once = (els, cb, opts) => {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } }), opts);
    els.forEach(el => io.observe(el));
  };
  once([head], el => el.classList.add('is-in'), { threshold: 0.4 });

  if (matchMedia('(min-width: 1024px)').matches) {
    // the line takes 1.8s from circle 1 to circle 4, starting at 0.2s, so circle i lights at 0.2s + i x 0.6s
    steps.forEach((s, i) => s.style.setProperty('--d', (0.2 + i * 0.6).toFixed(2) + 's'));
    once([list], () => { list.classList.add('is-in'); steps.forEach(s => s.classList.add('is-in', 'drawn')); }, { threshold: 0.3 });
  } else {
    // each vertical dot travels from its circle to the next one
    const seg = () => steps.forEach((s, i) => { const n = steps[i + 1]; if (n) s.style.setProperty('--seg', (n.offsetTop - s.offsetTop) + 'px'); });
    seg(); addEventListener('resize', seg); if (document.fonts) document.fonts.ready.then(seg);
    list.classList.add('is-in');
    once(steps, s => { s.classList.add('is-in'); requestAnimationFrame(() => s.classList.add('drawn')); }, { threshold: 0.35, rootMargin: '0px 0px -10% 0px' });
  }
  addEventListener('beforeprint', showAll);
})();
