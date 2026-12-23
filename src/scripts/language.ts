/**
 * Changing language does not load another page: the texts of the other one are fetched and written
 * over these, so the swarm never leaves the screen. It flies an infinity sign over a curtain
 * while the texts change underneath, and goes back to where it was.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

interface Options {
  lenis: Lenis;
  sections: HTMLElement[];
  /** `loop.value` goes from 0, the swarm in its figure, to 1, the swarm running its infinity sign */
  loop: { value: number };
  reduced: boolean;
}

/** what differs between the two pages besides the text; classes and styles are the live state, left alone */
const ATTRIBUTES = ['href', 'alt', 'aria-label', 'aria-current', 'data-copied'];
/** seconds the swarm stays on its way at least, so the sign can be read */
const HOLD = 0.9;

/** Writes `next` over `live`. Both come from the same template, so their nodes pair one to one. */
function write(live: Node, next: Node) {
  if (live instanceof Element && next instanceof Element) {
    for (const name of ATTRIBUTES) {
      const value = next.getAttribute(name);
      if (value === null) live.removeAttribute(name);
      else if (live.getAttribute(name) !== value) live.setAttribute(name, value);
    }
  } else if (live.nodeType === Node.TEXT_NODE && live.nodeValue !== next.nodeValue) live.nodeValue = next.nodeValue;
  if (live.childNodes.length !== next.childNodes.length) throw new Error('The two pages do not match');
  live.childNodes.forEach((child, i) => write(child, next.childNodes[i]));
}

export function createLanguageSwitch({ lenis, sections, loop, reduced }: Options) {
  const root = document.documentElement;
  const veil = document.querySelector<HTMLElement>('.veil')!;
  let busy = false;

  const fetchPage = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status}`);
    return new DOMParser().parseFromString(await response.text(), 'text/html');
  };

  /** The texts change and the page stays on the same spot of the same section. */
  function swap(next: Document) {
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top < window.innerHeight * 0.45) index = i;
    });
    const section = sections[index];
    // relative to the section: texts, and so heights, differ between languages
    const offset = -section.getBoundingClientRect().top;

    for (const selector of ['.nav', 'main']) write(document.querySelector(selector)!, next.querySelector(selector)!);
    root.lang = next.documentElement.lang;
    document.title = next.title;
    const description = 'meta[name="description"]';
    document.querySelector<HTMLMetaElement>(description)!.content = next.querySelector<HTMLMetaElement>(description)!.content;

    const top = section.getBoundingClientRect().top + window.scrollY;
    const lowest = Math.max(0, section.offsetHeight - window.innerHeight);
    lenis.resize();
    lenis.scrollTo(Math.round(top + Math.min(offset, lowest)), { immediate: true, force: true });
    ScrollTrigger.refresh();
  }

  async function change(url: string, push: boolean) {
    if (busy) return;
    busy = true;
    const page = fetchPage(url);
    try {
      if (reduced) {
        swap(await page);
      } else {
        lenis.stop();
        root.classList.add('switching');
        const gather = gsap
          .timeline()
          .to(veil, { opacity: 1, duration: 0.45, ease: 'power1.inOut' }, 0)
          .to(loop, { value: 1, duration: 0.8, ease: 'power2.inOut' }, 0);
        const [next] = await Promise.all([page, gather.then()]);
        await new Promise((resolve) => gsap.delayedCall(HOLD, resolve));
        swap(next);
        await gsap
          .timeline()
          .to(loop, { value: 0, duration: 0.9, ease: 'power2.inOut' }, 0)
          .to(veil, { opacity: 0, duration: 0.6, ease: 'power1.inOut' }, 0.25)
          .then();
      }
      if (push) history.pushState(null, '', url);
    } catch (error) {
      // no texts to write: load the other page the plain way
      console.warn(error);
      sessionStorage.setItem('skip-loader', '1');
      location.assign(url);
      return;
    }
    root.classList.remove('switching');
    lenis.start();
    busy = false;
  }

  document.querySelectorAll<HTMLAnchorElement>('.lang a').forEach((link) => {
    link.addEventListener('click', (event) => {
      // a click that opens a new tab is left to the browser
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      if (link.hreflang !== root.lang) change(link.getAttribute('href')!, true);
    });
  });
  // the back and forward buttons move between languages too
  window.addEventListener('popstate', () => {
    const lang = location.pathname.startsWith('/en') ? 'en' : 'es';
    if (lang !== root.lang) change(location.pathname, false);
  });
}
