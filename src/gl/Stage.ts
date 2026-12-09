import * as THREE from "three";
import { AVATAR_TUNE, lookIndex, PAGE_DELAYS, REVEAL_DURATION_MS } from "../data/portfolio";
import { Avatar, AvatarTune } from "./Avatar";
import { Backdrop } from "./Backdrop";
import { EdgeLensEffect } from "./Effects";
import { FrontLogos } from "./FrontLogos";
import { HELIX_RADIUS, CARD_ANGLE_STEP, CARD_Y_STEP, clamp, damp, makeStudioEnv, PHONE_MEDIA } from "./utils";
import { Spiral, WorkVisualInput } from "./Spiral";
import { AvatarLayer, Trail } from "./Trail";
import { Tube } from "./Tube";

const BASE_SPEED = 0.5;
const ZERO_G_SPEED_RATIO = 0.65;
const BOOST_SCALE = 0.45;
const MAX_BOOST = 14 * BOOST_SCALE;
const HOVER_PACE = 0.2;
const PUSH_HOLD_S = 0.4;
const SPIN_STEP_SCALE = 0.03;
const CARRY_SCALE = 1.5;
const FLICK_SENS = 0.4;
const WHEEL_SENS = 0.00105;
const FLICK_DAMP = 3.2;
const WHEEL_FOLLOW = 6.32;
const FLOAT_RATE = 1.6;
const TURN_COUPLING = 0.085 / ((Math.PI / 4) * BASE_SPEED);
const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)");

const TUMBLE_RATE = 0.26;
const TUMBLE_ACCEL = 0.7;
const TUMBLE_STOP_RATE = 1.3;
const TUMBLE_AXIS = new THREE.Vector3(0.82, 0.22, 0.52).normalize();
const TWO_PI = Math.PI * 2;
const TUBE_NORMAL_STRENGTH = 0.12;
const TUBE_DARK_STRENGTH = 0.29;
const OTHER_SHARE_MULT = 1.6;
const GALLERY_HIDE_DUR = 0.42;
const GALLERY_SHOW_DUR = 0.6;
const MAX_PIXEL_BUDGET = 4200000;
const MIN_QUALITY = 0.6;
const FRAME_CAP = 1 / 24;
const SETTLE_HOLD = 1.5;
const PICK_INTERVAL = 0.05;
const AVATAR_BOX_PAD = 0.06;
const LINE_BLACK = new THREE.Color(0);
const LINE_PINK = new THREE.Color("#80152f");
const LINE_TEAL = new THREE.Color("#7fead0");
const POINTER_SWAY: [number, number] = [0.96, 0.576];
const AVATAR_HEIGHT = 5.2;

const stepAt = (strands: number) => CARD_ANGLE_STEP * (1 - strands * (1 - 1 / 4));
const nextTick = () => new Promise<void>((r) => setTimeout(r));

export interface ArcadeRunState {
  speed: number;
  aim: number;
}

export interface AvatarBoxMetrics {
  left: number;
  top: number;
  right: number;
  bottom: number;
  legs: number;
}

export type StudioTune = AvatarTune & { studio: number; keyAngle: number; key: number; ambient: number };

export class Stage {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  trail = new Trail();
  avatar = new Avatar();
  avatarScene = new THREE.Scene();
  layer: AvatarLayer;
  spiral: Spiral;
  tube = new Tube();
  paused = false;
  redraw = false;
  locked = false;
  onOpen: (workIdx: number) => void = () => {};
  onRendered: ((main: HTMLCanvasElement, front: HTMLCanvasElement | null, split: number) => void) | null = null;
  otherSize: [number, number] | null = null;
  otherOff = false;
  otherFrames = 0;
  onOther: ((canvas: HTMLCanvasElement, w: number, h: number) => void) | null = null;
  onOtherHim: ((canvas: HTMLCanvasElement, w: number, h: number) => void) | null = null;
  onHover: () => void = () => {};
  onCard: (workIdx: number) => void = () => {};
  scroll = 0;
  bendLeft = 0;
  bendSpin = 0;
  bendAcross = 0;
  bendAlong = 0;
  loose = 0;
  behind: THREE.CanvasTexture | null = null;
  behindSize = [0, 0];
  run: ArcadeRunState | null = null;
  runX = 0;
  runTilt = 0;
  runZoom = 0;
  speed = BASE_SPEED;
  boost = 0;
  whirl = 0;
  felt = 0;
  ownTime = 0;
  hoverPace = 1;
  pushed = 0;
  phone = matchMedia(PHONE_MEDIA);
  distance = 14;
  pointer = new THREE.Vector2();
  pointerSmooth = new THREE.Vector2();
  pointerInside = false;
  overCanvas = false;
  hovered = -1;
  held = -1;
  negative = new THREE.Vector3();
  negativeTo = new THREE.Vector3();
  hoveredWork = -1;
  ray = new THREE.Raycaster();
  touchY = 0;
  touchMoved = 0;
  touchAt = 0;
  touching = false;
  wanted = 0;
  wheeled = true;
  caught = false;
  onHim = false;
  holding: { x: number; y: number; at: number; moved: number } | null = null;
  floatNow = 0;
  turn = 0;
  groundReaders = document.querySelectorAll<HTMLElement>(".nav, .foot");
  cardsCube?: THREE.WebGLCubeRenderTarget;
  cardsCamera?: THREE.CubeCamera;
  toUs = new THREE.Vector3();
  cardsFace = -1;
  cardsDrawn = 0;
  frontCards?: THREE.CubeTexture;
  cardsCopied = 0;
  cardsOn = 1;
  copying = false;
  clearWas = new THREE.Color();
  groundPainted = -1;
  lastFrame = 0;
  flick = 0;
  dark = false;
  worldTime = 0;
  effects: EdgeLensEffect;
  frontEffects: EdgeLensEffect;
  onPink = false;
  page = "home";
  galleryHide = 0;
  began = false;
  covered = false;
  uploads: THREE.Texture[] = [];
  revealed = false;
  gridShown = 1;
  galleryTarget = 0;
  galleryWait = 0;
  flung = 0;
  spin = 0;
  spinTarget = 0;
  swirlAfterWait = false;
  dealing = false;
  shownWorks = "";
  backdrop = new Backdrop();
  frontLogos = new FrontLogos();
  inContact = false;
  contactInk?: THREE.CanvasTexture;
  contactInkSize = [0, 0];
  gridBlend = 0;
  pinkBlend = 0;
  front: THREE.WebGLRenderer;
  frontScene = new THREE.Scene();
  frontLayer: AvatarLayer;
  frontComposite = new THREE.Scene();
  frontAvatar: THREE.Group | null = null;
  keyLights: THREE.DirectionalLight[] = [];
  fillLights: THREE.HemisphereLight[] = [];
  frontSize = new THREE.Vector2();
  frontOpacity = "";
  gridLine = new THREE.Color();
  noPointer = new THREE.Vector2();
  quality = 1;
  frameTime = 1 / 60;
  settle = 4;
  at = new THREE.Vector3();
  picked = -1;
  pickIn = 0;
  pickable: THREE.Object3D[] = [];
  himBox = new THREE.Vector4(0, 0, 1, 1);
  inAbout = false;
  piecesMade?: Promise<void>;
  tumble = 0;
  tumbleSpeed = 0;
  tumbling = new THREE.Quaternion();
  himShown = new THREE.Vector4(0, 0, 1, 1);
  ground = new THREE.Color(-1, 0, 0);
  spanPoint = new THREE.Vector3();
  steering = false;

