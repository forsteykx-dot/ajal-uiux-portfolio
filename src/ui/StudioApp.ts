import { SoundEngine } from "../audio/soundEngine";
import { AVATAR_TUNE, CATEGORIES, WORKS, fetchSanityData, workIndicesForCategory } from "../data/portfolio";
import { Stage } from "../gl/Stage";
import { startBrandsCycle } from "./Brands";
import { startClocks } from "./Clocks";
import { CursorHint, cardCursorUrl, createInvertPreview } from "./Cursors";
import { createFilters, filterFromPath, workFromPath } from "./Filters";
import { replayLoader, startLoader } from "./Loader";
import { addMagnet, initTextScramble, navUnderline, playIntroReveals } from "./Magnetic";
import { Overlays } from "./Overlays";

function createWorldToggle(container: HTMLElement, onChange: (world: "normal" | "dark", instant: boolean) => void) {
  const label = "Zero gravity";
  const root = document.documentElement;
  container.innerHTML = `<button class="theme" type="button" role="switch" aria-checked="false" aria-label="${label}"><span>${label}</span></button>`;
  const swWrap = document.querySelector<HTMLElement>(".worlds-switch")!;
  swWrap.innerHTML = `<button class="switch" type="button" tabindex="-1" aria-hidden="true"><b><i></i></b></button>`;
  const btn = container.querySelector<HTMLButtonElement>(".theme")!;
  const sw = swWrap.querySelector<HTMLButtonElement>(".switch")!;
  let world: "normal" | "dark" = "normal";

  const apply = (instant: boolean) => {
    const next = world;
    root.classList.add("world-switching");
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("world-switching")));
    root.classList.toggle("is-dark", next === "dark");
    for (const el of [btn, sw]) el.setAttribute("aria-checked", String(world === "dark"));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#000000" : "#FFFFFF");
    onChange(next, instant);
  };

  apply(true);
  for (const el of [btn, sw]) {
    el.addEventListener("click", () => {
      sw.classList.add("has-flipped");
      world = world === "dark" ? "normal" : "dark";
      apply(false);
    });
  }

  return {
    reset() {
      if (world !== "normal") {
        world = "normal";
        apply(true);
      }
    },
  };
}

let booted = false;

