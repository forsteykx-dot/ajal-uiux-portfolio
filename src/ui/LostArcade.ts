import type { ArcadeTrackData } from "../audio/soundEngine";
import type { Stage } from "../gl/Stage";
import { PHONE_MEDIA } from "../gl/utils";
import { CursorHint } from "./Cursors";
import {
  PALETTE,
  HIM_ANCHOR,
  COFFEE,
  HOURGLASS,
  HEART,
  HEART_EMPTY,
  arrowCursor,
  coinFrames,
  coinSheetUrl,
  himBigFrames,
  loadHimSprites,
  shieldRing,
  HimSprites,
} from "./Pixels";

const FONT_FAMILY = `"Press Start 2P"`;
const FONT_CHARS = ` 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!?.,:-+/'"()&<>%*#©`;
const GLYPH_SIZE = 8;

let fontSheet: HTMLCanvasElement | null = null;
const fontCache = new Map<string, HTMLCanvasElement>();
let fontPromise: Promise<void> | null = null;

function prepareArcadeFont(): Promise<void> {
  if (!fontPromise) {
    fontPromise = (async () => {
      if (!document.querySelector("link[data-arcade-font]")) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=block";
        link.dataset.arcadeFont = "";
        const wait = new Promise((res) => {
          link.onload = res;
          link.onerror = res;
        });
        document.head.append(link);
        await wait;
      }
      await document.fonts.load(`8px ${FONT_FAMILY}`).catch(() => null);
      const canvas = document.createElement("canvas");
      canvas.width = 448;
      canvas.height = GLYPH_SIZE;
      const ctx = canvas.getContext("2d")!;
      ctx.font = `8px ${FONT_FAMILY}, monospace`;
      ctx.textBaseline = "top";
      ctx.fillStyle = "#fff";
      [...FONT_CHARS].forEach((ch, idx) => ctx.fillText(ch, idx * GLYPH_SIZE, 0));
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
      ctx.putImageData(img, 0, 0);
      fontSheet = canvas;
      fontCache.clear();
    })();
  }
  return fontPromise;
}

function coloredFontSheet(color: string): HTMLCanvasElement | null {
  if (!fontSheet) return null;
  let sheet = fontCache.get(color);
  if (!sheet) {
    sheet = document.createElement("canvas");
    sheet.width = fontSheet.width;
    sheet.height = fontSheet.height;
    const ctx = sheet.getContext("2d")!;
    ctx.drawImage(fontSheet, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    fontCache.set(color, sheet);
  }
  return sheet;
}

function drawArcadeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: "left" | "center" | "right" = "left",
  scale = 1,
): void {
  const sheet = coloredFontSheet(color);
  if (!sheet) return;
  const step = GLYPH_SIZE * scale;
  const totalW = text.length * step;
  let cx = Math.round(align === "center" ? x - totalW / 2 : align === "right" ? x - totalW : x);
  for (const ch of text.toUpperCase()) {
    const idx = FONT_CHARS.indexOf(ch);
    if (idx > 0) ctx.drawImage(sheet, idx * GLYPH_SIZE, 0, GLYPH_SIZE, GLYPH_SIZE, cx, Math.round(y), step, step);
    cx += step;
  }
}

const MARK_PALETTE = ["#ffb4c8", "#ff7ea0", "#ff4f7c", "#ff295e", "#ff295e", "#e01c52", "#b81448"];

const pathFour = (ox: number): string => {
  const pt = (x: number, y: number) => `${ox + x} ${6 + y}`;
  return `M${pt(138, 0)}L${pt(180, 0)}L${pt(180, 301)}L${pt(227, 301)}L${pt(227, 338)}L${pt(180, 338)}L${pt(180, 434)}L${pt(138, 434)}L${pt(138, 338)}L${pt(0, 338)}L${pt(0, 304)}ZM${pt(138, 98)}L${pt(45, 301)}L${pt(138, 301)}Z`;
};

const pathOval = (cx: number, cy: number, rx: number, ry: number): string => {
  const [kx, ky] = [rx * 0.6, ry * 0.6];
  return `M${cx} ${cy - ry}C${cx + kx} ${cy - ry} ${cx + rx} ${cy - ky} ${cx + rx} ${cy}C${cx + rx} ${cy + ky} ${cx + kx} ${cy + ry} ${cx} ${cy + ry}C${cx - kx} ${cy + ry} ${cx - rx} ${cy + ky} ${cx - rx} ${cy}C${cx - rx} ${cy - ky} ${cx - kx} ${cy - ry} ${cx} ${cy - ry}Z`;
};

const MARK_PATHS = [pathFour(0), pathOval(354, 223, 116, 223) + pathOval(354, 223, 71, 183), pathFour(482)];

function buildLostMarkMarkup(): string {
  return `<div class="lost-mark" role="img" aria-label="404, page not found"><svg viewBox="0 0 709 446" aria-hidden="true">
    <defs><clipPath id="lost-line"><rect x="-1" y="-1" width="711" height="448"/></clipPath></defs>
    <g clip-path="url(#lost-line)">${MARK_PATHS.map((d, idx) => `<path class="lost-digit" style="--n:${idx}" fill-rule="evenodd" d="${d}"/>`).join("")}</g>
  </svg></div>`;
}

const CELL_FILL = 1;
const CELL_RIM = 2;
const RIM_COLORS: Record<number, [number, number, number]> = {
  0: [0, 0, 0],
  1: [0, 0, 0],
  2: [255, 41, 94],
};
const BAYER_NORM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
const FLOOD_DUR = 1.5;
const FLOOD_POW = 2.4;

interface TrailGrid {
  cols: number;
  rows: number;
  cell: number;
  noise: Float32Array;
}

function makeNoiseField(cols: number, rows: number): Float32Array {
  const out = new Float32Array(cols * rows);
  for (const [scale, weight] of [
    [11, 0.6],
    [4, 0.4],
  ]) {
    const [gw, gh] = [Math.ceil(cols / scale) + 2, Math.ceil(rows / scale) + 2];
    const rand = Float32Array.from({ length: gw * gh }, () => Math.random());
    const at = (x: number, y: number) => rand[y * gw + x];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const [fx, fy] = [x / scale, y / scale];
        const [ix, iy] = [Math.floor(fx), Math.floor(fy)];
        const [dx, dy] = [fx - ix, fy - iy];
        const [ux, uy] = [dx * dx * (3 - 2 * dx), dy * dy * (3 - 2 * dy)];
        const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * ux;
        const b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * ux;
        out[y * cols + x] += (a + (b - a) * uy) * weight;
      }
    }
  }
  return out;
}

function distanceTransform({ cols, rows, cell }: TrailGrid, isSeed: (idx: number) => boolean): Float32Array {
  const dist = new Float32Array(cols * rows).fill(1e9);
  for (let i = 0; i < dist.length; i++) if (isSeed(i)) dist[i] = 0;
  const [straight, diag] = [cell, cell * 1.414];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (x > 0) dist[i] = Math.min(dist[i], dist[i - 1] + straight);
      if (y > 0) {
        dist[i] = Math.min(dist[i], dist[i - cols] + straight);
        if (x > 0) dist[i] = Math.min(dist[i], dist[i - cols - 1] + diag);
        if (x < cols - 1) dist[i] = Math.min(dist[i], dist[i - cols + 1] + diag);
      }
    }
  }
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = cols - 1; x >= 0; x--) {
      const i = y * cols + x;
      if (x < cols - 1) dist[i] = Math.min(dist[i], dist[i + 1] + straight);
      if (y < rows - 1) {
        dist[i] = Math.min(dist[i], dist[i + cols] + straight);
        if (x < cols - 1) dist[i] = Math.min(dist[i], dist[i + cols + 1] + diag);
        if (x > 0) dist[i] = Math.min(dist[i], dist[i + cols - 1] + diag);
      }
    }
  }
  return dist;
}

function stampSegment(
  field: Float32Array,
  { cols, rows, cell }: TrailGrid,
  [x0, y0]: [number, number],
  [x1, y1]: [number, number],
  radius: number,
): void {
  const [minX, maxX] = [
    Math.max(0, Math.floor((Math.min(x0, x1) - radius) / cell)),
    Math.min(cols - 1, Math.ceil((Math.max(x0, x1) + radius) / cell)),
  ];
  const [minY, maxY] = [
    Math.max(0, Math.floor((Math.min(y0, y1) - radius) / cell)),
    Math.min(rows - 1, Math.ceil((Math.max(y0, y1) + radius) / cell)),
  ];
  const [dx, dy] = [x1 - x0, y1 - y0];
  const lenSq = dx * dx + dy * dy || 1;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const [px, py] = [(x + 0.5) * cell - x0, (y + 0.5) * cell - y0];
      const u = clamp((px * dx + py * dy) / lenSq, 0, 1);
      const val = radius - Math.hypot(px - u * dx, py - u * dy);
      const idx = y * cols + x;
      if (val > field[idx]) field[idx] = val;
    }
  }
}

class BayerTrail {
  flooding = false;
  flooded = false;
  grid: TrailGrid = { cols: 1, rows: 1, cell: 1, noise: new Float32Array(1) };
  slow = 120;
  fast = 175;
  room = 95;
  warp = 260;
  field = new Float32Array(1);
  reach = 120;
  dist: Float32Array | null = null;
  far = 0;
  t = 0;

  fit(grid: TrailGrid): void {
    this.grid = grid;
    this.clear();
  }

  clear(): void {
    this.flooding = this.flooded = false;
    this.reset();
  }

  reset(): void {
    this.field = new Float32Array(this.grid.cols * this.grid.rows);
    this.dist = null;
    this.t = 0;
    this.reach = this.slow;
  }

  flood(x: number, y: number): void {
    this.flooding = true;
    this.startFlood(x, y);
  }

  outline(cells: Uint8Array, rim: number): void {
    const { cols, rows } = this.grid;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (
          cells[i] === CELL_FILL &&
          ((x > 0 && !cells[i - 1]) ||
            (x < cols - 1 && !cells[i + 1]) ||
            (y > 0 && !cells[i - cols]) ||
            (y < rows - 1 && !cells[i + cols]))
        ) {
          cells[i] = rim;
        }
      }
    }
  }

  step(dt: number, from: [number, number] | null, to: [number, number] | null): boolean {
    if (this.flooding) {
      this.t += dt;
      if (this.t >= FLOOD_DUR) this.flooded = true;
      return true;
    }
    const { field } = this;
    let active = false;
    const decay = 95 * dt;
    for (let i = 0; i < field.length; i++) {
      if (field[i] <= 0) continue;
      field[i] = Math.max(0, field[i] - decay);
      if (field[i] > 0) active = true;
    }
    if (from && to && (from[0] !== to[0] || from[1] !== to[1])) {
      const speed = Math.hypot(to[0] - from[0], to[1] - from[1]) / Math.max(dt, 1 / 240);
      this.reach += (this.slow + (this.fast - this.slow) * Math.min(1, speed / 1100) - this.reach) * Math.min(1, dt * 8);
      stampSegment(field, this.grid, from, to, this.reach);
      active = true;
    }
    return active;
  }

  startFlood(x: number, y: number): void {
    const { field } = this;
    if (!field.some((v) => v > 0)) stampSegment(field, this.grid, [x, y], [x, y], this.slow);
    this.dist = distanceTransform(this.grid, (i) => field[i] > 0);
    this.far = this.dist.reduce((m, v) => Math.max(m, v), 0) + this.warp + this.room;
    this.t = 0;
  }

  get wave(): number {
    return this.dist ? this.far * Math.min(1, this.t / FLOOD_DUR) ** FLOOD_POW : 0;
  }

  eachLead(cb: (idx: number, lead: number, x: number, y: number) => void): void {
    const { cols, rows, noise } = this.grid;
    const { field, dist, warp } = this;
    const wave = this.wave;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const val = dist ? Math.max(field[i], wave - dist[i] - noise[i] * warp) : field[i];
        if (val > 0) cb(i, val, x, y);
      }
    }
  }

  paint(cells: Uint8Array): void {
    const { noise } = this.grid;
    this.eachLead((idx, lead, x, y) => {
      if (lead - BAYER_NORM[(y & 3) * 4 + (x & 3)] * 50 - noise[idx] * 45 > 0) {
        cells[idx] = CELL_FILL;
      }
    });
    this.outline(cells, CELL_RIM);
  }
}

const LEVELS = [
  { name: "SPACE", at: 0 },
  { name: "SKY", at: 125 },
  { name: "PARIS", at: 300 },
  { name: "SEOUL", at: 500 },
  { name: "NIGHT CITY", at: 725 },
  { name: "THE VOID", at: 1000 },
];

const levelFor = (metres: number): number => LEVELS.reduce((acc, lvl, i) => (metres >= lvl.at ? i : acc), 0);
const worldT = (frame: { metres: number }, idx: number): number =>
  clamp((frame.metres - LEVELS[idx].at) / (LEVELS[idx + 1].at - LEVELS[idx].at));

const SEAM_SHARE = 0.5;
type RGB = [number, number, number];
const parseHex = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const mixRgb = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function putDitheredPixel(data: Uint8ClampedArray, w: number, x: number, y: number, rgb: RGB, spread = 10): void {
  const o = (y * w + x) * 4;
  const d = (BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * spread;
  data[o] = Math.min(248, Math.round((rgb[0] + d) / 8) * 8);
  data[o + 1] = Math.min(248, Math.round((rgb[1] + d) / 8) * 8);
  data[o + 2] = Math.min(248, Math.round((rgb[2] + d) / 8) * 8);
  data[o + 3] = 255;
}

function makePixelCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 1831565813) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOISE_SIDE = 128;
const NOISE_TABLE = (() => {
  const rand = mulberry32(404);
  return Float32Array.from({ length: NOISE_SIDE * NOISE_SIDE }, () => rand());
})();

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const sample = (sx: number, sy: number) => NOISE_TABLE[((sy & 127) * NOISE_SIDE + (sx & 127)) | 0];
  return (
    sample(xi, yi) * (1 - u) * (1 - v) +
    sample(xi + 1, yi) * u * (1 - v) +
    sample(xi, yi + 1) * (1 - u) * v +
    sample(xi + 1, yi + 1) * u * v
  );
}

function fbmNoise(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x, y) * amp;
    norm += amp;
    amp *= 0.5;
    x *= 2.03;
    y *= 2.03;
  }
  return sum / norm;
}

function sampleCurve(pts: Array<[number, number]>, t: number): number {
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [p0, p1] = [pts[i - 1], pts[i]];
      const u = (t - p0[0]) / (p1[0] - p0[0] || 1);
      return p0[1] + (p1[1] - p0[1]) * u;
    }
  }
  return pts[pts.length - 1][1];
}

function sampleRamp(colors: RGB[], t: number): RGB {
  const scaled = clamp(t) * (colors.length - 1);
  const idx = Math.min(colors.length - 2, Math.floor(scaled));
  return mixRgb(colors[idx], colors[idx + 1], scaled - idx);
}

interface SunSpec {
  x: number;
  y: number;
  r: number;
  glow: number;
  core: string;
  halo: string;
}

function paintSkyGradient(w: number, h: number, stops: string[], sun?: SunSpec, spread = 10): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(w, h);
  const img = ctx.createImageData(canvas.width, canvas.height);
  const ramp = stops.map(parseHex);
  const core = sun ? parseHex(sun.core) : null;
  const halo = sun ? parseHex(sun.halo) : null;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      let col = sampleRamp(ramp, y / canvas.height);
      if (sun && core && halo) {
        const d = Math.hypot(x - sun.x, (y - sun.y) * 1.05);
        col = d < sun.r ? core : mixRgb(col, halo, Math.exp(-(((d - sun.r) / sun.glow) ** 2)) * 0.85);
      }
      putDitheredPixel(img.data, canvas.width, x, y, col, spread);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function paintRidge(
  w: number,
  h: number,
  heights: Float32Array,
  colors: { body: string; lit: string; shade: string; haze: string; rim: string },
  opts: { depth: number; grain: number; rock: number; seed: number; haze?: number },
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const res = makePixelCanvas(w, h);
  const img = res.ctx.createImageData(res.canvas.width, res.canvas.height);
  const [body, lit, shade, haze, rim] = [colors.body, colors.lit, colors.shade, colors.haze, colors.rim].map(parseHex);
  const width = res.canvas.width;
  for (let x = 0; x < width; x++) {
    const ridgeY = heights[x];
    const slope = clamp((heights[Math.max(0, x - 3)] - heights[Math.min(width - 1, x + 3)]) / 5, -1, 1);
    for (let y = Math.max(0, Math.ceil(ridgeY)); y < res.canvas.height; y++) {
      const d = y - ridgeY;
      const depth = clamp(d / opts.depth);
      const grain = fbmNoise((x + opts.seed) * opts.grain, y * opts.grain * 1.4 + opts.seed, 3) - 0.5;
      const rock = fbmNoise((x + d * 0.35 + opts.seed) * opts.rock, d * opts.rock * 0.45, 3) - 0.5;
      const light = slope * (1 - depth * 0.7) + grain * 1.1 + rock * 2.4 * (1 - depth * 0.8);
      let col = light > 0 ? mixRgb(body, lit, clamp(light)) : mixRgb(body, shade, clamp(-light));
      col = mixRgb(col, haze, clamp(depth ** 1.4 * (opts.haze ?? 0.75)));
      if (d < 1.5) col = mixRgb(col, rim, 0.75);
      putDitheredPixel(img.data, width, x, y, col, 9);
    }
  }
  res.ctx.putImageData(img, 0, 0);
  return res;
}

