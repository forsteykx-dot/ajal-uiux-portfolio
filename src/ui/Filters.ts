import gsap from "gsap";
import { CATEGORIES, WORKS, workIndicesForCategory } from "../data/portfolio";
import { PHONE_MEDIA } from "../gl/utils";
import { filterToggleCursorUrl } from "./Cursors";

export const FEATURED_FILTER = "Featured work";
const PANEL_CLOSE_MS = 300;

export const slugify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const cleanPath = (p: string): string => p.replace(/\/+$/, "").toLowerCase();

export const filterPath = (category: string | null): string => (category ? `/${slugify(category)}` : "/");

export const filterFromPath = (path: string): string | null =>
  CATEGORIES.find((cat) => `/${slugify(cat)}` === cleanPath(path)) ?? null;

export const workSlug = (idx: number): string => WORKS[idx].image.replace(/-cover$/, "");

export const workCardIndex = (idx: number): number => {
  const item = WORKS[idx];
  const cardIdx = WORKS.findIndex(
    (w) => w.card !== false && w.title === item.title && w.client === item.client && w.category === item.category,
  );
  return cardIdx >= 0 ? cardIdx : idx;
};

export const workPath = (idx: number): string => `/projects/${workSlug(workCardIndex(idx))}`;

export const workFromPath = (path: string): number => {
  const m = cleanPath(path).match(/^\/projects\/([a-z0-9-]+)$/);
  if (!m) return -1;
  const found = WORKS.findIndex((_, idx) => workSlug(idx) === m[1]);
  return found >= 0 ? workCardIndex(found) : -1;
};

export const isGalleryPath = (path: string): boolean => filterFromPath(path) !== null || workFromPath(path) >= 0;

export interface FiltersController {
  featured: number[];
  reset: () => number[] | null;
  choose: (filterName: string) => number[];
  close: () => void;
}

export function createFilters(
  container: HTMLElement,
  onSelect: (indices: number[], filterIdx: number) => void,
): FiltersController {
  const options = [FEATURED_FILTER, ...CATEGORIES];
  container.innerHTML = `<span class="filters-arrow-box" aria-hidden="true"><span class="filters-arrow"><i class="rise" style="--i:0"></i></span></span><button class="filters-toggle sweep" style="--i:0;--side:-1" type="button" aria-expanded="false"><span></span><i aria-hidden="true"></i></button><div class="filters-panel"><i class="filters-surface"></i><div class="filters-items"><ul>${options
    .map((label, idx) => `<li class="rise" style="--i:${idx}"><button type="button" data-filter="${label}">${label}</button></li>`)
    .join("")}</ul><button class="filters-close" type="button">Close</button></div></div>`;

  const arrow = container.querySelector<HTMLElement>(".filters-arrow")!;
  const buttons = [...container.querySelectorAll<HTMLButtonElement>("[data-filter]")];
  const toggle = container.querySelector<HTMLButtonElement>(".filters-toggle")!;
  toggle.querySelector<HTMLElement>("i")!.style.setProperty("--icon", filterToggleCursorUrl());

  const scrim = document.body.appendChild(document.createElement("div"));
  scrim.className = "filters-scrim";
  scrim.hidden = true;

  let activeIdx = 0;
  let closeTimer = 0;

  const setOpen = (open: boolean) => {
    if (open === container.classList.contains("is-open")) return;
    container.classList.toggle("is-open", open);
    container.classList.toggle("is-closing", !open);
    toggle.setAttribute("aria-expanded", String(open));
    scrim.hidden = !open;
    clearTimeout(closeTimer);
    if (!open) {
      closeTimer = window.setTimeout(() => container.classList.remove("is-closing"), PANEL_CLOSE_MS);
    }
  };

  toggle.addEventListener("click", () => setOpen(true));
  scrim.addEventListener("click", () => setOpen(false));
  container.querySelector(".filters-close")!.addEventListener("click", () => setOpen(false));
  addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") setOpen(false);
  });
  matchMedia(PHONE_MEDIA).addEventListener("change", () => setOpen(false));

  const baselineOffset = (el: HTMLElement, fallbackH: number): number => {
    const style = getComputedStyle(el);
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = ctx.measureText("H");
    return m.fontBoundingBoxAscent ? m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2 : fallbackH / 2;
  };

  const arrowTarget = (idx: number) => {
    const li = buttons[idx].parentElement!;
    const range = document.createRange();
    range.selectNodeContents(buttons[idx]);
    const rect = range.getClientRects()[0] ?? buttons[idx].getBoundingClientRect();
    const top = rect.top - li.getBoundingClientRect().top;
    return {
      x: li.offsetLeft,
      y: li.offsetTop + top + baselineOffset(buttons[idx], rect.height) - arrow.offsetHeight / 2,
    };
  };

  const moveArrow = (animate: boolean) => {
    gsap.killTweensOf(arrow);
    if (animate) gsap.to(arrow, { ...arrowTarget(activeIdx), ease: "expo.out", duration: 0.8 });
    else gsap.set(arrow, arrowTarget(activeIdx));
  };

  new ResizeObserver(() => moveArrow(false)).observe(container);
  document.fonts.ready.then(() => moveArrow(false));

  const pick = (name: string, notify = true): number[] => {
    activeIdx = Math.max(0, options.indexOf(name));
    toggle.firstElementChild!.textContent = options[activeIdx];
    buttons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.filter === name)));
    if (notify) moveArrow(true);
    const works = workIndicesForCategory(name === FEATURED_FILTER ? null : name);
    if (notify) onSelect(works, activeIdx);
    return works;
  };

  buttons.forEach((btn, idx) =>
    btn.addEventListener("click", () => {
      setOpen(false);
      if (idx !== activeIdx) pick(btn.dataset.filter!);
    }),
  );

  return {
    featured: pick(FEATURED_FILTER, false),
    reset: () => {
      if (activeIdx === 0) return null;
      const works = pick(FEATURED_FILTER, false);
      moveArrow(false);
      return works;
    },
    choose: (filterName: string) => {
      const works = pick(filterName, false);
      moveArrow(false);
      return works;
    },
    close: () => setOpen(false),
  };
}
