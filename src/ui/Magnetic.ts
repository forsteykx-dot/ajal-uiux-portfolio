import gsap from "gsap";
import { INTRO_TIMING, MENU_STAGGER_MS, REVEAL_DURATION_MS, sideDelay } from "../data/portfolio";

const UNDERLINE_TRAVEL_DUR = 0.48;
const UNDERLINE_DELAY = 0.055;
const UNDERLINE_DRAW_DUR = 0.7;
const UNDERLINE_GAP = 2;

export class NavUnderline {
  nav: HTMLElement | null = null;
  el = document.createElement("i");
  from = { x: 0 };
  to = { x: 0 };
  link: HTMLElement | null = null;
  drawn = false;
  width = 0;
  spans = new Map<HTMLElement, [number, number, number]>();
  still = matchMedia("(prefers-reduced-motion: reduce)");

  init(): void {
    this.nav = document.querySelector<HTMLElement>(".links");
    if (!this.nav) return;
    this.el.className = "links-mark";
    this.el.setAttribute("aria-hidden", "true");
    this.nav.append(this.el);
    this.width = this.nav.offsetWidth;
    const recalc = () => {
      if (!this.nav) return;
      this.spans.clear();
      this.width = this.nav.offsetWidth;
      this.settle();
    };
    addEventListener("resize", recalc);
    document.fonts.ready.then(recalc);
    this.paint();
  }

  set(link: HTMLElement | null): void {
    if (link === this.link) return;
    const prev = this.link;
    this.link = link;
    if (!this.drawn) return;
    if (!link) {
      this.travel(this.from.x, this.from.x);
      return;
    }
    const [left, right] = this.span(link);
    if (!prev || this.still.matches) {
      this.from.x = this.to.x = left;
      if (this.still.matches) this.settle();
      else this.draw(0);
      return;
    }
    this.travel(left, right);
  }

  draw(delay: number): void {
    this.drawn = true;
    if (!this.nav) return;
    for (const el of this.nav.querySelectorAll<HTMLElement>("[data-open], [data-home]")) {
      this.measure(el);
    }
    if (!this.link) return;
    const [left, right] = this.span(this.link);
    gsap.killTweensOf([this.from, this.to]);
    this.from.x = left;
    if (this.still.matches) {
      this.to.x = right;
      this.paint();
      return;
    }
    this.to.x = left;
    this.paint();
    gsap.to(this.to, {
      x: right,
      duration: UNDERLINE_DRAW_DUR,
      delay,
      ease: "expo.out",
      onUpdate: () => this.paint(),
    });
  }

  travel(left: number, right: number): void {
    const forward = right > this.to.x;
    const [lead, trail] = forward ? [this.to, this.from] : [this.from, this.to];
    const [leadTo, trailTo] = forward ? [right, left] : [left, right];
    gsap.killTweensOf([this.from, this.to]);
    gsap.to(lead, {
      x: leadTo,
      duration: UNDERLINE_TRAVEL_DUR,
      ease: "power3.inOut",
      onUpdate: () => this.paint(),
    });
    gsap.to(trail, {
      x: trailTo,
      duration: UNDERLINE_TRAVEL_DUR,
      delay: UNDERLINE_DELAY,
      ease: "power3.inOut",
      onUpdate: () => this.paint(),
    });
  }

  settle(): void {
    if (this.drawn && this.link && !gsap.isTweening(this.from) && !gsap.isTweening(this.to)) {
      [this.from.x, this.to.x] = this.span(this.link);
      this.paint();
    }
  }

  span(link: HTMLElement): [number, number] {
    const [left, right, top] = this.spans.get(link) ?? this.measure(link);
    this.el.style.top = `${top}px`;
    return [left, right];
  }

  measure(link: HTMLElement): [number, number, number] {
    const bounds: [number, number, number] = [
      link.offsetLeft,
      link.offsetLeft + link.offsetWidth,
      link.offsetTop + link.offsetHeight + UNDERLINE_GAP,
    ];
    if (link.offsetWidth) this.spans.set(link, bounds);
    if (this.nav) this.width = this.nav.offsetWidth;
    return bounds;
  }

