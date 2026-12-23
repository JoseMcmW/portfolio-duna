/**
 * The buttons marked `data-fly` do not jump: the swarm leaves its figure and goes looking for the
 * section while the page drifts there, points at it with an arrow and then takes its figure.
 */
import gsap from 'gsap';
import type Lenis from 'lenis';
import type { Search } from './swarm/swarm';

interface Options {
  lenis: Lenis;
  sections: HTMLElement[];
  search: Search;
  /** figure the swarm is showing right now */
  current: () => number;
  /** lets a wheel, key or finger gesture reach us instead of moving one step */
  intercept: (handler: (() => void) | null) => void;
}

/** seconds; the scroll starts once the swarm has let go of its figure and ends before the arrow holds */
const SCROLL_DELAY = 0.7;
const SCROLL_DURATION = 4.4;
const sine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export function createFlight({ lenis, sections, search, current, intercept }: Options) {
  let timeline: gsap.core.Timeline | null = null;

  function stop() {
    timeline?.kill();
    timeline = null;
    search.active = false;
    document.documentElement.classList.remove('flying');
    intercept(null);
  }

  function fly(to: number, arrow: boolean) {
    const top = () => Math.round(sections[to].getBoundingClientRect().top + window.scrollY);
    // already flying: the figure to leave is the one it was looking for
    const from = search.active ? search.to : current();
    stop();
    Object.assign(search, { active: true, from, to, leave: 0, seek: 0, arrow: 0, settle: 0 });
    // on top of the cards, so the search can be followed all the way
    document.documentElement.classList.add('flying');

    let hurried = false;
    intercept(() => {
      if (hurried) return;
      hurried = true;
      timeline?.timeScale(4);
      lenis.scrollTo(top(), { duration: 0.9 });
    });

    timeline = gsap
      .timeline({ onComplete: stop })
      .to(search, { leave: 1, duration: 1.1, ease: 'power1.inOut' }, 0)
      .to(search, { seek: 1, duration: 5, ease: 'sine.inOut' }, 0.2)
      .call(() => lenis.scrollTo(top(), { duration: SCROLL_DURATION, easing: sine }), undefined, SCROLL_DELAY);

    // Without pointing (menu and «back to top»), the swarm turns straight into the figure
    if (!arrow) timeline.to(search, { settle: 1, duration: 1.8, ease: 'power1.inOut' }, 4.4);
    else {
      timeline
        .to(search, { arrow: 1, duration: 1, ease: 'power2.inOut' }, 4.7)
        // hold the arrow, then turn into the section's own figure
        .to(search, { settle: 1, duration: 1.4, ease: 'power1.inOut' }, 6.8);
    }
  }

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const to = sections.findIndex((s) => `#${s.id}` === link.getAttribute('href'));
      // any other in-page link cancels a flight in progress
      if (!link.hasAttribute('data-fly') || to < 0) return stop();
      event.preventDefault();
      event.stopPropagation();
      history.replaceState(null, '', link.hash);
      // nothing to look for if we are already there
      const there = Math.abs(sections[to].getBoundingClientRect().top) < 4;
      if (!there || search.active) fly(to, to !== 0 && link.dataset.fly !== 'direct');
    });
  });
}
