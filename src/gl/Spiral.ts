import * as THREE from "three";
import { CARD_FRAG, CARD_VERT } from "./shaders";
import { CAN_USE_BITMAP, CARD_ANGLE_STEP, CARD_Y_STEP, clamp, damp, HELIX_RADIUS } from "./utils";

export interface WorkVisualInput {
  src: string;
  aspect: number;
  tint?: [string, string, string, string];
}

interface CardPose {
  x: number;
  y: number;
  z: number;
  ry: number;
  fade: number;
  tx: number;
  ty: number;
}

interface SpiralCard {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  work: number;
  strand: number;
  nudge: number;
  hover: number;
  press: number;
  delay: number;
  seed: number[];
  shell: number;
  pose: CardPose;
  blend: number;
  run: number;
  wait: number;
  t: number;
  v: number;
}

interface CardShape {
  geometry: THREE.PlaneGeometry;
  hit: THREE.PlaneGeometry;
  size: THREE.Vector2;
}

const CARD_AREA = 1.3 * 1.625;
const SHELL_RADII = [-0.3, 0.8, 1.9];
const HIDE_DROP = 2.6;
const BLEND_DURATION = 0.8;
const BLEND_STAGGER = 0.3;
const PRESS_SPEED = 7;
const DEALT_TIMEOUT_MS = 2500;
const UPLOAD_BATCH = 4;
const LOAD_FADE_S = 0.45;
const OVERHANG_MIN = 1.15;
const FALLBACK_TINTS: [string, string, string, string] = ["#ececec", "#ececec", "#ececec", "#ececec"];
const TUMBLE_ANGLE = [0.4, 0.45] as const;
const HELIX_TILT_MAX = [0.105, 0.07] as const;
const DRIFT_TANGENT = 0.35;
const DRIFT_RADIAL = 0.15;
const DRIFT_Y = 0.5;
const CARD_SEGMENTS: [number, number] = [28, 24];
const HIT_SEGMENTS: [number, number] = [7, 1];
const POSE_KEYS: Array<keyof CardPose> = ["x", "y", "z", "fade", "tx", "ty"];

const zeroPose = (): CardPose => ({ x: 0, y: 0, z: 0, ry: 0, fade: 0, tx: 0, ty: 0 });
const ZERO_POSE_TEMPLATE = zeroPose();

const wrapMod = (v: number, n: number) => ((v % n) + n) % n;
const smoothstep = (x: number, edge0: number, edge1: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};
const easeInOutQuint = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (2 - 2 * t) ** 5 / 2);

const stepAt = (strands: number) => CARD_ANGLE_STEP * (1 - strands * (1 - 1 / 4));

function buildCurvedGeometry(w: number, h: number, segs: [number, number] = CARD_SEGMENTS): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(w, h, segs[0], segs[1]);
  const pos = geom.attributes.position;
  const norm = geom.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const theta = pos.getX(i) / HELIX_RADIUS;
    pos.setXYZ(i, Math.sin(theta) * HELIX_RADIUS, pos.getY(i), Math.cos(theta) * HELIX_RADIUS);
    norm.setXYZ(i, Math.sin(theta), 0, Math.cos(theta));
  }
  geom.computeBoundingSphere();
  return geom;
}

function applyFloatDrift(
  ctx: { float: number; seed: number[]; time: number; shell: number },
  out: CardPose,
): void {
  const f = ctx.float;
  if (f <= 0) return;
  const { seed, time } = ctx;
  const radial = ctx.shell * f + Math.sin(time * 0.11 + seed[1]) * DRIFT_RADIAL * f;
  const tangent = Math.sin(time * 0.13 + seed[0]) * DRIFT_TANGENT * f;
  out.x += Math.sin(out.ry) * radial + Math.cos(out.ry) * tangent;
  out.y += Math.sin(time * 0.09 + seed[2]) * DRIFT_Y * f;
  out.z += Math.cos(out.ry) * radial - Math.sin(out.ry) * tangent;
  out.tx += Math.sin(time * 0.21 + seed[3]) * TUMBLE_ANGLE[0] * f;
  out.ty += Math.cos(time * 0.17 + seed[4]) * TUMBLE_ANGLE[1] * f;
}