function paintCloudHeap(seed: number, w: number, h: number, colors: string[]): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const ramp = colors.map(parseHex);
  const cw = res.canvas.width;
  const ch = res.canvas.height;
  const tops = Float32Array.from({ length: cw }, (_, x) => {
    const u = x / cw;
    return Math.sin(u * Math.PI) ** 0.75 * (0.35 + 0.65 * fbmNoise(u * w * 0.022 + seed * 3.1, seed * 0.7, 3) ** 0.8 * 1.5);
  });
  const base = ch * 0.82;
  const img = res.ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (y + (fbmNoise(x * 0.03, seed * 1.7, 2) - 0.5) * ch * 0.14 > base) continue;
      const top = tops[Math.max(0, Math.min(cw - 1, Math.round(x)))];
      const frac = (base - y) / base / Math.max(0.02, top) + (fbmNoise(x * 0.05 + seed, y * 0.075, 3) - 0.5) * 0.7;
      if (frac > 1) continue;
      const n = fbmNoise(x * 0.045 + seed, y * 0.08 + seed, 3) - 0.5;
      const shade = clamp(0.06 + (1 - frac) * 0.74 + n * 0.42 + (x / cw - 0.5) * 0.14);
      putDitheredPixel(img.data, cw, x, y, sampleRamp(ramp, shade), 12);
    }
  }
  res.ctx.putImageData(img, 0, 0);
  return res.canvas;
}

function paintDriftCloud(seed: number, w: number, h: number, colors: string[]): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const ramp = colors.map(parseHex);
  const cw = res.canvas.width;
  const ch = res.canvas.height;
  const img = res.ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const nx = (x / cw - 0.5) * 2;
      const arch = clamp(1 - nx * nx);
      const mid = 0.5 + (fbmNoise(x * 0.008 + seed, seed, 2) - 0.5) * 0.5;
      const dens =
        Math.exp(-(((y / ch - mid) / (0.08 + arch * 0.26)) ** 2)) *
        (0.45 + fbmNoise(x * 0.022 + seed * 2, y * 0.2 + seed, 4) * 1.15) *
        (0.25 + arch);
      if (dens < 0.62) continue;
      const tone = clamp(1.25 - dens + (y / ch - 0.5) * -0.5 + (fbmNoise(x * 0.05, y * 0.3 + seed, 2) - 0.5) * 0.5);
      putDitheredPixel(img.data, cw, x, y, sampleRamp(ramp, tone), 12);
    }
  }
  res.ctx.putImageData(img, 0, 0);
  return res.canvas;
}

function paintNamsanTower(ctx: CanvasRenderingContext2D, cx: number, groundY: number): { x: number; y: number } {
  const row = (y: number, width: number, lit: string, mid: string, shade: string) => {
    const x = cx - Math.round(width / 2);
    const w = Math.round(width);
    const lw = Math.max(1, Math.round(w * 0.3));
    const sw = Math.max(1, Math.round(w * 0.25));
    ctx.fillStyle = mid;
    ctx.fillRect(x, y, w, 1);
    ctx.fillStyle = lit;
    ctx.fillRect(x, y, lw, 1);
    ctx.fillStyle = shade;
    ctx.fillRect(x + w - sw, y, sw, 1);
  };
  let y = groundY;
  for (let i = 0; i < 6; i++) row(--y, 42, "#f2c2a8", "#a87a98", "#5a3f78");
  ctx.fillStyle = "#ffd27a";
  for (let i = 0; i < 12; i++) if (i % 3) ctx.fillRect(cx - 19 + i * 3, y + 2, 2, 1);
  for (let i = 0; i < 5; i++) row(--y, 26, "#ffd9bc", "#c094a8", "#6a4a84");
  for (let i = 0; i < 46; i++) {
    const w = 10 - (i / 46) * 3.5;
    if (i % 12 === 11) row(--y, w + 1, "#e8b8a4", "#8a6a94", "#4a3a70");
    else row(--y, w, "#ffe6cc", "#d6a8b0", "#7a5a92");
  }
  for (let i = 0; i < 6; i++) row(--y, 8 + i * 2.6, "#ffe6cc", "#c898a8", "#6a4c88");
  for (let i = 0; i < 2; i++) row(--y, 26, "#fff1dc", "#e0b8b8", "#8a6a98");
  for (let i = 0; i < 4; i++) {
    row(--y, 26, "#5a4a7c", "#3a2c5c", "#241c44");
    ctx.fillStyle = i === 1 || i === 2 ? "#ffd27a" : "#c8905c";
    for (let x = 0; x < 11; x++) if (x % 2 === 0 || i === 1) ctx.fillRect(cx - 11 + x * 2, y, 1, 1);
  }
  for (let i = 0; i < 2; i++) row(--y, 26, "#fff1dc", "#e0b8b8", "#8a6a98");
  row(--y, 28, "#ffd9bc", "#a87a98", "#5a3f78");
  for (let i = 0; i < 4; i++) row(--y, 18 - i, "#ffe6cc", "#c898a8", "#6a4c88");
  for (let i = 0; i < 3; i++) row(--y, 12, "#d8a8b0", "#8a6a94", "#4a3a70");
  for (let i = 0; i < 12; i++) {
    const red = Math.floor(i / 3) % 2 === 0;
    row(--y, 5, red ? "#ff5a5a" : "#ffffff", red ? "#d8283c" : "#d8c8c8", red ? "#8a1c3c" : "#8a7a98");
  }
  for (let i = 0; i < 12; i++) {
    const red = Math.floor(i / 3) % 2 === 1;
    row(--y, 3, red ? "#ff5a5a" : "#ffffff", red ? "#d8283c" : "#d8c8c8", red ? "#8a1c3c" : "#8a7a98");
  }
  ctx.fillStyle = "#e8d8d8";
  ctx.fillRect(cx, y - 10, 1, 10);
  return { x: cx, y: y - 11 };
}

function paintSeoulBuildings(w: number, h: number, baseH: number, seed: number): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(w, h);
  const rand = mulberry32(seed);
  const rows: Array<[string, string, string, number, number, number]> = [
    ["#3a2860", "#7a3f78", "#b05a78", 0.32, 0.8, 0],
    ["#1e1a48", "#5a3066", "#d06a6a", 0.5, 1, baseH * 0.3],
  ];
  for (const [body, edge, topCol, winChance, heightScale, minAdd] of rows) {
    for (let x = -6; x < w; ) {
      const bw = 12 + Math.floor(rand() * 26);
      const bh = minAdd + 6 + rand() ** 1.6 * baseH * heightScale;
      const top = Math.round(baseH + minAdd * 0.3 - bh);
      ctx.fillStyle = body;
      ctx.fillRect(x, top, bw, h);
      ctx.fillStyle = edge;
      ctx.fillRect(x, top, 2, h);
      ctx.fillStyle = topCol;
      ctx.fillRect(x, top, bw, 1);
      for (let wy = top + 3; wy < h; wy += 3) {
        for (let wx = x + 3; wx < x + bw - 1; wx += 3) {
          if (rand() <= winChance) {
            ctx.fillStyle = rand() < 0.8 ? "#ffc870" : "#ff9a60";
            ctx.fillRect(wx, wy, 1, 1);
          }
        }
      }
      x += bw + (rand() < 0.2 ? 2 : 0);
    }
  }
  return canvas;
}

function paintHanRiver(w: number, h: number): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const img = res.ctx.createImageData(res.canvas.width, res.canvas.height);
  const ramp = ["#ffb46e", "#ff7a58", "#e0406e", "#8a2c78", "#3a2264", "#1e1a48"].map(parseHex);
  for (let y = 0; y < res.canvas.height; y++) {
    for (let x = 0; x < res.canvas.width; x++) {
      const ny = (y - 12) / Math.min(h - 12, 220);
      const n = fbmNoise(x * 0.012, y * 0.32, 3) - 0.5;
      let col = sampleRamp(ramp, ny + n * 0.55);
      const beam = Math.exp(-(((x - w * 0.26) / (w * 0.06 + y * 0.12)) ** 2));
      if (n + beam * 0.5 > 0.38) col = mixRgb(col, parseHex("#ffe6a8"), beam * 0.9);
      putDitheredPixel(img.data, res.canvas.width, x, y, col, 12);
    }
  }
  res.ctx.putImageData(img, 0, 0);
  const { ctx } = res;
  ctx.fillStyle = "#1e1a48";
  ctx.fillRect(0, 0, w, 4);
  for (let x = 14; x < w; x += 44) {
    ctx.fillStyle = "#241c50";
    ctx.fillRect(x, 8, 5, 8);
    ctx.fillStyle = "rgba(30, 20, 70, 0.45)";
    ctx.fillRect(x - 1, 16, 7, 10);
  }
  ctx.fillStyle = "#2e2258";
  ctx.fillRect(0, 5, w, 4);
  ctx.fillStyle = "#c0606e";
  ctx.fillRect(0, 5, w, 1);
  for (let x = 4; x < w; x += 8) {
    ctx.fillStyle = x % 16 === 4 ? "#ffe6a8" : "#ff9a70";
    ctx.fillRect(x, 8, 1, 1);
  }
  return res.canvas;
}

const HANGUL_GLYPHS: Record<string, string[]> = {
  서: [
    "..........#.",
    "....#.....#.",
    "....#.....#.",
    "....#.....#.",
    "...###....#.",
    "...#.#..###.",
    "..#...#...#.",
    "..#...#...#.",
    ".#.....#..#.",
    "#.......#.#.",
    "..........#.",
    "..........#.",
  ],
  울: [
    "....####....",
    "...#....#...",
    "....####....",
    "............",
    "############",
    ".....##.....",
    "..#########.",
    "..........#.",
    "..#########.",
    "..#.........",
    "..#########.",
    "............",
  ],
  치: [
    "...##.....#.",
    ".#######..#.",
    "....#.....#.",
    "...#.#....#.",
    "..#...#...#.",
    ".#.....#..#.",
    "#.......#.#.",
    "..........#.",
    "..........#.",
    "..........#.",
    "............",
    "............",
  ],
  킨: [
    "#######...#.",
    "......#...#.",
    "#######...#.",
    "......#...#.",
    ".....#....#.",
    "...##.....#.",
    "..........#.",
    "..#.........",
    "..#.........",
    "..#########.",
    "............",
    "............",
  ],
  노: [
    "..#.........",
    "..#.........",
    "..#.........",
    "..#.........",
    "..#########.",
    "............",
    ".....##.....",
    ".....##.....",
    "############",
    "............",
    "............",
    "............",
  ],
  래: [
    "######.#..#.",
    ".....#.#..#.",
    ".....#.#..#.",
    "######.####.",
    "#......#..#.",
    "#......#..#.",
    "######.#..#.",
    ".......#..#.",
    ".......#..#.",
    "............",
    "............",
    "............",
  ],
  방: [
    "#...#....#..",
    "#...#....#..",
    "#####....##.",
    "#...#....#..",
    "#####....#..",
    "............",
    "...######...",
    "..#......#..",
    "..#......#..",
    "...######...",
    "............",
    "............",
  ],
  약: [
    "...####..#..",
    "..#....#.##.",
    "..#....#.#..",
    "...####..##.",
    ".........#..",
    "............",
    "..########..",
    ".........#..",
    ".........#..",
    ".........#..",
    "............",
    "............",
  ],
  국: [
    "..########..",
    ".........#..",
    ".........#..",
    "............",
    "############",
    ".....##.....",
    "............",
    "..########..",
    ".........#..",
    ".........#..",
    "............",
    "............",
  ],
};

const NEON_SIGNS = [
  { text: "서울", colour: "#ff295e", core: "#ffd0dc" },
  { text: "치킨", colour: "#ffb030", core: "#fff0c0" },
  { text: "노래방", colour: "#30c8ff", core: "#d8f4ff" },
  { text: "약국", colour: "#50e880", core: "#e0ffe8" },
];

function drawNeonSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sign: { text: string; colour: string; core: string },
  scale: number,
): void {
  const chars = [...sign.text];
  const w = 12 * scale + 4;
  const h = chars.length * 13 * scale + 5;
  ctx.fillStyle = sign.colour;
  for (const [pad, alpha] of [
    [9, 0.07],
    [6, 0.1],
    [3, 0.16],
  ]) {
    ctx.globalAlpha = alpha;
    ctx.fillRect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#07061a";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = sign.colour;
  ctx.fillRect(x, y, w, 1);
  ctx.fillRect(x, y + h - 1, w, 1);
  ctx.fillRect(x, y, 1, h);
  ctx.fillRect(x + w - 1, y, 1, h);
  chars.forEach((ch, ci) => {
    HANGUL_GLYPHS[ch]?.forEach((row, ry) =>
      [...row].forEach((px, rx) => {
        if (px !== "#") return;
        ctx.fillStyle = scale > 1 ? sign.colour : sign.core;
        ctx.fillRect(x + 2 + rx * scale, y + 3 + ci * 13 * scale + ry * scale, scale, scale);
        if (scale > 1) {
          ctx.fillStyle = sign.core;
          ctx.fillRect(x + 2 + rx * scale, y + 3 + ci * 13 * scale + ry * scale, scale - 1, scale - 1);
        }
      }),
    );
  });
}

function paintNightBlock(seed: number, w: number, h: number, rightSide: number, unitNum: string): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(w, h);
  const rand = mulberry32(seed);
  ctx.fillStyle = ["#16143a", "#1b1640", "#141836", "#1e1638"][Math.floor(rand() * 4)];
  ctx.fillRect(0, 0, w, h);
  const rowH = 9 + Math.floor(rand() * 3);
  const colW = 7 + Math.floor(rand() * 3);
  for (let wy = 4; wy < h - rowH; wy += rowH) {
    ctx.fillStyle = "#2c2654";
    ctx.fillRect(1, wy + rowH - 2, w - 2, 1);
    for (let wx = 3; wx < w - colW; wx += colW) {
      const lit = rand();
      ctx.fillStyle = lit > 0.8 ? "#ffc870" : lit > 0.7 ? "#e08a58" : lit > 0.66 ? "#7ab0e8" : "#0c0b24";
      ctx.fillRect(wx, wy, colW - 3, rowH - 5);
      if (lit > 0.7 && rand() < 0.35) {
        ctx.fillStyle = "#c87850";
        ctx.fillRect(wx, wy, Math.ceil((colW - 3) / 2), rowH - 5);
      }
    }
  }
  const fontScale = w >= 54 ? 2 : 1;
  const bandH = 8 * fontScale + 10;
  ctx.fillStyle = "#332c60";
  ctx.fillRect(0, 10, w, bandH);
  drawArcadeText(ctx, unitNum, w / 2, 15, "#d8d0f0", "center", fontScale);
  ctx.fillStyle = "#6a4a90";
  ctx.fillRect(rightSide ? 0 : w - 2, 0, 2, h);
  ctx.fillStyle = "#0a0920";
  ctx.fillRect(rightSide ? w - 2 : 0, 0, 2, h);
  const signScale = w >= 80 ? 2 : 1;
  const signW = 12 * signScale + 4;
  if (w >= 40 && rand() < 0.85) {
    const sign = NEON_SIGNS[Math.floor(rand() * NEON_SIGNS.length)];
    const signH = [...sign.text].length * 13 * signScale + 5;
    drawNeonSign(
      ctx,
      rightSide ? 6 : w - signW - 6,
      bandH + 26 + Math.floor(rand() * Math.max(1, h - bandH - signH - 50)),
      sign,
      signScale,
    );
  }
  return canvas;
}

function paintFarCity(w: number, h: number, seed: number): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(w, h);
  const rand = mulberry32(seed);
  for (const [body, win, prob] of [
    ["#2a1f58", "#7a6aa8", 0.16],
    ["#1e1a48", "#c8a070", 0.22],
  ] as const) {
    for (let x = -4; x < w; ) {
      const bw = 16 + Math.floor(rand() * 28);
      const top = Math.floor(h * 0.08 + rand() * h * 0.3);
      ctx.fillStyle = body;
      ctx.fillRect(x, top, bw, h - top);
      ctx.fillStyle = win;
      for (let wy = top + 4; wy < h; wy += 5) {
        for (let wx = x + 3; wx < x + bw - 2; wx += 4) {
          if (rand() < prob) ctx.fillRect(wx, wy, 2, 2);
        }
      }
      x += bw + Math.floor(rand() * 6);
    }
  }
  return canvas;
}

function paintLotteTower(h: number): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(70, h);
  for (let y = 0; y < h; y++) {
    const w = 8 + clamp(y / (h * 0.7)) ** 0.75 * 44;
    const x = Math.round(35 - w / 2);
    ctx.fillStyle = "#39306c";
    ctx.fillRect(x, y, Math.round(w), 1);
    ctx.fillStyle = "#7a6ab0";
    ctx.fillRect(x, y, Math.max(1, Math.round(w * 0.22)), 1);
    ctx.fillStyle = "#231d50";
    ctx.fillRect(x + Math.round(w * 0.72), y, Math.round(w * 0.28), 1);
    if (y < 22) ctx.clearRect(34, y, 2, 1);
    if (y > 26 && y % 4 === 0) {
      ctx.fillStyle = "#ffe6a8";
      for (let wx = x + 2; wx < x + w - 2; wx += 3) {
        if ((wx * 7 + y * 3) % 5 < 2) ctx.fillRect(wx, y, 1, 1);
      }
    }
  }
  return canvas;
}