export async function bootStudio(): Promise<void> {
  if (booted) return;
  booted = true;

  if (/\b(Chrome|Chromium|Edg)\//.test(navigator.userAgent)) {
    document.documentElement.classList.add("can-edge-rgb");
  }

  try {
    let resolveReady = () => {};
    let revealed = false;
    let onReveal = () => {
      revealed = true;
    };
    let resolvePrep = () => {};

    const { resting, calm } = startLoader(
      new Promise<void>((r) => (resolveReady = r)),
      () => {
        playIntroReveals();
        onReveal();
      },
      new Promise<void>((r) => (resolvePrep = r)),
    );

    navUnderline.init();

    const sound = new SoundEngine(document.querySelector<HTMLElement>(".sound")!, "/audio/ambient.mp3");
    const soundHint = new CursorHint("Click to enable sound", "sound");
    sound.onHeld = (held) => soundHint.set(held);
    soundHint.set(sound.held);

    let world: "normal" | "dark" = "normal";
    let setStageWorld: (w: "normal" | "dark") => void = () => {};
    const worldToggle = createWorldToggle(document.querySelector<HTMLElement>(".worlds")!, (w, instant) => {
      world = w;
      sound.setWorld(w, instant);
      setStageWorld(w);
    });

    await fetchSanityData();
    startBrandsCycle(document.querySelector<HTMLElement>(".brand-logos")!);

    const brandsEl = document.querySelector<HTMLElement>(".brands")!;
    const brandLogosEl = document.querySelector<HTMLElement>(".brand-logos")!;
    const fitBrands = () => {
      const style = document.documentElement.style;
      style.setProperty("--brands-scale", "1");
      if (innerWidth <= 900) {
        style.removeProperty("--brands-scale");
        return;
      }
      style.setProperty("--brands-scale", String(Math.min(1, brandsEl.clientWidth / brandLogosEl.offsetWidth)));
    };
    fitBrands();
    addEventListener("resize", fitBrands);
    document.fonts.ready.then(fitBrands);

    startClocks();
    document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));

    for (const el of document.querySelectorAll<HTMLElement>(".sound .chip")) {
      addMagnet(el, {
        strength: 0.45,
        inner: el.querySelector<HTMLElement>(".chip-icon"),
        innerStrength: 0.2,
        reach: 8,
      });
    }
    for (const el of document.querySelectorAll<HTMLElement>(".worlds-switch .switch")) {
      addMagnet(el, {
        strength: 0.45,
        inner: el.querySelector<HTMLElement>("b"),
        innerStrength: 0.2,
        reach: 8,
      });
    }
    for (const el of document.querySelectorAll<HTMLElement>(".nav .logo")) {
      const part = (n: string) => el.querySelector<HTMLElement>(`.logo-${n}`);
      addMagnet(el, {
        strength: 0.45,
        layers: [
          [part("top"), 0.22],
          [part("bottom"), 0.08],
        ],
        reach: 8,
        off: () => document.body.classList.contains("on-lost"),
      });
    }

    let lastHoverTarget: Element | null = null;
    document.addEventListener("pointerover", (ev) => {
      const hit = (ev.target as Element | null)?.closest("a, button") ?? null;
      if (hit && hit !== lastHoverTarget) sound.hoverLink();
      lastHoverTarget = hit;
    });

    const pictures = WORKS.map((w) => ({
      thumb: w.thumb ?? `/work/thumb/${w.image}.jpg`,
      full: w.full ?? `/work/${w.image}.jpg`,
      tint: w.tint,
    }));
    const visuals = WORKS.map((w, idx) => ({
      src: pictures[idx].thumb,
      aspect: w.size[0] / w.size[1],
      tint: w.tint,
    }));
    const slots = Math.max(24, workIndicesForCategory(null).length, ...CATEGORIES.map((c) => workIndicesForCategory(c).length));

    const stage = new Stage(
      document.querySelector<HTMLCanvasElement>("#gl")!,
      visuals,
      slots,
      document.querySelector<HTMLCanvasElement>("#gl-front")!,
    );
    stage.setWorld(world);
    resting.then(() => stage.begin());
    onReveal = () => stage.reveal();
    if (revealed) stage.reveal();
    setStageWorld = (w) => stage.setWorld(w);

    await new Promise<void>((r) => setTimeout(r));

    const overlays = new Overlays(stage, pictures, resting);

    const filters = createFilters(document.querySelector<HTMLElement>(".filters")!, (indices, filterIdx) => {
      stage.setWorks(indices);
      overlays.deck = indices;
      sound.filterChange(filterIdx);
      overlays.homeFilter = filterIdx ? CATEGORIES[filterIdx - 1] : null;
      if (document.body.classList.contains("is-home") && location.pathname !== overlays.homePath) {
        history.replaceState(null, "", overlays.homePath + location.search);
      }
    });

    const urlFilter = filterFromPath(location.pathname);
    const urlWork = workFromPath(location.pathname);
    const initialFilter =
      urlFilter ?? (location.pathname === "/" || location.pathname === "/index.html" ? "Logos" : null);
    const initialDeck = initialFilter ? filters.choose(initialFilter) : filters.featured;
    stage.setWorks(initialDeck, true);

    overlays.deck = initialDeck;
    overlays.homeFilter = initialFilter;
    initTextScramble();

    await new Promise<void>((r) => setTimeout(r));

    stage.onOpen = (idx) => overlays.openWork(idx);
    stage.onHover = () => sound.tick();

    const viewHint = new CursorHint("View work", "view", true);
    viewHint.icon(cardCursorUrl());
    stage.onCard = (idx) => {
      viewHint.set(idx >= 0);
      document.body.classList.toggle("on-card", idx >= 0);
    };

    overlays.onClientPass = () => sound.tick();
    overlays.onBox = (open) => sound.setBoxed(open);
    overlays.onBoxPass = () => sound.tick();

    createInvertPreview(
      stage,
      (ctx, h) => overlays.drawAboutWords(ctx, h),
      (ctx, h) => overlays.drawContactWords(ctx, h),
    );
    stage.tuneHim(AVATAR_TUNE);

    overlays.onSound = (kind) =>
      kind === "open" || kind === "page" ? sound.open(kind === "page") : kind === "close" ? sound.close() : sound.click();
    overlays.onArcade = (kind) => sound.arcadeSound(kind);
    overlays.onArcadeMusic = (on) => sound.setArcade(on);
    overlays.onArcadeTrack = (track) => sound.setGameTrack(track);
    overlays.onArcadeLevel = (lvl) => sound.setGameLevel(lvl);

    sound.setHushed(document.body.classList.contains("on-lost"));

    overlays.onLostToHome = () => {
      stage.setPresent(false);
      replayLoader(() => {
        playIntroReveals();
        stage.setPresent(true);
      });
    };

    overlays.onToLost = (until) => {
      stage.setPresent(false);
      return replayLoader(() => {
        playIntroReveals();
        stage.setPresent(!overlays.lostDirect);
      }, until);
    };

    overlays.onCoin = () => sound.coin();
    overlays.onCoinHeld = (held) => sound.peekGame(held);
    overlays.onKnock = (blow) => sound.glass(blow, stage.breakPace);

    let leftHome = false;
    const warmPeek = () => matchMedia("(hover: hover)").matches && setTimeout(() => sound.preparePeek(), 2500);
    if (document.body.classList.contains("on-about")) warmPeek();

    overlays.onPage = (page) => {
      filters.close();
      sound.setHushed(page === "lost");
      if (page === "lost") worldToggle.reset();
      if (page === "about") warmPeek();
      if (page !== "home") {
        leftHome = true;
      } else if (leftHome) {
        leftHome = false;
        stage.restart();
        const resetDeck = filters.reset();
        if (resetDeck) {
          stage.setWorks(resetDeck, true);
          overlays.deck = resetDeck;
          overlays.homeFilter = null;
          if (location.pathname !== "/") history.replaceState(null, "", "/" + location.search);
        }
      }
    };

    stage
      .loadAvatar("/assets/aistudio/image_eb7aedbd.png", calm)
      .catch((err) => console.error("avatar", err))
      .finally(() => {
        overlays.prepareBox();
        if (urlWork >= 0) overlays.openWork(urlWork, false);
        resolvePrep();
        overlays.ready.finally(resolveReady);
      });

    let last = performance.now();
    const step = (ts: number) => {
      sound.update((ts - last) / 1000);
      last = ts;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    document.body.classList.add("is-ready");
  } catch (err) {
    console.error(err);
    document.documentElement.classList.add("static");
  }
}
