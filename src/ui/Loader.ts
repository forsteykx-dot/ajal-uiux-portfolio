import { REVEAL_DURATION_MS } from "../data/portfolio";

const MORPH_KEYFRAMES = [
  61.436, 31.182, 21.436, 99.673, -17.5, 49.9, 1, 0, 0, 1, 4.3, 4,
  61.445, 31.175, 21.458, 99.657, -17.3, 49.8, 0.9998, 0.0001, -0.0005, 1.0003, 4.5, 3.9,
  61.474, 31.154, 21.526, 99.609, -16.8, 49.5, 0.9992, 0.0005, -0.0019, 1.0012, 5, 3.5,
  61.525, 31.118, 21.643, 99.525, -16, 48.9, 0.9981, 0.0012, -0.0044, 1.0028, 6, 2.9,
  61.596, 31.068, 21.809, 99.407, -14.8, 48.1, 0.9966, 0.0022, -0.0079, 1.0051, 7.3, 2.1,
  61.685, 31.004, 22.017, 99.259, -13.3, 47.2, 0.9947, 0.0034, -0.0123, 1.008, 8.9, 1,
  61.715, 30.668, 22.045, 98.325, -11.6, 45.9, 0.9928, 0.0067, -0.0167, 1.0168, 10.9, -0.9,
  61.596, 29.77, 21.638, 95.764, -9.8, 44.2, 0.9912, 0.0105, -0.0203, 1.027, 13, -5.3,
  61.309, 28.284, 20.747, 91.498, -8.1, 42, 0.9901, 0.0139, -0.0228, 1.0362, 15.3, -12.7,
  60.507, 26.098, 19.133, 85.473, -6.6, 39.3, 0.9954, 0.0163, -0.0197, 1.0437, 17.7, -24.1,
  58.831, 23.145, 16.589, 77.805, -5, 36.1, 1.0069, 0.0181, -0.0111, 1.0489, 18.8, -37.2,
  56.277, 19.566, 13.204, 68.932, -3.5, 32, 1.0179, 0.0195, -0.0014, 1.0514, 17.2, -48,
  52.894, 15.586, 9.153, 59.522, -2.3, 27.1, 1.028, 0.0205, 0.0089, 1.0505, 12.3, -54.3,
  48.787, 11.481, 4.671, 50.35, -1.5, 21.4, 1.0363, 0.021, 0.0188, 1.046, 4.6, -53.5,
  44.128, 7.511, 0.031, 42.091, -1.3, 14.9, 1.0417, 0.021, 0.0263, 1.0387, -4, -44.9,
  39.145, 3.887, -4.504, 35.219, -1.9, 7.8, 1.0423, 0.0205, 0.0305, 1.0286, -10.7, -31.1,
  34.109, 0.77, -8.714, 29.993, -3.5, 1, 1.0341, 0.0221, 0.0365, 1.0087, -13.9, -16.4,
  28.738, -1.697, -12.162, 25.996, -5.8, -4.3, 1.0152, 0.026, 0.045, 0.9767, -13.5, -5.4,
  22.99, -3.266, -14.171, 22.765, -7.4, -6.3, 0.9848, 0.0321, 0.0586, 0.9345, -12.4, -1.3,
  17.441, -4.017, -14.577, 19.575, -7.5, -5.8, 0.9431, 0.0405, 0.0821, 0.8838, -12.2, -1.3,
  12.612, -4.133, -13.546, 16.019, -7.4, -5.4, 0.8929, 0.0503, 0.117, 0.8264, -11.8, -1.4,
  8.812, -3.686, -11.343, 12.444, -7, -4.9, 0.846, 0.0582, 0.1602, 0.7801, -11, -1.5,
  6.21, -3.018, -8.908, 9.474, -6.2, -4.4, 0.8219, 0.0706, 0.2203, 0.7527, -9.8, -1.5,
  4.662, -2.381, -6.861, 7.366, -5, -3.8, 0.8485, 0.0979, 0.2995, 0.7481, -8.2, -1.5,
  3.867, -1.848, -5.294, 5.999, -3.9, -3.5, 0.8589, 0.1102, 0.33, 0.7421, -6.5, -1.6,
  3.022, -1.251, -3.607, 4.465, -2.7, -3.4, 0.8608, 0.1088, 0.3257, 0.7456, -4.7, -2,
  2.284, -0.749, -2.173, 3.149, -1.3, -3.4, 0.8732, 0.099, 0.2965, 0.7682, -2.6, -2.5,
  1.765, -0.393, -1.149, 2.228, 0.1, -3.4, 0.8985, 0.0793, 0.2373, 0.8146, -0.3, -3.1,
  1.419, -0.163, -0.477, 1.621, 1.3, -3.2, 0.9374, 0.0489, 0.1465, 0.8855, 1.7, -3.6,
  1.217, -0.038, -0.111, 1.278, 1.4, -2.2, 0.9801, 0.0155, 0.0465, 0.9637, 2.2, -2.8,
  1.133, 0, 0, 1.149, 0, 0, 1, 0, 0, 0.9999, 0, 0,
  1.103, 0, 0, 1.116, 0, 0, 1, 0, 0, 1, 0, 0,
  1.079, 0, 0, 1.089, 0, 0, 1, 0.0001, 0, 1, 0, 0,
  1.06, 0, 0, 1.067, 0, 0, 1, 0, 0, 1.0001, 0, 0,
  1.044, 0, 0, 1.049, 0, 0, 1, 0, 0, 1, 0, 0,
  1.031, 0, 0, 1.035, 0, 0, 1, 0, 0.0001, 1, 0, 0,
  1.021, 0, 0, 1.023, 0, 0, 1, 0, 0, 1, 0, 0,
  1.013, 0, 0, 1.014, 0, 0, 1, 0, 0, 1, 0, 0,
  1.007, 0, 0, 1.008, 0, 0, 1, 0, 0, 0.9999, 0, 0,
  1.003, 0, 0, 1.003, 0, 0, 1, 0, 0, 0.9999, 0, 0,
  1.001, 0, 0, 1.001, 0, 0, 1, 0, 0, 1, 0, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
  1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
  1.02, -0.002, -0.001, 1.023, -0.1, 1, 1.0033, 0.0022, 0.0067, 0.9948, 0, 0,
  1.183, -0.025, -0.015, 1.217, -0.8, 7.5, 1.0307, 0.0201, 0.0594, 0.9557, 0.4, 0.2,
  1.54, -0.088, -0.053, 1.658, -1.3, 15.9, 1.0848, 0.055, 0.1594, 0.8902, 1.1, 0.6,
  2.141, -0.23, -0.139, 2.451, -0.7, 22.2, 1.1632, 0.1049, 0.2959, 0.818, 2, 1.2,
  3.064, -0.516, -0.311, 3.759, 0.7, 25.7, 1.2614, 0.1667, 0.4565, 0.7565, 3.3, 1.9,
  4.419, -1.036, -0.626, 5.814, 2.8, 27.1, 1.3739, 0.2364, 0.6297, 0.7147, 4.7, 2.7,
  6.351, -1.916, -1.157, 8.931, 5, 27.4, 1.4945, 0.3105, 0.8065, 0.6944, 6.1, 3.6,
  9.047, -3.316, -2.003, 13.513, 7.3, 27.1, 1.6175, 0.3854, 0.9796, 0.6929, 7.7, 4.5,
  12.739, -5.436, -3.283, 20.06, 9.5, 26.7, 1.7378, 0.4582, 1.1438, 0.7053, 9.1, 5.3,
  17.711, -8.519, -5.145, 29.183, 11.5, 26.2, 1.8515, 0.5268, 1.2955, 0.7269, 10.5, 6.2,
  24.309, -12.852, -7.762, 41.616, 13.3, 25.9, 1.956, 0.5896, 1.4324, 0.7534, 11.8, 6.9,
  32.965, -18.785, -11.345, 58.261, 14.8, 25.6, 2.0497, 0.6457, 1.5536, 0.7816, 13, 7.6,
  44.258, -26.765, -16.165, 80.3, 16.1, 25.4, 2.132, 0.695, 1.6589, 0.8093, 14, 8.2,
  59.088, -37.462, -22.626, 109.534, 17.2, 25.2, 2.203, 0.7374, 1.749, 0.8352, 14.9, 8.7,
  79.359, -52.237, -31.549, 149.702, 18.2, 25.1, 2.2632, 0.7733, 1.8251, 0.8583, 15.6, 9.1,
];

