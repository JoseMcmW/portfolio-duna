/**
 * The change of figure moves with the page: it starts, eases and ends with the scroll.
 */

/** most sections per second the swarm goes through, so a long jump from the menu stays readable */
const LIMIT = 2.5;

export function createPace() {
  // the first figure is the one of the section the page opens on
  let stage: number | null = null;

  /** `scroll` is the position in sections: 0 is the first one, 1.5 is halfway from the second to the third. */
  return function pace(scroll: number, dt: number) {
    const most = LIMIT * Math.min(dt, 0.05);
    stage ??= scroll;
    stage += Math.max(-most, Math.min(most, scroll - stage));
    const from = Math.floor(stage);
    return { from, to: Math.ceil(stage), t: stage - from };
  };
}
