/* How we take it from here: adds .is-in as the section scrolls into view (plays once).
   Wide screens: the rail draws and each card rises as its node lights. Tablet and phone: each card rises as it enters.
   Under reduced motion, or without IntersectionObserver, everything is shown at once. */
(() => {
  const sec = document.getElementById('how');
  if (!sec || !sec.classList.contains('hw')) return;
  const head = sec.querySelector('.hw-head'), flow = sec.querySelector('.hw-flow');
  const cards = [...sec.querySelectorAll('.hw-card')];
  const all = [head, flow, ...cards];
  const showAll = () => all.forEach(el => el.classList.add('is-in'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return showAll();

  const once = (els, cb, opts) => {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } }), opts);
    els.forEach(el => io.observe(el));
  };
  const wide = matchMedia('(min-width: 1200px)').matches;

  once([head], el => el.classList.add('is-in'), { threshold: 0.4 });
  if (wide) {
    // card i lands when the line reaches node i (matches the delays in css/how.css)
    cards.forEach((c, i) => c.style.setProperty('--d', (0.2 + i * 0.53).toFixed(2) + 's'));
    once([flow], () => { flow.classList.add('is-in'); cards.forEach(c => c.classList.add('is-in')); }, { threshold: 0.12 });
  } else {
    flow.classList.add('is-in');
    once(cards, c => c.classList.add('is-in'), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  }
  // never leave content hidden if something stalls (e.g. a print or a jump past the section)
  addEventListener('beforeprint', showAll);
})();
