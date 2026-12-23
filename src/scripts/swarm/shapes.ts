/** Every figure the swarm can draw, as points in a box of side 1 (x right, y up). All original drawings. */
export type ShapeName = 'disc' | 'initials' | 'code' | 'browser' | 'mail' | 'arrow';

export interface Shape {
  name: ShapeName;
  /** x, y per particle, ordered by angle so that each slice of indices is one portion of the figure */
  points: Float32Array;
}

const SIDE = 320;

function raster(draw: (ctx: CanvasRenderingContext2D) => void): [number, number][] {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = ctx.strokeStyle = '#000';
  ctx.lineCap = ctx.lineJoin = 'round';
  draw(ctx);
  const { data } = ctx.getImageData(0, 0, SIDE, SIDE);
  const pixels: [number, number][] = [];
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) if (data[(y * SIDE + x) * 4 + 3] > 127) pixels.push([x, y]);
  return pixels;
}

/** Spreads `count` points evenly over the filled pixels. */
function sample(pixels: [number, number][], count: number): [number, number][] {
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = pixels[Math.min(pixels.length - 1, Math.floor(((i + Math.random()) / count) * pixels.length))];
    return [(x + Math.random()) / SIDE - 0.5, 0.5 - (y + Math.random()) / SIDE];
  });
}

function byAngle(points: [number, number][]): Float32Array {
  points.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  return new Float32Array(points.flat());
}

function text(value: string, size: number) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.font = `800 ${size}px "Inter Tight", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, SIDE / 2, SIDE / 2, SIDE - 8);
  };
}

const drawings: Record<Exclude<ShapeName, 'disc' | 'initials'>, (ctx: CanvasRenderingContext2D) => void> = {
  code(ctx) {
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(92, 92); ctx.lineTo(24, 160); ctx.lineTo(92, 228);
    ctx.moveTo(228, 92); ctx.lineTo(296, 160); ctx.lineTo(228, 228);
    ctx.moveTo(188, 62); ctx.lineTo(132, 258);
    ctx.stroke();
  },
  browser(ctx) {
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.roundRect(18, 48, 284, 224, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 98); ctx.lineTo(302, 98); ctx.stroke();
    for (const x of [46, 70, 94]) { ctx.beginPath(); ctx.arc(x, 73, 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillRect(48, 124, 104, 118);
    for (const [y, w] of [[126, 100], [154, 78], [182, 92]]) ctx.fillRect(174, y, w, 14);
    ctx.fillRect(174, 214, 62, 28);
  },
  // points right; the swarm turns it towards the card
  arrow(ctx) {
    ctx.beginPath();
    ctx.moveTo(22, 122); ctx.lineTo(170, 122); ctx.lineTo(170, 56); ctx.lineTo(304, 160);
    ctx.lineTo(170, 264); ctx.lineTo(170, 198); ctx.lineTo(22, 198);
    ctx.closePath();
    ctx.fill();
  },
  mail(ctx) {
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.roundRect(22, 68, 276, 188, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(32, 82); ctx.lineTo(160, 178); ctx.lineTo(288, 82); ctx.stroke();
  },
};

/** A round disc with a slightly feathered edge. */
function disc(count: number): [number, number][] {
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const radius = i % 12 === 0 ? 0.4 + Math.random() * 0.025 : Math.sqrt(Math.random()) * 0.4;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
}

export function buildShape(name: ShapeName, count: number, initials: string): Shape {
  if (name === 'disc') return { name, points: byAngle(disc(count)) };
  const draw = name === 'initials' ? text(initials, 190) : drawings[name];
  return { name, points: byAngle(sample(raster(draw), count)) };
}

/** Points for each digit, for the loading counter. Coordinates are relative to the digit height. */
export function buildDigits(count: number): Float32Array[] {
  return Array.from({ length: 10 }, (_, digit) => {
    const points = sample(raster(text(String(digit), 300)), count);
    const scale = SIDE / 218; // cap height of the 300px glyph
    return new Float32Array(points.flatMap(([x, y]) => [x * scale, y * scale]));
  });
}