const BOTTOM_PATH =
  "M62.8584 10.2117C59.2106 15.1082 47.8612 20.1485 33.9023 22.5935C33.2667 22.7034 32.6309 22.8094 32.002 22.906V22.9099C15.3075 25.5147 1.27525 23.316 0 17.8034H14.4746C17.5799 19.9353 24.3336 20.6845 32.002 19.532V19.529C32.4412 19.4658 32.8842 19.3918 33.3301 19.3152H33.3262C42.5888 17.693 46.6428 13.786 42.1631 10.2185L62.8584 10.2117Z";
const TOP_PATH =
  "M31.998 1.09116C48.6926 -1.51367 62.725 0.684911 64 6.1976H49.5283C46.4229 4.0659 39.6701 3.31664 32.002 4.46909H31.998C31.5588 4.53237 31.1158 4.60538 30.6699 4.68198C21.4076 6.30419 14.1118 10.1481 12.8535 13.7855H1.1416C4.78959 8.89233 16.1391 3.84958 30.0977 1.40463C30.7333 1.29473 31.3691 1.18775 31.998 1.09116Z";

const BOTTOM_SHAPE = new Path2D(BOTTOM_PATH);
const TOP_SHAPE = new Path2D(TOP_PATH);

function samplePath(d: string): Float32Array {
  const tokens = d.match(/[MCLHVZ]|-?\d*\.?\d+/g) ?? [];
  const pts: number[] = [];
  let [x, y] = [0, 0];
  let i = 0;
  const line = (tx: number, ty: number) => {
    for (let k = 1; k <= 12; k++) {
      pts.push(x + ((tx - x) * k) / 12, y + ((ty - y) * k) / 12);
    }
    [x, y] = [tx, ty];
  };
  let cmd = "M";
  while (i < tokens.length) {
    if (/[MCLHVZ]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === "Z") break;
    const num = () => Number(tokens[i++]);
    if (cmd === "M") {
      x = num();
      y = num();
      pts.push(x, y);
    } else if (cmd === "L") {
      line(num(), num());
    } else if (cmd === "H") {
      line(num(), y);
    } else if (cmd === "V") {
      line(x, num());
    } else {
      const [c1x, c1y, c2x, c2y, ex, ey] = [num(), num(), num(), num(), num(), num()];
      for (let k = 1; k <= 24; k++) {
        const t = k / 24;
        const m = 1 - t;
        pts.push(
          m * m * m * x + 3 * m * m * t * c1x + 3 * m * t * t * c2x + t * t * t * ex,
          m * m * m * y + 3 * m * m * t * c1y + 3 * m * t * t * c2y + t * t * t * ey,
        );
      }
      [x, y] = [ex, ey];
    }
  }
  return Float32Array.from(pts);
}

