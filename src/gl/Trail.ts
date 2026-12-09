import * as THREE from "three";
import { TRAIL_LAYER_FRAG } from "./shaders";

const TRAIL_SCALE = 0.6;
const TRAIL_BASE_GRID = 202;
const TRAIL_CONFIG = {
  size: 1.4,
  brush: 0.05,
  strength: 0.7,
  decay: 0.83,
  warp: 0.5,
  blur: 0.02,
  intensity: 5.5,
  bloom: 0.05,
};
const gridForScale = (size: number) => Math.max(8, Math.round(TRAIL_BASE_GRID / (TRAIL_SCALE * size)));
const brushRadius = () => TRAIL_CONFIG.brush * TRAIL_SCALE;
const STAMP_GAIN = 0.3;
const VELOCITY_POW = 0.9;
const FALLOFF_POW = 2.6;
const GRID_GAIN = 2;
const AXIS_GAP = 0.1;
const DIAG_GAP = 0.92;
const warpStrength = () => TRAIL_CONFIG.warp * TRAIL_SCALE;
const TRAIL_COLORS = ["#ff4242", "#ff429e", "#ff295e"] as const;
const CLEAR_THRESHOLD = 0.001;
const NEAR_PAD = 0.2;
const STEER_STEP = 0.05 * TRAIL_SCALE;
const STEER_VZ = 0.1;
const STEER_MULT = 2.5;
const STEER_DECAY = 0.85;

const hexToVec3 = (hex: string): THREE.Vector3 => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

function gridPatternMask(x: number, y: number): number {
  const axis = +(Math.abs(x) <= AXIS_GAP || Math.abs(y) <= AXIS_GAP);
  const diagA = +(1 - Math.abs((x - y) * Math.SQRT1_2) >= DIAG_GAP);
  const diagB = +(1 - Math.abs((x + y) * Math.SQRT1_2) >= DIAG_GAP);
  return Math.min(1, 1 - axis + Math.min(1, diagA + diagB));
}

export class Trail {
  texture: THREE.DataTexture;
  uniforms: {
    uTrail: { value: THREE.DataTexture };
    uViewport: { value: THREE.Vector2 };
    uTrailLow: { value: THREE.Vector3 };
    uTrailMid: { value: THREE.Vector3 };
    uTrailHigh: { value: THREE.Vector3 };
    uTrailSign: { value: number };
    uTrailOn: { value: number };
    uTrailBlur: { value: number };
    uTrailGlow: { value: THREE.Vector2 };
    uTrailWarp: { value: number };
  };
  grid = gridForScale(TRAIL_CONFIG.size);
  data = new Float32Array(4 * this.grid * this.grid);
  mouse: { x: number; y: number } | null = null;
  prev: { x: number; y: number } | null = null;
  x0 = this.grid;
  x1 = -1;
  y0 = this.grid;
  y1 = -1;
  reach = 0;
  near = { x0: 0, y0: 0, x1: 2, y1: 2 };
  frame = 0;
  changed = { x0: this.grid, x1: -1, y0: this.grid, y1: -1 };
  uploaded = new Map<THREE.WebGLRenderer, number>();
  steered: { x0: number; x1: number; y: number; fresh: boolean } | null = null;
  on = true;

  constructor() {
    this.texture = new THREE.DataTexture(this.data, this.grid, this.grid, THREE.RGBAFormat, THREE.FloatType);
    this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
    this.texture.needsUpdate = true;

    const [low, mid, high] = TRAIL_COLORS.map(hexToVec3);
    this.uniforms = {
      uTrail: { value: this.texture },
      uViewport: { value: new THREE.Vector2(1, 1) },
      uTrailLow: { value: low },
      uTrailMid: { value: mid },
      uTrailHigh: { value: high },
      uTrailSign: { value: 1 },
      uTrailOn: { value: 0 },
      uTrailBlur: { value: TRAIL_CONFIG.blur * TRAIL_SCALE },
      uTrailGlow: { value: new THREE.Vector2(TRAIL_CONFIG.intensity, TRAIL_CONFIG.bloom) },
      uTrailWarp: { value: warpStrength() },
    };

    addEventListener("pointermove", (ev) => {
      this.mouse = { x: ev.clientX, y: ev.clientY };
    });
    const clearPointer = () => {
      this.mouse = null;
      this.prev = null;
    };
    document.documentElement.addEventListener("pointerleave", clearPointer);
    addEventListener("blur", clearPointer);
    addEventListener("pointerup", (ev) => {
      if (ev.pointerType !== "mouse") clearPointer();
    });
  }

  setViewport(w: number, h: number): void {
    this.uniforms.uViewport.value.set(w, h);
  }

  setNegative(isNeg: boolean): void {
    this.uniforms.uTrailSign.value = isNeg ? -1 : 1;
  }

  steer(spanX: [number, number] | null, y = 0, fresh = false): void {
    const prevSteered = this.steered;
    this.steered = spanX
      ? { x0: (spanX[0] / innerWidth) * 2, x1: (spanX[1] / innerWidth) * 2, y: (y / innerHeight) * 2, fresh }
      : null;
    if (!this.steered !== !prevSteered) this.prev = null;
  }