function paintPlanet(r: number): HTMLCanvasElement {
  const size = Math.ceil(r * 3.4);
  const res = makePixelCanvas(size, size);
  const img = res.ctx.createImageData(size, size);
  const half = size / 2;
  const bodyRamp = ["#ffb8c8", "#d86a9a", "#8a3a8a", "#3a1f60", "#120c30"].map(parseHex);
  const ringRamp = ["#ffd8c0", "#b86a9a", "#5a3080"].map(parseHex);
  const tilt = -0.32;
  const [cs, sn] = [Math.cos(tilt), Math.sin(tilt)];
  const ringDist = (x: number, y: number) => {
    const rx = (x - half) * cs - (y - half) * sn;
    const ry = ((x - half) * sn + (y - half) * cs) / 0.26;
    return Math.hypot(rx, ry) / r;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ux = (x - half) / r;
      const uy = (y - half) / r;
      const rr = ux * ux + uy * uy;
      const rd = ringDist(x, y);
      const inRing = rd > 1.3 && rd < 1.62 && Math.floor(rd * 30) % 3 !== 0;
      const ringFront = (x - half) * sn + (y - half) * cs > 0;
      if (rr <= 1 && !(inRing && ringFront)) {
        const uz = Math.sqrt(1 - rr);
        const lit = clamp(-ux * 0.72 - uy * 0.34 + uz * 0.55);
        const band = fbmNoise(3 + ux * 1.1, (uy * cs + ux * sn) * 7, 3) - 0.5;
        putDitheredPixel(img.data, size, x, y, sampleRamp(bodyRamp, 1 - lit + band * 0.28), 18);
      } else if (inRing) {
        putDitheredPixel(img.data, size, x, y, sampleRamp(ringRamp, clamp(0.3 + (x - half) / (r * 2))), 16);
      }
    }
  }
  res.ctx.putImageData(img, 0, 0);
  return res.canvas;
}

function paintEiffel(h: number): { canvas: HTMLCanvasElement; spots: Array<[number, number]> } {
  const profile: Array<[number, number]> = [
    [0, 0.2],
    [0.08, 0.155],
    [0.176, 0.115],
    [0.26, 0.085],
    [0.355, 0.062],
    [0.45, 0.046],
    [0.6, 0.031],
    [0.72, 0.022],
    [0.85, 0.015],
    [0.9, 0.009],
    [1, 0.004],
  ];
  const halfW = (t: number) => sampleCurve(profile, t) * h;
  const w = Math.ceil(halfW(0) * 2) + 8;
  const res = makePixelCanvas(w, h + 1);
  const { ctx } = res;
  const cx = w / 2;
  const spots: Array<[number, number]> = [];
  for (let i = 0; i <= h; i++) {
    const t = i / h;
    const y = h - i;
    const hw = halfW(t);
    let arch = 0;
    if (t < 0.14) arch = (halfW(0) - h * 0.05) * Math.sqrt(1 - (t / 0.14) ** 2);
    else if (t > 0.19 && t < 0.33) arch = hw * 0.5 * (1 - (t - 0.19) / 0.14);
    const deck = Math.abs(t - 0.176) < 1.5 / h || Math.abs(t - 0.355) < 1 / h || Math.abs(t - 0.86) < 1 / h;
    const span = deck ? hw + 2 : hw;
    const x0 = Math.round(cx - span);
    const x1 = Math.max(x0, Math.round(cx + span) - 1);
    for (let x = x0; x <= x1; x++) {
      if (!deck && arch > 0 && Math.abs(x + 0.5 - cx) < arch) continue;
      let col = (x + y) % 3 === 0 || (x - y + 3 * h) % 3 === 0 ? "#a8622a" : "#f0b04a";
      if (x === x0) col = "#ffe6a0";
      else if (x === x1) col = "#8a4a20";
      if (deck) col = x === x0 ? "#fff0c0" : "#ffd27a";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
      if (t > 0.04 && t < 0.88 && (x * 7 + y * 13) % 11 === 0) spots.push([x, y]);
    }
  }
  return { canvas: res.canvas, spots };
}

function paintHaussmann(w: number, h: number, seed: number, pale: boolean): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const { ctx } = res;
  const rand = mulberry32(seed);
  const [wall, trim, roof, ridge] = pale
    ? ["#3a3a6c", "#4e4c84", "#2c3062", "#5a6098"]
    : ["#2a2c58", "#3e3e74", "#1c2048", "#46508a"];
  const lights = ["#ffd27a", "#ffc060", "#ffe6a8"];
  for (let x = -4; x < w; ) {
    const bw = 20 + Math.floor(rand() * 26);
    const yOff = 6 + Math.round(rand() * (pale ? 6 : 10));
    const roofH = 7 + Math.floor(rand() * 4);
    const bodyTop = yOff + roofH;
    ctx.fillStyle = wall;
    ctx.fillRect(x, bodyTop, bw, h - bodyTop);
    ctx.fillStyle = trim;
    ctx.fillRect(x, bodyTop, 1, h - bodyTop);
    for (let wy = bodyTop + 3, row = 0; wy < h - 2; wy += 6, row++) {
      if (row === 1 || row === 4) {
        ctx.fillStyle = "#16183a";
        ctx.fillRect(x + 1, wy + 4, bw - 2, 1);
      }
      for (let wx = x + 3; wx < x + bw - 3; wx += 5) {
        ctx.fillStyle = rand() < (pale ? 0.35 : 0.5) ? lights[Math.floor(rand() * lights.length)] : "#1c1e44";
        ctx.fillRect(wx, wy, 2, 3);
      }
    }
    for (let ry = 0; ry < roofH; ry++) {
      const inset = Math.floor(ry * 0.6);
      ctx.fillStyle = ry === roofH - 1 ? ridge : roof;
      ctx.fillRect(x + inset, bodyTop - 1 - ry, bw - inset * 2, 1);
    }
    for (let wx = x + 4; wx < x + bw - 5; wx += 7) {
      ctx.fillStyle = rand() < 0.5 ? lights[0] : "#2a2e60";
      ctx.fillRect(wx, bodyTop - 5, 2, 3);
    }
    for (let c = 0, count = 1 + Math.floor(rand() * 2); c < count; c++) {
      const cx = x + 3 + Math.floor(rand() * Math.max(1, bw - 8));
      const cy = bodyTop - roofH;
      ctx.fillStyle = "#4a3448";
      ctx.fillRect(cx, cy - 4, 4, 5);
      ctx.fillStyle = "#7a5060";
      ctx.fillRect(cx, cy - 4, 4, 1);
      ctx.fillStyle = "#b06a4a";
      for (let p = 0; p < 4; p += 2) ctx.fillRect(cx + p, cy - 6, 1, 2);
    }
    x += bw;
  }
  return res.canvas;
}

function paintMontmartre(w: number, h: number, hillX: number): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const { ctx } = res;
  const base = h * 0.6;
  const amp = h * 0.36;
  const hillY = (x: number) =>
    Math.round(base - Math.exp(-(((x - hillX) / (w * 0.15)) ** 2)) * amp - fbmNoise(x * 0.05, 3.3, 3) * 6);
  for (let x = 0; x < w; x++) {
    const y = hillY(x);
    ctx.fillStyle = "#26285a";
    ctx.fillRect(x, y, 1, h - y);
    ctx.fillStyle = "#3c3e78";
    ctx.fillRect(x, y, 1, 1);
  }
  const topY = hillY(hillX);
  const cx = Math.round(hillX);
  const dome = (dx: number, dy: number, r: number, drum: number) => {
    for (let y = 0; y < drum; y++) {
      ctx.fillStyle = "#b8b6dc";
      ctx.fillRect(dx - r + 1, dy - y, r * 2 - 1, 1);
      ctx.fillStyle = "#e4e2f6";
      ctx.fillRect(dx - r + 1, dy - y, 1, 1);
    }
    for (let y = 0; y <= r; y++) {
      const rw = Math.round(Math.sqrt(r * r - y * y));
      ctx.fillStyle = "#c8c6e8";
      ctx.fillRect(dx - rw, dy - drum - y, rw * 2 + 1, 1);
      ctx.fillStyle = "#ecebfa";
      ctx.fillRect(dx - rw, dy - drum - y, Math.max(1, Math.round(rw * 0.6)), 1);
      ctx.fillStyle = "#8c8abc";
      ctx.fillRect(dx + rw, dy - drum - y, 1, 1);
    }
    ctx.fillStyle = "#ecebfa";
    ctx.fillRect(dx, dy - drum - r - 3, 1, 3);
  };
  ctx.fillStyle = "#a8a6d2";
  ctx.fillRect(cx - 14, topY - 8, 29, 9);
  ctx.fillStyle = "#dcdaf2";
  ctx.fillRect(cx - 14, topY - 8, 29, 1);
  ctx.fillStyle = "#9896c4";
  ctx.fillRect(cx + 12, topY - 22, 4, 14);
  dome(cx + 14, topY - 22, 2, 1);
  dome(cx - 9, topY - 8, 3, 2);
  dome(cx + 9, topY - 8, 3, 2);
  dome(cx, topY - 8, 7, 4);
  return res.canvas;
}

function paintSeine(w: number, h: number, eiffelX: number): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const img = res.ctx.createImageData(res.canvas.width, res.canvas.height);
  const ramp = ["#2c3a7a", "#1e2862", "#141c4c", "#0c1238"].map(parseHex);
  const gold = parseHex("#ffc860");
  for (let y = 0; y < res.canvas.height; y++) {
    for (let x = 0; x < res.canvas.width; x++) {
      const ny = (y - 12) / Math.min(h - 12, 220);
      const n = fbmNoise(x * 0.012, y * 0.32, 3) - 0.5;
      let col = sampleRamp(ramp, ny + n * 0.5);
      const beam = Math.exp(-(((x - eiffelX) / (w * 0.035 + y * 0.08)) ** 2));
      if (n + beam * 0.5 > 0.36) col = mixRgb(col, gold, beam * 0.85);
      if (n > 0.2 && fbmNoise(x * 0.2, 7.7, 2) > 0.7) col = mixRgb(col, parseHex("#ffd27a"), 0.5);
      putDitheredPixel(img.data, res.canvas.width, x, y, col, 12);
    }
  }
  res.ctx.putImageData(img, 0, 0);
  const { ctx } = res;
  ctx.fillStyle = "#1a1c44";
  ctx.fillRect(0, 0, w, 4);
  for (let x = 0; x < w; x++) {
    const mx = ((x % 40) + 40) % 40;
    const arch = Math.round(6 * Math.sqrt(Math.max(0, 1 - ((mx - 20) / 17) ** 2)));
    ctx.fillStyle = "#3a3a6a";
    ctx.fillRect(x, 5, 1, 4 + (6 - arch));
  }
  ctx.fillStyle = "#6a6aa4";
  ctx.fillRect(0, 5, w, 1);
  for (let x = 6; x < w; x += 10) {
    ctx.fillStyle = "#ffd27a";
    ctx.fillRect(x, 3, 1, 2);
  }
  return res.canvas;
}

const bayerAlpha = (x: number, y: number, v: number): boolean => v > (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

function paintAuroraSeam(w: number, h: number): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const img = res.ctx.createImageData(w, h);
  const ramp = [
    "#0a0a2a",
    "#1d2b83",
    "#2f6fe0",
    "#8fdcff",
    "#fff1e8",
    "#ffb060",
    "#ff5e7a",
    "#7a2e96",
    "#3c2484",
    "#201a60",
  ].map(parseHex);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ny = (y - h * 0.3 * (x / w - 0.5) ** 2 * 2 - (fbmNoise(x * 0.02, 3.1, 2) - 0.5) * h * 0.05) / h;
      if (bayerAlpha(x, y, Math.min(clamp(ny / 0.28), clamp((1 - ny) / 0.16)))) {
        putDitheredPixel(img.data, w, x, y, sampleRamp(ramp, clamp(ny)), 10);
      }
    }
  }
  res.ctx.putImageData(img, 0, 0);
  const rand = mulberry32(9);
  for (let i = 0; i < w / 14; i++) {
    res.ctx.fillStyle = rand() < 0.5 ? "#ffec27" : "#fff1e8";
    res.ctx.fillRect(Math.floor(rand() * w), Math.floor(h * (0.4 + rand() * 0.35)), 1, 4 + Math.floor(rand() * 14));
  }
  return res.canvas;
}

const CLOUD_DAY = {
  heaps: ["#fff4e4", "#ffc8b4", "#ee8aa4", "#a8509c", "#5a2f84"],
  body: ["#a8509c", "#5a2f84", "#2a2470", "#142058"],
};
const CLOUD_DUSK = {
  heaps: ["#d8d8f0", "#a0a0d8", "#7068b8", "#443c90", "#241e60"],
  body: ["#443c90", "#3a2478", "#5e2480", "#a82a78"],
};

function paintCloudBank(seed: number, w: number, h: number, pal: { heaps: string[]; body: string[] }): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const ramp = pal.body.map(parseHex);
  const img = res.ctx.createImageData(w, h);
  const top = Math.round(h * 0.3);
  for (let y = top; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ny = (y - top) / (h - top);
      const n = fbmNoise(x * 0.03 + seed, y * 0.02 + seed, 3);
      if (ny > 0.5 && !bayerAlpha(x, y, clamp((1.05 - ny) * 2.4 - (0.5 - n) * 1.6))) continue;
      putDitheredPixel(img.data, w, x, y, sampleRamp(ramp, clamp(ny + (fbmNoise(x * 0.05 + seed, y * 0.09, 3) - 0.5) * 0.4)), 12);
    }
  }
  res.ctx.putImageData(img, 0, 0);
  const rand = mulberry32(seed);
  for (let x = -60; x < w; ) {
    const cw = 90 + rand() * 130;
    const ch = cw * (0.42 + rand() * 0.16);
    res.ctx.drawImage(paintCloudHeap(seed + x, cw, ch, pal.heaps), Math.round(x), Math.round(top + 6 - ch * 0.82 + rand() * 8));
    x += cw * 0.55;
  }
  return res.canvas;
}

function paintRooftopSeam(w: number, h: number): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const { ctx } = res;
  const rand = mulberry32(52);
  const deckY = Math.round(h * 0.3);
  const cutY = Math.round(h * 0.66);
  const img = ctx.createImageData(w, h);
  const wallRamp = ["#4a4c5e", "#3a3a4e", "#2a2a3c", "#1a1a2c"].map(parseHex);
  for (let y = deckY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const edge = cutY + fbmNoise(x * 0.06, 7.7, 3) * h * 0.3;
      if (y > edge) continue;
      const pipe = y > cutY - 10 && (x + y) % 12 < 2;
      putDitheredPixel(
        img.data,
        w,
        x,
        y,
        pipe ? parseHex("#ab5236") : sampleRamp(wallRamp, clamp((y - deckY) / (cutY - deckY) + (fbmNoise(x * 0.2, y * 0.2, 2) - 0.5) * 0.4)),
        12,
      );
    }
  }
  ctx.putImageData(img, 0, 0);
  for (let x = 6; x < w; ) {
    const r = rand();
    if (r < 0.4) {
      const [bw, bh] = [24 + Math.floor(rand() * 16), 16 + Math.floor(rand() * 12)];
      ctx.fillStyle = "#5a5c6e";
      ctx.fillRect(x, deckY - bh - 8, bw, bh);
      ctx.fillStyle = "#7a7c8e";
      ctx.fillRect(x, deckY - bh - 8, bw, 2);
      ctx.fillStyle = "#2a2a3c";
      ctx.fillRect(x + 3, deckY - 8, 2, 8);
      ctx.fillRect(x + bw - 5, deckY - 8, 2, 8);
      x += bw + 8;
    } else if (r < 0.7) {
      const ah = 22 + Math.floor(rand() * 26);
      ctx.fillStyle = "#2a2a3c";
      ctx.fillRect(x, deckY - ah, 2, ah);
      ctx.fillRect(x - 4, deckY - ah + 6, 10, 1);
      ctx.fillStyle = "#ff3a4a";
      ctx.fillRect(x, deckY - ah - 2, 2, 2);
      x += 14;
    } else {
      ctx.fillStyle = "#6a6c7e";
      ctx.fillRect(x, deckY - 10, 18, 10);
      ctx.fillStyle = "#2a2a3c";
      ctx.fillRect(x + 2, deckY - 8, 8, 6);
      x += 24;
    }
    x += Math.floor(rand() * 40);
  }
  ctx.fillStyle = "#ff295e";
  ctx.fillRect(0, deckY, w, 2);
  for (let i = 0; i < w / 10; i++) {
    const sz = 2 + Math.floor(rand() * 5);
    ctx.fillStyle = rand() < 0.6 ? "#3a3a4e" : "#2a2a3c";
    ctx.fillRect(Math.floor(rand() * w), Math.floor(cutY + (0.3 + rand() * 0.7) * (h - cutY - sz)), sz, sz);
  }
  return res.canvas;
}