function setCylinderPose(
  ctx: { n: number; seed: number[] },
  out: CardPose,
  angle: number,
  y: number,
  t: number,
  radius = HELIX_RADIUS,
): void {
  out.x = Math.sin(angle) * radius;
  out.y = y;
  out.z = Math.cos(angle) * radius;
  out.ry = angle;
  out.tx = (ctx.seed[3] / Math.PI - 1) * HELIX_TILT_MAX[0];
  out.ty = (ctx.seed[4] / Math.PI - 1) * HELIX_TILT_MAX[1];
  out.fade = smoothstep(Math.abs(t), ctx.n / 2 - 1.6, ctx.n / 2 - 0.3);
}

interface LayoutContext {
  k: number;
  n: number;
  v: number;
  strand: number;
  nudge: number;
  scroll: number;
  time: number;
  seed: number[];
  shell: number;
  float: number;
  turn: number;
}

function placeHelix(ctx: LayoutContext, out: CardPose): void {
  const t = wrapMod(ctx.k - ctx.scroll + ctx.n / 2, ctx.n) - ctx.n / 2;
  const s = t + ctx.nudge;
  setCylinderPose(
    ctx,
    out,
    s * stepAt(1) + (ctx.strand * Math.PI * 2) / 4 + stepAt(1) * ctx.scroll - CARD_ANGLE_STEP * ctx.turn,
    -s * CARD_Y_STEP,
    t,
  );
  applyFloatDrift(ctx, out);
}

const LAYOUTS = [
  {
    id: "helix",
    label: "Helix",
    tilt: [0, 0] as [number, number],
    place: placeHelix,
  },
];

export class Spiral {
  visuals: WorkVisualInput[];
  group = new THREE.Group();
  cards: SpiralCard[] = [];
  meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  slots: number;
  shapes: CardShape[] = [];
  textures: THREE.Texture[] = [];
  loading = new Set<number>();
  loader = new THREE.TextureLoader();
  bitmaps = CAN_USE_BITMAP ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY" }) : null;
  onLoaded: (tex: THREE.Texture) => void = () => {};
  blank: THREE.DataTexture;
  bendH = { value: 0 };
  bendV = { value: 0 };
  clock = { value: 0 };
  layout = LAYOUTS[0];
  previous = LAYOUTS[0];
  before = zeroPose();
  place: LayoutContext = {
    k: 0,
    n: 0,
    v: 0,
    strand: 0,
    nudge: 0,
    scroll: 0,
    time: 0,
    seed: [],
    shell: 0,
    float: 0,
    turn: 0,
  };
  dealtWorks: number[] = [];
  round = 1;
  view = { distance: 0, tan: 0, lift: 0 };
  float = 0;
  turn = 0;
  goal = zeroPose();
  offset = new THREE.Vector3();
  tilt = new THREE.Vector2(0, 0);

  constructor(visuals: WorkVisualInput[], slots: number) {
    this.visuals = visuals;
    this.blank = new THREE.DataTexture(new Uint8Array([236, 236, 236, 255]), 1, 1);
    this.blank.colorSpace = THREE.SRGBColorSpace;
    this.blank.needsUpdate = true;
    this.slots = slots;

    for (let i = 0; i < slots; i++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        side: THREE.DoubleSide,
        alphaToCoverage: true,
        uniforms: {
          uMap: { value: this.blank },
          uSize: { value: new THREE.Vector2(1, 1) },
          uBg: { value: new THREE.Color(1, 1, 1) },
          uHover: { value: 0 },
          uPress: { value: 0 },
          uFade: { value: 0 },
          uHide: { value: 0 },
          uCenter: { value: 14 },
          uLoad: { value: 1 },
          uTint: { value: [0, 1, 2, 3].map(() => new THREE.Color()) },
          uClock: this.clock,
          uBendH: this.bendH,
          uBendV: this.bendV,
          uTumble: { value: new THREE.Vector2() },
        },
      });
      const initialShape = this.shape(0);
      const mesh = new THREE.Mesh(initialShape.geometry, mat);
      mesh.userData.card = i;
      mesh.userData.hit = initialShape.hit;
      mesh.raycast = function (raycaster, intersects) {
        const geom = this.geometry;
        this.geometry = this.userData.hit;
        THREE.Mesh.prototype.raycast.call(this, raycaster, intersects);
        this.geometry = geom;
      };
      this.group.add(mesh);
      this.meshes.push(mesh);