  setNear(box: THREE.Vector4): void {
    this.near.x0 = (box.x - NEAR_PAD) * 2;
    this.near.x1 = (box.z + NEAR_PAD) * 2;
    this.near.y0 = (1 - box.w - NEAR_PAD) * 2;
    this.near.y1 = (1 - box.y + NEAR_PAD) * 2;
  }

  upload(renderer: THREE.WebGLRenderer): void {
    const last = this.uploaded.get(renderer);
    if (last === this.frame) return;
    this.uploaded.set(renderer, this.frame);

    const rect = last === this.frame - 1 ? this.changed : { x0: 0, x1: this.grid - 1, y0: 0, y1: this.grid - 1 };
    const { x0, x1, y0, y1 } = rect;
    if (x0 > x1) return;

    renderer.initTexture(this.texture);
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const state = renderer.state;
    const props = renderer.properties.get(this.texture) as { __webglTexture?: WebGLTexture };
    if (!props.__webglTexture) return;

    state.bindTexture(gl.TEXTURE_2D, props.__webglTexture);
    state.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    state.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    state.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    state.pixelStorei(gl.UNPACK_ROW_LENGTH, this.grid);
    state.pixelStorei(gl.UNPACK_SKIP_PIXELS, x0);
    state.pixelStorei(gl.UNPACK_SKIP_ROWS, y0);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      x0,
      y0,
      x1 - x0 + 1,
      y1 - y0 + 1,
      gl.RGBA,
      gl.FLOAT,
      this.data,
    );
    state.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
    state.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    state.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
  }

  pointer(): { x: number; y: number } | null {
    if (!this.mouse || document.body.classList.contains("on-lost")) return null;
    const { x, y } = this.mouse;
    return {
      x: THREE.MathUtils.clamp((x / innerWidth) * 2, 0, 2),
      y: THREE.MathUtils.clamp((y / innerHeight) * 2, 0, 2),
    };
  }

  update(dt: number): void {
    this.frame++;
    this.changed.x0 = this.changed.y0 = this.grid;
    this.changed.x1 = this.changed.y1 = -1;
    const dt60 = dt * 60;
    if (dt60 <= 0) return;

    const steered = this.on ? this.steered : null;
    const cur = this.on
      ? steered
        ? { x: (steered.x0 + steered.x1) / 2, y: steered.y }
        : this.pointer()
      : null;

    if (cur && !this.prev) this.prev = { ...cur };
    const vx = cur && this.prev && !steered ? (cur.x - this.prev.x) / dt60 : 0;
    const vy = cur && this.prev ? (cur.y - this.prev.y) / dt60 : 0;
    if (cur) this.prev = { ...cur };

    const { near } = this;
    const active =
      (vx !== 0 || vy !== 0) &&
      !!cur &&
      (!!steered || (cur.x > near.x0 && cur.x < near.x1 && cur.y > near.y0 && cur.y < near.y1));

    if (!active && this.x0 > this.x1) return;

    const data = this.data;
    const decay = (steered ? STEER_DECAY : TRAIL_CONFIG.decay) ** dt60;
    let maxVal = 0;
    let maxWarp = 0;

    for (let y = this.y0; y <= this.y1; y++) {
      const end = 4 * (this.x1 + this.grid * y);
      for (let idx = 4 * (this.x0 + this.grid * y); idx <= end; idx += 4) {
        const rx = (data[idx] *= decay);
        const ry = (data[idx + 1] *= decay);
        const b = (data[idx + 2] *= decay);
        const mag = Math.max(Math.abs(rx), Math.abs(ry));
        if (mag > maxWarp) maxWarp = mag;
        if (b > maxVal) maxVal = b;
        if (mag > maxVal) maxVal = mag;
      }
    }
    this.reach = maxWarp;

    if (active && cur) {
      if (steered) {
        const gain = (Math.abs(vy) / STEER_VZ) * (STEER_STEP / (4 * brushRadius())) * STEER_MULT;
        for (let x = steered.x0; x <= steered.x1; x += STEER_STEP) {
          this.stamp({ x, y: steered.y }, 0, Math.sign(vy) * (steered.fresh ? -1 : 1) * STEER_VZ, dt60, gain);
        }
      } else {
        const steps = Math.round(1 / TRAIL_SCALE);
        for (let s = 1; s <= steps; s++) {
          this.stamp(
            { x: cur.x - vx * dt60 * (1 - s / steps), y: cur.y - vy * dt60 * (1 - s / steps) },
            vx,
            vy,
            dt60,
            1 / (TRAIL_SCALE * steps),
          );
        }
      }
    } else if (maxVal < CLEAR_THRESHOLD) {
      for (let y = this.y0; y <= this.y1; y++) {
        data.fill(0, 4 * (this.x0 + this.grid * y), 4 * (this.x1 + this.grid * y + 1));
      }
      Object.assign(this.changed, { x0: this.x0, x1: this.x1, y0: this.y0, y1: this.y1 });
      this.x0 = this.y0 = this.grid;
      this.x1 = this.y1 = -1;
      this.reach = 0;
      this.uniforms.uTrailOn.value = 0;
      return;
    }

    this.uniforms.uTrailOn.value = +(this.x0 <= this.x1);
    Object.assign(this.changed, { x0: this.x0, x1: this.x1, y0: this.y0, y1: this.y1 });
  }

  stamp(pos: { x: number; y: number }, vx: number, vy: number, dt60: number, weight = 1): void {
    const data = this.data;
    const grid = this.grid;
    const rad = grid * brushRadius();
    const cx = pos.x * 0.5 * grid - rad * 0.5;
    const cy = (2 - pos.y) * 0.5 * grid + rad * 0.5;

    const sx = (TRAIL_BASE_GRID / 2) * vx;
    const sy = -vy * (TRAIL_BASE_GRID / 2);
    const mag = Math.hypot(sx, sy) ** VELOCITY_POW;
    const px = Math.sign(sx) * Math.abs(sx) ** VELOCITY_POW;
    const py = Math.sign(sy) * Math.abs(sy) ** VELOCITY_POW;
    const pMag = Math.hypot(px, py) || 1;
    const nx = px / pMag;
    const ny = py / pMag;

    const x0 = Math.max(0, Math.floor(cx - rad));
    const x1 = Math.min(this.grid - 1, Math.ceil(cx + rad));
    const y0 = Math.max(0, Math.floor(cy - rad));
    const y1 = Math.min(this.grid - 1, Math.ceil(cy + rad));
    if (x0 > x1 || y0 > y1) return;

    this.x0 = Math.min(this.x0, x0);
    this.x1 = Math.max(this.x1, x1);
    this.y0 = Math.min(this.y0, y0);
    this.y1 = Math.max(this.y1, y1);

    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq >= rad * rad || distSq <= 0) continue;
        const k = gridPatternMask(dx / rad, dy / rad) * (1 - Math.sqrt(distSq) / rad) ** FALLOFF_POW * GRID_GAIN;
        if (k <= 0) continue;
        const strength = STAMP_GAIN * TRAIL_CONFIG.strength * k * mag * dt60 * weight;
        const idx = 4 * (x + this.grid * y);
        data[idx] += strength * -nx;
        data[idx + 1] += strength * ny;
        data[idx + 2] = Math.min(1, data[idx + 2] + strength);
        this.reach = Math.max(this.reach, Math.abs(data[idx]), Math.abs(data[idx + 1]));
      }
    }
  }
}