const REF_W = 1600;
const REF_H = 900;
const LOGO_SCALE = 380 / 64;
const PIVOT: [number, number] = [(32.516 - 32) * LOGO_SCALE, -6.611 * LOGO_SCALE];
const START_FRAME = 36;
const REST_FRAME = 90;
const OUT_START_FRAME = 105;
const END_FRAME = 124;
const FOLLOW_LAG = 2;
const FADE_S = 0.5;
const INTRO_DURATION = 1.75 - START_FRAME / 60;
const WAIT_TIMEOUT_S = 8;
const CALM_TIME_S = 56 / 60;
const DT_CAP = 1 / 30;
const PREP_TIMEOUT_S = 1.5;
const SKEW_BLEND = 0.35;

function dampMatrix([a, b, c, d]: number[], weight = SKEW_BLEND): number[] {
  const rot = Math.atan2(b - c, a + d);
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const sx = cos * a + sin * b;
  const sh = cos * c + sin * d;
  const sy = -sin * c + cos * d;
  const mid = (sx + sy) / 2;
  const rad = Math.hypot((sx - sy) / 2, sh);
  const p = Math.max(mid + rad, 1e-6);
  const m = Math.max(mid - rad, 1e-6);
  const geo = Math.sqrt(p * m);
  const ep = geo * (p / geo) ** weight;
  const em = geo * (m / geo) ** weight;
  const ang = Math.atan2(2 * sh, sx - sy) / 2;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const m00 = ep * ca * ca + em * sa * sa;
  const m11 = ep * sa * sa + em * ca * ca;
  const m01 = (ep - em) * sa * ca;
  return [cos * m00 - sin * m01, sin * m00 + cos * m01, cos * m01 - sin * m11, sin * m01 + cos * m11];
}

