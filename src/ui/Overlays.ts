import type { ArcadeTrackData } from "../audio/soundEngine";
import { ABOUT_CONTENT, CONTACT } from "../data/portfolio";
import type { Stage } from "../gl/Stage";
import { AboutBlock, AboutFlow, activateCoin, buildAboutMarkMarkup, deactivateCoin } from "./AboutFlow";
import { ClientsWave, buildClientsWaveMarkup } from "./ClientsWave";
import { ContactInk } from "./ContactInk";
import { CursorHint, closeIconSvg, closeCursorUrl, externalCursorUrl, glassCursorUrl, nextCursorUrl, prevCursorUrl, stepArrowSvg } from "./Cursors";
import { filterPath, isGalleryPath, workFromPath, workPath } from "./Filters";
import { Lightbox, PicturePair } from "./Lightbox";
import { Lost } from "./LostArcade";
import { navUnderline } from "./Magnetic";
import { Semantics, filterMeta, homeMeta, lostMeta, sectionMeta, workMeta } from "./Semantics";

type SectionName = "about" | "clients" | "contact";

const SECTIONS: Record<SectionName, { path: string }> = {
  about: { path: "/about" },
  clients: { path: "/clients" },
  contact: { path: "/contact" },
};

const cleanPath = (p: string): string => p.replace(/\/+$/, "").toLowerCase();

const sectionFromPath = (path: string): SectionName | null =>
  (Object.keys(SECTIONS) as SectionName[]).find((k) => SECTIONS[k].path === cleanPath(path)) ?? null;

const isLostPath = (path: string): boolean => {
  const c = cleanPath(path);
  return c !== "" && c !== "/index.html" && !sectionFromPath(path) && !isGalleryPath(path);
};

const isModifiedClick = (ev: MouseEvent): boolean => ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0;

const PIECES_WAIT_MS = 350;
const COIN_POLL_MS = 300;

const buildSocialRows = () => [
  { text: "WhatsApp", url: `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}` },
  { text: "LinkedIn", url: CONTACT.linkedin },
  { text: "X (Twitter)", url: `https://x.com/${CONTACT.x.replace("@", "")}` },
  { text: "Instagram", url: `https://instagram.com/${CONTACT.instagram.replace("@", "")}` },
];

export class Overlays {
  stage: Stage;
  resting: Promise<unknown>;
  panels = new Map<SectionName, HTMLElement>();
  semantics = new Semantics();
  current: SectionName | null = null;
  work = -1;
  filter: string | null = null;
  homePath = "/";
  lightbox: HTMLElement;
  workBox: Lightbox;
  beforeBox: Element | null = null;
  closeHint = new CursorHint("Close", "close");
  previousHint = new CursorHint("Previous work", "previous", true);
  nextHint = new CursorHint("Next work", "next", true);
  mailHint = new CursorHint("Mail", "external", true);
  phoneHint = new CursorHint("WhatsApp", "external", true);
  restTimer = 0;
  wave: ClientsWave;
  contactInk: ContactInk;
  wasContact = false;
  aboutFlow: AboutFlow;
  lostPanel: HTMLElement;
  lostPromise: Promise<Lost> | null = null;
  lostGame: Lost | null = null;
  lostOpen = false;
  lostPath = "";
  ready: Promise<unknown> = Promise.resolve();
  lostShown = false;

  onSound: (kind: string) => void = () => {};
  onClientPass = () => {};
  onBox: (open: boolean) => void = () => {};
  onBoxPass = () => {};
  onArcade: (kind: string) => void = () => {};
  onArcadeMusic: (playing: boolean) => void = () => {};
  onArcadeTrack: (track: ArcadeTrackData) => void = () => {};
  onArcadeLevel: (level: number) => void = () => {};
  onLostToHome = () => {};
  onToLost: (until: Promise<unknown>) => Promise<unknown> = () => Promise.resolve();
  onCoin = () => {};
  onKnock: (blow: number) => void = () => {};
  onPage: (page: string) => void = () => {};
  onCoinHeld: (held: boolean) => void = () => {};

