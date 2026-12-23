import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createCursor } from './cursor';
import { createFlight } from './flight';
import { createStepper } from './stepper';
import { createPace } from './swarm/pace';
import { createSwarm, type Intro, type Search, type Swarm } from './swarm/swarm';
import type { ShapeName } from './swarm/shapes';

gsap.registerPlugin(ScrollTrigger);
declare global { interface Window { __loaderFallback?: number } }

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const loading = root.classList.contains('js-loading');
const intro: Intro = { active: loading, fly: 0, form: 0, value: 0, fill: 0, out: 0 };

const search: Search = { active: false, from: 0, to: 0, leave: 0, seek: 0, arrow: 0, settle: 0 };

/* ---- smooth scroll, driven by the GSAP ticker ---- */
// Reduced motion keeps the browser's own scrolling
const stepper = reduced ? null : createStepper($$('.section'));
const lenis = new Lenis({ autoRaf: false, lerp: 0.09, anchors: true, virtualScroll: stepper?.virtualScroll });
stepper?.attach(lenis);
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
if (loading) {
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  lenis.stop();
}

/* ---- navigation ---- */
const sections = $$('.section');
const links = $$<HTMLAnchorElement>('.links a');
const progress = $('.progress');
const backdrop = $('.backdrop');
function updateChrome() {
  const max = root.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  progress.style.transform = `scaleX(${p})`;
  backdrop.style.setProperty('--x', `${78 - p * 50}%`);
  backdrop.style.setProperty('--y', `${35 + p * 30}%`);
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < window.innerHeight * 0.45) active = i;
  });
  links.forEach((link, i) => link.classList.toggle('on', i === active));
}
lenis.on('scroll', updateChrome);
window.addEventListener('scroll', updateChrome, { passive: true });
window.addEventListener('resize', updateChrome);
updateChrome();

const burger = $<HTMLButtonElement>('.burger');
const menu = $('.links');
const setMenu = (open: boolean) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
links.forEach((link) => link.addEventListener('click', () => setMenu(false)));
window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---- accordions and copy button ---- */
/** room the fixed nav takes at the top */
const HEADROOM = 96;
// ScrollTrigger measures again once the panels and the glide are over
const remeasure = gsap.delayedCall(0.6, () => ScrollTrigger.refresh()).pause();

function setOpen(acc: HTMLElement, open: boolean) {
  acc.classList.toggle('open', open);
  acc.querySelector('button')!.setAttribute('aria-expanded', String(open));
}

/**
 * Where the page should be once the panels have settled, so the one just opened is in view and
 * the section is never left behind. The final layout is measured without animating, then undone.
 */
function focusTarget(section: HTMLElement, items: HTMLElement[], next: HTMLElement | null) {
  const before = items.map((item) => item.classList.contains('open'));
  const from = window.scrollY;
  section.classList.add('measuring');
  items.forEach((item) => setOpen(item, item === next));
  const view = window.innerHeight;
  const box = section.getBoundingClientRect();
  const top = box.top + window.scrollY;
  const lowest = top + Math.max(0, box.height - view);
  let target = from;
  if (next) {
    const card = section.querySelector('.card')!.getBoundingClientRect();
    const item = next.getBoundingClientRect();
    // a card that fits stays with its section; a taller one centres the open panel
    target = card.bottom + window.scrollY <= top + view - 16 ? top : item.top + window.scrollY - Math.max(HEADROOM, (view - item.height) / 2);
    target = Math.max(top, target);
  }
  items.forEach((item, i) => setOpen(item, before[i]));
  void section.offsetHeight;
  section.classList.remove('measuring');
  return Math.round(Math.min(target, lowest));
}

$$('.acc').forEach((acc) => {
  acc.querySelector('button')!.addEventListener('click', () => {
    const section = acc.closest<HTMLElement>('.section')!;
    const items = Array.from(section.querySelectorAll<HTMLElement>('.acc'));
    // one panel at a time: opening one closes the rest
    const next = acc.classList.contains('open') ? null : acc;
    const target = focusTarget(section, items, next);
    items.forEach((item) => setOpen(item, item === next));
    remeasure.restart(true);
    if (Math.abs(target - window.scrollY) < 2) return;
    if (reduced) window.scrollTo(0, target);
    else lenis.scrollTo(target, { duration: 0.45, easing: (t) => 1 - Math.pow(1 - t, 3) });
  });
});

/* ---- language switch: the other page opens where this one was left ---- */
interface Place { section: number; offset: number; open: number[] }

$$('.lang a').forEach((a) =>
  a.addEventListener('click', () => {
    let section = 0;
    sections.forEach((el, i) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.45) section = i;
    });
    // relative to the section: texts, and so heights, differ between languages
    const offset = window.scrollY - (sections[section].getBoundingClientRect().top + window.scrollY);
    const open = $$('.acc').flatMap((acc, i) => (acc.classList.contains('open') ? [i] : []));
    sessionStorage.setItem('skip-loader', '1');
    sessionStorage.setItem('place', JSON.stringify({ section, offset, open } satisfies Place));
  }),
);

const saved = sessionStorage.getItem('place');
sessionStorage.removeItem('place');
const place: Place | null = saved ? JSON.parse(saved) : null;

function restorePlace() {
  if (!place) return;
  const section = sections[place.section];
  $$('.acc').forEach((acc, i) => {
    acc.closest('.section')!.classList.add('measuring');
    setOpen(acc, place.open.includes(i));
  });
  const top = section.getBoundingClientRect().top + window.scrollY;
  const lowest = Math.max(0, section.offsetHeight - window.innerHeight);
  const y = Math.round(top + Math.min(place.offset, lowest));
  history.scrollRestoration = 'manual';
  window.scrollTo(0, y);
  lenis.scrollTo(y, { immediate: true, force: true });
  $$('.measuring').forEach((el) => el.classList.remove('measuring'));
}
restorePlace();

