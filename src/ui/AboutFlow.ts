import type { AvatarBoxMetrics } from "../gl/Stage";
import { PHONE_MEDIA } from "../gl/utils";
import {
  ABOUT_MARK_FULL_W,
  ABOUT_MARK_H,
  ABOUT_MARK_SHORT_OFFSET_X,
  ABOUT_MARK_SHORT_W,
  ABOUT_MARK_SVG,
  drawAboutMarkInk,
} from "./Cursors";
import { coinSheetUrl } from "./Pixels";

const EGG_BOX = { x: 1309.22, y: 262.29, size: 64 };
let cachedCoinSheet: Promise<string> | null = null;

export function activateCoin(registerEl: Element, pageEl: Element): void {
  pageEl.classList.add("is-coin");
  registerEl.classList.add("is-coin");
  cachedCoinSheet ??= Promise.resolve(coinSheetUrl(8));
  cachedCoinSheet.then((url) => {
    registerEl.querySelector(".about-coin image")?.setAttribute("href", url);
  });
}

export function deactivateCoin(pageEl: Element): void {
  pageEl.classList.remove("is-coin");
  pageEl.querySelectorAll(".about-register.is-coin").forEach((el) => el.classList.remove("is-coin"));
}

const ABOUT_PATHS = [...ABOUT_MARK_SVG.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]);

export function buildAboutMarkMarkup(): string {
  const pathEl = (d: string, idx: number) => `<path class="about-letter" style="--n:${idx}" fill="black" d="${d}"/>`;
  const wrapSvg = (kind: string, w: number, letters: string[], registerPath: string, offsetX = 0) =>
    `<svg class="mark-${kind}" viewBox="0 0 ${w} ${ABOUT_MARK_H}" width="${w}" height="${ABOUT_MARK_H}" aria-hidden="true">
    <defs>
      <clipPath id="about-line-${kind}"><rect x="-1" y="-1" width="1369" height="323"/></clipPath>
      <clipPath id="about-coin-${kind}"><rect x="${EGG_BOX.x}" y="${EGG_BOX.y}" width="${EGG_BOX.size}" height="${EGG_BOX.size}"/></clipPath>
    </defs>
    <g clip-path="url(#about-line-${kind})">${letters.join("")}</g>
    <g transform="translate(${offsetX} 0)"><g class="about-register">
      <g clip-path="url(#about-line-${kind})">${registerPath}</g>
      <g class="about-coin" clip-path="url(#about-coin-${kind})"><image x="${EGG_BOX.x}" y="${EGG_BOX.y}" width="${EGG_BOX.size * 4}" height="${EGG_BOX.size}" preserveAspectRatio="none"/></g>
      <rect class="about-egg" x="${EGG_BOX.x}" y="${EGG_BOX.y}" width="${EGG_BOX.size}" height="${EGG_BOX.size}"/>
    </g></g>
  </svg>`;

  const all = ABOUT_PATHS.map(pathEl);
  const regFull = all.pop()!;
  const [gTop, gBot] = ABOUT_PATHS;
  return (
    wrapSvg("full", ABOUT_MARK_FULL_W, all, regFull) +
    wrapSvg("short", ABOUT_MARK_SHORT_W, [pathEl(gTop, 0), pathEl(gBot, 1)], pathEl(ABOUT_PATHS[ABOUT_PATHS.length - 1], 2), ABOUT_MARK_SHORT_OFFSET_X)
  );
}

class LetterLifts {
  letters: Element[];
  resting = false;
  seen = "";
  lifts: number[] = [];

  constructor(svg: Element) {
    this.letters = [...svg.querySelectorAll(".about-letter")];
  }

  wake(): void {
    this.resting = false;
    this.seen = "";
  }

  moved(force = false): boolean {
    if (this.resting && !force) return false;
    const transforms = this.letters.map((el) => getComputedStyle(el).transform);
    const sig = transforms.join();
    if (sig === this.seen) return false;
    this.seen = sig;
    this.lifts = transforms.map((t) => (t === "none" ? 0 : new DOMMatrixReadOnly(t).f));
    this.resting = this.lifts.every((v) => v === 0);
    return true;
  }
}

