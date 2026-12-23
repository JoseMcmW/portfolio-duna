import { BufferAttribute, BufferGeometry, Color, OrthographicCamera, Points, Scene, ShaderMaterial, SRGBColorSpace, WebGLRenderer } from 'three';
import { buildDigits, buildShape, type ShapeName } from './shapes';

export interface Station {
  shape: ShapeName;
  /** side the card takes; the swarm takes the other one */
  card: 'left' | 'right';
}

/** Driven by the loading timeline; every field goes from 0 to 1 except `value`. */
export interface Intro { active: boolean; /** section the page opens on */ section: number; fly: number; form: number; value: number; fill: number; out: number }

/** A change from one figure to another, `t` going from 0 to 1. */
export interface Change { from: number; to: number; t: number }

/** A trip to another section, driven by flight.ts; progress fields go from 0 to 1. */
export interface Search { active: boolean; from: number; to: number; leave: number; seek: number; arrow: number; settle: number }

const GROUPS = 5;
const CARD_TOP = 0.54;
const TAU = Math.PI * 2;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the search goes, as fractions of the screen from its centre. */
const ROUTE: [number, number][] = [[-0.28, 0.24], [0.3, 0.08], [-0.24, -0.2], [0.08, 0.22]];

/** Smooth curve through the points (Catmull-Rom), `s` from 0 to 1. */
function along(points: [number, number][], s: number, out: { x: number; y: number }) {
  const span = points.length - 1;
  const k = Math.min(span - 1, Math.floor(s * span));
  const t = s * span - k;
  const p0 = points[Math.max(0, k - 1)];
  const p1 = points[k];
  const p2 = points[k + 1];
  const p3 = points[Math.min(span, k + 2)];
  const curve = (i: 0 | 1) =>
    0.5 * (2 * p1[i] + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t * t * t);
  out.x = curve(0);
  out.y = curve(1);
}

/** Resolves any CSS colour (tokens, color-mix…) to a three.js colour. */
function token(name: string): Color {
  const probe = document.createElement('i');
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
}

