import { CLIENTS, PAGE_DELAYS } from "../data/portfolio";
import { damp, PHONE_MEDIA } from "../gl/utils";

const WAVE_CYCLES = 1.5;
const waveReach = () => Math.min(170, innerWidth * 0.09);
const WAVE_SMOOTH = 7;
const AUTO_SCROLL_PX_S = 28;
const INTRO_STAGGER = 0.65;
const INTRO_DUR = 0.65;
const OUTRO_STAGGER = 0.12;
const OUTRO_DUR = 0.32;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const COL_SPEEDS = [0.72, 1.28, 0.9, 1.12, 1, 0.8, 1.2, 0.95];
const MIN_COL_LINES = 14;
const DESK_COLS = 8;
const MOB_COLS = 2;
const MOB_TOP_PAD = 40;
const LINE_EST_PX = 15;

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
const byName = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const repeatMarkup = (lines: string[], copies = 3) =>
  Array.from({ length: copies }, (_, copyIdx) =>
    lines.map((line) => (copyIdx ? line.replace('<li class="', '<li aria-hidden="true" class="') : line)).join(""),
  ).join("");

const clientLine = (name: string, inner = `<span>${escapeHtml(name)}</span>`) => `<li class="cl-line">${inner}</li>`;
const blankLine = '<li class="cl-line cl-aside"><span></span></li>';
const groupHeading = (label: string) => [blankLine, blankLine, `<li class="cl-line cl-aside cl-head"><span>${label}</span></li>`, blankLine];

export function buildClientsWaveMarkup(): string {
  const items = shuffled(CLIENTS.map((c) => clientLine(c.name)));
  const split = matchMedia(PHONE_MEDIA).matches ? items.length : Math.ceil(items.length / 2);
  return `<div class="cl-wave"><ul class="cl-col cl-left" data-side="1">${repeatMarkup(items.slice(0, split))}</ul><ul class="cl-col cl-right" data-side="-1">${repeatMarkup(items.slice(split))}</ul></div>`;
}

const colStyle = (idx: number, count: number) =>
  `left:calc(var(--pad) + (100% - 2 * var(--pad)) * ${idx} / ${count});width:calc((100% - 2 * var(--pad)) / ${count})`;

function buildIndexMarkup(cls: string, groups: Array<{ title: string; names: string[] }>): string {
  const mid = groups.length / 2;
  return `<div class="cl-wave is-small is-cols ${cls}">${groups
    .map(({ title, names }, idx) => {
      const col = [...groupHeading(title), ...names.map((n) => clientLine(n))];
      while (col.length < MIN_COL_LINES) col.push(blankLine);
      const copies = Math.max(2, Math.ceil((innerHeight * 1.6) / LINE_EST_PX / col.length));
      const heard = idx === Math.floor(mid) || idx === Math.ceil(mid) - 1 ? " data-heard" : "";
      return `<ul class="cl-col" data-side="0" data-speed="${COL_SPEEDS[idx % COL_SPEEDS.length]}"${heard} style="${colStyle(idx, groups.length)}">${repeatMarkup(col, copies)}</ul>`;
    })
    .join("")}</div>`;
}

function groupAlphabetically(columnCount: number): Array<{ title: string; names: string[] }> {
  const sorted = CLIENTS.map((c) => c.name).sort(byName);
  const buckets: Array<{ letter: string; names: string[] }> = [];
  for (const name of sorted) {
    const letter = /[a-z]/i.test(name[0]) ? name[0].toUpperCase() : "#";
    const tail = buckets[buckets.length - 1];
    if (tail?.letter === letter) tail.names.push(name);
    else buckets.push({ letter, names: [name] });
  }
  const cols: Array<Array<{ letter: string; names: string[] }>> = Array.from({ length: columnCount }, () => []);
  let cursor = 0;
  for (const bucket of buckets) {
    const slot = Math.min(columnCount - 1, Math.floor(((cursor + bucket.names.length / 2) / sorted.length) * columnCount));
    cols[slot].push(bucket);
    cursor += bucket.names.length;
  }
  return cols
    .filter((c) => c.length > 0)
    .map((col) => {
      const first = col[0].letter;
      const last = col[col.length - 1].letter;
      return {
        title: `(${first === last ? first : `${first}—${last}`})`,
        names: col.flatMap((b) => b.names),
      };
    });
}

interface WaveCol {
  lines: HTMLElement[];
  side: number;
  speed: number;
  heard: boolean;
  wave: number[];
  turn: number[];
  inView: boolean[];
  focus: number;
  lineH: number;
  fromTop: boolean;
}

