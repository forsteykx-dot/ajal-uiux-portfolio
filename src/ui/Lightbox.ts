import { WORKS, yearOfWork } from "../data/portfolio";
import { MetalLogo } from "../gl/MetalLogo";
import type { Stage } from "../gl/Stage";
import { addMagnet } from "./Magnetic";

export interface PicturePair {
  thumb: string;
  full: string;
  tint?: string[];
}

const STRIPS = 40;
const HALF_PI_DEF = "const float HALF_PI = 1.5707963;";
const EDGE_BEND = 0.1;
const BOW_AMOUNT = 0.5;
const MAX_SWELL = 0.64;

const REEL_VERT = `#version 300 es
${HALF_PI_DEF}
in vec2 aAt;
uniform vec4 uRect;
uniform vec2 uCanvas;
uniform float uAxis;
uniform float uSwell;
uniform float uGrow;
uniform float uMargin;
out vec2 vLocal;
void main() {
  vec2 local = aAt * (uRect.zw + 2.0 * uMargin) - uMargin;
  vec2 p = uRect.xy + local;
  float q = p.y / uCanvas.y * 2.0 - 1.0;
  float c = clamp(q, -1.0, 1.0);
  float arc = cos(c * HALF_PI);
  p.x = uAxis + (p.x - uAxis) * (1.0 + uSwell * (uGrow * arc - ${EDGE_BEND.toFixed(3)} * (1.0 - arc)));
  q += uSwell * ${BOW_AMOUNT.toFixed(3)} * (sin(c * HALF_PI) - c);
  vLocal = local;
  gl_Position = vec4(p.x / uCanvas.x * 2.0 - 1.0, -q, 0.0, 1.0);
}`;

const SOFT_MIP_BIAS = 4.5;
const SHARP_FADE_MS = 600;