  get floating(): boolean {
    return this.dark;
  }

  constructor(canvas: HTMLCanvasElement, visuals: WorkVisualInput[], slots: number, frontCanvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0xffffff, 1);
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id);

    this.front = new THREE.WebGLRenderer({ canvas: frontCanvas, antialias: false, alpha: true });
    this.front.setClearColor(0, 0);
    this.front.toneMapping = THREE.NoToneMapping;

    for (const [r, scenes] of [
      [this.renderer, [this.avatarScene, this.scene]],
      [this.front, [this.frontScene]],
    ] as Array<[THREE.WebGLRenderer, THREE.Scene[]]>) {
      const env = r === this.front ? null : makeStudioEnv(r);
      for (const sc of scenes) {
        sc.environment = env;
        sc.environmentIntensity = 0.54;
        const key = new THREE.DirectionalLight(0xffffff, 1.5);
        key.position.set(-3, 6, 8);
        this.keyLights.push(key);
        const fill = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.67);
        this.fillLights.push(fill);
        sc.add(key, fill);
      }
    }

    this.spiral = new Spiral(visuals, slots);
    this.spiral.setLayout("helix", true);
    this.spiral.onLoaded = (tex) => this.uploads.push(tex);
    this.spiral.group.add(this.tube.mesh);
    this.avatarScene.add(this.avatar.group);

    this.layer = new AvatarLayer(this.renderer, this.avatarScene, this.trail);
    this.frontLayer = new AvatarLayer(this.front, this.frontScene, this.trail);
    this.frontComposite.add(this.frontLayer.mesh, this.frontLogos.group);
    this.frontComposite.environment = this.frontScene.environment;
    this.frontComposite.environmentIntensity = this.frontScene.environmentIntensity;
    {
      const key = new THREE.DirectionalLight(0xffffff, 1.5);
      key.position.set(-3, 6, 8);
      this.keyLights.push(key);
      const fill = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.67);
      this.fillLights.push(fill);
      this.frontComposite.add(key, fill);
    }

    this.tube.mesh.renderOrder = -1;
    this.scene.add(this.backdrop.mesh, this.spiral.group, this.layer.mesh);
    this.effects = new EdgeLensEffect(this.renderer, this.scene, this.camera, 4);
    this.frontEffects = new EdgeLensEffect(this.front, this.frontComposite, this.camera, 0);

    this.resize();
    addEventListener("resize", () => {
      this.quality = 1;
      this.settle = 2;
      this.resize();
      this.redraw = true;
    });
    this.bindInput(canvas);
    this.renderer.setAnimationLoop((time) => this.tick(time));
  }

  setWorld(world: "normal" | "dark"): void {
    this.dark = world === "dark";
    this.updateTrail();
    this.updateBackground(true);
    this.paintGround();
    this.updateNegative(true);
    this.settle = Math.max(this.settle, SETTLE_HOLD);
  }

  updateNegative(instant: boolean): void {
    if (!matchMedia("(hover: none)").matches) return;
    if (this.dark) {
      if (this.onPink) this.negativeTo.set(1, 41 / 255, 94 / 255);
      else this.negativeTo.set(1, 1, 1);
    } else {
      this.negativeTo.set(0, 0, 0);
    }
    if (instant) this.showNegative(this.negativeTo);
  }

  paintGround(): void {
    const hex = this.backdrop.shown.getHex(THREE.SRGBColorSpace);
    if (hex === this.groundPainted) return;
    this.groundPainted = hex;
    const r = hex >> 16;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    const half = (c: number) => Math.floor(c / 2);
    for (const el of this.groundReaders) {
      el.style.setProperty("--ground", `rgb(${r} ${g} ${b})`);
      el.style.setProperty("--ground-grey", `rgb(${half(r)} ${half(g)} ${half(b)})`);
    }
  }

  showNegative(vec: THREE.Vector3): void {
    this.negative.copy(vec);
    this.effects.setNegative(vec);
    this.frontEffects.setNegative(vec);
    this.ground.setRGB(-1, 0, 0);
  }

  restart(): void {
    this.scroll = this.wanted = this.flick = this.turn = 0;
  }

  setAbout(active: boolean): void {
    this.avatar.setLook(active ? lookIndex("glass") : 0);
    this.inAbout = active;
    this.avatar.stopShatter();
    if (active) this.avatar.mend();
  }

  setContact(active: boolean, instant = false): void {
    this.frontLogos.show(active, instant);
    this.inContact = active;
  }

  setContactInk(canvas: HTMLCanvasElement): void {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.contactInk = tex;
    this.frontLogos.setBehind(tex);
  }

  contactInkChanged(): void {
    const tex = this.contactInk;
    if (!tex) return;
    const { width, height } = tex.image as HTMLCanvasElement;
    if (width !== this.contactInkSize[0] || height !== this.contactInkSize[1]) {
      tex.dispose();
      this.contactInkSize = [width, height];
    }
    tex.needsUpdate = true;
  }

  setRun(run: ArcadeRunState | null): void {
    this.run = run;
  }

  avatarBox(): AvatarBoxMetrics | null {
    const mesh = this.avatar.mesh;
    if (!mesh) return null;
    mesh.updateWorldMatrix(true, false);
    const pts = this.avatar.outline;
    const v = this.spanPoint;
    const projected: number[] = [];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < pts.length; i += 9) {
      v.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(mesh.matrixWorld).project(this.camera);
      const x = (v.x * 0.5 + 0.5) * innerWidth;
      const y = (0.5 - v.y * 0.5) * innerHeight;
      projected.push(x, y);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    let legsLeft = Infinity;
    let legsRight = -Infinity;
    const midY = (minY + maxY) / 2;
    for (let i = 0; i < projected.length; i += 2) {
      if (projected[i + 1] >= midY) {
        legsLeft = Math.min(legsLeft, projected[i]);
        legsRight = Math.max(legsRight, projected[i]);
      }
    }
    return { left: minX, top: minY, right: maxX, bottom: maxY, legs: (legsLeft + legsRight) / 2 };
  }

  avatarRows(stepY: number, leftOut: Float32Array, rightOut: Float32Array): boolean {
    const mesh = this.avatar.mesh;
    if (!mesh || !this.tumble) return false;
    leftOut.fill(Infinity);
    rightOut.fill(-Infinity);
    mesh.updateWorldMatrix(true, false);
    const pts = this.avatar.outline;
    const v = this.spanPoint;
    for (let i = 0; i < pts.length; i += 9) {
      v.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(mesh.matrixWorld).project(this.camera);
      const row = Math.floor(((0.5 - v.y * 0.5) * innerHeight) / stepY);
      if (row < 0 || row >= leftOut.length) continue;
      const x = (v.x * 0.5 + 0.5) * innerWidth;
      if (x < leftOut[row]) leftOut[row] = x;
      if (x > rightOut[row]) rightOut[row] = x;
    }
    return true;
  }

  setPresent(present: boolean): void {
    this.avatar.setPresent(present);
  }

  knock(): number {
    return this.knockable ? this.avatar.knock(!this.floating) : 0;
  }

  get breakPace(): number {
    return this.avatar.breakPace(!this.floating);
  }

  get knockable(): boolean {
    return this.inAbout && this.avatar.settled && this.avatar.whole;
  }

  preparePieces(): Promise<void> {
    return (this.piecesMade ??= this.makePieces().catch((err) => console.error("pieces", err)));
  }

  async makePieces(): Promise<void> {
    const frontMesh = this.frontAvatar?.getObjectByProperty("isMesh", true) as THREE.Mesh | undefined;
    if (!frontMesh) return;
    const pieces = await this.avatar.makePieces();
    frontMesh.parent!.add(pieces);
    pieces.position.copy(frontMesh.position);
    pieces.quaternion.copy(frontMesh.quaternion);
    pieces.scale.copy(frontMesh.scale);
    pieces.visible = true;
    const compile = this.front.compileAsync(this.frontScene, this.camera);
    pieces.visible = false;
    await compile;
    pieces.visible = true;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    pieces.visible = false;
    this.avatar.piecesReady = true;
  }

  setBehind(canvas: HTMLCanvasElement): void {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.behind = tex;
    this.avatar.setBehind(tex);
  }

  behindChanged(): void {
    const tex = this.behind;
    if (!tex) return;
    const { width, height } = tex.image as HTMLCanvasElement;
    if (width !== this.behindSize[0] || height !== this.behindSize[1]) {
      tex.dispose();
      this.behindSize = [width, height];
    }
    tex.needsUpdate = true;
  }

  setPage(page: string): void {
    const target = page === "home" ? 0 : 1;
    if (target !== this.galleryTarget) {
      this.boost = clamp(this.boost + (target ? 9 : 5), -MAX_BOOST, MAX_BOOST);
      this.flung = target ? 12 : 9;
    }
    if (target !== this.galleryTarget && !target && document.body.classList.contains("by-page")) {
      this.galleryWait = PAGE_DELAYS(0);
    }
    if (page !== this.page) this.settle = Math.max(this.settle, SETTLE_HOLD);
    this.galleryTarget = target;
    this.page = page;
    this.onPink = page === "clients";
    this.updateNegative(false);
    this.updateTrail();
    this.updateBackground();
  }

  setWorks(works: number[], instant = false): void {
    const key = works.join();
    if (key === this.shownWorks) return;
    this.shownWorks = key;
    this.spiral.assign(works);
    if (!instant) {
      this.spinTarget = 26;
      this.dealing = true;
    }
  }

  renderCards(visible: boolean): void {
    const active = visible && this.galleryHide === 0 && !this.run;
    const passive = !active && this.reflecting && this.revealed && !this.uploads.length;
    const init = this.cardsDrawn < 6 && this.galleryHide < 1 && this.revealed && !this.uploads.length;
    const needBoth = active || passive;
    if (!needBoth && !init) return;

    if (!this.cardsCube) {
      this.cardsCube = new THREE.WebGLCubeRenderTarget(this.phone.matches ? 64 : 128, {
        type: THREE.HalfFloatType,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
      });
      this.cardsCamera = new THREE.CubeCamera(0.1, 100, this.cardsCube);
      this.cardsCamera.coordinateSystem = this.renderer.coordinateSystem;
      this.cardsCamera.updateCoordinateSystem();
    }

    const cubeCam = this.cardsCamera!;
    this.avatar.group.getWorldPosition(cubeCam.position);
    cubeCam.updateMatrixWorld(true);

    const face = (this.cardsFace = (this.cardsFace + 1) % 6);
    const usFace = needBoth && this.cardsDrawn >= 6 ? this.sideToUs(cubeCam.position) : face;
    const renderer = this.renderer;
    const hidden = [this.layer.mesh, this.backdrop.mesh, this.tube.mesh];
    const prevVis = hidden.map((m) => m.visible);
    for (const m of hidden) m.visible = false;

    if (!active) {
      this.spiral.update(this.scroll, 0, this.held, this.distance, 0, this.backdrop.color, this.worldTime);
    }

    renderer.getClearColor(this.clearWas);
    const prevAlpha = renderer.getClearAlpha();
    renderer.setClearColor(0, 0);

    for (const f of usFace === face ? [face] : [face, usFace]) {
      renderer.setRenderTarget(this.cardsCube, f);
      renderer.render(this.scene, cubeCam.children[f] as THREE.Camera);
    }

    renderer.setRenderTarget(null);
    renderer.setClearColor(this.clearWas, prevAlpha);
    if (!active) {
      this.spiral.update(this.scroll, 0, this.held, this.distance, this.galleryHide, this.backdrop.color, this.worldTime);
    }
    hidden.forEach((m, i) => (m.visible = prevVis[i]));
    this.cardsDrawn++;
  }

  sideToUs(pos: THREE.Vector3): number {
    const d = this.toUs.subVectors(this.camera.position, pos);
    const [ax, ay, az] = [Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)];
    return ax >= ay && ax >= az ? (d.x > 0 ? 0 : 1) : ay >= az ? (d.y > 0 ? 2 : 3) : d.z > 0 ? 4 : 5;
  }

  get reflecting(): boolean {
    return this.page === "home" && !this.run;
  }

  copyCards(): void {
    const rt = this.cardsCube;
    if (!rt || this.copying || this.cardsDrawn < 6 || this.cardsCopied === this.cardsDrawn || (this.galleryHide === 0 && !this.run) || !this.reflecting) {
      return;
    }
    const drawId = this.cardsDrawn;
    const w = rt.width;
    this.copying = true;
    const reads = [0, 1, 2, 3, 4, 5].map((face) =>
      this.renderer.readRenderTargetPixelsAsync(rt, 0, 0, w, w, new Uint16Array(w * w * 4), face),
    );
    Promise.all(reads)
      .then((faces) => {
        if (!this.frontCards) {
          this.frontCards = new THREE.CubeTexture(
            faces.map(() => new THREE.DataTexture(null, w, w, THREE.RGBAFormat, THREE.HalfFloatType)),
          );
          this.frontCards.format = THREE.RGBAFormat;
          this.frontCards.type = THREE.HalfFloatType;
          this.frontCards.minFilter = THREE.LinearMipmapLinearFilter;
          this.frontCards.magFilter = THREE.LinearFilter;
          this.frontCards.generateMipmaps = true;
        }
        (this.frontCards.image as THREE.DataTexture[]).forEach((tex, i) => {
          (tex.image as { data: unknown }).data = faces[i];
        });
        this.frontCards.needsUpdate = true;
      })
      .catch(() => {})
      .finally(() => {
        this.cardsCopied = drawId;
        this.copying = false;
      });
  }

  cardsIn(main: boolean): void {
    const tex = main ? (this.cardsDrawn >= 6 ? this.cardsCube?.texture : undefined) : this.frontCards;
    this.avatar.setCards(tex ?? null, this.cardsOn);
  }

  reveal(): void {
    this.revealed = true;
    this.covered = false;
    this.avatar.show();
    if (this.page === "home") {
      this.galleryHide = 1;
      this.galleryWait = 0.7;
      this.swirlAfterWait = true;
    } else {
      this.spinTarget = 26;
    }
    setTimeout(() => this.spiral.prefetch(), 3000);
  }

  updateTrail(): void {
    this.trail.setNegative(this.dark && this.onPink);
  }

  updateBackground(instant = false): void {
    const pink = this.onPink && !this.dark;
    this.backdrop.set(new THREE.Color(pink ? "#ff295e" : "#ffffff"), instant);
  }

  updateClients(dt: number): void {
    const flatten = this.page === "text" && !this.inAbout && !this.inContact;
    if (!this.galleryWait) {
      this.gridBlend = damp(this.gridBlend, +!!flatten, this.page === "home" ? 3 : 5, dt);
    }
    if (this.page === "clients") {
      this.gridShown = Math.max(0, this.gridShown - dt / 0.6);
    } else if (!this.galleryWait) {
      this.gridShown = Math.min(1, this.gridShown + dt / 0.9);
    }
    this.pinkBlend = damp(this.pinkBlend, +(this.page === "clients"), 5, dt);

    const b = this.gridBlend;
    this.spiral.group.rotation.set(this.spiral.tilt.x * (1 - b), 0, this.spiral.tilt.y * (1 - b));
    const radius = Math.max(22, this.distance + 6);
    const pinkColor = this.dark ? LINE_TEAL : LINE_PINK;
    const color = this.gridLine.copy(LINE_BLACK).lerp(pinkColor, this.pinkBlend);
    const strength = this.dark ? TUBE_DARK_STRENGTH : TUBE_NORMAL_STRENGTH;
    this.tube.update(this.scroll, Math.max(this.gridShown, b), THREE.MathUtils.lerp(32, radius, b), color, strength, this.runZoom);
  }

  steerEntrance(): void {
    const ent = this.avatar.entrance;
    const mesh = this.avatar.mesh;
    if (!ent || !mesh) {
      if (this.steering) this.trail.steer(null);
      this.steering = false;
      return;
    }
    mesh.updateWorldMatrix(true, false);
    const pts = this.avatar.outline;
    const v = this.spanPoint;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const step = 3 * Math.max(1, Math.round(pts.length / 3 / 300));
    for (let i = 0; i < pts.length; i += step) {
      v.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(mesh.matrixWorld).project(this.camera);
      const sx = (v.x * 0.5 + 0.5) * innerWidth;
      const sy = (0.5 - v.y * 0.5) * innerHeight;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }
    this.trail.steer([minX, maxX], minY + (maxY - minY) * ent.front, ent.fresh);
    this.steering = true;
  }

  begin(): void {
    this.lightFront();
    this.began = true;
  }

  lightFront(): void {
    if (this.frontScene.environment) return;
    const env = makeStudioEnv(this.front);
    this.frontScene.environment = env;
    this.frontComposite.environment = env;
  }

  async loadAvatar(imageUrl: string, onPrewarmed: () => Promise<void>): Promise<void> {
    await this.avatar.load(imageUrl);
    this.frontAvatar = this.avatar.cloneForFront();
    this.frontScene.add(this.frontAvatar);

    await this.spiral.dealt();
    await onPrewarmed();
    this.lightFront();
    await nextTick();
    this.began = true;

    await this.spiral.upload(this.renderer);
    await nextTick();
    await this.renderer.compileAsync(this.scene, this.camera);
    await nextTick();
    this.tick();
    await nextTick();
    this.effects.render(false);
    await nextTick();

    this.avatar.syncFront(this.frontAvatar);
    await this.front.compileAsync(this.frontScene, this.camera);
    await nextTick();
    this.frontLayer.render(this.camera, this.frontAvatar.getWorldPosition(this.at), this.himBox, this.himShown);
    this.frontEffects.render(false);
    await nextTick();
    this.frontLogos.build();
    await nextTick();

    this.front.domElement.style.opacity = "0.01";
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    this.front.domElement.style.opacity = this.frontOpacity;
    this.covered = !this.revealed;
  }

  push(val: number): void {
    if (this.locked) return;
    this.boost = clamp(this.boost + val * BOOST_SCALE, -MAX_BOOST, MAX_BOOST);
    this.pushed = PUSH_HOLD_S;
  }

  get cardLength(): number {
    return (
      (Math.hypot(CARD_Y_STEP, HELIX_RADIUS * stepAt(1)) * innerHeight) /
      (2 * Math.tan(THREE.MathUtils.degToRad(15)) * (this.distance - HELIX_RADIUS))
    );
  }

  carry(px: number): void {
    if (this.locked) return;
    this.wanted += (px * CARRY_SCALE) / this.cardLength;
    this.pushed = PUSH_HOLD_S;
  }

  get directNow(): boolean {
    return !this.run;
  }

  resize(): void {
    const w = innerWidth;
    const h = innerHeight;
    const aspect = w / h;
    const maxDpr = Math.min(devicePixelRatio, w < 760 ? 1.75 : 2);
    const dpr = Math.max(Math.min(maxDpr, Math.max(1, Math.sqrt(MAX_PIXEL_BUDGET / (w * h)))) * this.quality, maxDpr * MIN_QUALITY);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.front.setPixelRatio(dpr);
    this.front.setSize(w, h, false);
    this.tube.setScreen(dpr, this.phone.matches);
    this.effects.setSize(h);
    this.frontEffects.setSize(h);
    this.ground.setRGB(-1, 0, 0);

    const db = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.trail.setViewport(db.x, db.y);
    this.avatar.setScreen(db.x, db.y);
    this.layer.setSize(db.x, db.y);
    this.frontLayer.setSize(db.x, db.y);

    this.camera.aspect = aspect;
    const tan = Math.tan(THREE.MathUtils.degToRad(15));
    const distV = AVATAR_HEIGHT / 0.68 / (2 * tan);
    const distH = (AVATAR_HEIGHT * 1.05) / aspect / (2 * tan);
    this.distance = Math.max(distV, distH);
    this.camera.updateProjectionMatrix();
    this.spiral.setView(this.distance, tan, POINTER_SWAY[1]);
  }

  bendInput(delta: number, alongSens = 0.005, spinSens = 0.004): void {
    this.bendLeft -= delta * alongSens;
    this.bendSpin = clamp(this.bendSpin + delta * spinSens, -2, 2);
  }

  followBend(dt: number): void {
    const t = dt * 60;
    if (t <= 0) return;
    const along = this.bendLeft * (1 - 0.9 ** t);
    this.bendLeft -= along;
    this.bendSpin *= 0.92 ** t;
    this.bendAcross += (clamp(this.bendSpin * 0.1, -0.25, 0.25) - this.bendAcross) * (1 - 0.92 ** t);
    this.bendAlong += (clamp((along / t) * 8, -0.15, 0.15) - this.bendAlong) * (1 - 0.88 ** t);
    this.spiral.setBend(this.bendAcross, this.bendAlong);
    this.tube.setBend(this.bendAcross, this.bendAlong);
  }

  bindInput(canvas: HTMLCanvasElement): void {
    addEventListener(
      "wheel",
      (ev) => {
        const dy = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY;
        this.wheeled = true;
        this.bendInput(dy);
        if (this.directNow) this.carry((dy * WHEEL_SENS * innerHeight) / CARRY_SCALE);
        this.push(clamp(dy, -120, 120) * 0.012);
        this.frontLogos.nudge(dy);
      },
      { passive: true },
    );

    addEventListener("pointermove", (ev) => {
      this.pointerInside = true;
      this.overCanvas = ev.target === canvas;
      this.pointer.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
    });
    document.addEventListener("pointerleave", () => (this.pointerInside = false));

    canvas.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "mouse" && ev.button === 0) {
        this.pointer.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
        if (this.himUnder()) {
          this.holding = { x: ev.clientX, y: ev.clientY, at: performance.now(), moved: 0 };
          this.avatar.grab();
          document.body.classList.add("grabbing");
        }
      }
    });

    addEventListener("pointermove", (ev) => {
      const h = this.holding;
      if (!h) return;
      const now = performance.now();
      const dx = ev.clientX - h.x;
      const dy = ev.clientY - h.y;
      this.avatar.drag(dx, dy, (now - h.at) / 1000);
      Object.assign(h, { x: ev.clientX, y: ev.clientY, at: now, moved: h.moved + Math.abs(dx) + Math.abs(dy) });
    });

    const releaseGrab = () => {
      const h = this.holding;
      if (!h) return;
      this.holding = null;
      if (performance.now() - h.at > 80) this.avatar.grab();
      this.avatar.release();
      document.body.classList.remove("grabbing");
      if (h.moved <= 5) return;
      const cancelClick = (ev: MouseEvent) => {
        ev.stopImmediatePropagation();
        ev.preventDefault();
      };
      addEventListener("click", cancelClick, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", cancelClick, { capture: true }), 0);
    };
    addEventListener("pointerup", releaseGrab);
    addEventListener("pointercancel", releaseGrab);

    canvas.addEventListener("pointerdown", (ev) => {
      this.caught = false;
      if (ev.pointerType === "mouse" && this.directNow && Math.abs(this.wanted) * this.cardLength > 2) {
        this.caught = true;
        this.wanted = 0;
      }
    });

    canvas.addEventListener("click", () => {
      if (!this.locked && !this.caught && this.hoveredWork >= 0) this.onOpen(this.hoveredWork);
    });

    canvas.addEventListener(
      "touchstart",
      (ev) => {
        this.touchY = ev.touches[0].clientY;
        this.touchMoved = 0;
        this.touching = true;
        this.wheeled = false;
        this.flick = 0;
        this.touchAt = performance.now();
      },
      { passive: true },
    );

    canvas.addEventListener(
      "touchmove",
      (ev) => {
        const y = ev.touches[0].clientY;
        const dy = this.touchY - y;
        this.bendInput(dy, 0.008, 0.007);
        if (this.directNow) {
          const now = performance.now();
          this.carry(dy * FLICK_SENS);
          this.flick = ((dy * FLICK_SENS * CARRY_SCALE) / this.cardLength / Math.max(1, now - this.touchAt)) * 1000;
          this.touchAt = now;
        }
        this.push(dy * 0.05);
        this.frontLogos.nudge(dy);
        this.touchMoved += Math.abs(dy);
        this.touchY = y;
      },
      { passive: true },
    );

    canvas.addEventListener("touchcancel", () => (this.touching = false), { passive: true });
    canvas.addEventListener("touchend", (ev) => {
      this.touching = false;
      if (performance.now() - this.touchAt > 80) this.flick = 0;
      if (this.locked || this.touchMoved > 8) return;
      const touch = ev.changedTouches[0];
      this.pointer.set((touch.clientX / innerWidth) * 2 - 1, -(touch.clientY / innerHeight) * 2 + 1);
      const picked = this.pick();
      if (picked >= 0) this.onOpen(this.spiral.cards[picked].work);
      ev.preventDefault();
    });

    addEventListener("keydown", (ev) => {
      const dir = ev.key === "ArrowDown" || ev.key === " " ? 1 : ev.key === "ArrowUp" ? -1 : 0;
      if (!dir) return;
      this.wheeled = true;
      this.bendInput(dir * 120);
      if (this.directNow) this.carry((dir * this.cardLength) / CARRY_SCALE);
      this.push(3 * dir);
      this.frontLogos.nudge(dir * 120);
    });
  }

  himUnder(): boolean {
    if (this.locked || this.run || !this.avatar.settled) return false;
    this.ray.setFromCamera(this.pointer, this.camera);
    const dist = this.avatar.hit(this.ray.ray);
    if (dist === Infinity) return false;
    if (this.galleryHide > 0.3) return true;
    this.pickable.length = 0;
    for (const m of this.spiral.meshes) {
      if (m.visible) this.pickable.push(m);
    }
    const hit = this.ray.intersectObjects(this.pickable, false)[0];
    return !hit || hit.distance > dist;
  }

  pick(): number {
    if (this.galleryHide > 0.3 || this.spin > 3) return -1;
    this.ray.setFromCamera(this.pointer, this.camera);
    this.pickable.length = 0;
    for (const m of this.spiral.meshes) {
      if (m.visible) this.pickable.push(m);
    }
    const hit = this.ray.intersectObjects(this.pickable, false)[0];
    if (!hit || this.avatar.hit(this.ray.ray) < hit.distance) return -1;
    return hit.object.userData.card as number;
  }

  measureHim(): void {
    const mesh = this.avatar.mesh;
    if (!mesh) return;
    mesh.updateWorldMatrix(true, false);
    this.camera.updateMatrixWorld();
    const { min, max } = mesh.geometry.boundingBox!;
    const pad = (max.y - min.y) * (AVATAR_BOX_PAD + this.avatar.reach);
    const p = this.spanPoint;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      p.set(i & 1 ? max.x + pad : min.x - pad, i & 2 ? max.y + pad : min.y - pad, i & 4 ? max.z + pad : min.z - pad);
      p.applyMatrix4(mesh.matrixWorld).project(this.camera);
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    const toUv = (v: number) => clamp(v * 0.5 + 0.5, 0, 1);
    this.himBox.set(toUv(minX), toUv(minY), toUv(maxX), toUv(maxY));
    this.trail.setNear(this.himBox);
    const warp = this.trail.reach * 0.5 * 0.6;
    this.himShown.set(
      clamp(this.himBox.x - warp, 0, 1),
      clamp(this.himBox.y - warp, 0, 1),
      clamp(this.himBox.z + warp, 0, 1),
      clamp(this.himBox.w + warp, 0, 1),
    );
  }

  tick(now = performance.now()): void {
    const dt = Math.max(0, now - this.lastFrame) / 1000;
    this.lastFrame = now;
    const step = Math.min(dt, 1 / 20);
    if (this.paused && !this.redraw) return;
    this.redraw = false;

    this.adapt(dt);

    const zeroG = this.floating && !this.run;
    const direct = this.directNow;
    if (!direct) this.wanted = this.flick = 0;
    if (this.flick && !this.touching) {
      this.wanted += this.flick * step;
      this.flick *= Math.exp(-FLICK_DAMP * step);
      if (Math.abs(this.flick) < 0.05) this.flick = 0;
    }

    const wantedStep = this.wanted * (1 - Math.exp(-(this.wheeled ? WHEEL_FOLLOW : 18) * step));
    this.wanted -= wantedStep;
    this.boost = damp(this.boost, 0, 1.4, step);
    this.whirl = damp(this.whirl, 0, zeroG ? 0.45 : 1.4, step);

    const targetBase = this.run
      ? BASE_SPEED + this.run.speed
      : REDUCED_MOTION.matches
        ? 0
        : zeroG
          ? BASE_SPEED / ZERO_G_SPEED_RATIO
          : BASE_SPEED;
    const goalSpeed =
      (direct && (this.pushed > 0 || this.touching) ? 0 : this.held >= 0 && !zeroG ? targetBase * HOVER_PACE : targetBase) +
      (direct ? 0 : this.boost) +
      this.whirl;

    this.speed = damp(this.speed, goalSpeed, 5, step);
    this.spin = damp(this.spin, this.spinTarget, this.spinTarget > this.spin ? 12 : 2.4, step);
    if (this.spinTarget && this.spin > 26 * 0.85) this.spinTarget = 0;

    const paceMult = zeroG ? ZERO_G_SPEED_RATIO : 1;
    if (this.dealing && !this.spinTarget && this.spin < 0.5) this.dealing = false;
    this.pushed = Math.max(0, this.pushed - step);
    this.hoverPace = damp(this.hoverPace, zeroG && this.held >= 0 && !this.pushed ? HOVER_PACE : 1, 5, step);
    if (!this.galleryWait) this.flung = damp(this.flung, 0, 3, step);

    const deltaScroll =
      (this.speed + this.spin * (this.dealing ? SPIN_STEP_SCALE : 1)) * step * paceMult * this.hoverPace +
      wantedStep +
      (direct ? this.flung * step : 0);
    const clampDrift = clamp(deltaScroll, 0, targetBase * step * paceMult * this.hoverPace);
    this.scroll += deltaScroll;
    this.turn += deltaScroll - clampDrift * (1 - TURN_COUPLING);
    this.floatNow = damp(this.floatNow, +!!this.floating, FLOAT_RATE, step);
    this.followBend(step);
    this.spiral.float = this.floatNow;
    this.spiral.turn = this.turn;
    this.worldTime += step * paceMult * this.hoverPace;

    this.pointerSmooth.lerp(this.pointerInside ? this.pointer : this.noPointer, 1 - Math.exp(-3 * step));
    const ps = this.pointerSmooth;
    this.camera.position.set(ps.x * POINTER_SWAY[0], ps.y * POINTER_SWAY[1], this.distance);
    this.camera.lookAt(0, 0, 0);

    this.pickIn -= dt;
    if (this.pickIn <= 0) {
      this.pickIn = PICK_INTERVAL;
      this.picked = !this.locked && !this.holding && this.pointerInside && this.overCanvas ? this.pick() : -1;
      const canGrab = this.picked < 0 && this.pointerInside && this.overCanvas && this.himUnder();
      if (canGrab !== this.onHim) {
        this.onHim = canGrab;
        document.body.classList.toggle("can-grab", canGrab);
      }
    }

    const picked = this.picked;
    if (picked !== this.hovered) {
      this.hovered = picked;
      this.hoveredWork = picked >= 0 ? this.spiral.cards[picked].work : -1;
      document.body.style.cursor = picked >= 0 ? "pointer" : "";
      if (picked >= 0) this.onHover();
      this.onCard(this.hoveredWork);
    }
    if (!this.locked) this.held = this.hovered;

    const fadeStep = step / (this.galleryTarget ? GALLERY_HIDE_DUR : GALLERY_SHOW_DUR);
    this.galleryWait = Math.max(0, this.galleryWait - step);
    if (this.swirlAfterWait && !this.galleryWait) {
      this.swirlAfterWait = false;
      this.spinTarget = 26;
    }
    if (this.galleryTarget) this.galleryHide = Math.min(1, this.galleryHide + fadeStep);
    else if (!this.galleryWait) this.galleryHide = Math.max(0, this.galleryHide - fadeStep);

    if (!this.negative.equals(this.negativeTo)) {
      const c = this.negative;
      const t = this.negativeTo;
      const next = new THREE.Vector3(damp(c.x, t.x, 6, step), damp(c.y, t.y, 6, step), damp(c.z, t.z, 6, step));
      this.showNegative(next.distanceTo(t) < 0.004 ? t : next);
    }

    this.backdrop.update(step);
    this.paintGround();
    this.avatar.setGround(this.backdrop.shown);
    this.frontLogos.setGround(this.backdrop.shown);

    const slowBob = !this.run && !this.phone.matches;
    const ownRate = slowBob ? 0.65 : 1;
    this.ownTime += step * ownRate;
    this.felt = damp(this.felt, this.boost, 5, step);
    this.loose = damp(this.loose, +!!slowBob, 2.5, step);

    const drawMainCards = !this.galleryHide && !this.galleryTarget;
    const drawFrontAvatar = this.galleryHide > 0 && !!this.frontAvatar && !!this.avatar.mesh && !this.avatar.away;
    if (!this.onOther || !this.otherSize || !this.began || this.covered) {
      this.otherFrames = 0;
    } else if (drawFrontAvatar) {
      this.drawOtherHim(this.otherSize);
    } else if (drawMainCards) {
      if (this.quality === 1 && this.frameTime > 0.01818181818181818) this.otherOff = true;
      if ((this.quality === 1 && !this.otherOff) || this.otherFrames % 2 === 0) {
        this.drawOther(this.otherSize);
      }
      this.otherFrames++;
    }

    this.spiral.update(this.scroll, step, this.held, this.distance, this.galleryHide, this.backdrop.color, this.worldTime);
    this.avatar.weightless = this.floating && !this.run;
    this.avatar.update(this.ownTime, step * ownRate, this.run ? this.speed - BASE_SPEED : this.felt, ps);
    this.avatar.updateLook(step);

    this.runZoom = damp(this.runZoom, +!!this.run, 3, step);
    const fov = 30 + 16 * this.runZoom;
    if (Math.abs(this.camera.fov - fov) > 0.001) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }

    const halfRunW = this.distance * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * this.camera.aspect;
    const prevX = this.runX;
    this.runX = damp(this.runX, this.run ? clamp(this.run.aim, -1, 1) * halfRunW * 0.8 : 0, 9, step);
    this.runTilt = damp(this.runTilt, clamp(((this.runX - prevX) / Math.max(step, 0.001)) * -0.06, -0.5, 0.5), 8, step);
    this.avatar.group.position.x = this.runX;
    this.avatar.group.rotation.z += this.runTilt;

    if (this.loose > 0.001) {
      const g = this.avatar.group;
      g.position.y += Math.sin(this.ownTime * 0.5) * 0.35 * this.loose;
      g.rotation.x += Math.cos(this.ownTime * 0.21) * 0.1 * this.loose;
      g.rotation.z += Math.sin(this.ownTime * 0.27) * 0.12 * this.loose;
    }

    this.turnHim(step);

    const split = THREE.MathUtils.smoothstep(this.galleryHide, 0, 0.8);
    const away = this.avatar.away;
    const drawFront = split > 0.001 && !away && !!this.frontAvatar && !!this.avatar.mesh;
    const drawMain = split < 0.999 && !away;
    this.steerEntrance();
    if (drawFront || drawMain) this.trail.update(step);
    this.measureHim();
    this.updateClients(step);

    if (!this.began || this.covered) return;
    if (this.revealed) {
      const tex = this.uploads.shift();
      if (tex) this.renderer.initTexture(tex);
    }

    this.avatar.pose();
    this.cardsOn = damp(this.cardsOn, +!!this.reflecting, 4, step);
    this.renderCards(drawMain);
    this.copyCards();
    this.frontLogos.update(step, this.camera, this.floating && !this.run);
    this.renderFront(split, drawFront, drawMain);

    this.layer.mesh.visible = drawMain;
    this.cardsIn(true);
    if (drawMain) {
      this.layer.render(this.camera, this.avatar.group.getWorldPosition(this.at), this.himBox, this.himShown);
    }

    const needMSAA = drawMain || this.galleryHide < 1;
    const shownGround = this.backdrop.shown;
    if (needMSAA || this.tube.mesh.visible || !this.ground.equals(shownGround) || this.onRendered) {
      this.effects.render(needMSAA);
      this.ground.copy(shownGround);
    }
    this.onRendered?.(this.renderer.domElement, drawFront ? this.front.domElement : null, split);
  }

  get otherGridShare(): number {
    return this.dark ? 1 : (TUBE_DARK_STRENGTH / TUBE_NORMAL_STRENGTH) * OTHER_SHARE_MULT;
  }

  drawOther([w, h]: [number, number]): void {
    const renderer = this.renderer;
    this.spiral.poseAs(+!this.dark);
    const targetTumble = this.dark ? 0 : this.worldTime * TUMBLE_RATE;
    this.avatar.group.quaternion.premultiply(this.tumbling.setFromAxisAngle(TUMBLE_AXIS, targetTumble - this.tumble));
    this.layer.mesh.visible = false;
    this.cardsIn(true);

    const u = this.tube.mesh.material.uniforms;
    const [alpha, line] = [u.uAlpha.value, u.uLine.value];
    u.uAlpha.value = alpha * this.otherGridShare;
    u.uLine.value = (line * w) / renderer.domElement.width;

    this.effects.small(w, h, () => {
      renderer.render(this.scene, this.camera);
      renderer.autoClear = false;
      renderer.render(this.avatarScene, this.camera);
      renderer.autoClear = true;
    });

    u.uAlpha.value = alpha;
    u.uLine.value = line;
    this.onOther?.(renderer.domElement, w, h);
  }

  drawOtherHim([w, h]: [number, number]): void {
    const targetTumble = this.dark ? 0 : this.worldTime * TUMBLE_RATE;
    this.avatar.group.quaternion.premultiply(this.tumbling.setFromAxisAngle(TUMBLE_AXIS, targetTumble - this.tumble));
    const frontAvatar = this.frontAvatar!;
    this.avatar.pose();
    this.avatar.syncFront(frontAvatar);
    frontAvatar.visible = true;
    this.cardsIn(false);
    this.avatar.setScreen(w, h);

    this.frontEffects.small(w, h, () => {
      if (this.frontLogos.group.visible) {
        this.frontLayer.mesh.visible = false;
        this.front.render(this.frontComposite, this.camera);
        this.frontLayer.mesh.visible = true;
        this.front.autoClear = false;
      }
      this.front.render(this.frontScene, this.camera);
      this.front.autoClear = true;
    });

    this.front.getDrawingBufferSize(this.frontSize);
    this.avatar.setScreen(this.frontSize.x, this.frontSize.y);
    this.onOtherHim?.(this.front.domElement, w, h);
    this.front.clear();
  }

  tuneHim(cfg: StudioTune): void {
    for (const sc of [this.avatarScene, this.scene, this.frontScene, this.frontComposite]) {
      sc.environmentIntensity = cfg.studio;
    }
    const ang = THREE.MathUtils.degToRad(cfg.keyAngle);
    for (const k of this.keyLights) {
      k.intensity = cfg.key;
      k.position.set(-3 * Math.cos(ang) + 8 * Math.sin(ang), 6, 3 * Math.sin(ang) + 8 * Math.cos(ang));
    }
    for (const f of this.fillLights) f.intensity = cfg.ambient;
    this.avatar.tune(cfg);
    this.redraw = true;
  }

  turnHim(dt: number): void {
    const tumbleActive =
      this.floating && !this.run && !REDUCED_MOTION.matches && (this.page !== "text" || this.inAbout || this.inContact);
    const restDelta = Math.round(this.tumble / TWO_PI + 0.25) * TWO_PI - this.tumble;
    this.tumbleSpeed = damp(
      this.tumbleSpeed,
      tumbleActive ? TUMBLE_RATE : restDelta * TUMBLE_STOP_RATE,
      tumbleActive ? TUMBLE_ACCEL : 4 * TUMBLE_STOP_RATE,
      dt,
    );
    this.tumble += this.tumbleSpeed * dt;
    if (this.tumble >= TWO_PI) this.tumble -= TWO_PI;
    if (!tumbleActive && Math.abs(restDelta) < 0.001 && Math.abs(this.tumbleSpeed) < 0.001) {
      this.tumble = this.tumbleSpeed = 0;
    }
    if (this.tumble) {
      this.avatar.group.quaternion.premultiply(this.tumbling.setFromAxisAngle(TUMBLE_AXIS, this.tumble));
    }
  }

  adapt(dt: number): void {
    if (document.hidden || dt > 0.25) return;
    if (this.avatar.flying) this.settle = 0.25;
    if (this.settle > 0) {
      this.settle -= dt;
      this.frameTime = 1 / 60;
    } else {
      this.frameTime += (Math.min(dt, FRAME_CAP) - this.frameTime) * 0.05;
      if (this.frameTime > 1 / 48 && this.quality > 0.6) {
        this.quality = Math.max(MIN_QUALITY, this.quality * 0.85);
        this.resize();
        this.settle = 1;
      }
    }
  }

  renderFront(split: number, drawFront: boolean, drawMain: boolean): void {
    const opacity = split > 0.001 && !this.avatar.away ? split.toFixed(3) : "0";
    if (opacity !== this.frontOpacity) {
      this.front.domElement.style.opacity = this.frontOpacity = opacity;
    }
    this.avatar.group.visible = drawMain;
    if (!drawFront) return;

    const frontAvatar = this.frontAvatar!;
    this.avatar.syncFront(frontAvatar);
    frontAvatar.visible = true;
    this.cardsIn(false);
    this.frontLayer.render(this.camera, frontAvatar.getWorldPosition(this.at), this.himBox, this.himShown);

    if (this.frontLogos.group.visible) {
      this.front.getDrawingBufferSize(this.frontSize);
      this.frontLogos.aspect = this.frontSize.x / this.frontSize.y;
      this.frontEffects.render(true);
      return;
    }
    const box = this.himShown;
    const band = this.frontEffects.band;
    this.frontEffects.render(false, box.y > band && box.w < 1 - band ? box : undefined);
  }

  get defaultTune(): StudioTune {
    return AVATAR_TUNE;
  }

  get revealDurationMs(): number {
    return REVEAL_DURATION_MS;
  }
}