export class ClientsWave {
  host: HTMLElement;
  cols: WaveCol[] = [];
  measured = false;
  scroll = 0;
  target = 0;
  time = 0;
  last = 0;
  running = false;
  touchY = 0;
  introAt = 0;
  wait = 0;
  outroAt = -1;
  rising = false;
  onPass: () => void = () => {};
  view: "wave" | "index" = "wave";
  swapAt = -1;
  views: HTMLElement;
  phone = matchMedia(PHONE_MEDIA);
  resizeTimer = 0;

  constructor(host: HTMLElement) {
    this.host = host;
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div class="cl-views" role="region" aria-label="Clients view"><div class="views-box" role="radiogroup" aria-label="Clients view" style="--count:2"><i class="views-mark"></i><button type="button" role="radio" data-choice="wave">Wave</button><button type="button" role="radio" data-choice="index">Index</button></div></div>',
    );
    this.views = document.querySelector<HTMLElement>(".cl-views")!;
    const box = this.views.firstElementChild as HTMLElement;
    const hoverAt = (idx: number) => {
      box.style.setProperty("--at", String(idx));
      box.toggleAttribute("data-hover", idx !== +(this.view === "index"));
    };
    this.views.querySelectorAll<HTMLButtonElement>("button").forEach((btn, idx) => {
      btn.addEventListener("click", () => this.setView((btn.dataset.choice as "wave" | "index") ?? "wave"));
      btn.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType === "mouse") hoverAt(idx);
      });
      btn.addEventListener("focus", () => {
        if (btn.matches(":focus-visible")) hoverAt(idx);
      });
      btn.addEventListener("blur", () => {
        if (!box.matches(":hover")) this.showView();
      });
    });
    box.addEventListener("pointerleave", () => this.showView());
    this.showView();
    this.find();

    addEventListener("resize", () => {
      this.measured = false;
      clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        if (this.view === "index") this.redeal();
      }, 200);
    });
    document.fonts.ready.then(() => {
      this.measured = false;
    });
    this.phone.addEventListener("change", () => {
      this.showView();
      this.redeal();
    });
    addEventListener(
      "wheel",
      (ev) => {
        if (this.running) this.target += (ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY) * 0.9;
      },
      { passive: true },
    );
    addEventListener(
      "touchstart",
      (ev) => {
        this.touchY = ev.touches[0].clientY;
      },
      { passive: true },
    );
    addEventListener(
      "touchmove",
      (ev) => {
        if (!this.running) return;
        const y = ev.touches[0].clientY;
        this.target += (this.touchY - y) * 1.4;
        this.touchY = y;
      },
      { passive: true },
    );
    addEventListener("keydown", (ev) => {
      if (!this.running) return;
      if (ev.key === "ArrowDown") this.target += 120;
      else if (ev.key === "ArrowUp") this.target -= 120;
    });
  }

  setReachable(reachable: boolean): void {
    this.views.inert = !reachable;
  }

  markup(): string {
    return this.view === "wave" ? buildClientsWaveMarkup() : buildIndexMarkup("is-alphabet", groupAlphabetically(this.phone.matches ? MOB_COLS : DESK_COLS));
  }

  redeal(): void {
    this.host.querySelector(".cl-wave")!.outerHTML = this.markup();
    this.find();
    this.host.querySelector(".cl-wave")!.classList.toggle("is-masked", this.rising);
  }

  setView(view: "wave" | "index", force = false): void {
    if (view !== this.view || (force && view === "index")) {
      this.view = view;
      this.showView();
      if (!this.running) {
        this.redeal();
        return;
      }
      if (this.outroAt < 0) this.outroAt = this.time;
      this.swapAt = this.time + OUTRO_STAGGER + OUTRO_DUR + 0.08;
    }
  }

  showView(): void {
    const idx = +(this.view === "index");
    const box = this.views.firstElementChild as HTMLElement;
    box.style.setProperty("--at", String(idx));
    box.removeAttribute("data-hover");
    this.views.querySelectorAll("button").forEach((btn, i) => btn.setAttribute("aria-checked", String(i === idx)));
  }

  find(): void {
    const root = this.host.querySelector<HTMLElement>(".cl-wave")!;
    this.cols = [...root.querySelectorAll<HTMLElement>(".cl-col")].map((col) => ({
      lines: [...col.querySelectorAll<HTMLElement>(".cl-line")],
      side: Number(col.dataset.side ?? 0),
      speed: Number(col.dataset.speed ?? 1),
      heard: !("speed" in col.dataset) || "heard" in col.dataset,
      wave: [],
      turn: [],
      inView: [],
      focus: -1,
      lineH: 0,
      fromTop: this.phone.matches && root.classList.contains("is-cols"),
    }));
    this.measured = false;
  }

  measure(): void {
    for (const col of this.cols) {
      col.lineH = col.lines[0]?.offsetHeight ?? 0;
    }
    this.measured = this.cols.every((c) => c.lineH > 0 || !c.lines.length);
  }

  start(): void {
    if (this.view !== "wave") {
      this.view = "wave";
      this.showView();
      this.redeal();
    }
    this.introAt = this.time;
    this.wait = PAGE_DELAYS(0);
    this.outroAt = -1;
    this.swapAt = -1;
    this.scroll = this.target = 0;
    for (const col of this.cols) {
      col.wave = [];
      col.turn = [];
      col.lines[col.focus]?.classList.remove("is-focus");
      col.focus = -1;
    }
    this.step(0);
    if (!this.running) {
      this.running = true;
      this.last = performance.now();
      requestAnimationFrame(this.frame);
    }
  }

  leave(): void {
    if (this.running && this.outroAt < 0) this.outroAt = this.time;
  }

  stop(): void {
    this.running = false;
  }

  mask(line: HTMLElement, col: WaveCol, idx: number, midY: number): void {
    let turn = col.turn[idx];
    if (turn === undefined) {
      const t = (this.time - this.introAt - this.wait) / INTRO_STAGGER;
      turn = col.turn[idx] = t * INTRO_STAGGER > 1.3 ? -10 : Math.max(midY / innerHeight, t);
    }
    const introY = (t: number) => (1 - clamp01((t - this.introAt - this.wait - turn * INTRO_STAGGER) / INTRO_DUR)) ** 5 * 105;
    let y = introY(this.time);
    if (this.outroAt >= 0) {
      const from = introY(this.outroAt);
      const out = clamp01((this.time - this.outroAt - (midY / innerHeight) * OUTRO_STAGGER) / OUTRO_DUR);
      y = from + ((from > 52 ? 105 : -105) - from) * out * out * out;
    }
    (line.firstElementChild as HTMLElement).style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
  }

  layout(col: WaveCol, colIdx: number, amp: number, dt: number): void {
    const { lines, lineH } = col;
    if (!lines.length || !lineH) return;
    const viewH = innerHeight;
    const totalH = lineH * lines.length;
    const offset = this.scroll * col.speed;
    const startPad = col.fromTop ? MOB_TOP_PAD + (totalH - viewH) / 2 : 0;
    let focused = -1;

    lines.forEach((line, idx) => {
      const y = ((((idx * lineH + startPad - offset) % totalH) + totalH) % totalH) - (totalH - viewH) / 2;
      let x = 0;
      if (col.side) {
        const waveX = col.side * amp * (0.5 + 0.5 * Math.sin(((y + lineH / 2) / viewH) * Math.PI * 2 * WAVE_CYCLES + this.time * 0.6));
        x = col.wave[idx] = col.wave[idx] === undefined ? waveX : damp(col.wave[idx], waveX, WAVE_SMOOTH, dt);
      }
      const visible = y > -2 * lineH && y < viewH + lineH;
      if (visible !== col.inView[idx]) {
        col.inView[idx] = visible;
        line.style.visibility = visible ? "" : "hidden";
      }
      if (visible) {
        line.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
      if (visible && this.rising) {
        this.mask(line, col, idx, y + (colIdx * lineH) / 2);
      }
      if (Math.abs(y + lineH / 2 - viewH / 2) < lineH / 2 && !line.classList.contains("cl-aside")) {
        focused = idx;
      }
    });

    if (focused !== col.focus) {
      if (focused >= 0 && col.focus >= 0 && this.outroAt < 0 && col.heard) this.onPass();
      col.lines[col.focus]?.classList.remove("is-focus");
      col.lines[focused]?.classList.add("is-focus");
      col.focus = focused;
    }
  }

  frame = (now: number) => {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.step(dt);
    requestAnimationFrame(this.frame);
  };

  step(dt: number): void {
    this.time += dt;
    if (document.body.classList.contains("is-loading")) this.introAt = this.time;
    this.target += AUTO_SCROLL_PX_S * dt;
    this.scroll = damp(this.scroll, this.target, 7, dt);

    if (this.swapAt >= 0 && this.time >= this.swapAt) {
      this.redeal();
      this.swapAt = this.outroAt = -1;
      this.introAt = this.time;
      this.wait = 0;
      this.scroll = this.target = 0;
      this.rising = false;
    }

    if (!this.measured) this.measure();
    const isRising = this.outroAt >= 0 || this.time - this.introAt - this.wait < 1.3 + 0.1;
    if (isRising !== this.rising) {
      this.rising = isRising;
      this.host.querySelector(".cl-wave")!.classList.toggle("is-masked", isRising);
      if (!isRising) {
        for (const el of this.host.querySelectorAll<HTMLElement>(".cl-line")) {
          (el.firstElementChild as HTMLElement).style.transform = "";
        }
      }
    }

    const amp = this.view === "wave" ? waveReach() : 0;
    this.cols.forEach((col, idx) => this.layout(col, idx, amp, dt));
  }
}