export function createSwarm(canvas: HTMLCanvasElement, stations: Station[], initials: string, reduced: boolean) {
  const count = window.innerWidth <= 600 ? 6000 : window.innerWidth <= 1023 ? 9000 : 14000;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  const camera = new OrthographicCamera(-1, 1, 1, -1, -100, 100);
  const scene = new Scene();

  const shapes = stations.map((s) => buildShape(s.shape, count, initials));
  const digits = buildDigits(1200);
  const arrowPoints = buildShape('arrow', count, initials).points;
  // Centre of each portion of each figure, so a portion can travel as one small swarm
  const centres = shapes.map(({ points }) => {
    const out = new Float32Array(GROUPS * 2);
    const per = count / GROUPS;
    for (let i = 0; i < count; i++) {
      const g = Math.floor(i / per);
      out[g * 2] += points[i * 2] / per;
      out[g * 2 + 1] += points[i * 2 + 1] / per;
    }
    return out;
  });

  const seed = new Float32Array(count);
  const seed2 = new Float32Array(count);
  const shade = new Float32Array(count);
  const position = new Float32Array(count * 3);
  const base = new Float32Array(count * 2); // where the figure wants the particle
  const push = new Float32Array(count * 2); // displacement caused by the pointer
  const velocity = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    seed[i] = Math.random();
    seed2[i] = Math.random();
    shade[i] = Math.random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(shade, 1));
  const material = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: { uSize: { value: 3 }, uColor: { value: token('--color-swarm') }, uDeep: { value: token('--color-swarm-deep') } },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uSize;
      varying float vShade;
      void main() {
        vShade = aSeed;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (0.65 + 0.7 * fract(aSeed * 7.31)) * (1.0 + position.z * 0.002);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uDeep;
      varying float vShade;
      void main() {
        if (length(gl_PointCoord - 0.5) > 0.5) discard;
        gl_FragColor = vec4(mix(uDeep, uColor, smoothstep(0.08, 0.3, vShade)), 0.97);
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  let width = 0;
  let height = 0;
  let dpr = 1;
  const narrow = () => width <= 1023; // same breakpoint as the stacked layout
  function resize() {
    width = window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /** Where each figure sits, in pixels from the centre of the screen. */
  function anchor(index: number) {
    if (narrow()) {
      // fills the room above the card, which starts at CARD_TOP (see global.css)
      const room = height * CARD_TOP;
      return { x: 0, y: height / 2 - (room + 70) / 2, size: Math.min(width * 0.95, (room - 70) * 1.25) };
    }
    const side = stations[index].card === 'left' ? 1 : -1;
    return { x: side * Math.min(width * 0.245, 400), y: -height * 0.02, size: Math.min(width * 0.44, height * 0.7, 640) };
  }

  const a = { x: 0, y: 0, z: 0 };
  const b = { x: 0, y: 0, z: 0 };
  /** Particle `i` as part of figure `index`, alive: the blob breathes, the rest sway slightly. */
  function place(index: number, i: number, time: number, at: ReturnType<typeof anchor>, out: typeof a) {
    const { points: p, name } = shapes[index];
    let x = p[i * 2];
    let y = p[i * 2 + 1];
    let z = 0;
    if (name === 'disc') {
      // stays a circle: it floats and breathes while the dots circulate inside it
      const radius = Math.hypot(x, y);
      const angle = Math.atan2(y, x) + (reduced ? 0 : Math.sin(time * 0.6 + seed[i] * TAU) * 0.09 + time * 0.05);
      const breathe = reduced ? 1 : 1 + 0.018 * Math.sin(time * 1.1);
      x = Math.cos(angle) * radius * breathe;
      y = Math.sin(angle) * radius * breathe + (reduced ? 0 : Math.sin(time * 0.8) * 0.025);
      z = (seed2[i] - 0.5) * 60;
    } else if (!reduced) {
      const yaw = Math.sin(time * 0.45 + index) * 0.28;
      z = x * Math.sin(yaw) * at.size + (seed2[i] - 0.5) * 24;
      x *= Math.cos(yaw);
    }
    out.x = at.x + x * at.size;
    out.y = at.y + y * at.size;
    out.z = z;
  }

  /** A point inside a small buzzing cloud around the origin. */
  function buzz(i: number, time: number, radius: number, out: typeof a) {
    const angle = seed[i] * TAU + time * (1.6 + seed2[i] * 3) * (i % 2 ? 1 : -1);
    const r = radius * Math.sqrt(seed2[i]) * (0.8 + 0.2 * Math.sin(time * 5 + seed[i] * 40));
    out.x = Math.cos(angle) * r;
    out.y = Math.sin(angle * 1.3) * r * 0.75;
    out.z = Math.sin(angle) * r;
  }

  const target = { x: 0, y: 0, z: 0 };
  const cloud = { x: 0, y: 0, z: 0 };

  function scrollTarget(i: number, { from, to, t }: Change, time: number, anchors: ReturnType<typeof anchor>[]) {
    if (from === to || t <= 0) return place(from, i, time, anchors[from], target);
    if (t >= 1) return place(to, i, time, anchors[to], target);

    const g = Math.floor((i * GROUPS) / count);
    const u = smooth(clamp((t - g * 0.075 - seed[i] * 0.12) / 0.58));
    const swarming = Math.pow(Math.sin(Math.PI * u), 0.55);
    place(from, i, time, anchors[from], a);
    place(to, i, time, anchors[to], b);

    // Each portion flies its own arc, as one buzzing cluster
    const A = anchors[from];
    const B = anchors[to];
    const heading = g * 2.4 + from * 1.7;
    const arc = Math.sin(Math.PI * u);
    const cx = mix(A.x + centres[from][g * 2] * A.size, B.x + centres[to][g * 2] * B.size, u) + Math.cos(heading) * arc * width * 0.17;
    const cy = mix(A.y + centres[from][g * 2 + 1] * A.size, B.y + centres[to][g * 2 + 1] * B.size, u) + Math.sin(heading) * arc * height * 0.27;
    buzz(i, time, 34 + A.size * 0.07, cloud);
    target.x = mix(mix(a.x, b.x, u), cx + cloud.x, swarming);
    target.y = mix(mix(a.y, b.y, u), cy + cloud.y, swarming);
    target.z = mix(mix(a.z, b.z, u), cloud.z, swarming);
  }

  function introTarget(i: number, intro: Intro, time: number, home: ReturnType<typeof anchor>) {
    // 1. flight in from the left, weaving
    const f = clamp(intro.fly * 1.3 - seed[i] * 0.3);
    buzz(i, time, 30 + 60 * f, cloud);
    let x = mix(-width * 0.6, 0, f) + cloud.x;
    let y = Math.sin(f * Math.PI * 2.4) * height * 0.24 * (1 - f) + cloud.y;
    let z = cloud.z;

    // 2. the counter
    if (intro.form > 0) {
      const label = String(Math.round(intro.value));
      const slot = i % label.length;
      const glyph = digits[Number(label[slot])];
      const k = (Math.floor(i / label.length) % (glyph.length / 2)) * 2;
      const size = Math.min(width * 0.3, height * 0.3, 260);
      const gx = (slot - (label.length - 1) / 2) * size * 0.72 + glyph[k] * size + (seed[i] - 0.5) * 5;
      const gy = glyph[k + 1] * size + (seed2[i] - 0.5) * 5 + Math.sin(time * 3 + seed[i] * 30) * 2;
      const m = smooth(clamp(intro.form * 1.3 - seed2[i] * 0.3));
      x = mix(x, gx, m);
      y = mix(y, gy, m);
      z = mix(z, 0, m);
    }

    // 3. rush at the screen until it is covered
    const sx = (seed[i] - 0.5) * width * 1.15;
    const sy = (((seed2[i] * 13.7) % 1) - 0.5) * height * 1.15;
    if (intro.fill > 0) {
      x = mix(x, sx, intro.fill);
      y = mix(y, sy, intro.fill);
    }

    // 4. the same in reverse, whirling into the figure of the section on screen
    if (intro.out > 0) {
      place(intro.section, i, time, home, a);
      const u = smooth(clamp(intro.out * 1.25 - seed[i] * 0.25));
      const swirl = Math.sin(Math.PI * u) * (90 + 120 * seed2[i]);
      const angle = seed[i] * TAU + u * 4;
      x = mix(sx, a.x, u) + Math.cos(angle) * swirl;
      y = mix(sy, a.y, u) + Math.sin(angle) * swirl;
      z = mix(0, a.z, u);
    }
    target.x = x;
    target.y = y;
    target.z = z;
  }

  const route: [number, number][] = [];
  const spot = { x: 0, y: 0 };
  function searchTarget(i: number, search: Search, time: number, anchors: ReturnType<typeof anchor>[]) {
    const A = anchors[search.from];
    const B = anchors[search.to];
    if (i === 0) {
      route.length = 0;
      route.push([A.x, A.y]);
      for (const [x, y] of ROUTE) route.push([x * width, y * height]);
      route.push([B.x, B.y]);
    }
    // 1. let go of the figure and search, strung out like a comet with a few scouts around it
    const s = clamp(search.seek * 1.08 - seed2[i] * 0.08);
    along(route, s, spot);
    const scout = i % 9 === 0;
    buzz(i, time, scout ? 90 + 150 * seed[i] : 30 + Math.min(width, 900) * 0.07, cloud);
    const loop = Math.sin(Math.PI * s) * 46;
    let x = spot.x + Math.cos(s * TAU * 5) * loop + cloud.x;
    let y = spot.y + Math.sin(s * TAU * 5) * loop + cloud.y;
    let z = cloud.z;
    const l = smooth(clamp(search.leave * 1.3 - seed[i] * 0.3));
    if (l < 1) {
      place(search.from, i, time, A, a);
      x = mix(a.x, x, l);
      y = mix(a.y, y, l);
      z = mix(a.z, z, l);
    }

    // 2. an arrow that nudges towards the card
    const m = smooth(clamp(search.arrow * 1.3 - seed2[i] * 0.3));
    if (m > 0) {
      const size = B.size * 0.72;
      const nudge = (0.5 + 0.5 * Math.sin(time * 5.5)) * 22;
      const px = arrowPoints[i * 2];
      const py = arrowPoints[i * 2 + 1];
      let gx: number;
      let gy: number;
      if (narrow()) {
        gx = B.x + py * size;
        gy = B.y - px * size - nudge;
      } else {
        const towards = stations[search.to].card === 'left' ? -1 : 1;
        gx = B.x + towards * (px * size + nudge);
        gy = B.y + py * size;
      }
      x = mix(x, gx, m);
      y = mix(y, gy, m);
      z = mix(z, 0, m);
    }

    // 3. the figure of the section
    const u = smooth(clamp(search.settle * 1.35 - seed[i] * 0.35));
    if (u > 0) {
      place(search.to, i, time, B, b);
      x = mix(x, b.x, u);
      y = mix(y, b.y, u);
      z = mix(z, b.z, u);
    }
    target.x = x;
    target.y = y;
    target.z = z;
  }

  /** Sends the swarm, from wherever it is, to run an infinity sign across the middle of the screen. */
  function loopTarget(i: number, weight: number, time: number) {
    const u = smooth(clamp(weight * 1.35 - seed[i] * 0.35));
    if (u <= 0) return;
    // as wide as the screen allows, on a phone upright or on its side as much as on a desktop
    const reach = Math.min(width * 0.38, height * 0.8, 300);
    // strung out behind the head, denser towards it
    const tail = Math.pow(seed2[i], 1.6);
    const t = time * 4.2 - tail * TAU * 0.78;
    const sin = Math.sin(t);
    const cos = Math.cos(t);
    const x = (reach * cos) / (1 + sin * sin);
    const y = (reach * 1.25 * sin * cos) / (1 + sin * sin);
    buzz(i, time, (10 + reach * 0.13) * (1 - tail * 0.7), cloud);
    // the way there and back curls
    const swirl = Math.sin(Math.PI * u) * (60 + 110 * seed2[i]);
    const curl = seed[i] * TAU + u * 4;
    target.x = mix(target.x, x + cloud.x, u) + Math.cos(curl) * swirl;
    target.y = mix(target.y, y + cloud.y, u) + Math.sin(curl) * swirl;
    target.z = mix(target.z, cloud.z, u);
  }

  const sums = new Float64Array(GROUPS * 4);
  const portions = Array.from({ length: GROUPS }, () => ({ x: 0, y: 0, radius: 0 }));
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false };
  let started = false;

  return {
    anchor,
    /** Screen position and radius of each portion, as of the last frame. */
    portions,
    move(clientX: number, clientY: number) {
      const x = clientX - width / 2;
      const y = height / 2 - clientY;
      if (pointer.active) {
        pointer.vx = x - pointer.x;
        pointer.vy = y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    },
    leave() {
      pointer.active = false;
    },
    /** A click scatters everything nearby. */
    burst(clientX: number, clientY: number) {
      if (reduced) return;
      const x = clientX - width / 2;
      const y = height / 2 - clientY;
      for (let i = 0; i < count; i++) {
        const dx = base[i * 2] + push[i * 2] - x;
        const dy = base[i * 2 + 1] + push[i * 2 + 1] - y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance > 300) continue;
        const force = (1 - distance / 300) * (500 + 900 * seed2[i]);
        velocity[i * 2] += (dx / distance) * force;
        velocity[i * 2 + 1] += (dy / distance) * force;
      }
    },
    render(time: number, dt: number, change: Change, intro: Intro, search: Search, loop = 0) {
      const step = Math.min(dt, 0.05);
      const anchors = stations.map((_, i) => anchor(i));
      const follow = reduced || !started ? 1 : 1 - Math.exp(-step * 14);
      const damping = Math.exp(-step * 5);
      const interactive = pointer.active && !reduced && !intro.active;
      const radius = 95;
      started = true;
      sums.fill(0);

      for (let i = 0; i < count; i++) {
        if (intro.active) introTarget(i, intro, time, anchors[intro.section]);
        else if (search.active) searchTarget(i, search, time, anchors);
        else scrollTarget(i, change, time, anchors);
        if (loop > 0) loopTarget(i, loop, time);
        const i2 = i * 2;
        base[i2] += (target.x - base[i2]) * follow;
        base[i2 + 1] += (target.y - base[i2 + 1]) * follow;

        if (interactive) {
          const dx = base[i2] + push[i2] - pointer.x;
          const dy = base[i2 + 1] + push[i2 + 1] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2) || 1;
            const near = 1 - d / radius;
            velocity[i2] += (dx / d) * near * 2600 * step + pointer.vx * near * 7;
            velocity[i2 + 1] += (dy / d) * near * 2600 * step + pointer.vy * near * 7;
          }
        }
        // spring back home
        velocity[i2] = (velocity[i2] - push[i2] * 30 * step) * damping;
        velocity[i2 + 1] = (velocity[i2 + 1] - push[i2 + 1] * 30 * step) * damping;
        push[i2] += velocity[i2] * step;
        push[i2 + 1] += velocity[i2 + 1] * step;

        const wander = reduced ? 0 : 1.4;
        position[i * 3] = base[i2] + push[i2] + Math.sin(time * 2.6 + seed[i] * 60) * wander;
        position[i * 3 + 1] = base[i2 + 1] + push[i2 + 1] + Math.cos(time * 2.2 + seed2[i] * 60) * wander;
        position[i * 3 + 2] = Math.max(-100, Math.min(100, target.z));

        const o = Math.floor((i * GROUPS) / count) * 4;
        const px = position[i * 3];
        const py = position[i * 3 + 1];
        sums[o] += px;
        sums[o + 1] += py;
        sums[o + 2] += px * px;
        sums[o + 3] += py * py;
      }
      const per = count / GROUPS;
      portions.forEach((portion, g) => {
        const x = sums[g * 4] / per;
        const y = sums[g * 4 + 1] / per;
        const spread = Math.sqrt(Math.max(0, sums[g * 4 + 2] / per - x * x + sums[g * 4 + 3] / per - y * y));
        portion.x = width / 2 + x;
        portion.y = height / 2 - y;
        portion.radius = spread * 1.7;
      });
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      // Dots swell while the swarm comes at the screen, and shrink on the way back
      const swell = intro.active ? (intro.out > 0 ? 1 - smooth(clamp(intro.out * 1.6)) : intro.fill * intro.fill) : 0;
      material.uniforms.uSize.value = (width <= 600 ? 2.6 : 3.3) * dpr * (1 + swell * 16);
      geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    },
  };
}

export type Swarm = ReturnType<typeof createSwarm>;