  paint(): void {
    this.el.style.clipPath = `inset(0 ${Math.max(0, this.width - this.to.x)}px 0 ${Math.max(0, this.from.x)}px)`;
  }
}

export const navUnderline = new NavUnderline();

const LOGO_PART_GAP_MS = 60;
const REVEAL_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const HEADER_REVEAL_SEL = ".clock, .links > :not(.links-mark), .sound";
const FOOT_REVEAL_SEL = ".copyright, .on-about:not(.about-moved) .scroll-hint > *, .worlds > *, .worlds-switch > *";
const SVG_NS = "http://www.w3.org/2000/svg";

function revealLogoMark(delayMs: number, durationMs: number): void {
  const svg = document.querySelector<SVGSVGElement>(".logo svg");
  if (!svg) return;
  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS(SVG_NS, "defs");
    svg.prepend(defs);
  }
  [".logo-top", ".logo-bottom"].forEach((sel, idx) => {
    const group = svg.querySelector<SVGGElement>(sel);
    if (!group) return;
    let rise = group.querySelector<SVGGElement>(":scope > .logo-rise");
    if (!rise) {
      rise = document.createElementNS(SVG_NS, "g");
      rise.classList.add("logo-rise");
      rise.append(...group.childNodes);
      group.append(rise);
    }
    const bbox = rise.getBBox();
    const id = `logo-mask-${idx}`;
    let rect = defs!.querySelector<SVGRectElement>(`#${id} rect`);
    if (!rect) {
      const clip = document.createElementNS(SVG_NS, "clipPath");
      clip.id = id;
      rect = document.createElementNS(SVG_NS, "rect");
      clip.append(rect);
      defs!.append(clip);
    }
    rect.setAttribute("x", String(bbox.x - 1));
    rect.setAttribute("y", String(bbox.y - 1));
    rect.setAttribute("width", String(bbox.width + 2));
    rect.setAttribute("height", String(bbox.height + 1.25));
    group.setAttribute("clip-path", `url(#${id})`);
    rise
      .animate([{ transform: `translateY(${bbox.height + 1.25}px)` }, { transform: "none" }], {
        duration: durationMs,
        delay: delayMs + idx * LOGO_PART_GAP_MS,
        easing: REVEAL_EASE,
        fill: "backwards",
      })
      .finished.then(
        () => group.removeAttribute("clip-path"),
        () => group.removeAttribute("clip-path"),
      );
  });
}

