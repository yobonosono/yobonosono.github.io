const nav = document.querySelector('#navigation');
const menu = document.querySelector('.menu');
menu.addEventListener('click', () => {
  const open = nav.toggleAttribute('data-open');
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
document.querySelector('.site-header').addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const details = nav.querySelector('details');
  if (details?.open) {
    details.open = false;
    details.querySelector('summary').focus();
  } else if (nav.hasAttribute('data-open')) {
    nav.removeAttribute('data-open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    menu.focus();
  }
});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
if (hero) {
  const strip = hero.querySelector('.slides');
  const slides = [...strip.children];
  const count = hero.querySelector('.slide-count');
  const toggle = hero.querySelector('#toggle');
  const status = hero.querySelector('#slide-status');
  let current = 0;
  let paused = motion.matches;
  let hovered = false;
  let timer;
  function select(index, announce = false) {
    current = (index + slides.length) % slides.length;
    strip.style.transform = 'translateX(' + (-100 * current) + '%)';
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.setAttribute('aria-hidden', String(i !== current));

    });
    count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    if (announce) status.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length;
  }
  function schedule() {
    clearInterval(timer);
    toggle.textContent = paused ? 'Play autoplay' : 'Pause autoplay';
    if (!paused && !hovered && !document.hidden) timer = setInterval(() => select(current + 1), 6500);
  }
  hero.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => select(current + Number(button.dataset.step), true)));
  toggle.addEventListener('click', () => { paused = !paused; schedule(); });
  hero.addEventListener('focusin', event => {
    if (!hero.contains(event.relatedTarget) && event.target.matches(':focus-visible')) { paused = true; schedule(); }
  });
  hero.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  hero.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  hero.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  motion.addEventListener('change', () => { if (motion.matches) paused = true; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  select(0);
  schedule();
}
const layers = [...document.querySelectorAll('[data-parallax]')];
if (layers.length) {
  let frame;
  function draw() {
    frame = null;
    for (const layer of layers) {
      const bounds = layer.parentElement.getBoundingClientRect();
      const wide = layer.dataset.parallax === 'wide';
      const travel = wide ? Math.min(96, bounds.height * 0.24) : 32;
      const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height);
      const drift = wide ? (progress * 2 - 1) * travel : (innerHeight / 2 - bounds.top - bounds.height / 2) * 0.085;
      const offset = Math.max(-travel, Math.min(travel, drift));
      layer.style.setProperty('--depth', motion.matches ? '0px' : offset.toFixed(2) + 'px');
    }
  }
  function requestDraw() { if (frame == null) frame = requestAnimationFrame(draw); }
  addEventListener('scroll', requestDraw, {passive:true});
  addEventListener('resize', requestDraw);
  motion.addEventListener('change', requestDraw);
  requestDraw();
}
const product = new URLSearchParams(location.search).get('product');
if (product && document.querySelector('.enquiries')) {
  for (const link of document.querySelectorAll('.enquiries a')) {
    const url = new URL(link.href);
    url.searchParams.set('body', url.searchParams.get('body').replace('Product:\n', 'Product: ' + product + '\n').replace('Product or category:\n', 'Product or category: ' + product + '\n'));
    link.href = url.href.replaceAll('+', '%20');
  }
}
