/**
 * One gesture, one step: however hard the wheel or finger flicks, the page glides to the next
 * stop and no further, so no figure of the swarm is ever skipped.
 *
 * A stop is the top of each section, plus intermediate ones for sections taller than the screen.
 */
import type Lenis from 'lenis';

const DURATION = 2.1;
/** on phones the same glide feels slow: a swipe expects a quicker answer */
const PHONE_DURATION = 1.1;
const PHONE = '(max-width: 600px), (pointer: coarse) and (max-height: 600px)';
/** silence after which the next wheel event counts as a new gesture (trackpads keep sending inertia) */
const QUIET = 180;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** softer than `ease`, so the page starts moving as soon as the finger does */
const phoneEase = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export function createStepper(sections: HTMLElement[]) {
  let lenis: Lenis;
  let moving = false;
  let lastWheel = 0;
  let lastSize = 0;
  let spent = false; // the current gesture has already taken its step
  let safety = 0;
  const touch = { total: 0, done: false };
  let override: (() => void) | null = null;

  function stops() {
    const view = window.innerHeight;
    const max = document.documentElement.scrollHeight - view;
    const out: number[] = [];
    for (const section of sections) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const extra = section.offsetHeight - view;
      out.push(top);
      if (extra > 24) {
        const parts = Math.ceil(extra / (view * 0.7));
        for (let i = 1; i <= parts; i++) out.push(top + (extra * i) / parts);
      }
    }
    return out.map((y) => Math.round(Math.min(max, Math.max(0, y))));
  }

  function step(direction: 1 | -1) {
    if (override) return override();
    if (moving || lenis.isStopped) return;
    const from = window.scrollY;
    const list = stops();
    const to = direction > 0 ? list.find((y) => y > from + 4) : list.reverse().find((y) => y < from - 4);
    if (to === undefined) return;
    moving = true;
    const release = () => {
      moving = false;
      clearTimeout(safety);
    };
    const phone = window.matchMedia(PHONE).matches;
    // a step inside a tall section covers less than a screen: it takes half the time of a jump
    const within = Math.abs(to - from) < window.innerHeight * 0.85;
    const duration = (phone ? PHONE_DURATION : DURATION) * (within ? 0.5 : 1);
    safety = window.setTimeout(release, duration * 1000 + 400);
    lenis.scrollTo(to, { duration, easing: phone ? phoneEase : ease, onComplete: release });
  }

  function wheel(event: WheelEvent) {
    event.preventDefault();
    const now = performance.now();
    const size = Math.abs(event.deltaY);
    // a new gesture: after a pause, or a clear new push on top of fading inertia
    if (now - lastWheel > QUIET || (size > lastSize * 2 && size > 40)) spent = false;
    lastWheel = now;
    lastSize = size;
    if (spent || (moving && !override) || size < 4 || size < Math.abs(event.deltaX)) return;
    spent = true;
    step(event.deltaY > 0 ? 1 : -1);
  }

  /** Lenis hands every wheel and touch event here; returning false keeps it from scrolling freely. */
  function virtualScroll({ deltaY, event }: { deltaY: number; event: Event }) {
    if ('ctrlKey' in event && event.ctrlKey) return false; // pinch zoom stays native
    if (event.type === 'wheel') wheel(event as WheelEvent);
    else if (event.type === 'touchstart') {
      touch.total = 0;
      touch.done = false;
    } else if (event.type === 'touchmove' && (event as TouchEvent).touches.length === 1) {
      if (event.cancelable) event.preventDefault();
      touch.total += deltaY;
      if (!touch.done && Math.abs(touch.total) > 36) {
        touch.done = true;
        step(touch.total > 0 ? 1 : -1);
      }
    }
    return false;
  }

  function keys(event: KeyboardEvent) {
    const onControl = (event.target as Element).closest?.('a, button, input, textarea, select');
    if (event.altKey || event.ctrlKey || event.metaKey || (event.key === ' ' && onControl)) return;
    let direction: 1 | -1;
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)) direction = 1;
    else if (event.key === 'ArrowUp' || event.key === 'PageUp' || event.key === ' ') direction = -1;
    else return;
    event.preventDefault();
    step(direction);
  }

  return {
    virtualScroll,
    /** While set, gestures call `handler` instead of moving a step. */
    intercept(handler: (() => void) | null) {
      override = handler;
    },
    attach(instance: Lenis) {
      lenis = instance;
      window.addEventListener('keydown', keys);
      // after rotating or resizing, settle on the closest stop again
      let width = window.innerWidth;
      let timer = 0;
      window.addEventListener('resize', () => {
        if (window.innerWidth === width) return;
        width = window.innerWidth;
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          const y = window.scrollY;
          const nearest = stops().reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
          lenis.scrollTo(nearest, { immediate: true });
        }, 200);
      });
    },
  };
}