const REEL_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uPicture;
uniform vec4 uRect;
uniform float uRadius;
uniform float uSoft;
in vec2 vLocal;
out vec4 color;
void main() {
  vec2 middle = uRect.zw * 0.5;
  vec2 d = abs(vLocal - middle) - (middle - uRadius);
  float edge = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - uRadius;
  float w = fwidth(edge);
  float cover = 1.0 - smoothstep(-w * 0.5, w * 0.5, edge);
  color = texture(uPicture, clamp(vLocal / uRect.zw, 0.0, 1.0), uSoft) * cover;
}`;

const scheduleIdle = (cb: () => void) => {
  if (typeof requestIdleCallback === "function") requestIdleCallback(cb, { timeout: 150 });
  else setTimeout(cb, 32);
};

const smoothStepHeat = (v: number): number => {
  const t = Math.min(1, v / 0.9);
  return t * t * (3 - 2 * t);
};

interface ReelShot {
  img: HTMLImageElement;
  work: number;
  top: number;
  w: number;
  h: number;
  x: number;
  y: number;
  shown: boolean;
}

class ReelEffect {
  canvas = document.createElement("canvas");
  lost = false;
  gl: WebGL2RenderingContext;
  at: Record<string, WebGLUniformLocation | null> = {};
  textures = new Map<number, WebGLTexture>();
  sharp = new Set<number>();
  soft = new Map<number, number>();
  blank: WebGLTexture | null;
  queue: Array<{ work: number; picture: ImageBitmap | HTMLImageElement; full: boolean }> = [];
  pumping = 0;
  toMake: Array<{ work: number; source: HTMLImageElement; full: boolean; targetW: number }> = [];
  making = false;
  ticket = 0;
  width = 0;
  height = 0;
  reach = 0;
  radius = 0;

  constructor() {
    const gl = this.canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
    });
    if (!gl) throw new Error("no WebGL 2");
    this.gl = gl;
    this.canvas.setAttribute("aria-hidden", "true");
    this.canvas.addEventListener("webglcontextlost", () => (this.lost = true));

    const program = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, REEL_VERT],
      [gl.FRAGMENT_SHADER, REEL_FRAG],
    ] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "link");
    }
    gl.useProgram(program);

    for (const name of ["uRect", "uCanvas", "uAxis", "uSwell", "uGrow", "uMargin", "uRadius", "uSoft"]) {
      this.at[name] = gl.getUniformLocation(program, name);
    }

    const verts = new Float32Array((STRIPS + 1) * 4);
    for (let i = 0; i <= STRIPS; i++) verts.set([0, i / STRIPS, 1, i / STRIPS], i * 4);

    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "aAt");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    this.blank = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  }

  size(w: number, h: number, reach: number, radius: number): void {
    const dpr = Math.min(devicePixelRatio, 2);
    this.width = w + reach * 2;
    this.height = h;
    this.reach = reach;
    this.radius = radius;
    this.canvas.width = Math.max(1, Math.round(this.width * dpr));
    this.canvas.height = Math.max(1, Math.round(this.height * dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  clear(): void {
    this.ticket++;
    this.toMake = [];
    this.making = false;
    for (const item of this.queue) {
      if (item.picture instanceof ImageBitmap) item.picture.close();
    }
    this.queue = [];
    for (const tex of this.textures.values()) this.gl.deleteTexture(tex);
    this.textures.clear();
    this.sharp.clear();
    this.soft.clear();
  }

  give(work: number, source: HTMLImageElement, targetW: number, full: boolean): void {
    if (!full && this.sharp.has(work)) return;
    this.toMake = this.toMake.filter((item) => item.work !== work || (item.full && !full));
    this.toMake.push({ work, source, targetW, full });
    this.makeNext();
  }

  makeNext(): void {
    if (this.making || !this.toMake.length) return;
    this.making = true;
    scheduleIdle(() => {
      const item = this.toMake.shift();
      if (!item) {
        this.making = false;
        return;
      }
      const { work, source, targetW, full } = item;
      const ticket = this.ticket;
      const maxDim = Math.round(targetW * Math.min(devicePixelRatio, 2));
      const useBitmap = typeof createImageBitmap === "function" && source.naturalWidth > maxDim;
      const prom: Promise<ImageBitmap | HTMLImageElement> = useBitmap
        ? createImageBitmap(source, {
            resizeWidth: maxDim,
            resizeQuality: "high",
            premultiplyAlpha: "premultiply",
          })
        : Promise.resolve(source);

      prom
        .then(
          (pic) => {
            if (ticket !== this.ticket) {
              if (pic instanceof ImageBitmap) pic.close();
              return;
            }
            this.queue.push({ work, picture: pic, full });
            this.pump();
          },
          () => {},
        )
        .finally(() => {
          this.making = false;
          this.makeNext();
        });
    });
  }

  pump(): void {
    if (this.pumping) return;
    this.pumping = requestAnimationFrame(() => {
      this.pumping = 0;
      const item = this.queue.shift();
      if (item) this.upload(item.work, item.picture, item.full);
      if (this.queue.length) this.pump();
    });
  }

  upload(work: number, pic: ImageBitmap | HTMLImageElement, full: boolean): void {
    const gl = this.gl;
    if (!full && this.sharp.has(work)) {
      if (pic instanceof ImageBitmap) pic.close();
      return;
    }
    let tex = this.textures.get(work);
    if (!tex) {
      tex = gl.createTexture()!;
      this.textures.set(work, tex);
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (full) this.sharp.add(work);
    if (full) {
      if (this.soft.has(work)) this.soft.set(work, performance.now());
    } else {
      this.soft.set(work, -1);
    }
    if (pic instanceof ImageBitmap) pic.close();
  }

  draw(shots: Array<{ work: number; x: number; y: number; w: number; h: number; shown: boolean }>, heat: number): void {
    const gl = this.gl;
    const at = this.at;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at.uCanvas, this.width, this.height);
    gl.uniform1f(at.uAxis, this.width / 2);
    gl.uniform1f(at.uSwell, Math.sign(heat) * smoothStepHeat(Math.abs(heat)) * MAX_SWELL);
    gl.uniform1f(at.uGrow, ((this.reach * 2) / Math.max(1, this.width - this.reach * 2)) * 0.95);
    gl.uniform1f(at.uMargin, 2);
    gl.uniform1f(at.uRadius, this.radius);

    const now = performance.now();
    for (const shot of shots) {
      if (!shot.shown) continue;
      const softStart = this.soft.get(shot.work);
      const t = softStart === undefined ? 0 : softStart < 0 ? 1 : Math.max(0, 1 - (now - softStart) / SHARP_FADE_MS);
      if (softStart !== undefined && softStart >= 0 && t === 0) this.soft.delete(shot.work);
      gl.uniform1f(at.uSoft, t * t * SOFT_MIP_BIAS);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.get(shot.work) ?? this.blank);
      gl.uniform4f(at.uRect, shot.x + this.reach, shot.y, shot.w, shot.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STRIPS + 1) * 2);
    }
  }
}

const EASE_OUT_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const SWAP_OUT_MS = 260;
const SWAP_IN_MS = 620;
const SWAP_OUT_EASE = "cubic-bezier(0.55, 0, 0.85, 0.3)";
const LOGO_SPIN_RATE = ((Math.PI * 2) / 4) * 0.7 * 0.8;
const LOGO_HEAT_MULT = 4;
const OPEN_STILL_MS = 700;
const isReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const COMPACT_MEDIA = "(max-width: 900px), (max-aspect-ratio: 1 / 1)";
const MULTI_SHOT_SCALE = 0.8;
const SWELL_REF_VEL = 2.4;
const HEAT_RISE = 10;
const HEAT_FALL = 4;

const isSameProject = (a: number, b: number): boolean => {
  const wa = WORKS[a];
  const wb = WORKS[b];
  return wa.title === wb.title && wa.client === wb.client && wa.category === wb.category;
};

const projectIndicesFor = (idx: number): number[] =>
  WORKS.flatMap((_, i) => (isSameProject(i, idx) ? [i] : []));

const wrapMod = (n: number, len: number): number => ((n % len) + len) % len;

export class Lightbox {
  root: HTMLElement;
  stage: Stage;
  pictures: PicturePair[];
  box: HTMLElement;
  surface: HTMLElement;
  arrivingTimer = 0;
  lastClick: { x: number; y: number } | null = null;
  reel: HTMLElement;
  logo: HTMLElement;
  scroller: HTMLElement;
  flowing = false;
  flowed: Array<{ top: number; h: number }> = [];
  laidWidth = 0;
  shots: ReelShot[] = [];
  project: number[] = [];
  first = -1;
  round = 0;
  aim = 0;
  at = 0;
  flick = 0;
  gap = 0;
  tall = 0;
  heat = 0;
  was = 0;
  middle = -1;
  fx: ReelEffect | null = null;
  fxOn = false;
  fxTimer = 0;
  known = new Map<number, { source: HTMLImageElement; w: number; full: boolean }>();
  tints = new Map<number, string>();
  glints = new WeakMap<HTMLImageElement, HTMLElement>();
  frame = 0;
  last = 0;
  touchY = 0;
  touchAt = 0;
  touching = false;
  closing: Animation | null = null;
  openAnimations: Animation[] = [];
  stepWay = 0;
  swapping = false;
  swapTo = 0;
  swapAnimations: Animation[] = [];
  stepsOk = false;
  stillTimer = 0;
  metal: MetalLogo | null = null;
  metalFrame = 0;
  deck: number[] = [];
  heading = "";
  words = "";
  onClose = () => {};
  onStep: (idx: number) => void = () => {};
  onPass = () => {};

  constructor(root: HTMLElement, stage: Stage, pictures: PicturePair[]) {
    this.root = root;
    this.stage = stage;
    this.pictures = pictures;
    this.box = root.querySelector<HTMLElement>(".lb-box")!;
    this.surface = root.querySelector<HTMLElement>(".lb-surface")!;
    addEventListener(
      "pointerdown",
      (ev) => {
        this.lastClick = { x: ev.clientX, y: ev.clientY };
      },
      { capture: true, passive: true },
    );
    this.reel = root.querySelector<HTMLElement>(".lb-reel")!;
    this.logo = root.querySelector<HTMLElement>(".lb-logo")!;
    this.scroller = root.querySelector<HTMLElement>(".lb-scroll")!;
    this.scroller.addEventListener("scroll", () => this.flowPassed(), { passive: true });
    root.querySelector(".lb-close")!.addEventListener("click", () => this.onClose());
    root.querySelector(".lb-previous")!.addEventListener("click", () => this.step(-1));
    root.querySelector(".lb-next")!.addEventListener("click", () => this.step(1));

    this.box.addEventListener("click", (ev) => {
      const target = ev.target as Element;
      if (this.canStep && !target.closest(".lb-close, .lb-step")) {
        const dist = this.lastClick ? Math.hypot(ev.clientX - this.lastClick.x, ev.clientY - this.lastClick.y) : 0;
        if (dist <= 4 && getSelection()?.isCollapsed) {
          this.step(ev.clientX < innerWidth / 2 ? -1 : 1);
        }
      }
    });

    const closeInner = root.querySelector<HTMLElement>(".lb-close i")!;
    addMagnet(closeInner, {
      strength: 0.45,
      inner: closeInner.querySelector<HTMLElement>("svg"),
      innerStrength: 0.2,
      reach: 8,
      off: () => !root.classList.contains("is-open"),
    });

    addEventListener("resize", () => {
      if (!root.classList.contains("is-open")) return;
      if (this.flowing && innerWidth === this.laidWidth && matchMedia(COMPACT_MEDIA).matches) return;
      this.lineUp();
      this.lay();
      this.sizeMetal();
    });

    root.addEventListener(
      "wheel",
      (ev) => {
        if (this.flowing) return;
        const delta =
          ev.deltaMode === 1
            ? ev.deltaY * 16
            : ev.deltaMode === 2
              ? ev.deltaY * this.reel.clientHeight
              : ev.deltaY;
        this.go(delta);
      },
      { passive: true },
    );

    root.addEventListener(
      "touchstart",
      (ev) => {
        if (this.flowing) return;
        this.touching = true;
        this.flick = 0;
        this.touchY = ev.touches[0].clientY;
        this.touchAt = performance.now();
      },
      { passive: true },
    );

    root.addEventListener(
      "touchmove",
      (ev) => {
        if (this.flowing) return;
        const y = ev.touches[0].clientY;
        const now = performance.now();
        const dy = this.touchY - y;
        this.flick = (dy / Math.max(1, now - this.touchAt)) * 1000;
        this.touchY = y;
        this.touchAt = now;
        this.at += dy;
        this.aim = this.at;
        this.run();
      },
      { passive: true },
    );

    root.addEventListener("touchend", () => {
      if (this.flowing) return;
      this.touching = false;
      if (performance.now() - this.touchAt > 80) this.flick = 0;
      if (this.flick) this.run();
    });
  }

  go(delta: number): void {
    if (this.flowing) {
      this.scroller.scrollBy({ top: delta, behavior: isReducedMotion() ? "auto" : "smooth" });
      return;
    }
    if (this.round) {
      this.aim += delta;
      this.run();
    }
  }

  tab(shift = false): void {
    const els = [...this.root.querySelectorAll<HTMLElement>(".lb-close, .lb-step")].filter(
      (el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden",
    );
    const cur = els.indexOf(document.activeElement as HTMLElement);
    els[(cur + (shift ? -1 : 1) + els.length + (cur < 0 && shift ? 1 : 0)) % els.length]?.focus({
      preventScroll: true,
    });
  }

  step(dir: number): void {
    const current = this.swapping ? this.swapTo : this.first;
    const list = this.projects(current);
    if (list.length < 2) return;
    this.stepWay = dir;
    const idx = list.findIndex((item) => isSameProject(item, current));
    this.onStep(list[wrapMod(idx + dir, list.length)]);
  }

  projects(idx: number): number[] {
    const src = this.deck.some((item) => isSameProject(item, idx)) ? this.deck : WORKS.map((_, i) => i);
    return src.filter((item, pos) => src.findIndex((other) => isSameProject(other, item)) === pos);
  }

  get canStep(): boolean {
    return this.stepsOk && !matchMedia(COMPACT_MEDIA).matches;
  }

  get page(): number {
    return (this.flowing ? this.scroller : this.reel).clientHeight * 0.6;
  }

  flowPassed(): void {
    if (!this.flowing) return;
    const mid = this.scroller.scrollTop + this.scroller.clientHeight / 2;
    const hit = this.flowed.findIndex(({ top, h }) => mid >= top && mid < top + h);
    if (hit < 0 || hit === this.middle) return;
    if (this.middle >= 0) this.onPass();
    this.middle = hit;
  }

  run(): void {
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.advance);
    }
  }

  advance = (ts: number): void => {
    this.frame = 0;
    const dt = Math.min((ts - this.last) / 1000, 0.05);
    this.last = ts;
    if (this.flick && !this.touching) {
      this.at += this.flick * dt;
      this.aim = this.at;
      this.flick *= Math.exp(-3.2 * dt);
      if (Math.abs(this.flick) < 12) this.flick = 0;
    } else {
      this.at += (this.aim - this.at) * (1 - Math.exp(-16 * dt));
    }
    if (Math.abs(this.aim - this.at) < 0.2) this.at = this.aim;
    this.warm((this.at - this.was) / Math.max(dt, 1 / 240), dt);
    this.was = this.at;
    this.place();
    if (this.at !== this.aim || (this.flick && !this.touching) || this.heat) {
      this.frame = requestAnimationFrame(this.advance);
    }
  };

  warm(vel: number, dt: number): void {
    const target = Math.max(-1, Math.min(1, vel / (SWELL_REF_VEL * this.tall)));
    const faster = Math.abs(target) > Math.abs(this.heat) || target * this.heat < 0;
    this.heat += (target - this.heat) * (1 - Math.exp(-(faster ? HEAT_RISE : HEAT_FALL) * dt));
    if (!target && Math.abs(this.heat) < 0.004) this.heat = 0;
    const active = this.heat !== 0 && !!this.fx && !this.fx.lost;
    if (active !== this.fxOn) {
      this.fxOn = active;
      this.reel.classList.toggle("is-fx", active);
    }
  }

  place(): void {
    if (!this.round) return;
    const [tall, gap] = [this.tall, this.gap];
    const invDpr = 1 / devicePixelRatio;
    let midIdx = -1;
    this.shots.forEach((shot, i) => {
      const y = wrapMod(shot.top - this.at + shot.h + gap, this.round) - shot.h - gap;
      const shown = y < tall && y + shot.h > 0;
      if (shown !== shot.shown) {
        shot.shown = shown;
        shot.img.style.visibility = shown ? "" : "hidden";
        const glint = this.glints.get(shot.img);
        if (glint) glint.style.display = shown ? "" : "none";
      }
      shot.y = Math.round(y / invDpr) * invDpr;
      if (shown && !this.fxOn) {
        shot.img.style.transform = `translate3d(${shot.x}px, ${shot.y}px, 0)`;
        const glint = this.glints.get(shot.img);
        if (glint) glint.style.transform = shot.img.style.transform;
      }
      if (y <= tall / 2 && y + shot.h >= tall / 2) midIdx = i;
    });
    if (midIdx >= 0 && midIdx !== this.middle) {
      if (this.middle >= 0) this.onPass();
      this.middle = midIdx;
    }
    if (this.fxOn && this.fx) this.fx.draw(this.shots, this.heat);
  }

  lay(): void {
    const cs = getComputedStyle(this.reel);
    const gap = parseFloat(cs.rowGap) || 0;
    const padTop = parseFloat(cs.paddingTop) || 0;
    const [w, h] = [this.reel.clientWidth, this.reel.clientHeight];
    this.gap = gap;
    this.tall = h;
    this.middle = -1;
    this.fx?.clear();
    this.known.clear();

    const maxH = (h - padTop * 2) * (this.project.length > 1 ? MULTI_SHOT_SCALE : 1);
    const fitSize = (idx: number): [number, number] => {
      const [sw, sh] = WORKS[idx].size;
      const scale = Math.min(w / sw, maxH / sh);
      return [Math.round(sw * scale), Math.round(sh * scale)];
    };

    this.flowing = matchMedia(COMPACT_MEDIA).matches;
    if (this.flowing) {
      this.layFlow();
      return;
    }

    if (this.project.length === 1) {
      const [sw, sh] = fitSize(this.project[0]);
      this.reel.replaceChildren();
      const img = this.picture(this.project[0], true);
      const x = Math.round((w - sw) / 2);
      this.shots = [{ img, work: this.project[0], top: 0, w: sw, h: sh, x, y: 0, shown: true }];
      img.style.width = `${sw}px`;
      img.style.height = `${sh}px`;
      img.style.transform = `translate3d(${x}px, ${Math.round(padTop)}px, 0)`;
      this.put(img);
      this.round = 0;
      return;
    }

    const sizes = this.project.map(fitSize);
    const totalSet = sizes.reduce((sum, [, sh]) => sum + sh + gap, 0);
    const tallest = Math.max(...sizes.map(([, sh]) => sh));
    const repeats = Math.max(1, Math.ceil((h + tallest + gap) / totalSet));

    this.reel.replaceChildren();
    this.shots = [];
    let top = 0;
    let firstTop = 0;
    for (let r = 0; r < repeats; r++) {
      this.project.forEach((workIdx, i) => {
        const [sw, sh] = sizes[i];
        const img = this.picture(workIdx, r === 0, sw);
        img.style.width = `${sw}px`;
        img.style.height = `${sh}px`;
        if (r === 0 && workIdx === this.first) firstTop = top;
        this.shots.push({
          img,
          work: workIdx,
          top,
          w: sw,
          h: sh,
          x: Math.round((w - sw) / 2),
          y: 0,
          shown: true,
        });
        this.put(img);
        top += sh + gap;
      });
    }
    this.round = top;
    this.at = this.aim = this.was = firstTop - padTop;
    this.fitFx();
    this.place();
  }

  layFlow(): void {
    this.reel.replaceChildren();
    this.shots = [];
    this.round = 0;
    this.laidWidth = innerWidth;
    const w = this.reel.clientWidth;
    const h = this.scroller.clientHeight - 80;
    const startIdx = Math.max(0, this.project.indexOf(this.first));
    const ordered = [...this.project.slice(startIdx), ...this.project.slice(0, startIdx)];
    for (const workIdx of ordered) {
      const [sw, sh] = WORKS[workIdx].size;
      const scale = Math.min(w / sw, h / sh);
      const img = this.picture(workIdx, true);
      img.style.width = `${Math.round(sw * scale)}px`;
      img.style.height = `${Math.round(sh * scale)}px`;
      this.put(img);
    }
    this.scroller.scrollTop = 0;
    const scrollerTop = this.scroller.getBoundingClientRect().top;
    for (const shotEl of this.reel.querySelectorAll<HTMLImageElement>(".lb-shot")) {
      const glint = this.glints.get(shotEl);
      if (glint) glint.style.transform = `translate3d(${shotEl.offsetLeft}px, ${shotEl.offsetTop}px, 0)`;
    }
    this.flowed = [...this.reel.querySelectorAll<HTMLElement>(".lb-shot")].map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top - scrollerTop, h: r.height };
    });
  }

  makeFx(): void {
    if (this.fx || !this.round || isReducedMotion()) return;
    try {
      this.fx = new ReelEffect();
    } catch {
      return;
    }
    this.fx.canvas.className = "lb-fx";
    this.fitFx();
    for (const [work, item] of this.known) {
      this.fx.give(work, item.source, item.w, item.full);
    }
    this.fx.draw([{ work: -1, x: 0, y: 0, w: 8, h: 8, shown: true }], 1);
  }

  fitFx(): void {
    if (!this.fx || !this.round) return;
    const cs = getComputedStyle(this.reel);
    const radius = parseFloat(getComputedStyle(this.shots[0].img).borderTopLeftRadius) || 0;
    this.fx.size(this.reel.clientWidth, this.tall, Math.round(parseFloat(cs.marginRight) || 0), radius);
    this.reel.append(this.fx.canvas);
  }

  tintOf(idx: number): string | null {
    const tint = this.pictures[idx].tint;
    if (!tint || tint.length < 4) return null;
    let url = this.tints.get(idx);
    if (!url) {
      const c = document.createElement("canvas");
      c.width = c.height = 2;
      const ctx = c.getContext("2d")!;
      tint.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(i % 2, i >> 1, 1, 1);
      });
      url = c.toDataURL();
      this.tints.set(idx, url);
    }
    return url;
  }

  put(img: HTMLImageElement): void {
    this.reel.append(img);
    const glint = this.glints.get(img);
    if (glint) {
      glint.style.width = img.style.width;
      glint.style.height = img.style.height;
      glint.style.transform = img.style.transform;
      this.reel.append(glint);
    }
  }

  picture(idx: number, primary: boolean, targetW = 0): HTMLImageElement {
    const img = new Image();
    const work = WORKS[idx];
    img.className = "lb-shot";
    img.decoding = "async";
    img.draggable = false;
    img.alt = primary ? work.alt ?? (work.client ? `${work.client}, ${work.title}` : work.title) : "";
    if (!primary) img.setAttribute("aria-hidden", "true");
    img.crossOrigin = "anonymous";

    const tintUrl = this.tintOf(idx);
    if (tintUrl) img.style.setProperty("--tint", `url(${tintUrl})`);

    const glint = document.createElement("div");
    glint.className = "lb-glint";
    glint.setAttribute("aria-hidden", "true");
    this.glints.set(img, glint);

    const markLoaded = () => {
      img.classList.add("is-loaded");
      glint.remove();
      this.glints.delete(img);
    };

    const fullImg = new Image();
    fullImg.crossOrigin = "anonymous";
    fullImg.src = this.pictures[idx].full;

    const pushTex = (srcImg: HTMLImageElement, full: boolean) => {
      if (primary && targetW && img.isConnected) {
        this.known.set(idx, { source: srcImg, w: targetW, full });
        this.fx?.give(idx, srcImg, targetW, full);
      }
    };

    if (fullImg.complete && fullImg.naturalWidth > 0) {
      img.src = fullImg.src;
      img.decode().then(
        () => {
          markLoaded();
          pushTex(img, true);
        },
        () => {},
      );
      return img;
    }

    img.src = this.pictures[idx].thumb;
    let upgraded = false;
    img.decode().then(
      () => {
        if (!upgraded) {
          markLoaded();
          img.classList.add("is-soft");
          pushTex(img, false);
        }
      },
      () => {},
    );

    fullImg.decode().then(
      () => {
        upgraded = true;
        markLoaded();
        if (img.isConnected) img.src = fullImg.src;
        requestAnimationFrame(() => requestAnimationFrame(() => img.classList.remove("is-soft")));
        pushTex(fullImg, true);
      },
      () => {},
    );

    return img;
  }

  fill(idx: number): void {
    const work = WORKS[idx];
    this.first = idx;
    this.project = projectIndicesFor(idx);
    this.flick = 0;
    this.heading = work.title;
    const setMeta = (sel: string, text: string) => {
      this.root.querySelector(`.lb-${sel} dd span`)!.textContent = text;
    };
    setMeta("client", work.client || "—");
    setMeta("category", work.category.replace(/s$/, ""));
    setMeta("year", yearOfWork(work) || "—");
    this.words = work.description ?? "";
    this.root.querySelector<HTMLElement>(".lb-text")!.hidden = !this.words;
    this.lineUp();
    const hasMany = this.projects(idx).length > 1;
    this.stepsOk = matchMedia("(hover: hover)").matches && hasMany;
    this.box.classList.toggle("can-step", this.stepsOk);
    this.box.classList.toggle("has-steps", hasMany);
    this.lay();
  }

  lineUp(): void {
    this.lineUpIn(this.root.querySelector<HTMLElement>(".lb-title")!, this.heading);
    this.lineUpIn(this.root.querySelector<HTMLElement>(".lb-text")!, this.words);
  }

  lineUpIn(container: HTMLElement, text: string): void {
    const words = text.split(/\s+/).filter(Boolean);
    const spans = words.map((w) => {
      const span = document.createElement("span");
      span.textContent = `${w} `;
      return span;
    });
    container.replaceChildren(...spans);
    const lines: string[][] = [];
    let maxTop = -Infinity;
    spans.forEach((span, idx) => {
      const top = span.offsetTop;
      if (top > maxTop + 1 || !lines.length) lines.push([]);
      maxTop = Math.max(maxTop, top);
      lines[lines.length - 1].push(words[idx]);
    });
    container.replaceChildren(
      ...lines.map((line) => {
        const outer = document.createElement("span");
        outer.className = "lb-line";
        const inner = document.createElement("span");
        inner.textContent = line.join(" ");
        outer.append(inner);
        return outer;
      }),
    );
  }

  swap(targetIdx: number, dir: number): void {
    this.swapTo = targetIdx;
    if (this.swapping) return;
    this.swapping = true;
    for (const anim of this.swapAnimations) anim.cancel();

    const titleSel = ".lb-title .lb-line > span";
    const metaSel = ".lb-line > span, .lb-meta dd span";
    const metaEls = [...this.root.querySelectorAll<HTMLElement>(metaSel)];
    const compact = matchMedia(COMPACT_MEDIA).matches;
    const outAnim = (el: Element, keyframes: Keyframe[]) =>
      el.animate(keyframes, { duration: SWAP_OUT_MS, easing: SWAP_OUT_EASE, fill: "forwards" });

    const anims = [
      outAnim(this.reel, compact ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none" }, { transform: `translateY(${-dir * 100}%)` }]),
      ...[...this.root.querySelectorAll(titleSel)].map((el) =>
        outAnim(el, [{ transform: "none" }, { transform: "translateY(-110%)" }]),
      ),
      ...metaEls.map((el) => outAnim(el, [{ transform: "none" }, { transform: "translateY(-102%)" }])),
    ];
    this.swapAnimations = anims;
    anims[0].onfinish = () => {
      this.swapping = false;
      for (const a of anims) a.cancel();
      this.fill(this.swapTo);
      this.fxTimer = window.setTimeout(() => this.makeFx(), 60);
      const inAnim = (el: Element, keyframes: Keyframe[], delay = 0) =>
        el.animate(keyframes, { duration: SWAP_IN_MS, delay, easing: EASE_OUT_EXPO, fill: "backwards" });
      this.swapAnimations = [
        inAnim(this.reel, compact ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateY(${dir * 100}%)` }, { transform: "none" }]),
        ...[...this.root.querySelectorAll(titleSel)].map((el, i) =>
          inAnim(el, [{ transform: "translateY(110%)" }, { transform: "none" }], i * 40),
        ),
        ...[...this.root.querySelectorAll(metaSel)].map((el, i) =>
          inAnim(el, [{ transform: "translateY(102%)" }, { transform: "none" }], 60 + i * 40),
        ),
      ];
    };
  }

  endSwap(): void {
    this.swapping = false;
    for (const anim of this.swapAnimations) anim.cancel();
    this.swapAnimations = [];
  }

  open(idx: number): void {
    const fresh = !this.root.classList.contains("is-open") || !!this.closing;
    this.closing?.cancel();
    this.closing = null;
    this.root.classList.remove("is-closing", "is-leaving");
    this.root.classList.add("is-open");
    clearTimeout(this.fxTimer);

    if (!fresh && !isReducedMotion()) {
      this.swap(idx, this.stepWay || 1);
      this.stepWay = 0;
      return;
    }

    this.endSwap();
    this.stepWay = 0;
    this.fill(idx);
    this.fxTimer = window.setTimeout(() => this.makeFx(), fresh ? OPEN_STILL_MS : 60);

    if (fresh) {
      this.arrive();
      clearTimeout(this.stillTimer);
      this.stillTimer = window.setTimeout(() => (this.stage.paused = true), OPEN_STILL_MS);
      this.startLogo();
      this.box.focus({ preventScroll: true });
    } else {
      this.reel.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
    }
  }

  arrive(): void {
    for (const a of this.openAnimations) a.cancel();
    const anim = (el: Element, keyframes: Keyframe[], duration: number, delay = 0, easing = EASE_OUT_EXPO) =>
      el.animate(keyframes, { duration, delay, easing, fill: "backwards" });

    if (isReducedMotion()) {
      this.openAnimations = [anim(this.box, [{ opacity: 0 }, { opacity: 1 }], 200)];
      return;
    }

    const slideUp = [{ transform: "translateY(102%)" }, { transform: "none" }];
    const metaRows = [...this.root.querySelectorAll(".lb-meta div")];
    this.lineUp();
    const lines = [...this.root.querySelectorAll(".lb-line > span")];

    const anims: Animation[] = [
      anim(this.root.querySelector(".lb-close")!, [{ transform: "scale(0)" }, { transform: "none" }], 700, 380),
      ...[...this.root.querySelectorAll(".lb-step")].map((el) =>
        anim(el, [{ transform: "scale(0)" }, { transform: "none" }], 700, 440),
      ),
      ...lines.map((el, i) => anim(el, slideUp, 800, 420 + i * 70)),
      ...metaRows.flatMap((row, i) =>
        [...row.querySelectorAll("span")].map((span) => anim(span, slideUp, 800, 420 + (lines.length + i) * 70)),
      ),
      anim(this.logo, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], 500, 200),
    ];

    this.root.classList.remove("is-arriving");
    void this.root.offsetWidth;
    this.root.classList.add("is-arriving");
    clearTimeout(this.arrivingTimer);
    this.arrivingTimer = window.setTimeout(() => this.root.classList.remove("is-arriving"), 600);
    this.openAnimations = anims;
  }

  close(onDone: () => void): void {
    this.endSwap();
    this.stopLogo();
    clearTimeout(this.stillTimer);
    this.stage.paused = false;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.fxTimer);
    this.frame = 0;
    this.flick = 0;
    this.heat = 0;
    if (this.fxOn) {
      this.fxOn = false;
      this.reel.classList.remove("is-fx");
      this.place();
    }
    for (const a of this.openAnimations) a.cancel();
    this.openAnimations = [];
    this.root.classList.add("is-closing");
    clearTimeout(this.arrivingTimer);
    this.root.classList.remove("is-arriving");

    if (!isReducedMotion()) {
      this.root.classList.add("is-leaving");
      const cssAnim = this.surface.getAnimations().find((a) => a instanceof CSSAnimation);
      if (cssAnim) {
        this.closing = cssAnim;
        cssAnim.onfinish = () => {
          this.closing = null;
          this.root.classList.remove("is-leaving");
          this.gone(onDone);
        };
        return;
      }
      this.root.classList.remove("is-leaving");
    }

    const kf = isReducedMotion()
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }];
    const opts: KeyframeAnimationOptions = { duration: 260, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "both" };
    const surfAnim = this.surface.animate(kf, opts);
    const boxAnim = this.box.animate(kf, opts);
    this.closing = boxAnim;
    boxAnim.oncancel = () => surfAnim.cancel();
    boxAnim.onfinish = () => {
      this.closing = null;
      boxAnim.cancel();
      this.gone(onDone);
    };
  }

  gone(onDone: () => void): void {
    this.reel.replaceChildren();
    this.shots = [];
    this.fx?.clear();
    this.known.clear();
    this.root.classList.remove("is-open", "is-closing");
    onDone();
  }

  startLogo(): void {
    this.stopLogo();
    if (matchMedia(COMPACT_MEDIA).matches) return;
    this.prepareLogo();
    const metal = this.metal;
    if (!metal) return;
    if (isReducedMotion()) {
      metal.draw(-0.5, -0.16);
      return;
    }
    const start = performance.now();
    let prev = start;
    let rotY = -1.2;
    let dir = 1;
    const step = (ts: number) => {
      const elapsed = (ts - start) / 1000;
      const dt = Math.max(0, Math.min(0.05, (ts - prev) / 1000));
      prev = Math.max(prev, ts);
      if (Math.abs(this.heat) > 0.02) {
        dir += (Math.sign(this.heat) - dir) * (1 - Math.exp(-6 * dt));
      }
      rotY += LOGO_SPIN_RATE * dir * (1 + LOGO_HEAT_MULT * Math.abs(this.heat)) * dt;
      metal.draw(rotY, -0.16 - 0.05 * Math.sin(elapsed * 0.64));
      this.metalFrame = requestAnimationFrame(step);
    };
    step(start);
  }

  stopLogo(): void {
    cancelAnimationFrame(this.metalFrame);
  }

  prepareLogo(): void {
    if (this.metal || matchMedia(COMPACT_MEDIA).matches) return;
    try {
      this.metal = new MetalLogo();
    } catch {
      return;
    }
    this.metal.canvas.className = "lb-metal";
    this.logo.append(this.metal.canvas);
    this.sizeMetal();
    this.metal.draw(0, 0);
  }

  sizeMetal(): void {
    this.metal?.size(this.metal.canvas.clientWidth, this.metal.canvas.clientHeight);
  }
}