export function playIntroReveals(): void {
  const menuDelay = INTRO_TIMING.menu * 1000;
  const stagger = MENU_STAGGER_MS;
  const dur = REVEAL_DURATION_MS;
  const footDelay = INTRO_TIMING.foot * 1000;
  navUnderline.draw((menuDelay + stagger * 3 + dur * 0.35) / 1000);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const animateMatches = (selector: string, baseDelay: number) => {
    [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed")
      .forEach((el, idx) =>
        el.animate(
          [
            { transform: "translateY(100%)", clipPath: "inset(0 0 100% 0)" },
            { transform: "none", clipPath: "inset(0 0 0% 0)" },
          ],
          {
            duration: dur,
            delay: el.closest(".scroll-hint") ? sideDelay("right") * 1000 : baseDelay + idx * stagger,
            easing: REVEAL_EASE,
            fill: "backwards",
          },
        ),
      );
  };
  revealLogoMark(menuDelay, dur);
  animateMatches(HEADER_REVEAL_SEL, menuDelay + stagger);
  animateMatches(FOOT_REVEAL_SEL, footDelay);
}

const SCRAMBLE_STEPS = 8;
const SCRAMBLE_INTERVAL_MS = 40;
const scrambleState = new WeakMap<
  Element,
  {
    texts: Array<{ node: Text; original: string; written: string }>;
    step: number;
    timer: number;
    width: string;
  }
>();

function shuffleChars(chars: string[]): string[] {
  const copy = [...chars];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function scrambleText(text: string, step: number): string {
  const locked = Math.floor((step / SCRAMBLE_STEPS) * text.length);
  const pool = shuffleChars([...text.slice(locked)].filter((c) => c !== " "));
  let idx = 0;
  return text.slice(0, locked) + [...text.slice(locked)].map((c) => (c === " " ? " " : pool[idx++])).join("");
}

function runScramble(el: Element): void {
  const active = scrambleState.get(el);
  if (active) {
    active.step = 0;
    return;
  }
  const texts: Array<{ node: Text; original: string; written: string }> = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const t = node as Text;
    if (/\S/.test(t.data)) texts.push({ node: t, original: t.data, written: t.data });
  }
  if (!texts.length) return;
  const htmlEl = el as HTMLElement;
  const entry = { texts, step: 0, timer: 0, width: htmlEl.style.width };
  htmlEl.style.width = `${htmlEl.getBoundingClientRect().width}px`;
  entry.timer = window.setInterval(() => {
    entry.step++;
    const done = entry.step >= SCRAMBLE_STEPS;
    for (const item of texts) {
      if (item.node.isConnected && item.node.data === item.written) {
        item.written = done ? item.original : scrambleText(item.original, entry.step);
        item.node.data = item.written;
      }
    }
    if (done) {
      clearInterval(entry.timer);
      scrambleState.delete(el);
      htmlEl.style.width = entry.width;
    }
  }, SCRAMBLE_INTERVAL_MS);
  scrambleState.set(el, entry);
}

export function initTextScramble(root: Document | HTMLElement = document): void {
  root.addEventListener("pointerover", (ev) => {
    const pe = ev as PointerEvent;
    const target = (ev.target as Element | null)?.closest?.('a, button, [role="link"]');
    if (!target || (pe.relatedTarget instanceof Node && target.contains(pe.relatedTarget))) return;
    const sel = getSelection();
    if (sel && !sel.isCollapsed && sel.containsNode(target, true)) return;
    runScramble(target);
  });
}

export interface MagnetOptions {
  strength?: number;
  inner?: Element | null;
  innerStrength?: number;
  layers?: Array<[Element | null, number]>;
  reach?: number;
  off?: () => boolean;
}

export function addMagnet(
  el: Element | null,
  { strength = 0.35, inner = null, innerStrength = 0.2, layers = [], reach = 32, off }: MagnetOptions = {},
): void {
  if (!el || !matchMedia("(hover: hover)").matches) return;
  const sublayers: Array<[Element, number]> = [];
  if (inner) sublayers.push([inner, innerStrength]);
  for (const [layer, k] of layers) {
    if (layer) sublayers.push([layer, k]);
  }
  const move = (target: Element, x: number, y: number) =>
    gsap.to(target, { x, y, duration: 0.6, ease: "power3.out", overwrite: false });

  let engaged = false;
  const reset = () => {
    if (!engaged) return;
    engaged = false;
    const cfg = { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, 0.3)", overwrite: false };
    gsap.to(el, cfg);
    for (const [layer] of sublayers) gsap.to(layer, cfg);
  };
  document.documentElement.addEventListener("pointerleave", reset);

  let [cx, cy, hx, hy, measuredAt] = [0, 0, 0, 0, -Infinity];
  addEventListener("pointermove", (ev) => {
    if (ev.timeStamp - measuredAt > 300) {
      measuredAt = ev.timeStamp;
      const rect = el.getBoundingClientRect();
      cx = rect.left + rect.width / 2 - Number(gsap.getProperty(el, "x"));
      cy = rect.top + rect.height / 2 - Number(gsap.getProperty(el, "y"));
      hx = rect.width / 2;
      hy = rect.height / 2;
    }
    const dx = ev.clientX - cx;
    const dy = ev.clientY - cy;
    if (!off?.() && Math.abs(dx) < hx + reach && Math.abs(dy) < hy + reach) {
      engaged = true;
      move(el, dx * strength, dy * strength);
      for (const [layer, k] of sublayers) move(layer, dx * k, dy * k);
    } else {
      reset();
    }
  });
}