  coinAt: [number, number] = [0, 0];
  coinWatch = 0;
  glassHint = new CursorHint("Break glass", "glass", true);
  pointer: [number, number] | null = null;
  onHimNow = false;

  constructor(stage: Stage, pictures: PicturePair[], resting: Promise<unknown>) {
    this.stage = stage;
    this.resting = resting;

    const overlays = document.querySelector<HTMLElement>(".overlays")!;
    overlays.innerHTML = this.markup();
    overlays.querySelectorAll<HTMLElement>(".panel[data-panel]").forEach((el) => {
      this.panels.set(el.dataset.panel as SectionName, el);
    });

    this.lightbox = overlays.querySelector<HTMLElement>(".lightbox")!;
    this.lostPanel = overlays.querySelector<HTMLElement>(".panel-lost")!;

    const aboutBlocks: AboutBlock[] = [
      ...ABOUT_CONTENT.bio.map((text, idx) => ({ kind: (idx < 2 ? "big" : "small") as "big" | "small", text })),
      { kind: "group", title: "Languages", rows: ABOUT_CONTENT.languages.map((text) => ({ text })) },
      { kind: "group", title: "Services", rows: ABOUT_CONTENT.services.map((text) => ({ text })) },
      { kind: "group", title: "Socials", rows: buildSocialRows() },
      {
        kind: "group",
        title: ABOUT_CONTENT.credit.role,
        rows: [{ text: ABOUT_CONTENT.credit.name, url: ABOUT_CONTENT.credit.url }],
      },
    ];

    this.aboutFlow = new AboutFlow(
      overlays.querySelector<HTMLElement>(".about-page")!,
      overlays.querySelector<HTMLElement>(".about-cycle")!,
      aboutBlocks,
      () => stage.avatarBox(),
      (stepY, l, r) => stage.avatarRows(stepY, l, r),
      () => stage.behindChanged(),
    );
    stage.setBehind(this.aboutFlow.ink);
    this.aboutFlow.setInk(true);

    const clientsPanel = this.panels.get("clients")!;
    this.wave = new ClientsWave(clientsPanel);
    this.wave.onPass = () => this.onClientPass();

    this.contactInk = new ContactInk(this.panels.get("contact")!, () => stage.contactInkChanged());
    stage.setContactInk(this.contactInk.canvas);

    for (const [sel, hint] of [
      [".ct-mail .ct-link", this.mailHint],
      [".ct-phone .ct-link", this.phoneHint],
    ] as const) {
      const linkEl = overlays.querySelector<HTMLElement>(sel)!;
      const activate = () => {
        const href = linkEl.dataset.href!;
        if (linkEl.hasAttribute("data-away")) window.open(href, "_blank", "noopener");
        else location.href = href;
      };
      linkEl.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType === "mouse") hint.set(true);
        this.contactInk.moving();
      });
      linkEl.addEventListener("pointerleave", () => hint.set(false));
      linkEl.addEventListener("click", () => {
        const selObj = getSelection();
        if (selObj?.toString().trim() && selObj.containsNode(linkEl, true)) return;
        activate();
      });
      linkEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") activate();
      });
    }

    document.querySelectorAll<HTMLElement>("[data-open]").forEach((el) =>
      el.addEventListener("click", (ev) => {
        if (isModifiedClick(ev)) return;
        ev.preventDefault();
        const section = el.dataset.open as SectionName;
        if (this.current !== section) this.open(section);
      }),
    );

    document.querySelectorAll<HTMLElement>(".logo, [data-home]").forEach((el) =>
      el.addEventListener("click", (ev) => {
        if (isModifiedClick(ev)) return;
        ev.preventDefault();
        if (el.matches("[data-home]") && el.classList.contains("is-active")) return;
        this.closeWork(true);
        this.close();
      }),
    );

    this.semantics.host.addEventListener("click", (ev) => {
      const a = (ev.target as Element).closest<HTMLAnchorElement>('a[href^="/projects/"]');
      if (!a || isModifiedClick(ev)) return;
      const idx = workFromPath(new URL(a.href).pathname);
      if (idx < 0) return;
      ev.preventDefault();
      this.openWork(idx);
    });

    this.workBox = new Lightbox(this.lightbox, stage, pictures);
    this.workBox.onClose = () => this.closeWork(true);
    this.closeHint.icon(closeCursorUrl());
    this.previousHint.icon(prevCursorUrl());
    this.nextHint.icon(nextCursorUrl());
    this.mailHint.icon(externalCursorUrl());
    this.phoneHint.icon(externalCursorUrl());
    this.glassHint.icon(glassCursorUrl());
    this.workBox.onStep = (idx) => this.openWork(idx);
    this.workBox.onPass = () => this.onBoxPass();

    this.lightbox.addEventListener("click", (ev) => {
      if (!(ev.target as Element).closest(".lb-box")) this.closeWork(true);
    });

    addEventListener("pointermove", (ev) => {
      const target = ev.target as Element;
      this.closeHint.set(this.work >= 0 && this.lightbox.contains(target) && !target.closest(".lb-box"));
      const inBox = this.work >= 0 && this.workBox.canStep && !!target.closest(".lb-box") && !target.closest(".lb-close");
      const left = ev.clientX < innerWidth / 2;
      this.previousHint.set(inBox && left);
      this.nextHint.set(inBox && !left);
    });

    const aboutPage = overlays.querySelector<HTMLElement>(".about-page")!;
    if (matchMedia("(hover: hover)").matches) {
      aboutPage.addEventListener("pointerover", (ev) => {
        const egg = (ev.target as Element).closest(".about-egg");
        if (!egg) return;
        activateCoin(egg.parentElement!, aboutPage);
        this.onCoin();
        this.coinAt = [ev.clientX, ev.clientY];
        this.holdCoin(true);
      });
      aboutPage.addEventListener("pointerout", (ev) => {
        if ((ev.target as Element).closest(".about-egg")) {
          deactivateCoin(aboutPage);
          this.holdCoin(false);
        }
      });
      aboutPage.addEventListener("pointermove", (ev) => {
        this.coinAt = [ev.clientX, ev.clientY];
      });
      aboutPage.addEventListener("click", (ev) => {
        if ((ev.target as Element).closest(".about-egg")) {
          this.holdCoin(false);
          this.onArcade("coin");
          this.goLost();
        }
      });
    }

    addEventListener("pointermove", (ev) => {
      if (ev.pointerType === "mouse") {
        this.pointer = [ev.clientX, ev.clientY];
        this.overHim();
      }
    });
    document.documentElement.addEventListener("pointerleave", () => {
      this.pointer = null;
      this.overHim();
    });
    addEventListener("click", (ev) => {
      if (this.onHimNow && !(ev.target as Element).closest("a, button")) {
        this.knock();
        this.overHim();
      }
    });

    addEventListener("popstate", () => {
      const wIdx = workFromPath(location.pathname);
      if (wIdx >= 0) {
        if (this.work !== wIdx && !this.current && !this.lostOpen) this.openWork(wIdx, false);
        return;
      }
      const sec = sectionFromPath(location.pathname);
      this.closeWork();
      if (sec) this.open(sec, false);
      else if (isLostPath(location.pathname)) {
        if (this.lostOpen && this.lostPath === location.pathname) this.lostGame?.followHistory();
        else this.openLost();
      } else {
        this.close(false);
      }
    });

    addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (this.work >= 0) this.closeWork(true);
        else if (!this.lostGame?.escape()) this.close();
      }
      if (this.work < 0) return;
      const space = ev.key === " " && !(ev.target as Element).closest("button");
      if (ev.key === "ArrowRight") this.workBox.step(1);
      if (ev.key === "ArrowLeft") this.workBox.step(-1);
      if (ev.key === "ArrowDown" || ev.key === "PageDown" || space) this.workBox.go(this.workBox.page);
      if (ev.key === "ArrowUp" || ev.key === "PageUp") this.workBox.go(-this.workBox.page);
      if (ev.key === "Tab") this.workBox.tab(ev.shiftKey);
      if (ev.key === "Tab" || space) ev.preventDefault();
    });

    addEventListener("pagehide", () => this.leaveLost());
    addEventListener("pageshow", (ev) => {
      if (ev.persisted && isLostPath(location.pathname)) this.openLost();
    });

    this.sync();
    const initialSection = sectionFromPath(location.pathname);
    if (initialSection) this.open(initialSection, false);
    else if (isLostPath(location.pathname)) this.openLost();
  }

  loadLost(): Promise<Lost> {
    if (!this.lostPromise) {
      this.lostPromise = Promise.resolve().then(() => {
        const game = (this.lostGame = new Lost(this.lostPanel, this.stage));
        game.onSound = (k) => this.onArcade(k);
        game.onMusic = (p) => this.onArcadeMusic(p);
        game.onTrack = (t) => this.onArcadeTrack(t);
        game.onLevel = (l) => this.onArcadeLevel(l);
        game.onHome = () => this.close();
        return game;
      });
    }
    return this.lostPromise;
  }

  get lostDirect(): boolean {
    return !!this.lostGame?.direct;
  }

  goLost(): void {
    if (this.lostOpen || document.body.classList.contains("is-loading")) return;
    this.markPageChange(true);
    history.pushState(null, "", `/404${location.search}`);
    let finish = () => {};
    const donePromise = this.onToLost(new Promise((res) => (finish = () => res(null))));
    this.openLost(donePromise);
    this.ready.finally(finish);
  }

  holdCoin(held: boolean): void {
    clearInterval(this.coinWatch);
    this.onCoinHeld(held);
    if (held) {
      this.coinWatch = window.setInterval(() => {
        const [x, y] = this.coinAt;
        if (!document.elementFromPoint(x, y)?.closest(".about-egg")) {
          deactivateCoin(this.lightbox.parentElement!);
          this.holdCoin(false);
        }
      }, COIN_POLL_MS);
    }
  }

  knock(): void {
    const blow = this.stage.knock();
    if (blow) this.onKnock(blow);
    if (blow === 1) this.piecesOnceStill();
    else if (blow) this.stage.preparePieces();
  }

  overHim(): void {
    const ptr = this.pointer;
    const hit =
      this.current === "about" &&
      this.work < 0 &&
      !!ptr &&
      this.stage.knockable &&
      this.aboutFlow.onHim(ptr[0], ptr[1]) &&
      !document.elementFromPoint(ptr[0], ptr[1])?.closest("a, button");
    if (hit !== this.onHimNow) {
      this.onHimNow = hit;
      document.body.classList.toggle("on-him", hit);
      this.glassHint.set(hit);
    }
  }

  drawContactWords(ctx: CanvasRenderingContext2D, h: number): void {
    this.contactInk.drawWords(ctx, h);
  }

  drawAboutWords(ctx: CanvasRenderingContext2D, h: number): void {
    this.aboutFlow.drawWords(ctx, h);
  }

  piecesOnceStill(): void {
    window.setTimeout(() => {
      if (this.current === "about") {
        if (this.aboutFlow.moving) this.piecesOnceStill();
        else this.stage.preparePieces();
      }
    }, PIECES_WAIT_MS);
  }

  openLost(wait: Promise<unknown> = this.resting): void {
    this.closeWork();
    this.leaveLost();
    this.panels.forEach((p) => p.classList.remove("is-open"));
    this.panelsRest();
    if (this.current === "clients") this.stopWaveLater();
    this.current = null;
    this.lostOpen = true;
    this.lostPath = location.pathname;
    this.lostPanel.classList.add("is-open");
    if (!document.querySelector('meta[name="robots"]')) {
      document.head.insertAdjacentHTML("beforeend", '<meta name="robots" content="noindex" />');
    }
    this.stage.setPage("text");
    this.stage.setAbout(false);
    this.stage.setContact(false, true);
    this.ready = Promise.all([this.loadLost(), wait])
      .then(([game]) => {
        if (this.lostOpen) {
          this.lostShown = true;
          return game.show();
        }
      })
      .catch((err) => console.error("404", err));
    this.sync();
  }

  leaveLost(): void {
    if (!this.lostOpen) return;
    this.lostOpen = false;
    this.lostPanel.classList.remove("is-open");
    document.querySelector('meta[name="robots"]')?.remove();
    if (this.lostShown) {
      this.lostShown = false;
      this.lostGame?.hide();
    }
  }

  address(sec: SectionName | null, push: boolean): void {
    const target = sec ? SECTIONS[sec].path : this.homePath;
    if (push && location.pathname !== target) history.pushState(null, "", target + location.search);
  }

  open(sec: SectionName, push = true): void {
    this.panels.get(sec)!.classList.remove("is-asleep");
    if (sec !== this.current) this.panels.get(sec)!.scrollTop = 0;
    this.markPageChange();
    this.closeWork();
    this.leaveLost();
    this.address(sec, push);
    this.onSound("page");
    this.panels.forEach((p, key) => p.classList.toggle("is-open", key === sec));
    this.panelsRest();
    this.current = sec;
    this.stage.setPage(sec === "clients" ? "clients" : "text");
    this.stage.setAbout(sec === "about");
    this.stage.setContact(sec === "contact");
    this.sync();
    if (sec === "clients") this.wave.start();
    else this.stopWaveLater();
  }

  close(push = true): void {
    if (!this.current && !this.lostOpen) return;
    const wasLost = this.lostOpen;
    this.leaveLost();
    if (wasLost) this.onLostToHome();
    this.markPageChange(wasLost);
    this.address(null, push);
    this.onSound("page");
    this.panels.forEach((p) => p.classList.remove("is-open"));
    this.panelsRest();
    this.current = null;
    this.stage.setPage("home");
    this.stage.setAbout(false);
    this.stage.setContact(false);
    this.stopWaveLater();
    this.sync();
  }

  markPageChange(fromLost = false): void {
    document.body.classList.toggle("by-page", !fromLost && !document.body.classList.contains("is-loading"));
  }

  panelsRest(): void {
    clearTimeout(this.restTimer);
    this.restTimer = window.setTimeout(
      () => this.panels.forEach((p) => p.classList.toggle("is-asleep", !p.classList.contains("is-open"))),
      950,
    );
  }

  stopWaveLater(): void {
    this.wave.leave();
    setTimeout(() => {
      if (this.current !== "clients") this.wave.stop();
    }, 900);
  }

  openWork(idx: number, push = true): void {
    this.onSound(this.work < 0 ? "open" : "step");
    if (this.work < 0) {
      this.onBox(true);
      this.beforeBox = document.activeElement;
    }
    this.work = idx;
    this.workBox.open(idx);
    const p = workPath(idx);
    if (location.pathname !== p) {
      if (workFromPath(location.pathname) >= 0) history.replaceState(history.state, "", p + location.search);
      else if (push) history.pushState({ work: true }, "", p + location.search);
    }
    this.sync();
  }

  closeWork(back = false): void {
    if (this.work < 0) return;
    if (workFromPath(location.pathname) >= 0) {
      if (back && history.state?.work) history.back();
      else history.replaceState(null, "", this.homePath + location.search);
    }
    this.onSound("close");
    this.onBox(false);
    this.work = -1;
    this.closeHint.set(false);
    this.previousHint.set(false);
    this.nextHint.set(false);
    this.sync();
    document.body.classList.add("keep-home");
    this.workBox.close(() => document.body.classList.remove("keep-home"));
    (this.beforeBox as HTMLElement | null)?.focus?.({ preventScroll: true });
    this.beforeBox = null;
  }

  prepareBox(): void {
    this.workBox.prepareLogo();
    this.panelsRest();
  }

  set deck(indices: number[]) {
    this.workBox.deck = indices;
    this.semantics.setWorks(indices);
  }

  set homeFilter(category: string | null) {
    this.filter = category;
    this.homePath = filterPath(category);
    this.describe();
  }

  describe(): void {
    this.semantics.show(
      this.lostOpen
        ? lostMeta()
        : this.work >= 0
          ? workMeta(this.work)
          : this.current
            ? sectionMeta(this.current)
            : this.filter
              ? filterMeta(this.filter)
              : homeMeta(),
    );
  }

  sync(): void {
    this.describe();
    this.panels.forEach((p, key) => (p.inert = key !== this.current));
    this.wave.setReachable(this.current === "clients");
    const open = this.current !== null || this.lostOpen || this.work >= 0;
    this.stage.locked = this.work >= 0;
    document.body.classList.toggle("has-overlay", this.current !== null || this.lostOpen);
    document.body.classList.toggle("is-home", !open);
    document.body.classList.toggle("has-work", this.work >= 0);
    document.body.classList.toggle("keep-home", this.work >= 0 && this.current === null && !this.lostOpen);
    document.body.classList.toggle("on-pink", this.current === "clients");
    document.body.classList.toggle("on-about", this.current === "about");
    document.body.classList.toggle("on-contact", this.current === "contact");

    if ((this.current === "contact") !== this.wasContact) {
      this.wasContact = this.current === "contact";
      this.contactInk.moving();
    }
    if (this.current !== "contact") {
      this.mailHint.set(false);
      this.phoneHint.set(false);
    }
    this.overHim();
    document.body.classList.toggle("on-lost", this.lostOpen);
    this.aboutFlow.setOpen(this.current === "about");
    if (this.current !== "about") {
      deactivateCoin(this.lightbox.parentElement!);
      this.holdCoin(false);
    }
    document.querySelectorAll<HTMLElement>("[data-open], [data-home]").forEach((el) => {
      const active = el.dataset.open ? el.dataset.open === this.current : this.current === null && !this.lostOpen;
      el.classList.toggle("is-active", active);
      if (active) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    navUnderline.set(document.querySelector<HTMLElement>(".links .is-active"));
    this.onPage(this.lostOpen ? "lost" : (this.current ?? "home"));
  }

  markup(): string {
    return `      <section class="panel panel-clients" data-panel="clients" aria-label="Clients">${buildClientsWaveMarkup()}</section>
      <section class="panel panel-lost" aria-label="Page not found"></section>
      <section class="panel panel-contact" data-panel="contact" aria-label="Contact">
        <div class="ct-item ct-mail"><p class="ct-label"><span>(No form)</span></p><p class="ct-big"><span class="ct-link" role="link" tabindex="0" data-href="mailto:${CONTACT.email}">${CONTACT.email}</span></p></div>
        <div class="ct-item ct-phone"><p class="ct-label"><span>(Direct line)</span></p><p class="ct-big"><span class="ct-link" role="link" tabindex="0" data-href="https://wa.me/${CONTACT.phone.replace(/\D/g, "")}" data-away>${CONTACT.phone}</span></p></div>
      </section>
      <section class="panel panel-about" data-panel="about" aria-label="About">
        <div class="about-view"><div class="about-page"><div class="about-cycle">
          <div class="about-hero"><div class="about-mark" role="img" aria-label="6G Studio">${buildAboutMarkMarkup()}</div></div>
          <div class="about-flow"></div>
        </div></div></div>
      </section>
      <div class="lightbox" role="dialog" aria-modal="true" aria-labelledby="lb-title">
        <i class="lb-surface" aria-hidden="true"></i>
        <div class="lb-box" tabindex="-1">
          <button class="lb-close" type="button" aria-label="Close"><i>${closeIconSvg()}</i></button>
          <button class="lb-step lb-previous" type="button" aria-label="Previous work"><i>${stepArrowSvg(true)}</i></button>
          <button class="lb-step lb-next" type="button" aria-label="Next work"><i>${stepArrowSvg(false)}</i></button>
          <div class="lb-scroll">
          <div class="lb-side">
            <h2 class="lb-title" id="lb-title"></h2>
            <p class="lb-text"></p>
            <dl class="lb-meta">
              <div class="lb-client"><dt><span>[Client]</span></dt><dd><span></span></dd></div>
              <div class="lb-category"><dt><span>[Category]</span></dt><dd><span></span></dd></div>
              <div class="lb-year"><dt><span>[Year]</span></dt><dd><span></span></dd></div>
            </dl>
            <div class="lb-logo" aria-hidden="true"></div>
          </div>
          <div class="lb-reel"></div>
          </div>
        </div>
      </div>`;
  }
}