export type AboutBlock =
  | { kind: "big"; text: string }
  | { kind: "small"; text: string }
  | { kind: "group"; title: string; rows: Array<{ text: string; url?: string }> };

interface AboutWord {
  el: HTMLElement;
  text: string;
  x: number;
  w: number;
  side: number;
  shown: number;
}

interface AboutLine {
  copy: number;
  y: number;
  h: number;
  words: AboutWord[];
  left: number;
  right: number;
  type: { font: string; color: string; spacing: string };
  moved: boolean;
}

const ELLIPSES = [
  { at: 0.293, rx: 0.5, ry: 0.293 },
  { at: 0.66, rx: 0.385, ry: 0.34 },
];
const SHAPE_SCALE = 1.15;
const MEASURE_INTERVAL = 0.2;
const ROW_STEP = 18;
const COARSE_HALF = 4;
const SMOOTH_HALF = 2;
const WRAP_GAP = 22;
const EDGE_MARGIN = 16;
const SLICE_PAD_DIV = 9;
const MAX_LEAD = 0.6;
const BIG_MAX_RATIO = 0.29;
const BIG_MAX_PX = 420;
const BIG_INNER = 0;
const SMALL_MAX_PX = 240;
const SMALL_INNERS = [0, 0, 0, 0, 0];
const DESK_GAP_BIG = 0.55;
const DESK_GAP_SMALL = 0.1;
const DESK_GAP_BOTH_BIG = 0.35;
const MOB_GAP_SMALL = 18;
const MOB_GAP_TINY = 13;
const MOB_GAP_SECTION = 88;
const GROUP_TOP_GAP = 16;
const GROUP_ROW_GAP = 2;
const REG_PARALLAX = 0.15;
const INK_LEAVE_MS = 520;
const LINE_OUT_STAGGER = 0.12;
const INK_SCALE = 0.5;
const INK_TICK = 1 / 30;

export class AboutFlow {
  page: HTMLElement;
  cycle: HTMLElement;
  blocks: AboutBlock[];
  getBodyBox: () => AvatarBoxMetrics | null;
  getAvatarRows: (step: number, left: Float32Array, right: Float32Array) => boolean;
  onInkChanged: () => void;
  phone = matchMedia(PHONE_MEDIA);
  flow: HTMLElement;
  mark: HTMLElement;
  lines: AboutLine[] = [];
  copies: HTMLElement[] = [];
  at = [0, 0];
  height = 1;
  flowTop = 0;
  tall = 0;
  open = false;
  frame = 0;
  last = 0;
  width = 0;
  target = 0;
  shown = 0;
  shape: Array<{ x: number; y: number; rx: number; ry: number }> | null = null;
  measured = 0;
  loose = false;
  reach = {
    left: new Float32Array(1),
    right: new Float32Array(1),
    wideLeft: new Float32Array(1),
    wideRight: new Float32Array(1),
    left2: new Float32Array(1),
    right2: new Float32Array(1),
  };
  ink = document.createElement("canvas");
  inkPen = this.ink.getContext("2d")!;
  inkOn = false;
  inked = false;
  inkAt = 0;
  inkWait = 0;
  lettersWait = 0;
  markBox = { left: 0, top: 0, height: 0 };
  fullLetters: LetterLifts;
  shortLetters: LetterLifts;
  markScale = 1;
  shortScale = 1;
  registers: Array<Array<{ el: HTMLElement; short: boolean }>> = [];
  behinds: HTMLElement[];
  behindAt: string[] = [];
  still = false;