function sampleKeyframes(frames: number[], stride: number, frame: number): number[] {
  const count = frames.length / stride;
  const pos = Math.min(Math.max(frame / 2, 0), count - 1);
  const idx = Math.min(Math.floor(pos), count - 2);
  const frac = pos - idx;
  const out = Array<number>(stride);
  for (let i = 0; i < stride; i++) {
    out[i] = frames[idx * stride + i] * (1 - frac) + frames[(idx + 1) * stride + i] * frac;
  }
  return out;
}

function getLogoMatrices(w: number, h: number, frame: number) {
  const k = sampleKeyframes(MORPH_KEYFRAMES, 12, frame);
  const top = new DOMMatrix([...dampMatrix(k.slice(6, 10)), k[10], k[11]]);
  const pt = top.transformPoint(new DOMPoint(PIVOT[0], PIVOT[1]));
  const scale = Math.max(w / REF_W, h / REF_H);
  return {
    camera: new DOMMatrix()
      .translate(w / 2, h / 2)
      .scale(scale)
      .multiply(new DOMMatrix([...dampMatrix(k.slice(0, 4)), 0, 0]))
      .translate(-(pt.x - PIVOT[0]) / 2, -(pt.y - PIVOT[1]) / 2),
    top,
  };
}

const BOTTOM_PTS = samplePath(BOTTOM_PATH);
const TOP_PTS = samplePath(TOP_PATH);
const BEND_STEPS = 12;
const INTRO_BEND = 5;
const OUT_BEND = -3;
const OUT_BEND_FRAMES = 8;

function drawWarped(
  ctx: CanvasRenderingContext2D,
  pts: Float32Array,
  matAt: (dt: number) => DOMMatrix,
  bendSpan: number,
): void {
  const mats = Array.from({ length: BEND_STEPS + 1 }, (_, i) => matAt((i / BEND_STEPS) * bendSpan));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 2) {
    const [px, py] = [pts[i], pts[i + 1]];
    const stepPos = ((px - 32) / 32) ** 2 * BEND_STEPS;
    const sIdx = Math.min(BEND_STEPS - 1, Math.floor(stepPos));
    const t = stepPos - sIdx;
    const [m0, m1] = [mats[sIdx], mats[sIdx + 1]];
    const a = m0.a + (m1.a - m0.a) * t;
    const b = m0.b + (m1.b - m0.b) * t;
    const c = m0.c + (m1.c - m0.c) * t;
    const d = m0.d + (m1.d - m0.d) * t;
    const e = m0.e + (m1.e - m0.e) * t;
    const f = m0.f + (m1.f - m0.f) * t;
    const x = a * px + c * py + e;
    const y = b * px + d * py + f;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawLoaderFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: number,
  lag: number,
  clampFrame: (f: number) => number,
  bendSpan: number,
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#ff295e";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#000000";

  const logoMat = new DOMMatrix().scale(LOGO_SCALE).translate(-32, -12);
  const bottomAt = (dt: number) => getLogoMatrices(w, h, clampFrame(frame - lag - dt)).camera.multiply(logoMat);
  const topAt = (dt: number) => {
    const { camera, top } = getLogoMatrices(w, h, clampFrame(frame - dt));
    return camera.multiply(top).multiply(logoMat);
  };

  if (clampFrame(frame) === clampFrame(frame - lag - bendSpan)) {
    ctx.setTransform(bottomAt(0));
    ctx.fill(BOTTOM_SHAPE);
    ctx.setTransform(topAt(0));
    ctx.fill(TOP_SHAPE);
  } else {
    drawWarped(ctx, BOTTOM_PTS, bottomAt, bendSpan);
    drawWarped(ctx, TOP_PTS, topAt, bendSpan);
  }
}