function paintVoidSeam(w: number, h: number): HTMLCanvasElement {
  const res = makePixelCanvas(w, h);
  const { ctx } = res;
  const rand = mulberry32(13);
  const top = Math.round(h * 0.22);
  const cut = Math.round(h * 0.62);
  const img = ctx.createImageData(w, h);
  const ramp = ["#55504a", "#4a3a30", "#3e2a22", "#2c1c1c", "#1a0c18"].map(parseHex);
  for (let y = top; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (y < top + 6) putDitheredPixel(img.data, w, x, y, parseHex("#22222a"), 6);
      else putDitheredPixel(img.data, w, x, y, sampleRamp(ramp, clamp((y - top) / (h - top) + (fbmNoise(x * 0.12, y * 0.2, 2) - 0.5) * 0.45)), 14);
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.fillStyle = "#ffec27";
  for (let x = 4; x < w; x += 22) ctx.fillRect(x, top, 12, 2);
  for (let x = 6; x < w; ) {
    const d = 8 + Math.floor(rand() * 12);
    const py = Math.round(top + 16 + rand() * (cut - top - 34));
    ctx.fillStyle = ["#2f6fe0", "#ffa300", "#c2c3c7", "#008751"][Math.floor(rand() * 4)];
    for (let i = 0; i <= d; i++) {
      const rx = Math.round(Math.sqrt(Math.max(0, (d / 2) ** 2 - (i - d / 2) ** 2)));
      ctx.fillRect(x + Math.round(d / 2) - rx, py + i, rx * 2, 1);
    }
    ctx.fillStyle = "#000000";
    ctx.fillRect(x + Math.round(d / 2) - 2, py + Math.round(d / 2) - 2, 4, 4);
    x += d + 10 + Math.floor(rand() * 70);
  }
  const snap = ctx.getImageData(0, 0, w, h);
  const copy = new Uint8ClampedArray(snap.data);
  for (let y = cut; y < h; ) {
    const bh = 2 + Math.floor(rand() * 7);
    const shift = Math.floor((rand() - 0.5) * 40);
    const tint = rand();
    for (let py = y; py < Math.min(h, y + bh); py++) {
      const thresh = 1.15 - (py - cut) / (h - cut);
      for (let x = 0; x < w; x++) {
        const [dst, src] = [(py * w + x) * 4, (py * w + ((x + shift + w) % w)) * 4];
        if (bayerAlpha(x, py, thresh)) {
          snap.data[dst] = tint < 0.2 ? 255 : copy[src];
          snap.data[dst + 1] = tint > 0.8 ? 228 : copy[src + 1];
          snap.data[dst + 2] = tint > 0.4 && tint < 0.6 ? 255 : copy[src + 2];
        } else {
          snap.data[dst + 3] = 0;
        }
      }
    }
    y += bh;
  }
  ctx.putImageData(snap, 0, 0);
  return res.canvas;
}

interface DrawFrame {
  metres: number;
  pace: number;
  dt: number;
  clock: number;
  sx: number;
  sy: number;
}

class WorldsPainter {
  w = 1;
  h = 1;
  seoul?: {
    sky: HTMLCanvasElement;
    layers: Array<{ canvas: HTMLCanvasElement; top: number; travel: number; beacon?: { x: number; y: number } }>;
    drifts: Array<{ canvas: HTMLCanvasElement; x: number; y: number; speed: number; depth: number }>;
  };
  skyWorld?: {
    sky: HTMLCanvasElement;
    clouds: Array<{ canvas: HTMLCanvasElement; x: number; y: number; speed: number; depth: number }>;
  };
  paris?: {
    sky: HTMLCanvasElement;
    layers: Array<{
      canvas: HTMLCanvasElement;
      top: number;
      travel: number;
      beacon?: { x: number; y: number };
      sparkle?: Array<[number, number]>;
    }>;
    drifts: Array<{ canvas: HTMLCanvasElement; x: number; y: number; speed: number; depth: number }>;
  };
  city?: {
    sky: HTMLCanvasElement;
    far: HTMLCanvasElement;
    lotte: HTMLCanvasElement;
    columns: Array<{ parts: HTMLCanvasElement[]; total: number; x: number; scroll: number }>;
  };
  space?: {
    sky: HTMLCanvasElement;
    planet: HTMLCanvasElement;
    stars: Array<{ x: number; y: number; c: string; s: number; k: number; t: number }>;
  };
  voidWorld?: {
    sky: HTMLCanvasElement;
    bits: Array<{ x: number; y: number; w: number; c: string; k: number }>;
  };
  seams: HTMLCanvasElement[] = [];

  fit(w: number, h: number): void {
    if (w !== this.w || h !== this.h) {
      this.w = w;
      this.h = h;
      this.seoul = this.skyWorld = this.paris = this.city = this.space = this.voidWorld = undefined;
      this.seams = [];
    }
  }

  draw(ctx: CanvasRenderingContext2D, worldIdx: number, frame: DrawFrame): void {
    ctx.setTransform(1, 0, 0, 1, frame.sx * 2, frame.sy * 2);
    if (worldIdx === 0) this.drawSpace(ctx, frame);
    else if (worldIdx === 1) this.drawSky(ctx, frame);
    else if (worldIdx === 2) this.drawParis(ctx, frame);
    else if (worldIdx === 3) this.drawSeoul(ctx, frame);
    else if (worldIdx === 4) this.drawCity(ctx, frame);
    else this.drawVoid(ctx, frame);
  }

  drawFall(ctx: CanvasRenderingContext2D, frame: DrawFrame, himY: number, pxPerM: number): void {
    const { w, h } = this;
    for (let i = 1; i < LEVELS.length; i++) {
      const seamY = Math.round(himY + (LEVELS[i].at - frame.metres) * pxPerM);
      const half = Math.round((h * SEAM_SHARE) / 2);
      if (seamY + half <= 0 || seamY - half >= h) continue;
      const splitY = seamY + frame.sy * 2;
      for (const [worldIdx, y0, clipH] of [
        [i - 1, 0, splitY],
        [i, splitY, h - splitY],
      ]) {
        if (clipH <= 0) continue;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.beginPath();
        ctx.rect(0, y0, w, clipH);
        ctx.clip();
        this.draw(ctx, worldIdx, frame);
        ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, frame.sx * 2, frame.sy * 2);
      ctx.drawImage(this.paintSeam(i), 0, seamY - half);
      return;
    }
    this.draw(ctx, levelFor(frame.metres), frame);
  }

  paintSeam(idx: number): HTMLCanvasElement {
    const { w, h } = this;
    const seamH = Math.round(h * SEAM_SHARE);
    return (this.seams[idx] ??=
      idx === 1
        ? paintAuroraSeam(w, seamH)
        : idx === 2
          ? paintCloudBank(21, w, seamH, CLOUD_DAY)
          : idx === 3
            ? paintCloudBank(34, w, seamH, CLOUD_DUSK)
            : idx === 4
              ? paintRooftopSeam(w, seamH)
              : paintVoidSeam(w, seamH));
  }

  prepare(fontWait: Promise<void>): Promise<void> {
    const tasks: Array<() => unknown> = [
      () => this.paintSeoul(),
      () => this.paintSky(),
      () => this.paintParis(),
      () => this.paintSpace(),
      () => this.paintVoid(),
      ...[1, 2, 3, 4, 5].map((i) => () => this.paintSeam(i)),
    ];
    fontWait.then(() => this.paintCity());
    return new Promise<void>((resolve) => {
      const next = () => {
        const task = tasks.shift();
        if (!task) return resolve();
        task();
        requestAnimationFrame(next);
      };
      next();
    });
  }

  paintSeoul() {
    if (this.seoul) return this.seoul;
    const { w, h } = this;
    const sc = clamp(Math.min(h / 512, w / 420), 0.7, 1.6);
    const sky = paintSkyGradient(
      w,
      h,
      ["#1c1650", "#2f1a64", "#5e2480", "#a82a78", "#ff295e", "#ff5a4e", "#ff9148", "#ffc66e", "#ffe6a0"],
      { x: w * 0.25, y: h * 0.66, r: 26 * sc, glow: 110 * sc, core: "#fff6d8", halo: "#ffd27a" },
    );
    const layers: Array<{ canvas: HTMLCanvasElement; top: number; travel: number; beacon?: { x: number; y: number } }> = [];

    const bh1 = Math.round(150 * sc);
    const top1 = Math.round(h * 0.75) - bh1 - 6;
    const curve1: Array<[number, number]> = [
      [0, 0.26],
      [0.12, 0.36],
      [0.22, 0.3],
      [0.32, 0.46],
      [0.42, 0.56],
      [0.49, 0.82],
      [0.525, 0.93],
      [0.55, 1],
      [0.578, 0.88],
      [0.6, 0.97],
      [0.635, 0.68],
      [0.72, 0.54],
      [0.79, 0.72],
      [0.835, 0.8],
      [0.87, 0.6],
      [1, 0.4],
    ];
    const h1 = Float32Array.from({ length: w }, (_, x) => {
      const u = x / w;
      return bh1 + 6 - (sampleCurve(curve1, u) + (fbmNoise(u * 26, 1.3, 4) - 0.5) * 0.14) * bh1;
    });
    layers.push({
      canvas: paintRidge(
        w,
        h - top1 + h * 0.2,
        h1,
        { body: "#6a3f8a", lit: "#ffa090", shade: "#46307a", haze: "#ff8a70", rim: "#ffd0b0" },
        { depth: bh1 * 1.2, grain: 0.05, rock: 0.09, seed: 11, haze: 0.8 },
      ).canvas,
      top: top1,
      travel: h * 0.1,
    });

    const bh2 = Math.round(74 * sc);
    const top2 = Math.round(h * 0.81) - bh2 - 6;
    const h2 = Float32Array.from({ length: w }, (_, x) => {
      const u = x / w;
      return (
        bh2 +
        6 -
        (0.3 +
          0.55 * fbmNoise(u * 5 + 7, 2.2, 3) +
          0.24 * Math.exp(-(((u - 0.2) / 0.12) ** 2)) +
          (fbmNoise(u * 34, 4.1, 2) - 0.5) * 0.06) *
          bh2
      );
    });
    layers.push({
      canvas: paintRidge(
        w,
        h - top2 + h * 0.2,
        h2,
        { body: "#40286c", lit: "#b04a80", shade: "#2c1e58", haze: "#a03a78", rim: "#e87a88" },
        { depth: bh2 * 1.3, grain: 0.09, rock: 0.14, seed: 37, haze: 0.7 },
      ).canvas,
      top: top2,
      travel: h * 0.18,
    });

    const namsanX = Math.round(w * 0.73);
    const bh3 = Math.round(72 * sc);
    const top3 = Math.round(h * 0.885) - bh3 - 150;
    const h3 = Float32Array.from({ length: w }, (_, x) => {
      const u = x / w;
      const peak = Math.exp(-(((x - namsanX) / (w * 0.17)) ** 2)) + 0.32 * Math.exp(-(((u - 0.3) / 0.18) ** 2)) + 0.12;
      return bh3 + 150 - peak * bh3 * 0.92 - (fbmNoise(u * 42, 8.8, 3) - 0.5) * 7;
    });
    const r3 = paintRidge(
      w,
      h - top3 + h * 0.28,
      h3,
      { body: "#222a58", lit: "#6a4a78", shade: "#151a44", haze: "#3a2460", rim: "#b05a78" },
      { depth: bh3 * 1.2, grain: 0.22, rock: 0.3, seed: 73, haze: 0.5 },
    );
    const beacon = paintNamsanTower(r3.ctx, namsanX, Math.round(h3[namsanX]) + 3);
    layers.push({ canvas: r3.canvas, top: top3, travel: h * 0.26, beacon });

    const bh4 = Math.round(48 * sc);
    const top4 = Math.round(h * 0.875) - bh4;
    layers.push({ canvas: paintSeoulBuildings(w, h - top4 + h * 0.38, bh4, 91), top: top4, travel: h * 0.36 });

    const top5 = Math.round(h * 0.93);
    layers.push({ canvas: paintHanRiver(w, h - top5 + h * 0.54), top: top5, travel: h * 0.52 });

    const cloudPal = ["#ffe6c8", "#ffb098", "#f0708a", "#a84484", "#6a2c7a"];
    const drifts = [
      { canvas: paintDriftCloud(5, 300 * sc, 34 * sc, cloudPal), x: w * -0.04, y: h * 0.25, speed: 1.6, depth: 0.03 },
      { canvas: paintDriftCloud(8, 220 * sc, 26 * sc, cloudPal), x: w * 0.58, y: h * 0.33, speed: 2.4, depth: 0.05 },
      { canvas: paintDriftCloud(13, 360 * sc, 40 * sc, cloudPal), x: w * 0.3, y: h * 0.43, speed: 3.2, depth: 0.08 },
      { canvas: paintDriftCloud(21, 190 * sc, 22 * sc, cloudPal), x: w * 0.8, y: h * 0.5, speed: 3.8, depth: 0.09 },
    ];
    return (this.seoul = { sky, layers, drifts });
  }

  drawSeoul(ctx: CanvasRenderingContext2D, frame: DrawFrame): void {
    const { w, h } = this;
    const seoul = this.paintSeoul();
    const prog = worldT(frame, 3);
    ctx.drawImage(seoul.sky, 0, 0);
    for (const drift of seoul.drifts) {
      drift.x += drift.speed * frame.dt;
      const x = ((drift.x + drift.canvas.width) % (w + drift.canvas.width)) - drift.canvas.width;
      ctx.drawImage(drift.canvas, Math.round(x), Math.round(drift.y - prog * drift.depth * h));
    }
    for (const layer of seoul.layers) {
      const y = Math.round(layer.top - prog * layer.travel);
      ctx.drawImage(layer.canvas, 0, y);
      if (layer.beacon && Math.floor(frame.clock * 1.4) % 2 === 0) {
        ctx.fillStyle = "#ff3a4a";
        ctx.fillRect(layer.beacon.x - 1, y + layer.beacon.y, 3, 2);
      }
    }
  }

  paintSky() {
    if (this.skyWorld) return this.skyWorld;
    const { w, h } = this;
    const rand = mulberry32(77);
    const sky = paintSkyGradient(w, h, ["#201a60", "#3c2484", "#7a2e96", "#d03a86", "#ff5e7a", "#ff9a78"], undefined, 12);
    const farPal = ["#ff9ab0", "#c8609a", "#7a3a90", "#46287a"];
    const nearPal = ["#fff4e4", "#ffc8b4", "#ee8aa4", "#a8509c", "#5a2f84"];
    const clouds: Array<{ canvas: HTMLCanvasElement; x: number; y: number; speed: number; depth: number }> = [];
    for (let i = 0; i < 16; i++) {
      const tier = i % 3;
      const cw = (tier === 0 ? 70 : tier === 1 ? 120 : 190) + rand() * 60;
      const ch = cw * (0.28 + rand() * 0.12);
      clouds.push({
        canvas: paintCloudHeap(100 + i, cw, ch, tier === 0 ? farPal : nearPal),
        x: rand() * w - cw / 2,
        y: rand() * (h + ch),
        speed: 0,
        depth: tier === 0 ? 0.3 : tier === 1 ? 0.6 : 1.15,
      });
    }
    clouds.sort((a, b) => a.depth - b.depth);
    return (this.skyWorld = { sky, clouds });
  }

  drawSky(ctx: CanvasRenderingContext2D, frame: DrawFrame): void {
    const { h } = this;
    const sky = this.paintSky();
    ctx.drawImage(sky.sky, 0, 0);
    for (const cloud of sky.clouds) {
      cloud.y -= frame.pace * cloud.depth * 2 * frame.dt;
      if (cloud.y < -cloud.canvas.height) cloud.y = h + Math.random() * 40;
      ctx.drawImage(cloud.canvas, Math.round(cloud.x), Math.round(cloud.y));
    }
  }

  paintParis() {
    if (this.paris) return this.paris;
    const { w, h } = this;
    const sc = clamp(Math.min(h / 512, w / 420), 0.7, 1.6);
    const sky = paintSkyGradient(w, h, ["#0a1238", "#142058", "#26307a", "#45408e", "#7a4c98", "#c0608e", "#ff8a7a"], undefined, 10);
    const starRand = mulberry32(75);
    const sCtx = sky.getContext("2d")!;
    for (let i = 0; i < Math.round((w * h) / 3000); i++) {
      sCtx.fillStyle = starRand() < 0.8 ? "#e8ecff" : "#ffe6c0";
      sCtx.fillRect(Math.floor(starRand() * w), Math.floor(starRand() * h * 0.42), 1, 1);
    }
    const layers: Array<{
      canvas: HTMLCanvasElement;
      top: number;
      travel: number;
      beacon?: { x: number; y: number };
      sparkle?: Array<[number, number]>;
    }> = [];

    const hillH = Math.round(110 * sc);
    const hillTop = Math.round(h * 0.79) - Math.round(hillH * 0.6);
    layers.push({ canvas: paintMontmartre(w, hillH + h * 0.2, w * 0.2), top: hillTop, travel: h * 0.1 });

    const backTop = Math.round(h * 0.76);
    layers.push({ canvas: paintHaussmann(w, h - backTop + h * 0.2, 31, true), top: backTop, travel: h * 0.18 });

    const eiffelX = Math.round(w * 0.72);
    const eiffelH = Math.round(Math.min(h * 0.62, 240 * sc));
    const eiffel = paintEiffel(eiffelH);
    const eiffelTop = Math.round(h * 0.88) - eiffelH;
    const eiffelWrap = makePixelCanvas(w, eiffelH + 1);
    const eiffelOffset = eiffelX - Math.round(eiffel.canvas.width / 2);
    eiffelWrap.ctx.drawImage(eiffel.canvas, eiffelOffset, 0);
    layers.push({
      canvas: eiffelWrap.canvas,
      top: eiffelTop,
      travel: h * 0.26,
      beacon: { x: eiffelX, y: 0 },
      sparkle: eiffel.spots.map(([sx, sy]) => [sx + eiffelOffset, sy]),
    });

    const midTop = Math.round(h * 0.85);
    layers.push({ canvas: paintHaussmann(w, h - midTop + h * 0.38, 59, false), top: midTop, travel: h * 0.36 });

    const seineTop = Math.round(h * 0.95);
    layers.push({ canvas: paintSeine(w, h - seineTop + h * 0.54, eiffelX), top: seineTop, travel: h * 0.52 });

    const cloudPal = ["#e8e0ff", "#b8a8e8", "#8a70c0", "#5a4890", "#36306a"];
    const drifts = [
      { canvas: paintDriftCloud(31, 280 * sc, 30 * sc, cloudPal), x: w * 0.05, y: h * 0.22, speed: 1.4, depth: 0.03 },
      { canvas: paintDriftCloud(34, 200 * sc, 24 * sc, cloudPal), x: w * 0.6, y: h * 0.32, speed: 2.2, depth: 0.05 },
      { canvas: paintDriftCloud(39, 320 * sc, 34 * sc, cloudPal), x: w * 0.28, y: h * 0.45, speed: 3, depth: 0.08 },
    ];
    return (this.paris = { sky, layers, drifts });
  }

  drawParis(ctx: CanvasRenderingContext2D, frame: DrawFrame): void {
    const { w, h } = this;
    const paris = this.paintParis();
    const prog = worldT(frame, 2);
    ctx.drawImage(paris.sky, 0, 0);
    for (const drift of paris.drifts) {
      drift.x += drift.speed * frame.dt;
      const x = ((drift.x + drift.canvas.width) % (w + drift.canvas.width)) - drift.canvas.width;
      ctx.drawImage(drift.canvas, Math.round(x), Math.round(drift.y - prog * drift.depth * h));
    }
    for (const layer of paris.layers) {
      const y = Math.round(layer.top - prog * layer.travel);
      if (layer.beacon) {
        const ang = frame.clock * 0.9;
        const cos = Math.cos(ang);
        const [bx, by] = [layer.beacon.x, y + layer.beacon.y];
        const reach = bx + cos * w * 0.7;
        ctx.globalAlpha = 0.2 * Math.abs(cos);
        ctx.fillStyle = "#fff0c8";
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(reach, by - 3 + Math.sin(ang) * 4);
        ctx.lineTo(reach, by + 7 + Math.sin(ang) * 4);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(layer.canvas, 0, y);
      if (layer.sparkle && frame.clock % 9 < 3) {
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < layer.sparkle.length * 0.18; i++) {
          const [sx, sy] = layer.sparkle[Math.floor(Math.random() * layer.sparkle.length)];
          ctx.fillRect(sx, y + sy, 1, 1);
        }
      }
      if (layer.beacon) {
        ctx.fillStyle = Math.floor(frame.clock * 2) % 2 ? "#fff6d8" : "#ffd27a";
        ctx.fillRect(layer.beacon.x - 1, y + layer.beacon.y, 2, 2);
      }
    }
  }

  paintCity() {
    if (this.city) return this.city;
    const { w, h } = this;
    const rand = mulberry32(303);
    const sky = paintSkyGradient(w, h, ["#070720", "#0f0e30", "#1a1444", "#2c1a58", "#4a2068", "#7a2a70"], undefined, 8);
    const blockW = Math.max(40, Math.min(150, Math.round(w * 0.17)));
    const nums = ["101", "102", "103", "201", "202", "203", "301", "305", "501", "707"];
    const makeCol = (right: number, x: number, seedBase: number) => {
      const parts = Array.from({ length: 5 }, (_, i) =>
        paintNightBlock(seedBase + i, blockW, Math.round(h * 0.55 + rand() * h * 0.35), right, nums[(seedBase + i * 3) % nums.length]),
      );
      return { parts, total: parts.reduce((s, p) => s + p.height, 0), x, scroll: rand() * h };
    };
    return (this.city = {
      sky,
      far: paintFarCity(w, Math.round(h * 1.5), 55),
      lotte: paintLotteTower(Math.round(h * 1.6)),
      columns: [makeCol(0, 0, 401), makeCol(1, w - blockW, 503)],
    });
  }

  drawCity(ctx: CanvasRenderingContext2D, frame: DrawFrame): void {
    const { w, h } = this;
    const city = this.paintCity();
    const prog = worldT(frame, 4);
    ctx.drawImage(city.sky, 0, 0);
    ctx.drawImage(city.lotte, Math.round(w * 0.56), Math.round(h * 0.1 - prog * h * 0.5));
    ctx.drawImage(city.far, 0, Math.round(h * 0.2 - prog * h * 0.42));
    for (const col of city.columns) {
      col.scroll = (col.scroll + frame.pace * 1.7 * frame.dt) % col.total;
      let y = -col.scroll;
      for (let i = 0; y < h; i = (i + 1) % col.parts.length) {
        const part = col.parts[i];
        if (y + part.height > 0) ctx.drawImage(part, col.x, Math.round(y));
        y += part.height;
      }
    }
  }

  paintSpace() {
    if (this.space) return this.space;
    const { w, h } = this;
    const rand = mulberry32(909);
    const res = makePixelCanvas(w, h);
    const img = res.ctx.createImageData(w, h);
    const ramp = ["#02020c", "#060618", "#0c0a26"].map(parseHex);
    const nebA = parseHex("#6a1f6a");
    const nebB = parseHex("#1f2f7a");
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let col = sampleRamp(ramp, y / h);
        const n1 = fbmNoise(x * 0.008 + 4, y * 0.014, 5);
        const n2 = fbmNoise(x * 0.011 + 40, y * 0.009 + 9, 4);
        col = mixRgb(col, nebA, clamp((n1 - 0.52) * 3.2));
        col = mixRgb(col, nebB, clamp((n2 - 0.56) * 3));
        putDitheredPixel(img.data, w, x, y, col, 8);
      }
    }
    res.ctx.putImageData(img, 0, 0);
    const starCols = ["#ffffff", "#ffffff", "#c8d8ff", "#ffd8b0", "#ff9ab8"];
    const stars = Array.from({ length: Math.round((w * h) / 2400) }, () => {
      const r = rand();
      return { x: rand() * w, y: rand() * h, c: starCols[Math.floor(rand() * starCols.length)], s: r > 0.85 ? 2 : 1, k: 0.15 + r * 0.9, t: rand() * 6 };
    });
    return (this.space = { sky: res.canvas, planet: paintPlanet(46), stars });
  }

  drawSpace(ctx: CanvasRenderingContext2D, frame: DrawFrame): void {
    const { w, h } = this;
    const space = this.paintSpace();
    ctx.drawImage(space.sky, 0, 0);
    for (const s of space.stars) {
      s.y -= frame.pace * s.k * 2 * frame.dt;
      if (s.y < 0) s.y += h;
      if (s.s === 2 && Math.sin(frame.clock * 3 + s.t) < -0.4) continue;
      ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    const pw = space.planet.height;
    const prog = worldT(frame, 0);
    const py = h + pw * 0.2 - prog * (h + pw * 1.5);
    ctx.drawImage(space.planet, Math.round(w * 0.74 - pw / 2), Math.round(py));
  }

  paintVoid() {
    if (this.voidWorld) return this.voidWorld;
    const { w, h } = this;
    const rand = mulberry32(666);
    const res = makePixelCanvas(w, h);
    const img = res.ctx.createImageData(w, h);
    const bg = parseHex("#0a0010");
    const glow = parseHex("#3a0a3a");
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = fbmNoise(x * 0.012, y * 0.05 + 3, 4);
        putDitheredPixel(img.data, w, x, y, mixRgb(bg, glow, clamp((n - 0.42) * 3)), 14);
      }
    }
    res.ctx.putImageData(img, 0, 0);
    const cols = ["#ff295e", "#7e2553", "#ff77a8", "#29adff"];
    const bits = Array.from({ length: 70 }, () => ({
      x: rand() * w,
      y: rand() * h,
      w: 1 + Math.floor(rand() * 8),
      c: cols[Math.floor(rand() * cols.length)],
      k: 0.3 + rand() * 0.9,
    }));
    return (this.voidWorld = { sky: res.canvas, bits });
  }

  drawVoid(ctx: CanvasRenderingContext2D, frame: DrawFrame): void {
    const { w, h } = this;
    const voidW = this.paintVoid();
    ctx.drawImage(voidW.sky, 0, 0);
    for (const bit of voidW.bits) {
      bit.y -= frame.pace * bit.k * 2 * frame.dt;
      if (bit.y < 0) bit.y += h;
      ctx.fillStyle = bit.c;
      ctx.fillRect(Math.round(bit.x), Math.round(bit.y), bit.w, 1);
    }
    for (let i = 0; i < 5; i++) {
      if (Math.random() > 0.4) continue;
      const sy = Math.floor(Math.random() * h);
      const sh = 2 + Math.floor(Math.random() * 18);
      ctx.drawImage(ctx.canvas, 0, sy, w, sh, Math.round((Math.random() - 0.5) * 36), sy, w, sh);
    }
    for (let i = 0; i < 3; i++) {
      if (Math.random() > 0.3) continue;
      ctx.fillStyle = ["#ff295e", "#00e436", "#29adff"][i];
      ctx.fillRect(0, Math.floor(Math.random() * h), w, 1);
    }
  }
}