      const shell = SHELL_RADII[i === slots - 1 && slots % 3 === 1 ? 1 : i % 3];
      const v = i < slots / 2 ? i : i - slots;
      this.cards.push({
        mesh,
        work: 0,
        strand: wrapMod(v, 4),
        nudge: 0,
        hover: 0,
        press: 0,
        delay: Math.random(),
        seed: Array.from({ length: 5 }, () => Math.random() * Math.PI * 2),
        shell,
        pose: zeroPose(),
        blend: 1,
        run: 1,
        wait: 0,
        t: 0,
        v,
      });
    }
    this.group.rotation.set(0, 0, 0);
  }

  shape(workIdx: number): CardShape {
    if (!this.shapes[workIdx]) {
      const aspect = this.visuals[workIdx].aspect;
      const size = new THREE.Vector2(Math.sqrt(CARD_AREA * aspect), Math.sqrt(CARD_AREA / aspect));
      this.shapes[workIdx] = {
        geometry: buildCurvedGeometry(size.x, size.y),
        hit: buildCurvedGeometry(size.x, size.y, HIT_SEGMENTS),
        size,
      };
    }
    return this.shapes[workIdx];
  }

  texture(workIdx: number): THREE.Texture {
    const cached = this.textures[workIdx];
    if (cached) return cached;
    if (!this.loading.has(workIdx)) {
      this.loading.add(workIdx);
      const applyTex = (tex: THREE.Texture) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        this.textures[workIdx] = tex;
        this.onLoaded(tex);
        for (const card of this.cards) {
          if (card.work === workIdx) card.mesh.material.uniforms.uMap.value = tex;
        }
      };
      const url = this.visuals[workIdx].src;
      if (this.bitmaps) {
        this.bitmaps.load(url, (bitmap) => {
          const tex = new THREE.Texture(bitmap);
          tex.flipY = false;
          tex.needsUpdate = true;
          applyTex(tex);
        });
      } else {
        this.loader.load(url, applyTex);
      }
    }
    return this.blank;
  }

  prefetch(stepMs = 150): void {
    let count = 0;
    this.visuals.forEach((_, idx) => {
      if (!this.textures[idx] && !this.loading.has(idx)) {
        setTimeout(() => this.texture(idx), count++ * stepMs);
      }
    });
  }

  assign(works: number[]): void {
    if (!works.length) return;
    this.dealtWorks = works;
    this.round = this.roundFor();
    for (const card of this.cards) this.seat(card, true);
  }

  setView(distance: number, tan: number, lift: number): void {
    Object.assign(this.view, { distance, tan, lift });
    if (!this.dealtWorks.length) return;
    const nextRound = this.roundFor();
    if (nextRound !== this.round) {
      this.round = nextRound;
      for (const card of this.cards) this.seat(card, false);
    }
  }

  roundFor(): number {
    const works = this.dealtWorks;
    const { distance, tan, lift } = this.view;
    const minVisible = Math.ceil(works.length * OVERHANG_MIN);
    if (!distance) return Math.min(this.slots, Math.max(minVisible, works.length));
    const maxRadius = HELIX_RADIUS + SHELL_RADII[SHELL_RADII.length - 1] + DRIFT_RADIAL;
    const maxHalfH = (Math.max(...works.map((i) => this.shape(i).size.y)) * 1.1) / 2;
    const halfSpan = (distance + maxRadius) * tan + (lift * maxRadius) / distance + maxHalfH + DRIFT_Y;
    const needed = Math.floor((2 * halfSpan) / CARD_Y_STEP) + 1;
    return Math.max(works.length, Math.min(this.slots, Math.max(minVisible, Math.ceil(needed / 2))));
  }

  deal(v: number): { work: number; strand: number; nudge: number } {
    const works = this.dealtWorks;
    const total = works.length;
    const round = this.round;
    const cycle = Math.floor(v / round);
    const slotInCycle = v - cycle * round;
    const workSlot = Math.floor((slotInCycle * total + round - 1) / round);
    const present = workSlot < total && Math.floor((workSlot * round) / total) === slotInCycle;
    const nudge = present ? (workSlot * round) / total - slotInCycle : 0;
    return {
      work: present ? works[workSlot] : -1,
      strand: wrapMod(cycle * total + workSlot + (total % 2 ? 0 : cycle), 4),
      nudge,
    };
  }

  seat(card: SpiralCard, force: boolean): void {
    const { work, strand, nudge } = this.deal(card.v);
    card.strand = strand;
    card.nudge = nudge;
    if (force || work !== card.work) this.dress(card, work);
  }

  dress(card: SpiralCard, workIdx: number): void {
    card.work = workIdx;
    if (workIdx < 0) return;
    const { geometry, hit, size } = this.shape(workIdx);
    card.mesh.geometry = geometry;
    card.mesh.userData.hit = hit;
    const u = card.mesh.material.uniforms;
    u.uSize.value.copy(size);
    const tints = this.visuals[workIdx].tint ?? FALLBACK_TINTS;
    (u.uTint.value as THREE.Color[]).forEach((c, idx) => c.set(tints[idx] ?? FALLBACK_TINTS[idx]));
    u.uMap.value = this.texture(workIdx);
  }

  dealt(): Promise<void> {
    const started = performance.now();
    return new Promise((resolve) => {
      const check = () => {
        if (performance.now() - started > DEALT_TIMEOUT_MS || this.cards.every((c) => c.work < 0 || this.textures[c.work])) {
          resolve();
        } else {
          setTimeout(check, 40);
        }
      };
      check();
    });
  }

  async upload(renderer: THREE.WebGLRenderer): Promise<void> {
    let count = 0;
    for (const card of this.cards) {
      const tex = this.textures[card.work];
      if (tex) {
        renderer.initTexture(tex);
        if (++count % UPLOAD_BATCH === 0) {
          await new Promise((r) => setTimeout(r));
        }
      }
    }
  }

  setBend(h: number, v: number): void {
    this.bendH.value = h;
    this.bendV.value = v;
  }

  setLayout(id: string, instant = false): void {
    this.previous = this.layout;
    this.layout = LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
    for (const card of this.cards) {
      if (instant) {
        card.blend = card.run = 1;
        card.wait = 0;
      } else if (card.run === 1) {
        card.blend = card.run = 0;
        card.wait = (clamp((card.t + 7) / 14, 0, 1) * 0.75 + card.delay * 0.25) * BLEND_STAGGER;
      } else {
        card.run = 1 - card.run;
        card.blend = easeInOutQuint(card.run);
        card.wait = 0;
      }
    }
  }

  poseAs(floatVal: number): void {
    const { place, goal, offset } = this;
    place.float = floatVal;
    for (let i = 0; i < this.slots; i++) {
      const card = this.cards[i];
      place.k = i;
      place.v = card.v;
      place.strand = card.strand;
      place.nudge = card.nudge;
      place.seed = card.seed;
      place.shell = card.shell;
      Object.assign(goal, ZERO_POSE_TEMPLATE);
      this.layout.place(place, goal);

      const mesh = card.mesh;
      mesh.rotation.set(0, goal.ry, 0, "YXZ");
      offset.set(0, 0, HELIX_RADIUS).applyEuler(mesh.rotation);
      mesh.position.set(goal.x - offset.x, goal.y - offset.y, goal.z - offset.z);
      mesh.visible = card.work >= 0 && goal.fade < 0.99;

      const u = mesh.material.uniforms;
      u.uTumble.value.set(goal.tx, goal.ty);
      u.uFade.value = Math.max(0, Math.min(1, goal.fade));
    }
  }

  update(
    scroll: number,
    dt: number,
    heldIdx: number,
    distance: number,
    hideVal: number,
    bgColor: THREE.Color,
    worldTime = 0,
  ): void {
    this.clock.value = performance.now() / 1000;
    const count = this.slots;
    const { place, goal, offset } = this;
    place.n = count;
    place.scroll = scroll;
    place.float = this.float;
    place.turn = this.turn;
    place.time = worldTime;

    const tiltAlpha = 1 - Math.exp(-3 * dt);
    this.tilt.x += (this.layout.tilt[0] - this.tilt.x) * tiltAlpha;
    this.tilt.y += (this.layout.tilt[1] - this.tilt.y) * tiltAlpha;

    for (let i = 0; i < count; i++) {
      const card = this.cards[i];
      card.t = (((i - scroll + count / 2) % count) + count) % count - count / 2;
      const v = Math.round(scroll + card.t);
      if (v !== card.v) {
        card.v = v;
        if (this.dealtWorks.length) this.seat(card, false);
        else card.strand = wrapMod(v, 4);
      }

      place.v = v;
      place.strand = card.strand;
      place.nudge = card.nudge;

      if (card.wait > 0) card.wait -= dt;
      else if (card.run < 1) {
        card.run = Math.min(1, card.run + dt / BLEND_DURATION);
        card.blend = easeInOutQuint(card.run);
      }

      place.k = i;
      place.seed = card.seed;
      place.shell = card.shell;
      Object.assign(goal, ZERO_POSE_TEMPLATE);
      this.layout.place(place, goal);

      const pose = card.pose;
      if (card.blend === 1) {
        Object.assign(pose, goal);
      } else {
        const b = card.blend;
        const prevPose = this.before;
        Object.assign(prevPose, ZERO_POSE_TEMPLATE);
        this.previous.place(place, prevPose);
        for (const key of POSE_KEYS) pose[key] = prevPose[key] + (goal[key] - prevPose[key]) * b;
        pose.ry = prevPose.ry + Math.atan2(Math.sin(goal.ry - prevPose.ry), Math.cos(goal.ry - prevPose.ry)) * b;
      }

      const isHeld = i === heldIdx;
      card.hover = damp(card.hover, +!!isHeld, 9, dt);
      card.press = damp(card.press, +!!isHeld, PRESS_SPEED, dt);

      const mesh = card.mesh;
      const d = clamp(hideVal * 1.7 - card.delay * 0.7, 0, 1);
      const drop = d * d;
      mesh.scale.setScalar(1 - drop * 0.1);
      mesh.rotation.set(0, pose.ry, 0, "YXZ");
      offset.set(0, 0, HELIX_RADIUS * mesh.scale.x).applyEuler(mesh.rotation);
      mesh.position.set(pose.x - offset.x, pose.y - offset.y + drop * (card.delay - 0.5) * 2, pose.z - offset.z - drop * HIDE_DROP);

      const melted = smoothstep(d, 0, 0.75);
      const fade = pose.fade;
      mesh.visible = card.work >= 0 && fade < 0.99 && d < 0.999 && melted <= 0.995;

      const u = mesh.material.uniforms;
      u.uTumble.value.set(pose.tx, pose.ty);
      u.uHover.value = card.hover;
      u.uPress.value = card.press;
      u.uFade.value = Math.max(0, Math.min(1, fade));
      u.uCenter.value = distance;
      u.uHide.value = melted;
      u.uBg.value.copy(bgColor);
      u.uLoad.value = u.uMap.value === this.blank ? 1 : Math.max(0, u.uLoad.value - dt / LOAD_FADE_S);
    }
  }
}