export interface LoaderHandle {
  resting: Promise<void>;
  calm: () => Promise<void>;
}

export function startLoader(
  readyPromise: Promise<unknown>,
  onReveal: () => void,
  preparePromise?: Promise<unknown>,
): LoaderHandle {
  const loaderEl = document.querySelector<HTMLElement>(".loader");
  if (!loaderEl) {
    readyPromise.then(onReveal, onReveal);
    return { resting: Promise.resolve(), calm: () => Promise.resolve() };
  }

  document.body.classList.add("is-loading");
  const canvas = loaderEl.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;

  const onResize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
  };
  onResize();
  addEventListener("resize", onResize);

  let elapsed = 0;
  let lastTs = -1;
  let resolveResting = () => {};
  const resting = new Promise<void>((r) => (resolveResting = r));
  let prepared = !preparePromise;
  let skippedCalm = false;

  if (preparePromise) {
    document.body.classList.add("is-preparing");
    const donePrep = () => {
      prepared = true;
      document.body.classList.remove("is-preparing");
    };
    preparePromise.then(donePrep, donePrep);
    setTimeout(() => {
      if (!skippedCalm) prepared = true;
    }, PREP_TIMEOUT_S * 1000);
  }

  const calm = () => {
    if (prepared) return resting;
    skippedCalm = true;
    return Promise.resolve();
  };

  let assetReady = false;
  const markReady = () => (assetReady = true);
  readyPromise.then(markReady, markReady);
  setTimeout(markReady, WAIT_TIMEOUT_S * 1000);

  let outroStart = -1;
  const paint = (f: number) =>
    outroStart >= 0
      ? drawLoaderFrame(
          ctx,
          canvas.width,
          canvas.height,
          f,
          0,
          (v) => Math.max(v, OUT_START_FRAME),
          OUT_BEND * Math.min(1, (f - OUT_START_FRAME) / OUT_BEND_FRAMES),
        )
      : drawLoaderFrame(ctx, canvas.width, canvas.height, f, FOLLOW_LAG, (v) => Math.min(v, REST_FRAME), INTRO_BEND);

  const tick = (ts: number) => {
    if (!prepared) {
      requestAnimationFrame(tick);
      return;
    }
    const dt = lastTs >= 0 ? Math.min((ts - lastTs) / 1000, DT_CAP) : 0;
    elapsed += dt;
    lastTs = ts;

    if (elapsed >= CALM_TIME_S) resolveResting();
    if (outroStart < 0 && elapsed >= INTRO_DURATION && assetReady) outroStart = elapsed;

    const frame = outroStart >= 0 ? OUT_START_FRAME + (elapsed - outroStart) * 60 : START_FRAME + elapsed * 60;
    if (outroStart >= 0 && frame >= END_FRAME) {
      paint(END_FRAME);
      removeEventListener("resize", onResize);
      loaderEl.classList.add("is-out");
      document.body.classList.replace("is-loading", "is-revealing");
      document.body.classList.remove("is-preparing");
      setTimeout(() => document.body.classList.remove("is-revealing"), FADE_S * 1000);
      onReveal();
      loaderEl
        .animate({ opacity: [1, 0] }, { duration: FADE_S * 1000, easing: "ease-out", fill: "forwards" })
        .finished.then(() => loaderEl.remove());
      return;
    }

    paint(frame);
    requestAnimationFrame(tick);
  };

  paint(START_FRAME);
  requestAnimationFrame(tick);
  return { resting, calm };
}

export function replayLoader(onReveal: () => void, readyPromise: Promise<unknown> = Promise.resolve()): Promise<void> {
  if (document.body.classList.contains("is-loading")) {
    onReveal();
    return Promise.resolve();
  }
  document.querySelector(".loader")?.remove();
  document.body.insertAdjacentHTML("afterbegin", '<div class="loader" aria-hidden="true"><canvas></canvas></div>');
  return startLoader(readyPromise, onReveal).resting;
}