  constructor(
    page: HTMLElement,
    cycle: HTMLElement,
    blocks: AboutBlock[],
    getBodyBox: () => AvatarBoxMetrics | null,
    getAvatarRows: (step: number, left: Float32Array, right: Float32Array) => boolean,
    onInkChanged: () => void,
  ) {
    this.page = page;
    this.cycle = cycle;
    this.blocks = blocks;
    this.getBodyBox = getBodyBox;
    this.getAvatarRows = getAvatarRows;
    this.onInkChanged = onInkChanged;
    this.flow = cycle.querySelector<HTMLElement>(".about-flow")!;
    this.mark = cycle.querySelector<HTMLElement>(".about-mark")!;
    this.fullLetters = new LetterLifts(this.mark.querySelector(".mark-full")!);
    this.shortLetters = new LetterLifts(this.mark.querySelector(".mark-short")!);

    const behindHost = document.createElement("div");
    behindHost.className = "about-behind";
    behindHost.setAttribute("aria-hidden", "true");
    const shortMarkup = this.mark
      .querySelector(".mark-short")!
      .outerHTML.replace(/about-(line|coin)-short/g, "about-$1-behind");
    const panel = this.page.closest(".panel");
    this.behinds = panel
      ? [0, 1].map(() =>
          behindHost.appendChild(Object.assign(document.createElement("div"), { className: "about-behind-mark", innerHTML: shortMarkup })),
        )
      : [];
    panel?.before(behindHost);

    if (!this.phone.matches || document.fonts.status === "loaded") this.layout();
    document.fonts.ready.then(() => this.layout());
    addEventListener("resize", () => {
      this.measured = 0;
      if (innerWidth !== this.width || innerHeight !== this.tall) this.layout();
    });

    addEventListener(
      "wheel",
      (ev) => {
        if (this.open) this.target += ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY;
      },
      { passive: true },
    );

    let touchY = 0;
    let deltaY = 0;
    addEventListener(
      "touchstart",
      (ev) => {
        touchY = ev.touches[0].clientY;
      },
      { passive: true },
    );
    addEventListener(
      "touchmove",
      (ev) => {
        if (!this.open) return;
        deltaY = touchY - ev.touches[0].clientY;
        this.target += deltaY * 1.4;
        touchY = ev.touches[0].clientY;
      },
      { passive: true },
    );
    addEventListener("touchend", () => {
      if (this.open) this.target += deltaY * 14;
      deltaY = 0;
    });
    addEventListener("keydown", (ev) => {
      if (!this.open) return;
      if (ev.key === "ArrowDown") this.target += 90;
      else if (ev.key === "ArrowUp") this.target -= 90;
    });
  }

  get moving(): boolean {
    return Math.abs(this.target - this.shown) > 2;
  }