const copy = $<HTMLButtonElement>('#copy');
const copyLabel = copy.textContent!;
copy.addEventListener('click', async () => {
  const email = copy.dataset.email!;
  try {
    await navigator.clipboard.writeText(email);
    copy.textContent = copy.dataset.copied!;
  } catch {
    copy.textContent = email;
  }
  setTimeout(() => (copy.textContent = copyLabel), 2000);
});

/* ---- scroll position of the swarm: one step per section ---- */
const steps = sections.map(() => 0);
sections.slice(1).forEach((section, i) => {
  const set = (self: ScrollTrigger) => (steps[i + 1] = self.progress);
  ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'top top', onUpdate: set, onRefresh: set });
});

/* ---- entrances ---- */
if (!reduced) {
  $$('.card').forEach((card) => {
    gsap.from(card.children, { y: 26, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: card, start: 'top 78%', once: true } });
  });
}

/* ---- swarm ---- */
function startSwarm(): Swarm | null {
  try {
    const swarm = createSwarm(
      $<HTMLCanvasElement>('.swarm'),
      sections.map((s) => ({ shape: s.dataset.shape as ShapeName, card: s.dataset.side as 'left' | 'right' })),
      $('.logo .mono').textContent!,
      reduced,
    );
    const pace = createPace();
    const shades = $$('.shade');
    gsap.ticker.add((time, delta) => {
      const scroll = steps.reduce((sum, v) => sum + v, 0);
      const dt = delta / 1000;
      const section = Math.round(scroll);
      // with reduced motion the figure simply swaps
      swarm.render(time, dt, reduced ? { from: section, to: section, t: 0 } : pace(scroll, dt), intro, search);
      // soft shadows that travel with each portion of the swarm, lit from the top left
      swarm.portions.forEach(({ x, y, radius }, i) => {
        const scale = Math.max(1.2, (radius * 3.2) / 100);
        shades[i].style.transform = `translate3d(${x + radius * 0.22 - 50}px, ${y + radius * 0.4 - 50}px, 0) scale(${scale})`;
      });
    });
    if (!reduced) {
      createFlight({
        lenis,
        sections,
        search,
        current: () => Math.round(steps.reduce((sum, v) => sum + v, 0)),
        intercept: (handler) => stepper?.intercept(handler),
      });
    }
    window.addEventListener('pointermove', (e) => swarm.move(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && swarm.leave());
    document.addEventListener('pointerleave', () => swarm.leave());
    window.addEventListener('pointerdown', (e) => {
      if (!(e.target as Element).closest('a, button, .nav')) swarm.burst(e.clientX, e.clientY);
    });
    return swarm;
  } catch (error) {
    console.warn('WebGL no disponible', error);
    return null;
  }
}

/* ---- loading screen ---- */
function showPage(delay = 0) {
  gsap.fromTo('[data-reveal]', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, delay, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' });
}

function finishLoading() {
  intro.active = false;
  root.classList.remove('js-loading');
  lenis.start();
  ScrollTrigger.refresh();
}

function playLoader(swarm: Swarm) {
  const label = $('.loader-label');
  const word = label.textContent!;
  const flood = $('.flood');
  const loaded = new Promise<void>((resolve) => (document.readyState === 'complete' ? resolve() : window.addEventListener('load', () => resolve(), { once: true })));
  const count = () => (label.textContent = `${word} ${Math.round(intro.value)}%`);

  const timeline = gsap.timeline();
  timeline
    .to(intro, { fly: 1, duration: 1.7, ease: 'power1.inOut' })
    .to(intro, { form: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.3')
    .to(intro, { value: 90, duration: 1.7, ease: 'power1.inOut', onUpdate: count })
    // the last stretch waits for the page itself
    .add(() => {
      timeline.pause();
      loaded.then(() => timeline.resume());
    })
    .to(intro, { value: 100, duration: 0.5, ease: 'power1.out', onUpdate: count })
    .to(intro, { fill: 1, duration: 1, ease: 'power3.in' }, '+=0.25')
    .to(label, { opacity: 0, duration: 0.3 }, '<')
    .to(flood, { opacity: 1, duration: 0.4, ease: 'power1.in' }, '-=0.4')
    .add(() => {
      $('.loader').style.display = 'none';
      const home = swarm.anchor(0);
      const x = window.innerWidth / 2 + home.x;
      const y = window.innerHeight / 2 - home.y;
      gsap.fromTo(flood, { clipPath: `circle(150% at ${x}px ${y}px)` }, { clipPath: `circle(0% at ${x}px ${y}px)`, duration: 1.2, ease: 'power3.inOut' });
      gsap.to('.nav', { opacity: 1, duration: 0.6, delay: 0.8, clearProps: 'opacity' });
      showPage(0.7);
    })
    .to(intro, { out: 1, duration: 1.7, ease: 'power1.inOut' })
    .add(finishLoading);
}

createCursor($('.cursor'));

async function start() {
  await document.fonts.load('800 200px "Inter Tight"').catch(() => []);
  // once more, now that the fonts have settled the heights
  restorePlace();
  const swarm = startSwarm();
  clearTimeout(window.__loaderFallback);
  if (loading && swarm) playLoader(swarm);
  else {
    finishLoading();
    $('.flood').style.display = 'none';
    if (!reduced) showPage();
  }
}
start();