export class AvatarLayer {
  renderer: THREE.WebGLRenderer;
  source: THREE.Scene;
  trail: Trail;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  target = new THREE.WebGLRenderTarget(1, 1, { colorSpace: THREE.SRGBColorSpace, samples: 4 });
  clear = new THREE.Color();
  ahead = new THREE.Vector3();
  toAt = new THREE.Vector3();
  up = new THREE.Vector3();
  right = new THREE.Vector3();
  box = new THREE.Vector4(0, 0, 1, 1);

  constructor(renderer: THREE.WebGLRenderer, source: THREE.Scene, trail: Trail) {
    this.renderer = renderer;
    this.source = source;
    this.trail = trail;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        ...trail.uniforms,
        uAvatar: { value: this.target.texture },
        uBox: { value: this.box },
      },
      vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: TRAIL_LAYER_FRAG,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    this.mesh.frustumCulled = false;
  }

  setSize(w: number, h: number): void {
    this.target.setSize(w, h);
  }

  render(camera: THREE.PerspectiveCamera, centerPos: THREE.Vector3, box: THREE.Vector4, shownBox: THREE.Vector4): void {
    const renderer = this.renderer;
    this.trail.upload(renderer);
    renderer.getClearColor(this.clear);
    const alpha = renderer.getClearAlpha();
    const { width, height } = this.target;
    this.box.copy(box);

    this.target.scissor.set(
      Math.floor(box.x * width),
      Math.floor(box.y * height),
      Math.ceil((box.z - box.x) * width) + 1,
      Math.ceil((box.w - box.y) * height) + 1,
    );
    this.target.scissorTest = true;
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(this.source, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(this.clear, alpha);
    this.target.scissorTest = false;

    camera.getWorldDirection(this.ahead);
    const depth = this.ahead.dot(this.toAt.subVectors(centerPos, camera.position));
    const frustumH = 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const frustumW = frustumH * camera.aspect;
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);

    this.mesh.position
      .copy(camera.position)
      .addScaledVector(this.ahead, depth)
      .addScaledVector(this.right, ((shownBox.x + shownBox.z) / 2 - 0.5) * frustumW)
      .addScaledVector(this.up, ((shownBox.y + shownBox.w) / 2 - 0.5) * frustumH);
    this.mesh.quaternion.copy(camera.quaternion);
    this.mesh.scale.set(Math.max(shownBox.z - shownBox.x, 0.001) * frustumW, Math.max(shownBox.w - shownBox.y, 0.001) * frustumH, 1);
  }
}