  setOpen(isOpen: boolean): void {
    if (isOpen === this.open) return;
    this.open = isOpen;
    cancelAnimationFrame(this.frame);
    this.inked = false;
    this.still = isOpen;
    document.body.classList.toggle("about-moved", !isOpen);
    this.fullLetters.wake();
    this.shortLetters.wake();

    if (!isOpen) {
      this.linesLeave();
      this.inkLeaves();
      return;
    }

    if (innerWidth !== this.width || innerHeight !== this.tall) this.layout();
    this.target = this.shown = 0;
    this.place();
    this.last = performance.now();
    const tick = (now: number) => {
      if (!this.open) return;
      this.frame = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000));
      this.last = Math.max(this.last, now);
      this.step(dt);
    };
    this.frame = requestAnimationFrame(tick);
  }

  get letters(): LetterLifts {
    return this.phone.matches ? this.shortLetters : this.fullLetters;
  }

  setInk(enabled: boolean): void {
    this.inkOn = enabled;
    this.inked = false;
    this.fullLetters.wake();
    this.shortLetters.wake();
  }

  linesLeave(): void {
    for (const line of this.lines) {
      const y = this.at[line.copy] + this.flowTop + line.y;
      if (y > innerHeight || y + line.h < 0) continue;
      line.words[0]?.el.parentElement?.style.setProperty("--out", `${((Math.max(0, y) / innerHeight) * LINE_OUT_STAGGER).toFixed(3)}s`);
    }
  }

  inkLeaves(): void {
    const end = performance.now() + INK_LEAVE_MS;
    let nextDraw = 0;
    const tick = (now: number) => {
      if (this.open) return;
      if (this.inkOn && now < end && this.markScale) {
        this.frame = requestAnimationFrame(tick);
        if (now < nextDraw) return;
        nextDraw = now + INK_TICK * 1000;
        if (this.letters.moved(true)) this.drawInk();
      } else {
        this.blankInk();
        this.onInkChanged();
      }
    };
    this.frame = requestAnimationFrame(tick);
  }

  blankInk(): void {
    const [w, h] = [innerWidth, innerHeight];
    const cw = Math.ceil(w * INK_SCALE);
    const ch = Math.ceil(h * INK_SCALE);
    if (this.ink.width !== cw || this.ink.height !== ch) {
      this.ink.width = cw;
      this.ink.height = ch;
    }
    this.inkPen.setTransform(INK_SCALE, 0, 0, INK_SCALE, 0, 0);
    this.inkPen.fillStyle = "#ffffff";
    this.inkPen.fillRect(0, 0, w, h);
  }

  drawInk(): void {
    this.blankInk();
    const { markBox } = this;
    const short = this.phone.matches;
    const scale = short ? this.shortScale : this.markScale;
    for (const offset of this.at) {
      const y = offset + markBox.top;
      if (y < innerHeight * 1.2 && y + markBox.height > -innerHeight * 0.2) {
        drawAboutMarkInk(
          this.inkPen,
          markBox.left * INK_SCALE,
          y * INK_SCALE,
          scale * INK_SCALE,
          offset * REG_PARALLAX * INK_SCALE,
          this.letters.lifts,
          short,
        );
      }
    }
    this.drawWords(this.inkPen, INK_SCALE);
    this.inkAt = this.shown;
    this.inked = true;
    this.inkWait = INK_TICK;
    this.onInkChanged();
  }

  place(): void {
    const total = this.height * 2;
    for (let i = 0; i < this.copies.length; i++) {
      const mod = (((i * this.height - this.shown) % total) + total) % total;
      const y = mod >= this.height ? mod - total : mod;
      if (y === this.at[i] && this.copies[i].style.transform) continue;
      this.at[i] = y;
      this.copies[i].style.transform = `translate3d(0, ${y}px, 0)`;
      for (const { el, short } of this.registers[i]) {
        el.style.transform = `translateY(${(y * REG_PARALLAX) / (short ? this.shortScale : this.markScale)}px)`;
      }
    }
    if (!this.phone.matches) return;
    const { left, top } = this.markBox;
    this.behinds.forEach((el, idx) => {
      const tf = `translate3d(${left}px, ${this.at[idx] + top}px, 0)`;
      if (this.behindAt[idx] !== tf) {
        this.behindAt[idx] = tf;
        el.style.transform = tf;
      }
    });
  }

  layout(): void {
    if (!this.cycle.offsetWidth) return;
    this.width = innerWidth;
    this.tall = innerHeight;
    if (this.phone.matches) this.shape = null;
    const rowCount = Math.ceil(innerHeight / ROW_STEP) + 1;
    (Object.keys(this.reach) as Array<keyof typeof this.reach>).forEach((k) => {
      this.reach[k] = new Float32Array(rowCount);
    });
    this.loose = false;
    this.copies[1]?.remove();

    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pad")) || 24;
    const colW = innerWidth - 2 * pad;
    const probe = document.createElement("p");
    probe.style.visibility = "hidden";
    this.flow.replaceChildren(probe);

    const measureTokens = (tokens: string[]): number[] => {
      const spans = tokens.map((t) => {
        const s = document.createElement("span");
        s.style.whiteSpace = "pre";
        s.textContent = t;
        return s;
      });
      probe.append(...spans);
      const widths = spans.map((s) => s.getBoundingClientRect().width);
      probe.replaceChildren();
      return widths;
    };

    interface BuiltLine {
      cls: string;
      type: { font: string; color: string; spacing: string };
      words: Array<{ word: string; w: number }>;
      space: number;
      lineH: number;
      before: number;
      column: number;
      inner: number;
      url?: string;
    }

    const builtLines: BuiltLine[] = [];
    const addBlock = (cls: string, text: string, maxW: number, before: number, column: number, inner: number, url?: string) => {
      probe.className = `about-line ${cls}`;
      const style = getComputedStyle(probe);
      const lineH = parseFloat(style.lineHeight);
      const type = {
        font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
        color: style.color,
        spacing: style.letterSpacing === "normal" ? "0px" : style.letterSpacing,
      };
      const tokens = url ? [text] : text.split(/\s+/).filter(Boolean);
      const [spW, noSpW, ...widths] = measureTokens(["x x", "xx", ...tokens]);
      const space = spW - noSpW;
      const rows: Array<Array<{ word: string; w: number }>> = [[]];
      let cursor = 0;
      tokens.forEach((word, idx) => {
        const w = widths[idx];
        const row = rows[rows.length - 1];
        if (row.length && cursor + space + w > maxW) {
          rows.push([{ word, w }]);
          cursor = w;
        } else {
          cursor += (row.length ? space : 0) + w;
          row.push({ word, w });
        }
      });
      rows.forEach((words, idx) => {
        builtLines.push({ cls, type, words, space, lineH, before: idx ? 0 : before, column, inner, url });
      });
    };

    let bigIdx = 0;
    let smallIdx = 0;
    let nextGap = 0;
    for (let i = 0; i < this.blocks.length; i++) {
      const block = this.blocks[i];
      if (block.kind === "big") {
        addBlock("about-big", block.text, this.phone.matches ? colW : Math.min(innerWidth * BIG_MAX_RATIO, BIG_MAX_PX), nextGap, this.phone.matches ? 0 : bigIdx % 2 ? 1 : -1, BIG_INNER);
        bigIdx++;
        const nextBig = this.blocks[i + 1]?.kind === "big";
        nextGap = this.phone.matches ? (nextBig ? MOB_GAP_SMALL : MOB_GAP_SECTION) : innerHeight * (nextBig ? DESK_GAP_BOTH_BIG : DESK_GAP_BIG);
        continue;
      }
      const col = this.phone.matches ? 0 : smallIdx % 2 ? 1 : -1;
      const inner = SMALL_INNERS[smallIdx % SMALL_INNERS.length];
      const maxW = this.phone.matches ? colW : SMALL_MAX_PX;
      if (block.kind === "group") {
        addBlock("about-small about-title grey", `(${block.title})`, maxW, nextGap, col, inner);
        block.rows.forEach((row, rIdx) => addBlock("about-small", row.text, maxW, rIdx ? GROUP_ROW_GAP : GROUP_TOP_GAP, col, inner, row.url));
      } else {
        addBlock("about-small", block.text, this.phone.matches ? colW / 2 : maxW, nextGap, col, inner);
      }
      smallIdx++;
      nextGap = this.phone.matches
        ? block.kind === "small" && this.blocks[i + 1]?.kind === "small"
          ? MOB_GAP_TINY
          : MOB_GAP_SECTION
        : innerHeight * DESK_GAP_SMALL;
    }

    probe.remove();
    this.lines = [];
    let curY = 0;
    builtLines.forEach(({ cls, type, words, space, lineH, before, column, inner, url }) => {
      curY += before;
      const p = document.createElement("p");
      p.className = `about-line ${cls}`;
      p.style.cssText = `top:${curY}px;height:${lineH}px;line-height:${lineH}px`;
      const rowW = words.reduce((sum, item, idx) => sum + item.w + (idx ? space : 0), 0);
      let x = column < 0 ? -inner - rowW : column > 0 ? inner : pad - innerWidth / 2;
      const line: AboutLine = { copy: 0, y: curY, h: lineH, words: [], left: 0, right: 0, type, moved: false };
      for (const { word, w } of words) {
        const el = document.createElement(url ? "a" : "span");
        if (url && el instanceof HTMLAnchorElement) {
          el.href = url;
          el.target = "_blank";
          el.rel = "noopener";
        }
        el.textContent = word;
        el.style.transform = `translateX(${x}px)`;
        p.append(el, " ");
        line.words.push({ el, text: word.toUpperCase(), x, w, side: column || (x + w / 2 < 0 ? -1 : 1), shown: 0 });
        x += w + space;
      }
      this.flow.append(p);
      this.lines.push(line);
      curY += lineH;
    });

    this.flow.style.height = `${curY}px`;
    this.flowTop = this.flow.offsetTop;

    const clone = this.cycle.cloneNode(true) as HTMLElement;
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    this.page.append(clone);
    this.copies = [this.cycle, clone];
    this.registers = this.copies.map((copyEl, idx) =>
      [
        ...copyEl.querySelectorAll<HTMLElement>(".about-register"),
        ...(this.behinds[idx]?.querySelectorAll<HTMLElement>(".about-register") ?? []),
      ].map((el) => ({ el, short: !!el.closest(".mark-short") })),
    );
    this.markScale = this.mark.offsetWidth / ABOUT_MARK_FULL_W;
    this.shortScale = this.mark.offsetWidth / ABOUT_MARK_SHORT_W;
    this.markBox = { left: this.mark.offsetLeft, top: this.mark.offsetTop, height: this.mark.offsetHeight };
    for (const el of this.behinds) el.style.width = `${this.mark.offsetWidth}px`;
    this.behindAt = [];

    const cloneWords = [...clone.querySelectorAll<HTMLElement>(".about-flow .about-line > *")];
    let wCursor = 0;
    this.lines.push(
      ...this.lines.map((line) => ({
        ...line,
        copy: 1,
        words: line.words.map((word) => ({ ...word, el: cloneWords[wCursor++] })),
      })),
    );
    this.height = Math.max(this.cycle.offsetHeight, innerHeight);
    this.place();
    this.inked = false;
  }

  coarsen(): void {
    const { left, right, wideLeft, wideRight, left2, right2 } = this.reach;
    const maxIdx = left.length - 1;
    for (let i = 0; i <= maxIdx; i++) {
      let [minL, maxR] = [Infinity, -Infinity];
      for (let k = Math.max(0, i - COARSE_HALF); k <= Math.min(maxIdx, i + COARSE_HALF); k++) {
        if (left[k] < minL) minL = left[k];
        if (right[k] > maxR) maxR = right[k];
      }
      wideLeft[i] = minL;
      wideRight[i] = maxR;
    }
    for (let i = 0; i <= maxIdx; i++) {
      if (wideLeft[i] === Infinity) {
        left2[i] = Infinity;
        right2[i] = -Infinity;
        continue;
      }
      let [sumL, sumR, cnt] = [0, 0, 0];
      for (let k = Math.max(0, i - SMOOTH_HALF); k <= Math.min(maxIdx, i + SMOOTH_HALF); k++) {
        if (wideLeft[k] !== Infinity) {
          sumL += wideLeft[k];
          sumR += wideRight[k];
          cnt++;
        }
      }
      left2[i] = sumL / cnt;
      right2[i] = sumR / cnt;
    }
  }

  drawWords(ctx: CanvasRenderingContext2D, scale: number): void {
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const halfW = innerWidth / 2;
    ctx.textBaseline = "alphabetic";
    for (const line of this.lines) {
      const y = this.at[line.copy] + this.flowTop + line.y;
      if (y > innerHeight || y + line.h < 0) continue;
      ctx.font = line.type.font;
      ctx.fillStyle = line.type.color;
      ctx.letterSpacing = line.type.spacing;
      const { fontBoundingBoxAscent: asc, fontBoundingBoxDescent: desc } = ctx.measureText("X");
      const baseline = y + (line.h - asc - desc) / 2 + asc;
      for (const word of line.words) {
        ctx.fillText(word.text, halfW + word.x + word.shown, baseline);
      }
    }
    ctx.restore();
  }

  onHim(x: number, y: number): boolean {
    if (this.phone.matches || !this.shape) return false;
    const span = this.edges(y, y);
    return !!span && x >= span[0] && x <= span[1];
  }

  edges(yTop: number, yBot: number): [number, number] | null {
    let [minX, maxX] = [Infinity, -Infinity];
    if (this.loose) {
      const { left2, right2 } = this.reach;
      for (let i = Math.max(0, Math.floor(yTop / ROW_STEP)); i <= Math.min(left2.length - 1, Math.floor(yBot / ROW_STEP)); i++) {
        if (left2[i] < minX) minX = left2[i];
        if (right2[i] > maxX) maxX = right2[i];
      }
      return minX < maxX ? [minX, maxX] : null;
    }
    for (const e of this.shape ?? []) {
      const dy = (Math.max(yTop, Math.min(e.y, yBot)) - e.y) / e.ry;
      if (Math.abs(dy) >= 1) continue;
      const dx = e.rx * Math.sqrt(1 - dy * dy);
      minX = Math.min(minX, e.x - dx);
      maxX = Math.max(maxX, e.x + dx);
    }
    return minX < maxX ? [minX, maxX] : null;
  }

  step(dt: number): void {
    if (this.still && this.target !== 0) {
      this.still = false;
      document.body.classList.add("about-moved");
    }
    this.measured -= dt;
    if (this.measured <= 0 && !this.phone.matches) {
      this.measured = MEASURE_INTERVAL;
      const box = this.getBodyBox();
      if (box) {
        const w = box.right - box.left;
        const h = box.bottom - box.top;
        const midY = (box.top + box.bottom) / 2;
        this.shape = ELLIPSES.map(({ at, rx, ry }, idx) => ({
          x: idx ? box.legs : (box.left + box.right) / 2,
          y: midY + (at - 0.5) * h * SHAPE_SCALE,
          rx: rx * w * SHAPE_SCALE,
          ry: ry * h * SHAPE_SCALE,
        }));
      }
      this.loose = this.getAvatarRows(ROW_STEP, this.reach.left, this.reach.right);
      if (this.loose) this.coarsen();
    }

    const delta = (this.target - this.shown) * (1 - Math.exp(-7 * dt));
    this.shown = Math.abs(this.target - this.shown - delta) < 0.01 ? this.target : this.shown + delta;
    this.place();

    this.inkWait -= dt;
    if (Math.abs(this.shown - this.inkAt) > 0.02) this.inked = false;
    this.lettersWait -= dt;
    if (this.inkOn && this.lettersWait <= 0) {
      this.lettersWait = INK_TICK;
      if (this.letters.moved()) this.inked = false;
    }

    if (!this.shape) {
      if (this.inkOn && !this.inked && this.inkWait <= 0) this.drawInk();
      return;
    }

    const follow = 1 - Math.exp(-9 * dt);
    const halfW = innerWidth / 2;
    const maxLook = innerHeight * MAX_LEAD;
    const lookAhead = dt > 0 ? Math.max(-maxLook, Math.min(maxLook, delta / dt / SLICE_PAD_DIV)) : 0;

    for (const line of this.lines) {
      const y = this.at[line.copy] + this.flowTop + line.y;
      let shiftL = 0;
      let shiftR = 0;
      const span = this.edges(y - Math.max(0, lookAhead), y + line.h - Math.min(0, lookAhead));
      if (span) {
        for (const word of line.words) {
          const left = halfW + word.x;
          if (word.side < 0) shiftL = Math.min(shiftL, span[0] - WRAP_GAP - (left + word.w));
          else shiftR = Math.max(shiftR, span[1] + WRAP_GAP - left);
        }
        const first = line.words[0];
        const last = line.words[line.words.length - 1];
        shiftL = Math.max(shiftL, EDGE_MARGIN - (halfW + first.x));
        shiftR = Math.min(shiftR, innerWidth - EDGE_MARGIN - (halfW + last.x + last.w));
      }
      line.left += (shiftL - line.left) * follow;
      line.right += (shiftR - line.right) * follow;

      if (line.moved && !span && Math.abs(line.left) < 0.05 && Math.abs(line.right) < 0.05) {
        line.moved = false;
        line.left = line.right = 0;
        for (const word of line.words) {
          word.shown = 0;
          word.el.style.transform = `translateX(${word.x}px)`;
          word.el.style.willChange = "";
        }
        this.inked = false;
      } else {
        for (const word of line.words) {
          const shift = word.side < 0 ? line.left : line.right;
          if (Math.abs(shift - word.shown) >= 0.05) {
            word.shown = shift;
            if (line.moved && !word.el.style.willChange) word.el.style.willChange = "transform";
            word.el.style.transform = `translateX(${word.x + shift}px)`;
            this.inked = false;
          }
        }
        if (!line.moved && (line.left || line.right)) line.moved = true;
      }
    }

    if (this.inkOn && !this.inked && this.inkWait <= 0) this.drawInk();
  }
}
