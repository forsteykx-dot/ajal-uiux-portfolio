import { BRAND_GROUPS, BrandLogo, sideDelay } from "../data/portfolio";

const CYCLE_MS = 11000;
const WIPE_STEPS: Array<[number, number]> = [
  [3, 0],
  [6, 0],
  [10, 0.12],
  [15, 0.45],
  [15, 0.8],
];
const STEP_MS = 60;
const STAGGER_OUT_MS = 80;
const STAGGER_IN_MS = 100;
const LEAVE_STEP_MS = 28;
const LEAVE_STAGGER_MS = 18;
const ALPHA_CUTOFF = 70;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function drawDithered(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  cellSize: number,
  threshold: number,
  bounds: DOMRect,
): void {
  canvas.width = Math.max(1, Math.ceil(bounds.width / cellSize));
  canvas.height = Math.max(1, Math.ceil(bounds.height / cellSize));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = frame;
  const ink = document.body.classList.contains("on-pink") ? 0 : 255;
  for (let p = 0; p < data.length; p += 4) {
    const x = (p / 4) % canvas.width;
    const y = Math.floor(p / 4 / canvas.width);
    const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    data[p] = data[p + 1] = data[p + 2] = ink;
    data[p + 3] = data[p + 3] > ALPHA_CUTOFF && n >= threshold ? 255 : 0;
  }
  ctx.putImageData(frame, 0, 0);
}

async function runWipe(
  slot: HTMLElement,
  img: HTMLImageElement,
  steps: Array<[number, number]>,
  delayMs: number,
  alive: () => boolean,
  stepMs = STEP_MS,
): Promise<void> {
  await wait(delayMs);
  const canvas = document.createElement("canvas");
  canvas.style.transform = img.style.transform;
  const rect = slot.getBoundingClientRect();
  for (const [cellSize, threshold] of steps) {
    if (!alive()) return;
    drawDithered(canvas, img, cellSize, threshold, rect);
    slot.replaceChildren(canvas);
    await wait(stepMs);
  }
}

export function startBrandsCycle(listEl: HTMLElement): void {
  let groupIdx = 0;
  let busy = false;
  let shown = false;
  let epoch = 0;

  const makeImg = (logo: BrandLogo) => {
    const img = document.createElement("img");
    img.crossOrigin = "anonymous";
    img.src = logo.src;
    img.alt = logo.name;
    if (logo.scale || logo.up) {
      img.style.transform = `translateY(${-(logo.up ?? 0)}px) scale(${logo.scale ?? 1})`;
    }
    return img;
  };

  let currentImgs = BRAND_GROUPS[groupIdx].map(makeImg);
  listEl.replaceChildren(...currentImgs.map(() => document.createElement("li")));

  const clearSlots = () => {
    const items = [...listEl.children] as HTMLElement[];
    items.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    return items;
  };

  const revealIn = async (
    slots: HTMLElement[],
    imgs: HTMLImageElement[],
    alive: () => boolean,
    baseDelay = 0,
    stagger = STAGGER_IN_MS,
  ) => {
    const stepsIn = [...WIPE_STEPS].reverse();
    await Promise.all(
      slots.map(async (slot, idx) => {
        await runWipe(slot, imgs[idx], stepsIn, baseDelay + idx * stagger, alive);
        if (alive()) slot.replaceChildren(imgs[idx]);
      }),
    );
  };

  const swapGroup = async () => {
    if (busy || !shown) return;
    busy = true;
    const myEpoch = epoch;
    const alive = () => myEpoch === epoch;
    const slots = clearSlots();
    const outgoing = currentImgs;
    groupIdx = (groupIdx + 1) % BRAND_GROUPS.length;
    currentImgs = BRAND_GROUPS[groupIdx].map(makeImg);
    const decoded = Promise.all(currentImgs.map((img) => img.decode().catch(() => {})));
    await Promise.all([...slots.map((slot, idx) => runWipe(slot, outgoing[idx], WIPE_STEPS, idx * STAGGER_OUT_MS, alive)), decoded]);
    if (alive()) {
      slots.forEach((el) => el.replaceChildren());
      await revealIn(slots, currentImgs, alive);
    }
    if (alive()) busy = false;
  };

  const syncVisibility = async () => {
    const cls = document.body.classList;
    const shouldShow = !cls.contains("is-loading") && (cls.contains("is-home") || cls.contains("keep-home"));
    if (shouldShow === shown) return;
    shown = shouldShow;
    busy = true;
    const myEpoch = ++epoch;
    const alive = () => myEpoch === epoch;
    const slots = clearSlots();
    if (!shouldShow) {
      await Promise.all(
        slots.map((slot, idx) => runWipe(slot, currentImgs[idx], WIPE_STEPS, idx * LEAVE_STAGGER_MS, alive, LEAVE_STEP_MS)),
      );
      if (alive()) slots.forEach((el) => el.replaceChildren());
      return;
    }
    const imgs = currentImgs;
    await Promise.all(imgs.map((img) => img.decode().catch(() => {})));
    await revealIn(slots, imgs, alive, sideDelay("left") * 1000 + 262, 128);
    if (alive()) busy = false;
  };

  new MutationObserver(syncVisibility).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  syncVisibility();

  window.setInterval(() => {
    if (!document.hidden && !document.body.classList.contains("has-work")) swapGroup();
  }, CYCLE_MS);

  BRAND_GROUPS.flat().forEach((logo) => {
    new Image().src = logo.src;
  });
}