const OBSTACLE_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clampUnit = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));
const hexBytes = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const bayerPick = (cols: string[], v: number, x: number, y: number): string =>
  cols[clampUnit(Math.floor(clampUnit(v) * (cols.length - 1) + (OBSTACLE_BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16), 0, cols.length - 1)];
const inBox = (x: number, y: number, bx: number, by: number, bw: number, bh: number) =>
  x >= bx && x < bx + bw && y >= by && y < by + bh;
const inEllipse = (x: number, y: number, cx: number, cy: number, rx: number, ry = rx) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const nearSeg = (x: number, y: number, x0: number, y0: number, x1: number, y1: number, r: number) => {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const u = clampUnit(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - x0 - dx * u, y - y0 - dy * u) <= r;
};

function makeOutlinedSprite(w: number, h: number, fn: (x: number, y: number) => string | null): HTMLCanvasElement {
  const [ow, oh] = [w + 2, h + 2];
  const canvas = document.createElement("canvas");
  canvas.width = ow;
  canvas.height = oh;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(ow, oh);
  const solid = new Uint8Array(ow * oh);
  const cache = new Map<string, [number, number, number]>();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = fn(x, y);
      if (!col) continue;
      let rgb = cache.get(col);
      if (!rgb) {
        rgb = hexBytes(col);
        cache.set(col, rgb);
      }
      const idx = (y + 1) * ow + x + 1;
      solid[idx] = 1;
      img.data.set(rgb, idx * 4);
      img.data[idx * 4 + 3] = 255;
    }
  }
  for (let i = 0; i < solid.length; i++) {
    if (!solid[i] && (solid[i - 1] || solid[i + 1] || solid[i - ow] || solid[i + ow])) {
      img.data[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function makeAsteroid(seed: number, r: number): HTMLCanvasElement[] {
  const h = Math.round(r * 1.84);
  const craters = [
    [-0.34, -0.28, 0.26],
    [0.32, 0.02, 0.2],
    [-0.06, 0.46, 0.17],
    [0.42, -0.46, 0.11],
    [-0.56, 0.22, 0.1],
  ].map((c) => c.map((v) => v * r));
  const cols = ["#241c2e", "#43364a", "#6b5a60", "#97836f", "#c9b48e"];
  return [
    makeOutlinedSprite(r * 2, h, (x, y) => {
      const [dx, dy] = [x - r + 0.5, (y - h / 2 + 0.5) * ((r * 2) / h)];
      const ang = Math.atan2(dy, dx);
      if (
        Math.hypot(dx, dy) >
        r * (0.84 + 0.09 * Math.sin(ang * 3 + seed) + 0.05 * Math.sin(ang * 5 + seed * 2.1) + 0.025 * Math.sin(ang * 11 + seed * 3.3))
      ) {
        return null;
      }
      let shade = 0.5 - (dx + dy) / (2.3 * r);
      for (const [cx, cy, cr] of craters) {
        const d = Math.hypot(dx - cx, dy - cy);
        if (d < cr) {
          shade = 0.18 + (0.4 * (dx - cx + dy - cy)) / (cr * 1.4);
          break;
        }
        if (d < cr + 1.6) shade += 0.18;
      }
      return bayerPick(cols, shade, x, y);
    }),
  ];
}

function makeSatellite(): HTMLCanvasElement[] {
  const panel = (x: number, y: number) => (x % 6 === 0 || y % 5 === 0 ? "#0d2a6b" : (x + y) % 9 < 3 ? "#3f86ff" : "#2a5fd0");
  const frame = (blink: boolean) =>
    makeOutlinedSprite(76, 38, (x, y) => {
      if (y <= 7 && inEllipse(x, y, 38, 6, 11, 6)) return y > 4 ? "#c2c3c7" : "#fff1e8";
      if (inBox(x, y, 37, 7, 2, 4)) return "#5f574f";
      if (inBox(x, y, 0, 14, 26, 16) || inBox(x, y, 50, 14, 26, 16)) return panel(x, y);
      if (inBox(x, y, 26, 21, 4, 2) || inBox(x, y, 46, 21, 4, 2)) return "#c2c3c7";
      if (!inBox(x, y, 30, 11, 16, 24)) return null;
      if (blink && inBox(x, y, 42, 13, 2, 2)) return "#ff295e";
      const h = (x * 3 + y * 5) % 11;
      return h < 3 ? "#ffec27" : h < 8 ? "#ffa300" : "#ab5236";
    });
  return [frame(true), frame(false)];
}

function makePlane(): HTMLCanvasElement[] {
  const frame = (beacon: boolean) =>
    makeOutlinedSprite(94, 36, (x, y) => {
      if (beacon && inBox(x, y, 88, 0, 3, 2)) return "#fff1e8";
      if (inEllipse(x, y, 42, 30, 7, 3.5)) return x < 37 ? "#fff1e8" : "#5f574f";
      if (y >= 22 && y < 34) {
        const wingX = 34 + (y - 22) * 1.25;
        if (x >= wingX && x < wingX + 16 - (y - 22) * 0.5) return y < 25 ? "#fff1e8" : "#c2c3c7";
      }
      if (y < 15 && x >= 70 + (14 - y) * 0.95 && x <= 87 + (14 - y) * 0.2) return x > 84 ? "#b81448" : "#ff295e";
      const cy = x > 70 ? 18 - (x - 70) * 0.12 : 18;
      const rad = x < 12 ? Math.sqrt(Math.max(0, 49 - (((12 - x) * 7) / 12) ** 2)) : x > 70 ? 7 - (x - 70) * 0.24 : 7;
      if (x > 92 || Math.abs(y - cy) > rad) return null;
      const dy = y - Math.round(cy);
      return x >= 5 && x < 11 && dy >= -3 && dy < -1
        ? "#29adff"
        : x > 14 && x < 72 && dy === -2 && x % 4 < 2
          ? "#1d2b53"
          : dy === 2 || dy === 3
            ? "#ff295e"
            : dy > 3
              ? "#c2c3c7"
              : "#fff1e8";
    });
  return [frame(false), frame(false), frame(false), frame(true)];
}

function makeSeagull(): HTMLCanvasElement[] {
  const frame = (up: boolean) =>
    makeOutlinedSprite(58, 28, (x, y) => {
      const tipY = up ? 1 : 26;
      const midY = up ? 5 : 22;
      for (const tipX of [3, 55]) {
        const mx = (27 + tipX) / 2;
        if (nearSeg(x, y, 27, 14, mx, midY, 3.4) || nearSeg(x, y, mx, midY, tipX, tipY, 2)) {
          return Math.abs(x - 27) > 18 ? "#5f574f" : "#c2c3c7";
        }
      }
      return inBox(x, y, 8, 13, 5, 2)
        ? "#ffa300"
        : inBox(x, y, 14, 12, 2, 2)
          ? "#000000"
          : inEllipse(x, y, 17, 14, 5) || inEllipse(x, y, 28, 15, 13, 5.5) || nearSeg(x, y, 38, 15, 47, 16, 2)
            ? y > 17
              ? "#c2c3c7"
              : "#fff1e8"
            : null;
    });
  return [frame(true), frame(false)];
}

function makeParaglider(): HTMLCanvasElement[] {
  const cords = [3, 18, 36, 51];
  return [
    makeOutlinedSprite(54, 66, (x, y) => {
      if (y <= 24 && inEllipse(x, y, 27, 24, 27, 24)) {
        const w = 27 * Math.sqrt(Math.max(0.001, 1 - ((24 - y) / 24) ** 2));
        return Math.floor((Math.asin(clampUnit((x - 27) / w, -1, 1)) + Math.PI / 2) / (Math.PI / 7)) % 2
          ? x > 36
            ? "#c2c3c7"
            : "#fff1e8"
          : x > 36
            ? "#b81448"
            : "#ff295e";
      }
      return inEllipse(x, y, 27, 47, 3.4)
        ? "#ffccaa"
        : inBox(x, y, 24, 50, 7, 9)
          ? "#29adff"
          : inBox(x, y, 24, 59, 3, 7) || inBox(x, y, 28, 59, 3, 7)
            ? "#1d2b53"
            : nearSeg(x, y, 24, 51, 19, 44, 0.8) || nearSeg(x, y, 30, 51, 35, 44, 0.8)
              ? "#ffccaa"
              : y > 24 && y < 46 && cords.some((cx) => nearSeg(x, y, cx, 24, 27, 46, 0.5))
                ? "#fff1e8"
                : null;
    }),
  ];
}

function makePigeon(): HTMLCanvasElement[] {
  const frame = (up: boolean) =>
    makeOutlinedSprite(56, 36, (x, y) =>
      inBox(x, y, 26, 31, 2, 4) || inBox(x, y, 32, 31, 2, 4)
        ? "#ff77a8"
        : inBox(x, y, 5, 13, 3, 2)
          ? "#c2c3c7"
          : inBox(x, y, 10, 11, 2, 2)
            ? "#000000"
            : inBox(x, y, 9, 10, 4, 4)
              ? "#ffa300"
              : up && nearSeg(x, y, 30, 18, 38, 3, 5)
                ? y < 8
                  ? "#5a6480"
                  : "#7f8aa0"
                : !up && inEllipse(x, y, 35, 22, 13, 6)
                  ? x % 8 < 2 && y > 21
                    ? "#20283c"
                    : "#7f8aa0"
                  : nearSeg(x, y, 44, 24, 54, 28, 3)
                    ? "#454e66"
                    : inEllipse(x, y, 13, 13, 6.5)
                      ? "#6d7a96"
                      : nearSeg(x, y, 14, 17, 22, 22, 6)
                        ? (x + y) % 5 < 2
                          ? "#00e436"
                          : (x + y) % 5 < 4
                            ? "#7e2553"
                            : "#6d7a96"
                        : inEllipse(x, y, 30, 22, 17, 10)
                          ? y < 18
                            ? "#b9c2d0"
                            : y < 27
                              ? "#9aa4b8"
                              : "#7f8aa0"
                          : null,
    );
  return [frame(true), frame(false)];
}

function makeHotAirBalloon(): HTMLCanvasElement[] {
  const stripes = [
    ["#2a5fd0", "#1d2b83"],
    ["#fff1e8", "#c2c3c7"],
    ["#ff295e", "#b81448"],
  ];
  return [
    makeOutlinedSprite(50, 70, (x, y) => {
      const w =
        y <= 24 ? 25 * Math.sqrt(Math.max(0, 1 - ((24 - y) / 24) ** 2)) : y < 54 ? Math.max(3, 25 * (1 - ((y - 24) / 30) ** 1.6)) : 0;
      if (w && Math.abs(x - 24.5) <= w) {
        const u = clampUnit((x - 24.5) / w, -1, 1);
        const pal = stripes[Math.floor((Math.asin(u) + Math.PI / 2) / (Math.PI / 6)) % 3];
        return bayerPick(pal, (u - 0.35) * 2, x, y);
      }
      if (y >= 54 && y < 60 && (x === 19 || x === 30)) return "#fff1e8";
      return inBox(x, y, 18, 60, 14, 10) ? ((x + y) % 3 === 0 ? "#7a3a20" : "#ab5236") : null;
    }),
  ];
}

function makeBaguette(): HTMLCanvasElement[] {
  return [
    makeOutlinedSprite(76, 34, (x, y) => {
      const [dx, dy] = [62, -18];
      const t = ((x - 7) * dx + (y - 26) * dy) / (dx * dx + dy * dy);
      if (t < -0.1 || t > 1.1) return null;
      const [px, py] = [x - 7 - dx * t, y - 26 - dy * t];
      const rad = 6.8 * Math.min(1, 0.45 + Math.sqrt(clampUnit(Math.min(t + 0.1, 1.1 - t) / 0.16)) * 0.55);
      if (Math.hypot(px, py) > rad) return null;
      const across = (py * dx - px * dy) / Math.hypot(dx, dy) / rad;
      const slash = (t + 0.1) * 5.4;
      if (across < 0.1 && slash - Math.floor(slash) < 0.16 + across * 0.05) return "#fff0c8";
      return bayerPick(["#f4cf86", "#dca04e", "#a86a2a"], 0.5 + across * 0.6, x, y);
    }),
  ];
}

function makeTaegeukgi(): HTMLCanvasElement[] {
  const frame = (phase: number) =>
    makeOutlinedSprite(46, 66, (x, y) =>
      y >= 46
        ? Math.abs(x - 10 - 3 * Math.sin(y * 0.5 + phase)) < 1.5
          ? "#ff295e"
          : Math.abs(x - 36 - 3 * Math.sin(y * 0.5 + phase + 2)) < 1.5
            ? "#29adff"
            : null
        : x < 2 || x >= 44 || inEllipse(x, y, 23, 23, 7)
          ? null
          : inEllipse(x, y, 23, 7, 5)
            ? y < 7
              ? "#ff295e"
              : "#2a5fd0"
            : x === 23 || y === 23 || nearSeg(x, y, 2, 0, 44, 46, 0.6) || nearSeg(x, y, 44, 0, 2, 46, 0.6)
              ? "#7a5a3a"
              : y >= 41
                ? "#2a5fd0"
                : x < 5 || x >= 41
                  ? "#ff295e"
                  : "#fff1e8",
    );
  return [frame(0), frame(1.6), frame(3.2), frame(4.8)];
}

function makeLantern(): HTMLCanvasElement[] {
  const ramp = ["#fff1e8", "#ffb4c8", "#ff77a8", "#ff295e", "#b81448"];
  const frame = (lit: boolean) =>
    makeOutlinedSprite(40, 56, (x, y) => {
      if (inBox(x, y, 19, 0, 2, 7)) return "#5f574f";
      if (inBox(x, y, 19, 46, 2, 10)) return "#ffec27";
      if (!inEllipse(x, y, 19.5, 26, 19.5, 20)) return null;
      const row = Math.floor((y - 6) / 10);
      const ax = Math.abs(((x + (row % 2 ? 5 : 0)) % 10) - 5);
      const oy = (y - 6) % 10;
      if (oy < ax * 0.9) return "#b81448";
      if (inEllipse(x, y, 19.5, 28, 7, 8)) return lit ? "#ffec27" : "#ffb4c8";
      return bayerPick(ramp, 0.1 + 0.07 * oy + 0.05 * ax, x, y);
    });
  return [frame(true), frame(true), frame(true), frame(false)];
}

function makeDrone(): HTMLCanvasElement[] {
  const frame = (spin: boolean) =>
    makeOutlinedSprite(62, 26, (x, y) =>
      (spin ? inBox(x, y, 0, 3, 22, 2) || inBox(x, y, 40, 3, 22, 2) : inBox(x, y, 7, 3, 8, 2) || inBox(x, y, 47, 3, 8, 2))
        ? "#c2c3c7"
        : inBox(x, y, 9, 5, 4, 5) || inBox(x, y, 49, 5, 4, 5) || inBox(x, y, 13, 8, 36, 2)
          ? "#5f574f"
          : inBox(x, y, 30, 8, 2, 2)
            ? spin
              ? "#ff295e"
              : "#00e436"
            : inEllipse(x, y, 31, 12, 11, 6)
              ? y > 14
                ? "#c2c3c7"
                : "#fff1e8"
              : inEllipse(x, y, 31, 20, 4)
                ? inBox(x, y, 30, 19, 2, 2)
                  ? "#29adff"
                  : "#000000"
                : nearSeg(x, y, 22, 17, 17, 25, 0.8) || nearSeg(x, y, 40, 17, 45, 25, 0.8)
                  ? "#5f574f"
                  : null,
    );
  return [frame(true), frame(false)];
}

function makeNeonObstacle(idx: number): HTMLCanvasElement[] {
  const sign = NEON_SIGNS[idx];
  const [w, h] = [28, [...sign.text].length * 13 * 2 + 5];
  const inner = document.createElement("canvas");
  inner.width = w;
  inner.height = h;
  drawNeonSign(inner.getContext("2d")!, 0, 0, sign, 2);
  const wrap = (dim: boolean) => {
    const c = document.createElement("canvas");
    c.width = w + 2;
    c.height = h + 2;
    const ctx = c.getContext("2d")!;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalAlpha = dim ? 0.45 : 1;
    ctx.drawImage(inner, 1, 1);
    return c;
  };
  const [on, off] = [wrap(false), wrap(true)];
  return [on, on, on, on, on, off, on, off];
}

function makeAcUnit(): HTMLCanvasElement[] {
  const frame = (angOff: number) =>
    makeOutlinedSprite(60, 44, (x, y) => {
      if (y < 2) return null;
      if (y >= 42) return inBox(x, y, 6, 42, 6, 2) || inBox(x, y, 48, 42, 6, 2) ? "#20222c" : null;
      if (inEllipse(x, y, 22, 22, 3)) return "#fff1e8";
      if (inEllipse(x, y, 22, 22, 17)) {
        const ang = Math.atan2(y - 22, x - 22);
        return Math.sin(ang * 3 + angOff) > 0.35 ? "#8d8f99" : "#2b2d38";
      }
      if (x >= 44 && x < 56 && y >= 8 && y < 36 && y % 4 < 2) return "#5f574f";
      if (y > 35 && (x * 7 + y * 3) % 13 === 0) return "#ab5236";
      return y < 5 ? "#fff1e8" : y < 34 ? "#c2c3c7" : "#8d8f99";
    });
  return [frame(0), frame(1.05)];
}

function makeTrafficLight(): HTMLCanvasElement[] {
  const xs = [13, 30, 47, 64];
  const cols = ["#ff295e", "#ffa300", "#00e436", "#00e436"];
  const frame = (litIdx: number) =>
    makeOutlinedSprite(78, 30, (x, y) => {
      if (inBox(x, y, 34, 0, 10, 4)) return "#5f574f";
      if (y < 4 || y >= 26) return null;
      for (let i = 0; i < 4; i++) if (inEllipse(x, y, xs[i], 15, 7)) return i === litIdx ? cols[i] : "#3a3038";
      return y < 6 ? "#4a4c58" : "#20222c";
    });
  const [r, y, g] = [frame(0), frame(1), frame(2)];
  return [r, r, r, r, r, r, y, y, g, g, g, g, g, g];
}

function makeGlitchBlock(seed: number, w: number, h: number): HTMLCanvasElement[] {
  const cols = ["#ff295e", "#00e436", "#29adff", "#fff1e8", "#ff77a8", "#ffec27"];
  return [0, 1, 2].map((f) => {
    const rand = mulberry32(seed * 97 + f * 13);
    const strips: Array<{ to: number; off: number; cut: number; ink: string; step: number }> = [];
    for (let y = 0; y < h; ) {
      y += 1 + Math.floor(rand() * 5);
      strips.push({
        to: y,
        off: Math.floor(rand() * 9) - 4,
        cut: Math.floor(rand() * w * 0.16),
        ink: cols[Math.floor(rand() * cols.length)],
        step: 2 + Math.floor(rand() * 5),
      });
    }
    return makeOutlinedSprite(w, h, (x, y) => {
      const s = strips.find((st) => y < st.to)!;
      if (x < s.cut + Math.max(0, s.off) || x >= w - s.cut + Math.min(0, s.off)) return null;
      return (x + s.off + 40) % s.step === 0 ? "#0a0010" : s.ink;
    });
  });
}

const buildAllObstacles = (): HTMLCanvasElement[][][] => [
  [makeAsteroid(1.3, 30), makeAsteroid(4.2, 21), makeSatellite()],
  [makePlane(), makeSeagull(), makeParaglider()],
  [makePigeon(), makeHotAirBalloon(), makeBaguette()],
  [makeTaegeukgi(), makeLantern(), makeDrone()],
  [makeNeonObstacle(0), makeNeonObstacle(1), makeNeonObstacle(2), makeNeonObstacle(3), makeAcUnit(), makeTrafficLight()],
  [makeGlitchBlock(1, 62, 42), makeGlitchBlock(2, 42, 58), makeGlitchBlock(3, 76, 28)],
];

const PX_PER_METRE = 6;
const MAX_LIVES = 3;
const RESTART_DELAY = 0.6;
const HINT_DUR = 3.5;
const BIG_PIXEL_SIZE = 7;
const HIM_PIXEL_SIZE = 4;
const LOGO_PIXEL_SIZE = 2;
const CITY_LEVEL = LEVELS.findIndex((l) => l.name === "NIGHT CITY");
const CITY_ROW_EXTRA = 10;
const CITY_DOUBLE_PROB = 0.55;
const PHONE_DENSITY = 0.7;
const HIM_SCALE_DIRECT = 1.375;
const HIM_SCALE_DESKTOP = 1.265;
const HOME_BTN_TEXT = "BACK TO HOME";
const HOME_PAD = { x: 10, y: 7 };
const HOME_W = 96 + HOME_PAD.x * 2;
const HOME_H = 8 + HOME_PAD.y * 2;
const DIRECT_MEDIA = `(hover: none), ${PHONE_MEDIA}`;
const ACT_DURATION: Record<"hit" | "star", number> = { hit: 0.4, star: 0.6 };
const SUBPIXEL = 2;
const MAX_TILT = 0.38;
const BEST_KEY = "6g-free-fall-best";
const readBest = (): number => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};
const OBSTACLE_FPS = 6;
const LEVEL_BURSTS = [
  { bits: [] as string[], shake: 0 },
  { bits: [PALETTE.Y, PALETTE.y, PALETTE.w], shake: 3 },
  { bits: [PALETTE.w, PALETTE.s, PALETTE.P], shake: 0 },
  { bits: [PALETTE.g, PALETTE.v, PALETTE.w], shake: 0 },
  { bits: [PALETTE.d, PALETTE.g, PALETTE.p], shake: 6 },
  { bits: [PALETTE.o, PALETTE.p, PALETTE.l], shake: 6 },
];

const padNum = (n: number, width = 6): string => String(Math.floor(n)).padStart(width, "0");
const animFrame = <T>(frames: T[], t: number): T => frames[((Math.floor(t) % frames.length) + frames.length) % frames.length || 0];

interface GameThing {
  kind: "block" | "coin" | "coffee" | "hourglass" | "heart";
  frames?: HTMLCanvasElement[];
  img?: HTMLCanvasElement;
  w: number;
  h: number;
  x: number;
  y: number;
  sway: number;
  phase: number;
}

class ArcadeGame {
  stage: Stage;
  el = document.createElement("div");
  onSound: (kind: string) => void = () => {};
  onMusic: (playing: boolean) => void = () => {};
  onTrack: (data: ArcadeTrackData) => void = () => {};
  onLevel: (level: number) => void = () => {};
  onHome = () => {};

  screen: HTMLCanvasElement;
  menu: HTMLButtonElement;
  ways: HTMLElement;
  homeWay: HTMLAnchorElement;
  coinHint = new CursorHint("Launch game", "coin");
  directly = matchMedia(DIRECT_MEDIA);
  wentDirect = false;
  overWay = false;
  trackAsked = false;
  ctx: CanvasRenderingContext2D;
  worlds = new WorldsPainter();
  tilt = 0;
  him: HimSprites | null = null;
  act: { move: "hit" | "star"; t: number } | null = null;
  coins = coinFrames();
  obstacles: HTMLCanvasElement[][][] = [];
  W = 320;
  H = 180;
  scale = 3;
  top = 20;
  state: "page" | "play" | "over" = "page";
  ready = false;
  trail = new BayerTrail();
  grid: TrailGrid | null = null;
  cells = new Uint8Array(1);
  trailLive = false;
  pointer: [number, number] | null = null;
  stamped: [number, number] | null = null;
  wipeMask = document.createElement("canvas");
  wipeRim = document.createElement("canvas");
  maskShot: ImageData | null = null;
  rimShot: ImageData | null = null;
  bigFrames: HTMLCanvasElement[] | null = null;
  bigShare = 0.72;
  bigAt = { x: 0.5, y: 0.5 };
  bigPixel = 3;
  himPixel = 2;
  himSize = 1;
  mark404: HTMLCanvasElement | null = null;
  logoPixels: HTMLCanvasElement | null = null;
  logoPixel = 1;
  rects: { mark: DOMRect; logo: DOMRect; label: DOMRect; chip: DOMRect } | null = null;
  shown = false;
  frame = 0;
  last = 0;
  clock = 0;
  things: GameThing[] = [];
  bits: Array<{ x: number; y: number; vx: number; vy: number; life: number; colour: string }> = [];
  notes: Array<{ text: string; colour: string; x: number; y: number; t: number }> = [];
  best = readBest();
  newBest = false;
  x = 160;
  aim = 160;
  vx = 0;
  keys = 0;
  depth = 0;
  coinsTaken = 0;
  lives = MAX_LIVES;
  level = 0;
  invincible = 0;
  shield = 0;
  slow = 0;
  shake = 0;
  flash = 0;
  nextRow = 0;
  banner: { text: string; t: number } | null = null;
  overFor = 0;
  hint = 0;
  rings = [shieldRing(60, PALETTE.Y), shieldRing(60, PALETTE.w)];

  constructor(stage: Stage) {
    this.stage = stage;
    this.el.className = "arcade";
    this.el.setAttribute("role", "region");
    this.el.setAttribute("aria-label", "Free fall, the game");
    this.el.innerHTML = `      <div class="lost-ways">        <button class="lost-launch" type="button" style="--n:0"><span>Launch game</span></button>        <a class="lost-home" href="/" style="--n:0"><span>Back to home</span></a>      </div>      <canvas aria-label="404, page not found: an arcade game" role="img"></canvas>      <i class="arcade-glass" aria-hidden="true"></i>      <div class="arcade-ways">        <button class="arcade-menu" type="button"><span><b>Esc</b>Back</span></button>      </div>`;
    this.homeWay = this.el.querySelector<HTMLAnchorElement>(".lost-home")!;
    this.homeWay.addEventListener("click", (ev) => {
      ev.preventDefault();
      this.onHome();
    });
    this.menu = this.el.querySelector<HTMLButtonElement>(".arcade-menu")!;
    this.menu.addEventListener("click", () => {
      this.toPage();
      this.menu.blur();
    });
    this.menu.addEventListener("pointerenter", () => this.onSound("select"));
    this.screen = this.el.querySelector<HTMLCanvasElement>("canvas")!;
    this.ways = this.el.querySelector<HTMLElement>(".lost-ways")!;
    this.el.style.cursor = arrowCursor();
    this.ctx = this.screen.getContext("2d")!;
    document.documentElement.style.setProperty("--coin-sheet", `url(${coinSheetUrl()})`);

    addEventListener(
      "pointerdown",
      (ev) => {
        const t = ev.target as Element | null;
        if (this.shown && this.state !== "page" && !t?.closest?.(".logo, .sound, .arcade-ways")) {
          this.steer(ev.clientX);
          if (this.state === "over") this.restart();
        }
      },
      { capture: true },
    );

    addEventListener("click", (ev) => {
      const t = ev.target as Element | null;
      if (
        this.shown &&
        this.state === "page" &&
        !t?.closest?.("a, button:not(.lost-launch)") &&
        (!matchMedia("(hover: none)").matches || t?.closest?.(".lost-launch"))
      ) {
        if (ev.detail) this.launch(ev.clientX, ev.clientY);
        else this.launch(innerWidth / 2, innerHeight / 2);
      }
    });

    addEventListener("pointermove", (ev) => {
      if (!this.shown) return;
      this.steer(ev.clientX);
      this.pointer = [ev.clientX, ev.clientY];
      this.overWay = !!(ev.target as Element | null)?.closest?.("a, button:not(.lost-launch)");
      this.syncHint();
    });

    document.documentElement.addEventListener("pointerleave", () => {
      this.pointer = this.stamped = null;
    });

    addEventListener("pointerup", (ev) => {
      if (ev.pointerType === "touch") this.pointer = this.stamped = null;
    });

    addEventListener("keydown", (ev) => {
      if (!this.shown || ev.metaKey || ev.ctrlKey || ev.altKey || this.state === "page") return;
      if (ev.key === "ArrowLeft" || ev.key === "a") this.keys = -1;
      else if (ev.key === "ArrowRight" || ev.key === "d") this.keys = 1;
      else if (!["Escape", "Tab", "Shift", "Control", "Alt", "Meta"].includes(ev.key) && this.state === "over" && !ev.repeat) {
        ev.preventDefault();
        this.restart();
      } else if (ev.key === " ") {
        ev.preventDefault();
      }
    });

    addEventListener("keyup", (ev) => {
      if ((ev.key === "ArrowLeft" || ev.key === "a") && this.keys < 0) this.keys = 0;
      if ((ev.key === "ArrowRight" || ev.key === "d") && this.keys > 0) this.keys = 0;
    });

    addEventListener("resize", () => {
      if (this.shown) this.fit();
    });
  }

  async show(): Promise<void> {
    if (this.shown) return;
    this.shown = true;
    this.state = "page";
    if (history.state?.freeFall) history.back();
    this.stage.setPage("text");
    this.soundInReach(false);
    this.fit();
    this.askTrack();
    this.el.classList.add("is-peek");
    this.last = performance.now();
    this.frame = requestAnimationFrame((ts) => this.loop(ts));
    this.syncHint();
    await Promise.all([
      this.worlds.prepare(prepareArcadeFont()),
      loadHimSprites()
        .then((s) => (this.him = s))
        .catch(() => null),
    ]);
    this.obstacles = buildAllObstacles();
    this.ready = true;
    this.place();
  }

  hide(): void {
    if (!this.shown) return;
    this.shown = false;
    cancelAnimationFrame(this.frame);
    this.el.classList.remove("is-peek");
    this.leaveGame();
    this.wentDirect = false;
    const logoEl = document.querySelector<HTMLElement>(".nav .logo");
    if (logoEl) logoEl.tabIndex = 0;
    this.soundInReach(true);
    this.syncHint();
  }

  get direct(): boolean {
    return this.directly.matches;
  }

  soundInReach(reachable: boolean): void {
    const soundEl = document.querySelector<HTMLElement>(".sound");
    if (soundEl) soundEl.tabIndex = reachable ? 0 : -1;
  }

  syncHint(): void {
    this.coinHint.set(this.shown && this.state === "page" && !this.overWay);
  }

  leaveGame(): void {
    this.state = "page";
    this.things = [];
    this.bits = [];
    this.notes = [];
    this.level = 0;
    this.act = null;
    this.keys = 0;
    this.shake = 0;
    this.flash = 0;
    this.trail.clear();
    this.trailLive = false;
    this.stamped = null;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.screen.width, this.screen.height);
    this.el.classList.remove("is-on", "is-whole");
    this.ways.classList.remove("is-passed");
    document.body.classList.remove("in-arcade", "in-game");
    this.navShown(true);
    this.soundInReach(false);
    this.stage.setPresent(!(this.shown && this.direct));
    this.onMusic(false);
    this.syncHint();
  }

  askTrack(): void {
    if (this.trackAsked) return;
    this.trackAsked = true;
    try {
      const worker = new Worker("/assets/chiptune.worker.js", { type: "module" });
      worker.onmessage = (ev) => {
        this.onTrack(ev.data as ArcadeTrackData);
        worker.terminate();
      };
      worker.onerror = () => worker.terminate();
    } catch {
      // ignore worker failure
    }
  }

  escape(): boolean {
    return this.shown && this.toPage();
  }

  toPage(): boolean {
    if (this.state === "page") return false;
    this.leaveGame();
    this.onSound("select");
    if (history.state?.freeFall) history.back();
    return true;
  }

  followHistory(): void {
    if (!this.shown) return;
    if (history.state?.freeFall) {
      if (this.state === "page") this.launch(innerWidth / 2, innerHeight / 2);
    } else {
      this.toPage();
    }
  }

  navShown(shown: boolean, sel = ".logo svg, .sound > *"): void {
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => (el.style.opacity = shown ? "" : "0"));
  }

  launch(x: number, y: number): void {
    if (this.state !== "page" || !this.ready || document.body.classList.contains("is-loading")) return;
    if (!history.state?.freeFall) history.pushState({ freeFall: true }, "");
    const direct = this.direct;
    if (!direct) this.trail.flood(x, y);
    this.trailLive = false;
    this.measure();
    this.navShown(false, ".sound > *");
    this.soundInReach(true);
    this.onMusic(true);
    this.start();
    this.steer(x);
    this.el.classList.add("is-on");
    document.body.classList.add("in-arcade");
    this.syncHint();
    if (direct) this.allGame();
  }

  allGame(): void {
    this.trail.clear();
    this.el.classList.add("is-whole");
    this.ways.classList.add("is-passed");
    this.navShown(false);
    this.stage.setPresent(false);
  }

  place(): void {
    const rectOf = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    this.measure();
    const fine = this.scale / SUBPIXEL;
    this.bigPixel = Math.max(2, Math.round(BIG_PIXEL_SIZE / fine));
    this.himPixel = Math.max(1, Math.round(HIM_PIXEL_SIZE / fine));
    this.bigFrames = null;
    this.followHim();
    this.mark404 = this.markSprite(this.rects!.mark.width / fine / this.bigPixel);
    this.el.style.setProperty("--way-w", `${HOME_W * fine}px`);
    this.el.style.setProperty("--way-h", `${HOME_H * fine}px`);
    this.logoPixel = Math.max(1, Math.round(LOGO_PIXEL_SIZE / fine));
    this.logoPixels = this.logoSprite((rectOf(".logo svg").width as number) / fine / this.logoPixel);

    const [cols, rows] = [Math.ceil(this.screen.width / this.bigPixel), Math.ceil(this.screen.height / this.bigPixel)];
    this.grid = { cols, rows, cell: this.bigPixel * fine, noise: makeNoiseField(cols, rows) };
    this.cells = new Uint8Array(cols * rows);
    this.trail.fit(this.grid);
    this.trailLive = false;
  }

  measure(): void {
    const rectOf = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    this.rects = {
      mark: rectOf(".lost-mark"),
      logo: rectOf(".logo"),
      label: rectOf(".sound-label"),
      chip: rectOf(".sound .chip"),
    };
  }

  followHim(): void {
    const box = this.stage.avatarBox();
    const fine = this.scale / SUBPIXEL;
    if (box) {
      this.bigAt = { x: (box.left + box.right) / 2 / innerWidth, y: (box.top + box.bottom) / 2 / innerHeight };
      const share = (box.bottom - box.top) / innerHeight;
      if (Math.abs(share - this.bigShare) > 0.03) {
        this.bigShare = share;
        this.bigFrames = null;
      }
    }
    this.himSize = Math.max(1, Math.round((this.bigShare * innerHeight) / (fine * 78)));
    if (!this.direct) {
      this.bigFrames ??= himBigFrames(Math.round((this.bigShare * innerHeight) / (fine * this.himPixel)));
    }
  }

  cutTrail(): void {
    const { ctx, grid } = this;
    if (!grid) return;
    const { cols, rows } = grid;
    for (const canvas of [this.wipeMask, this.wipeRim]) {
      if (canvas.width !== cols || canvas.height !== rows) {
        canvas.width = cols;
        canvas.height = rows;
      }
    }
    const maskCtx = this.wipeMask.getContext("2d", { willReadFrequently: true })!;
    const rimCtx = this.wipeRim.getContext("2d", { willReadFrequently: true })!;
    if (this.maskShot?.width !== cols || this.maskShot?.height !== rows) {
      this.maskShot = maskCtx.createImageData(cols, rows);
      this.rimShot = rimCtx.createImageData(cols, rows);
    }
    const [maskData, rimData] = [this.maskShot!.data, this.rimShot!.data];
    maskData.fill(0);
    rimData.fill(0);
    const { cells } = this;
    cells.fill(0);
    this.trail.paint(cells);
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!c) continue;
      const o = i * 4;
      maskData[o + 3] = 255;
      if (c !== 1) {
        const [r, g, b] = RIM_COLORS[c];
        rimData[o] = r;
        rimData[o + 1] = g;
        rimData[o + 2] = b;
        rimData[o + 3] = 255;
      }
    }
    maskCtx.putImageData(this.maskShot!, 0, 0);
    rimCtx.putImageData(this.rimShot!, 0, 0);
    const [pw, ph] = [cols * this.bigPixel, rows * this.bigPixel];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(this.wipeMask, 0, 0, pw, ph);
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(this.wipeRim, 0, 0, pw, ph);
  }

  shapeSprite(w: number, aspect: number, paint: (ctx: CanvasRenderingContext2D) => void, colors: string[]): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    const [pw, ph] = [Math.max(1, Math.round(w)), Math.max(1, Math.round(w * aspect))];
    canvas.width = pw + 1;
    canvas.height = ph + 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.scale(pw / 64, pw / 64);
    paint(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const src = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const dst = ctx.createImageData(canvas.width, canvas.height);
    const palette = colors.map(hexBytes);
    const hit = (x: number, y: number) => x >= 0 && y >= 0 && src.data[(y * canvas.width + x) * 4 + 3] > 110;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const o = (y * canvas.width + x) * 4;
        const px = hit(x, y)
          ? palette[Math.min(palette.length - 1, Math.floor((y / ph) * palette.length))]
          : hit(x - 1, y - 1)
            ? [0, 0, 0]
            : null;
        if (px) {
          dst.data[o] = px[0];
          dst.data[o + 1] = px[1];
          dst.data[o + 2] = px[2];
          dst.data[o + 3] = 255;
        }
      }
    }
    ctx.putImageData(dst, 0, 0);
    return canvas;
  }

  markSprite(w: number): HTMLCanvasElement {
    const paths = MARK_PATHS.map((d) => new Path2D(d));
    return this.shapeSprite(
      w,
      446 / 709,
      (ctx) => {
        ctx.scale(64 / 709, 64 / 709);
        paths.forEach((p) => ctx.fill(p, "evenodd"));
      },
      MARK_PALETTE,
    );
  }

  logoSprite(w: number): HTMLCanvasElement {
    const paths = [...document.querySelectorAll<SVGPathElement>(".logo svg path")].map((el) => [
      new Path2D(el.getAttribute("d")!),
      (el.getAttribute("fill-rule") as CanvasFillRule) ?? "nonzero",
    ] as const);
    const vb = document.querySelector<SVGSVGElement>(".logo svg")!.viewBox.baseVal;
    return this.shapeSprite(
      w,
      vb.height / vb.width,
      (ctx) => {
        ctx.scale(64 / vb.width, 64 / vb.width);
        paths.forEach(([p, rule]) => ctx.fill(p, rule));
      },
      MARK_PALETTE,
    );
  }

  fit(): void {
    const dpr = devicePixelRatio || 1;
    const target = innerWidth < 640 ? 2 : Math.max(3, Math.min(6, Math.round(innerHeight / 220)));
    this.scale = (Math.max(1, Math.round((target * dpr) / SUBPIXEL)) / dpr) * SUBPIXEL;
    this.W = Math.ceil(innerWidth / this.scale);
    this.H = Math.ceil(innerHeight / this.scale);
    this.top = Math.ceil(14 / this.scale);
    this.screen.width = this.W * SUBPIXEL;
    this.screen.height = this.H * SUBPIXEL;
    this.screen.style.width = `${this.W * this.scale}px`;
    this.screen.style.height = `${this.H * this.scale}px`;
    this.ctx.imageSmoothingEnabled = false;
    this.el.style.setProperty("--fine", `${this.scale / SUBPIXEL}px`);
    this.worlds.fit(this.screen.width, this.screen.height);
    if (this.ready) this.place();
  }

  steer(clientX: number): void {
    const r = this.screen.getBoundingClientRect();
    this.aim = Math.max(8, Math.min(this.W - 8, ((clientX - r.left) / r.width) * this.W));
  }

  start(): void {
    this.state = "play";
    document.body.classList.add("in-game");
    this.act = null;
    this.bits = [];
    this.notes = [];
    this.newBest = false;
    this.shake = 0;
    this.flash = 0;
    this.depth = 0;
    this.coinsTaken = 0;
    this.lives = MAX_LIVES;
    this.level = 0;
    this.things = [];
    this.invincible = 0;
    this.shield = 0;
    this.slow = 0;
    this.x = this.aim = this.W / 2;
    this.nextRow = 40;
    this.banner = { text: `LEVEL 1  ${LEVELS[0].name}`, t: 1.6 };
    this.hint = HINT_DUR;
    this.onSound("start");
    this.onLevel(0);
  }

  restart(): void {
    if (this.overFor >= RESTART_DELAY) this.start();
  }

  get score(): number {
    return Math.floor(this.depth / PX_PER_METRE) * 10 + this.coinsTaken * 50;
  }

  over(): void {
    this.state = "over";
    this.overFor = 0;
    this.newBest = this.score > this.best;
    if (this.newBest) {
      this.best = this.score;
      try {
        localStorage.setItem(BEST_KEY, String(this.best));
      } catch {
        // ignore storage restrictions
      }
    }
    this.onSound("over");
  }

  loop(ts: number): void {
    if (!this.shown) return;
    this.frame = requestAnimationFrame((nextTs) => this.loop(nextTs));
    const dt = Math.max(0, Math.min(1 / 30, (ts - this.last) / 1000));
    this.last = Math.max(this.last, ts);
    this.clock += dt;

    if (this.state === "page") {
      const ready = this.ready && !document.body.classList.contains("is-loading");
      const direct = this.direct;
      if (ready && direct !== this.wentDirect) {
        this.wentDirect = direct;
        this.bigFrames = null;
        this.stage.setPresent(!direct);
        const logoEl = document.querySelector<HTMLElement>(".nav .logo");
        if (logoEl) logoEl.tabIndex = direct ? -1 : 0;
      }
      const active = ready && (direct || this.trail.step(dt, this.stamped, this.pointer));
      this.stamped = this.pointer;
      if (active) {
        this.followHim();
        this.draw(dt);
      } else if (this.trailLive) {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.screen.width, this.screen.height);
      }
      this.trailLive = active;
      return;
    }

    if (this.act && (this.act.t += dt) >= ACT_DURATION[this.act.move]) this.act = null;
    if (this.state === "play") this.step(dt);
    else this.overFor += dt;
    this.draw(dt);
  }

  get pace(): number {
    return (50 + Math.min(140, (this.depth / PX_PER_METRE) * 0.16)) * (this.slow > 0 ? 0.5 : 1);
  }

  step(dt: number): void {
    const pace = this.pace;
    this.depth += pace * dt;
    this.invincible = Math.max(0, this.invincible - dt);
    this.shield = Math.max(0, this.shield - dt);
    this.slow = Math.max(0, this.slow - dt);

    const nextLevel = levelFor(this.depth / PX_PER_METRE);
    if (nextLevel !== this.level) {
      this.level = nextLevel;
      this.banner = { text: `LEVEL ${nextLevel + 1}  ${LEVELS[nextLevel].name}`, t: 2.4 };
      this.shake = Math.max(this.shake, LEVEL_BURSTS[nextLevel].shake);
      this.burst(this.x, this.y, 22, LEVEL_BURSTS[nextLevel].bits);
      this.onSound("level");
      this.onLevel(nextLevel);
    }

    if (this.keys) this.aim = Math.max(8, Math.min(this.W - 8, this.aim + this.keys * 150 * dt));
    this.vx = Math.max(-240, Math.min(240, (this.aim - this.x) * 10));
    this.x = Math.max(8, Math.min(this.W - 8, this.x + this.vx * dt));

    for (const thing of this.things) {
      thing.y -= pace * dt;
      if (thing.sway) thing.x += Math.cos(this.clock * 1.6 + thing.phase) * thing.sway * dt;
    }
    this.things = this.things.filter((t) => t.y + t.h > -12);
    this.nextRow -= pace * dt;
    if (this.nextRow <= 0) {
      this.row();
      this.nextRow =
        (Math.max(30, 64 - this.level * 6) + (this.level === CITY_LEVEL ? CITY_ROW_EXTRA : 0) + Math.random() * 18) /
        (this.directly.matches ? PHONE_DENSITY : 1);
    }
    this.collide();
  }

  row(): void {
    const { W, H } = this;
    const spawnY = H + 6;
    const lvl = levelFor((this.depth + spawnY - this.y) / PX_PER_METRE);
    const pool = this.obstacles[lvl];
    if (!pool) return;
    let count = Math.random() < (lvl === CITY_LEVEL ? CITY_DOUBLE_PROB : 0.35 + lvl * 0.1) ? 2 : 1;
    for (let tries = 0; tries < 10; tries++) {
      if (tries === 5) count = 1;
      const blocks: GameThing[] = [];
      for (let i = 0; i < count; i++) {
        const frames = pool[Math.floor(Math.random() * pool.length)];
        const [bw, bh] = [frames[0].width / SUBPIXEL, frames[0].height / SUBPIXEL];
        blocks.push({
          kind: "block",
          frames,
          w: bw,
          h: bh,
          x: 2 + Math.random() * (W - 4 - bw),
          y: spawnY + i * 16,
          sway: lvl >= 2 && Math.random() < 0.4 ? 14 + lvl * 4 : 0,
          phase: Math.random() * 6,
        });
      }
      const spans = blocks.map((b) => [b.x, b.x + b.w] as [number, number]).sort((a, b) => a[0] - b[0]);
      if (spans.length === 2 && spans[1][0] < spans[0][1] + 4) continue;
      let bestGap = 0;
      let gapMid = 0;
      let cursor = 0;
      for (const [x0, x1] of [...spans, [W, W] as [number, number]]) {
        if (x0 - cursor > bestGap) {
          bestGap = x0 - cursor;
          gapMid = (x0 + cursor) / 2;
        }
        cursor = Math.max(cursor, x1);
      }
      if (bestGap < 46) continue;
      this.things.push(...blocks);
      const density = this.directly.matches ? PHONE_DENSITY : 1;
      if (Math.random() < 0.4 / density) {
        const coinsCount = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < coinsCount; i++) {
          this.things.push({ kind: "coin", img: this.coins[0], w: 16, h: 16, x: gapMid - 8, y: spawnY + 4 + i * 19, sway: 0, phase: i });
        }
      } else if (Math.random() < ((0.12 / density) / (1 - 0.4 / density)) * 0.6) {
        const kind: GameThing["kind"] = this.lives < MAX_LIVES && Math.random() < 0.3 ? "heart" : Math.random() < 0.55 ? "coffee" : "hourglass";
        const sprite = kind === "heart" ? HEART : kind === "coffee" ? COFFEE : HOURGLASS;
        this.things.push({
          kind,
          img: sprite,
          w: sprite.width / SUBPIXEL,
          h: sprite.height / SUBPIXEL,
          x: gapMid - sprite.width / SUBPIXEL / 2,
          y: spawnY + 8,
          sway: 0,
          phase: 0,
        });
      }
      return;
    }
  }

  collide(): void {
    const [x0, x1, y0, y1] = [this.x - 8, this.x + 8, this.y - 15, this.y + 17];
    for (const thing of this.things) {
      const pad = thing.kind === "block" ? Math.min(thing.w, thing.h) * 0.14 : 1;
      if (thing.x + thing.w - pad < x0 || thing.x + pad > x1 || thing.y + thing.h - pad < y0 || thing.y + pad > y1) continue;
      if (thing.kind === "block") {
        if (this.invincible > 0) continue;
        this.burst(thing.x + thing.w / 2, thing.y + thing.h / 2, 14, [PALETTE.w, PALETTE.g, PALETTE.d]);
        thing.y = -999;
        if (this.shield > 0) {
          this.shield = 0;
          this.invincible = 0.8;
          this.onSound("power");
          continue;
        }
        this.lives--;
        this.invincible = 1.6;
        this.act = { move: "hit", t: 0 };
        this.shake = 5;
        this.flash = 0.12;
        this.onSound("hit");
        if (this.lives <= 0) {
          this.over();
          return;
        }
      } else {
        if (thing.kind === "coin") this.burst(thing.x + 8, thing.y + 8, 6, [PALETTE.p, PALETTE.P, PALETTE.Y]);
        thing.y = -999;
        if (thing.kind === "coin") {
          this.coinsTaken++;
          this.onSound("coin");
        } else if (thing.kind === "coffee") {
          this.shield = 8;
          this.note("SHIELD", PALETTE.Y);
          this.onSound("power");
        } else if (thing.kind === "hourglass") {
          this.slow = 4;
          this.note("SLOW", PALETTE.b);
          this.onSound("power");
        } else if (thing.kind === "heart") {
          this.lives = Math.min(MAX_LIVES, this.lives + 1);
          this.note("+1 LIFE", PALETTE.P);
          this.onSound("life");
        }
        if (thing.kind !== "coin") this.act = { move: "star", t: 0 };
        this.burst(this.x, this.y, 8, [PALETTE.Y, PALETTE.w, PALETTE.P]);
      }
    }
  }

  get y(): number {
    return Math.round(this.H * 0.3);
  }

  note(text: string, colour: string): void {
    this.notes.push({ text, colour, x: this.x, y: this.y - 26, t: 1.2 });
  }

  burst(x: number, y: number, count: number, cols: string[]): void {
    if (!cols.length) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 20 + Math.random() * 60;
      this.bits.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        life: 0.5 + Math.random() * 0.4,
        colour: cols[i % cols.length],
      });
    }
  }

  get type(): number {
    return innerWidth < 640 ? 2 : 1;
  }

  get line(): number {
    return (8 * this.type) / SUBPIXEL;
  }

  say(
    text: string,
    x: number,
    y: number,
    color: string,
    align: "left" | "center" | "right" = "left",
    scale = 1,
  ): void {
    const { ctx } = this;
    const s = Math.max(1, Math.min(scale * this.type, Math.floor((this.W * SUBPIXEL * 0.94) / (text.length * 8))));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawArcadeText(ctx, text, Math.round(x * SUBPIXEL) + s, Math.round(y * SUBPIXEL) + s, PALETTE.k, align, s);
    drawArcadeText(ctx, text, Math.round(x * SUBPIXEL), Math.round(y * SUBPIXEL), color, align, s);
    ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, 0, 0);
  }

  blit(sprite: HTMLCanvasElement, x: number, y: number): void {
    this.ctx.drawImage(sprite, Math.round(x * SUBPIXEL) / SUBPIXEL, Math.round(y * SUBPIXEL) / SUBPIXEL, sprite.width / SUBPIXEL, sprite.height / SUBPIXEL);
  }

  draw(dt: number): void {
    const { ctx, W, H } = this;
    this.shake = Math.max(0, this.shake - dt * 20);
    const sx = Math.round((Math.random() - 0.5) * this.shake);
    const sy = Math.round((Math.random() - 0.5) * this.shake);
    const isPage = this.state === "page";
    const pace = this.state === "play" ? this.pace : isPage ? 30 : 0;
    const frame: DrawFrame = {
      metres: isPage ? LEVELS[3].at : this.depth / PX_PER_METRE,
      pace,
      dt,
      clock: this.clock,
      sx,
      sy,
    };
    if (isPage) this.worlds.draw(ctx, 3, frame);
    else this.worlds.drawFall(ctx, frame, this.y * SUBPIXEL, 12);

    ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, sx * SUBPIXEL, sy * SUBPIXEL);
    for (const thing of this.things) {
      if (thing.kind === "coin") {
        const c = animFrame(this.coins, this.clock * 8 + thing.phase);
        this.blit(c, thing.x + (thing.w - c.width / SUBPIXEL) / 2, thing.y);
      } else if (thing.frames) {
        this.blit(animFrame(thing.frames, this.clock * OBSTACLE_FPS + thing.phase), thing.x, thing.y);
      } else if (thing.img) {
        this.blit(thing.img, thing.x, thing.y);
      }
    }

    this.drawTitleMark();
    this.drawHim(dt, sx, sy);

    ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, sx * SUBPIXEL, sy * SUBPIXEL);
    if (this.shield > 0 && this.state === "play") {
      const ring = this.rings[this.shield < 2 && Math.floor(this.clock * 10) % 2 ? 1 : 0];
      this.blit(ring, this.himX - ring.width / SUBPIXEL / 2, this.himY - ring.height / SUBPIXEL / 2);
    }

    this.bits = this.bits.filter((b) => (b.life -= dt) > 0);
    for (const b of this.bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 90 * dt;
      ctx.fillStyle = b.colour;
      ctx.fillRect(Math.round(b.x * SUBPIXEL) / SUBPIXEL, Math.round(b.y * SUBPIXEL) / SUBPIXEL, 1, 1);
    }

    if (isPage) {
      this.drawWays();
      this.drawPageLogo();
      if (!this.direct) this.cutTrail();
    } else {
      ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, 0, 0);
      this.hud(dt);
      if (this.state === "over") this.overScreen();
      this.drawNav();
      ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, 0, 0);
      if (this.flash > 0) {
        this.flash -= dt;
        ctx.fillStyle = PALETTE.w;
        ctx.globalAlpha = Math.min(1, this.flash * 6);
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
      if (this.trail.flooding) this.takeOver(dt);
    }
  }

  takeOver(dt: number): void {
    this.trail.step(dt, null, null);
    this.cutTrail();
    if (this.trail.flooded) this.allGame();
  }

  drawPageLogo(): void {
    if (!this.logoPixels || this.direct) return;
    const { ctx, logoPixel } = this;
    const fine = this.scale / SUBPIXEL;
    const r = document.querySelector(".logo svg")!.getBoundingClientRect();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.logoPixels, Math.round(r.left / fine), Math.round(r.top / fine), this.logoPixels.width * logoPixel, this.logoPixels.height * logoPixel);
    ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, 0, 0);
  }

  drawWays(): void {
    if (this.direct) return;
    const { ctx, homeWay } = this;
    const fine = this.scale / SUBPIXEL;
    const r = this.ways.getBoundingClientRect();
    const x = Math.round((r.left + homeWay.offsetLeft + homeWay.offsetWidth / 2) / fine - HOME_W / 2);
    const y = Math.round((r.top + homeWay.offsetTop + homeWay.offsetHeight / 2) / fine - HOME_H / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const pill = (py: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(x + 4, py, HOME_W - 8, HOME_H);
      ctx.fillRect(x + 2, py + 2, HOME_W - 4, HOME_H - 4);
      ctx.fillRect(x, py + 4, HOME_W, HOME_H - 8);
    };
    pill(y + 2, "#000000");
    pill(y, "#ffffff");
    drawArcadeText(ctx, HOME_BTN_TEXT, x + HOME_PAD.x, y + HOME_PAD.y, "#000000");
    ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, 0, 0);
  }

  drawTitleMark(): void {
    if (!this.mark404 || !this.rects || this.state !== "page") return;
    const { mark } = this.rects;
    const { ctx, bigPixel } = this;
    const fine = this.scale / SUBPIXEL;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.mark404, Math.round(mark.left / fine), Math.round(mark.top / fine), this.mark404.width * bigPixel, this.mark404.height * bigPixel);
    ctx.setTransform(SUBPIXEL, 0, 0, SUBPIXEL, 0, 0);
  }

  drawNav(): void {
    if (!this.rects) return;
    const { ctx, line } = this;
    const { label, chip } = this.rects;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const soundOn = document.querySelector(".sound")?.getAttribute("aria-pressed") !== "false";
    const midY = (chip.top + chip.height / 2) / this.scale;
    const text = soundOn ? "SOUND ON" : "SOUND OFF";
    const onLeft = label.left < innerWidth / 2;
    this.say(text, (onLeft ? label.left : label.right) / this.scale, midY - line / 2, PALETTE.w, onLeft ? "left" : "right");
    const waveX = onLeft ? label.left / this.scale + (text.length * 8 * this.type) / SUBPIXEL + 3 : chip.left / this.scale;
    ctx.fillStyle = PALETTE.w;
    for (let i = 0; i < 5; i++) {
      const h = soundOn ? 2 + Math.round((Math.sin(this.clock * 7 + i * 1.7) * 0.5 + 0.5) * 6) : 2;
      ctx.fillRect(Math.round(waveX) + i * 2, Math.round(midY - h / 4), 1, h / 2);
    }
  }

  get himX(): number {
    return this.state === "page" ? (this.bigAt.x * innerWidth) / this.scale : this.x;
  }

  get himY(): number {
    return this.state === "page" ? (this.bigAt.y * innerHeight) / this.scale : this.y + Math.sin(this.clock * 2.3);
  }

  get attitude(): number {
    let ang = this.tilt + Math.sin(this.clock * 1.7) * 0.03;
    if (this.act?.move === "hit") {
      const u = this.act.t / ACT_DURATION.hit;
      ang += Math.sin(u * Math.PI * 3) * (1 - u) * 0.5;
    }
    return ang;
  }

  drawHim(dt: number, sx: number, sy: number): void {
    const { ctx } = this;
    const targetTilt = this.state === "play" ? (this.vx / 240) * MAX_TILT : 0;
    this.tilt += (targetTilt - this.tilt) * (1 - Math.exp(-9 * dt));
    const isPage = this.state === "page";
    const big = isPage && !this.direct && this.bigFrames;
    const { act, him } = this;
    const sprite = big
      ? animFrame(big, this.clock * 6)
      : him
        ? act?.move === "hit"
          ? him.hit
          : act?.move === "star"
            ? him.star
            : animFrame(him.fall, this.clock * (this.state === "play" ? 8 : 5))
        : null;
    const blinkHide =
      this.state === "play" && !big && this.invincible > 0 && this.act?.move !== "hit" && Math.floor(this.clock * 14) % 2 === 0;
    if (!sprite || blinkHide || this.state === "over") return;

    ctx.setTransform(1, 0, 0, 1, Math.round((this.himX + sx) * SUBPIXEL), Math.round((this.himY + sy) * SUBPIXEL));
    if (!isPage) ctx.rotate(this.attitude);
    const [ax, ay] = big ? [sprite.width / 2, sprite.height / 2] : HIM_ANCHOR;
    const mult = big ? this.himPixel : isPage ? this.himSize : this.direct ? HIM_SCALE_DIRECT : HIM_SCALE_DESKTOP;
    ctx.drawImage(sprite, -Math.round(ax * mult), -Math.round(ay * mult), Math.round(sprite.width * mult), Math.round(sprite.height * mult));
  }

  hud(dt: number): void {
    const { ctx, W, line } = this;
    const top = this.rects ? Math.round(this.rects.logo.top / this.scale) : this.top;
    const boxBg = "rgba(8, 4, 24, 0.62)";
    ctx.fillStyle = boxBg;
    ctx.fillRect(3, top - 3, line * 6 + 6, line * 2 + 18);
    this.say("SCORE", 6, top, PALETTE.P);
    this.say(padNum(this.score), 6, top + line + 2, PALETTE.w);
    for (let i = 0; i < MAX_LIVES; i++) this.blit(i < this.lives ? HEART : HEART_EMPTY, 6 + i * 8, top + line * 2 + 5);

    const depthText = `${padNum(this.depth / PX_PER_METRE, 4)}M`;
    const depthScale = innerWidth < 640 ? 2 : 3;
    const [dw, dh] = [depthText.length * line * depthScale, line * depthScale];
    ctx.fillStyle = boxBg;
    ctx.fillRect(Math.round(W / 2 - dw / 2) - 3, top - 3, dw + 6, dh + 6);
    this.say(depthText, W / 2, top, PALETTE.w, "center", depthScale);

    const iconTop = this.rects ? Math.max(this.top, Math.ceil((this.rects.logo.bottom + 10) / this.scale)) : this.top;
    if (this.shield > 0) this.blit(COFFEE, W - 14, iconTop);
    if (this.slow > 0) this.blit(HOURGLASS, W - (this.shield > 0 ? 24 : 14), iconTop);

    if (this.banner) {
      this.banner.t -= dt;
      if (this.banner.t <= 0) this.banner = null;
      else if (Math.floor(this.banner.t * 4) % 2 === 0 || this.banner.t < 1.6) {
        const by = Math.round(this.H * 0.62);
        ctx.fillStyle = PALETTE.k;
        ctx.fillRect(0, by - 3, W, line + 6);
        this.say(this.banner.text, W / 2, by, PALETTE.Y, "center");
      }
    }

    this.notes = this.notes.filter((n) => (n.t -= dt) > 0);
    for (const n of this.notes) {
      n.y -= 16 * dt;
      const half = (n.text.length * line) / 2 + 2;
      this.say(n.text, Math.max(half, Math.min(W - half, n.x)), n.y, n.colour, "center");
    }

    if (this.hint > 0) {
      this.hint -= dt;
      this.say(this.directly.matches ? "DRAG TO MOVE" : "MOUSE OR ARROWS TO MOVE", W / 2, Math.round(this.H * 0.62) + line + 7, PALETTE.w, "center");
    }
  }

  overScreen(): void {
    const { ctx, W, H } = this;
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, W, H);
    this.say("GAME OVER", W / 2, Math.round(H * 0.24), PALETTE.p, "center", 4);
    this.say(`LEVEL ${this.level + 1}  ${LEVELS[this.level].name}`, W / 2, Math.round(H * 0.38), PALETTE.w, "center");
    this.say(`SCORE ${padNum(this.score)}`, W / 2, Math.round(H * 0.44), PALETTE.w, "center", 2);
    if (this.newBest) {
      if (Math.floor(this.clock * 4) % 2 === 0) this.say("NEW BEST!", W / 2, Math.round(H * 0.52), PALETTE.P, "center", 2);
    } else {
      this.say(`BEST ${padNum(this.best)}`, W / 2, Math.round(H * 0.52), PALETTE.g, "center");
    }
    if (this.overFor >= RESTART_DELAY) {
      this.say(this.directly.matches ? "TAP TO RESTART" : "CLICK TO RESTART", W / 2, Math.round(H * 0.62), PALETTE.Y, "center", 2);
    }
  }
}

export class Lost {
  panel: HTMLElement;
  onSound: (kind: string) => void = () => {};
  onMusic: (playing: boolean) => void = () => {};
  onTrack: (data: ArcadeTrackData) => void = () => {};
  onLevel: (level: number) => void = () => {};
  onHome = () => {};
  game: ArcadeGame;

  constructor(panel: HTMLElement, stage: Stage) {
    this.panel = panel;
    this.game = new ArcadeGame(stage);
    this.game.onSound = (k) => this.onSound(k);
    this.game.onMusic = (p) => this.onMusic(p);
    this.game.onTrack = (t) => this.onTrack(t);
    this.game.onLevel = (l) => this.onLevel(l);
    this.game.onHome = () => this.onHome();
    panel.innerHTML = buildLostMarkMarkup();
    document.body.append(this.game.el);
  }

  get direct(): boolean {
    return this.game.direct;
  }

  show(): Promise<void> {
    return this.game.show();
  }

  hide(): void {
    this.game.hide();
  }

  followHistory(): void {
    this.game.followHistory();
  }

  escape(): boolean {
    return this.game.escape();
  }
}
