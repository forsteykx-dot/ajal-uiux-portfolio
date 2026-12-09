import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { AVATAR_TUNE, GLASS_CONFIG, sideDelay } from "../data/portfolio";
import { createLogoShapes, damp, PHONE_MEDIA } from "./utils";

const FRONT_LOGOS_SPEC = [
  { x: -0.74, y: 0.12, z: -4, width: 3.1, rise: 0.55, turn: [0.21, 0.34], lean: 0.5 },
  { x: 0.7, y: 0.62, z: -6, width: 3.5, rise: 0.48, turn: [-0.17, 0.27], lean: -0.4 },
  { x: 0.36, y: 0.3, z: -9, width: 2.5, rise: 0.6, turn: [-0.3, -0.31], lean: 0.7 },
  { x: -0.6, y: 0.5, z: -13, width: 3, rise: 0.38, turn: [0.15, 0.4], lean: -0.6 },
  { x: -0.6, y: 0.1, z: -2.5, width: 2.6, rise: 0.4, turn: [0.18, -0.29], lean: 0.35 },
  { x: 0.58, y: 0.6, z: -3, width: 2.4, rise: 0.36, turn: [-0.24, 0.23], lean: -0.45 },
];

const DARK_TIME_SCALE = 0.12;
const AVG_RISE = FRONT_LOGOS_SPEC.reduce((sum, s) => sum + s.rise, 0) / FRONT_LOGOS_SPEC.length;
const NUDGE_Z_REF = -6;
const NUDGE_SCALE = 0.35;
const NUDGE_SPIN_SCALE = 0.12;
const DARK_NUDGE_FACTOR = 0.35;
const DARK_SPIN_FACTOR = 0.45;
const COME_DAMP = 2.2;
const LEAVE_DURATION = 0.16;
const LEAVE_OFFSET = 0.07;
const PHONE_WIDTH_SCALE = 1.6;
const FOLD_AMP = 0.45;
const FOLD_SCALE = 7;
const PARTING_FACTOR = 1;
const LOGO_COLOR = 0x161616;
const EXTRUDE_DEPTH = 2.2;
const BEVEL_SIZE = 0.5;

function createGlassLogoGeometry(): THREE.BufferGeometry {
  const raw = new THREE.ExtrudeGeometry(createLogoShapes(), {
    depth: EXTRUDE_DEPTH,
    curveSegments: 32,
    bevelEnabled: true,
    bevelThickness: BEVEL_SIZE * 1.6,
    bevelSize: BEVEL_SIZE,
    bevelOffset: -0.5,
    bevelSegments: 5,
  });
  raw.rotateX(Math.PI);
  raw.translate(-32, 12, EXTRUDE_DEPTH / 2);
  const merged = mergeVertices(raw, 0.9);
  raw.dispose();
  return merged;
}

const LOGO_GLASS_HEAD = `
  uniform sampler2D uBehind;
  uniform float uAspect;
  uniform vec4 uGlassA;
  uniform vec4 uGlassB;
  uniform vec3 uGlassTint;
  uniform vec3 uGlassDeep;
  uniform vec3 uGround;
  varying vec4 vClip;
  varying vec3 vLogo;
  float logoHash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1) * 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float logoNoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(logoHash(i), logoHash(i + vec3(1, 0, 0)), f.x), mix(logoHash(i + vec3(0, 1, 0)), logoHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(logoHash(i + vec3(0, 0, 1)), logoHash(i + vec3(1, 0, 1)), f.x), mix(logoHash(i + vec3(0, 1, 1)), logoHash(i + 1.0), f.x), f.y),
      f.z);
  }
`;

const LOGO_GLASS_FRAG = `
  {
    float facing = clamp(dot(normal, geometryViewDir), 0.0, 1.0);
    float edge = pow(1.0 - facing, 2.2);
    vec3 q = vLogo / ${FOLD_SCALE.toFixed(1)};
    vec3 bent = normalize(normal + vec3(vec2(logoNoise(q), logoNoise(q + 19.1)) - 0.5, 0.0) * ${(FOLD_AMP * 2).toFixed(2)});
    vec2 wide = vec2(1.0 / uAspect, 1.0);
    vec2 at = vClip.xy / vClip.w * 0.5 + 0.5 - bent.xy * (uGlassA.x + uGlassA.y * edge) * wide;
    vec2 parted = bent.xy * uGlassA.w * (uGlassA.x + uGlassA.y * edge) * wide;
    float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
    float level = log2(max(1.0, 0.7 * uGlassA.z * float(textureSize(uBehind, 0).y)));
    vec3 seen = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float turn = spin + float(i) * 2.39996;
      vec2 p = at + vec2(cos(turn), sin(turn)) * sqrt((float(i) + 0.5) / 8.0) * uGlassA.z * wide;
      seen.r += textureLod(uBehind, p - parted, level).r;
      seen.g += textureLod(uBehind, p, level).g;
      seen.b += textureLod(uBehind, p + parted, level).b;
    }
    seen /= 8.0;
    vec3 through = mix(uGlassTint, uGlassDeep, edge);
    outgoingLight = mix(seen * uGround * through, outgoingLight, clamp(uGlassB.z + uGlassB.w * edge, 0.0, 1.0));
  }
`;

export class FrontLogos {
  group = new THREE.Group();
  meshes: THREE.Mesh[] = [];
  uBehind: { value: THREE.Texture | null } = { value: null };
  uAspect = { value: 1 };
  uGround = { value: new THREE.Color(1, 1, 1) };
  come = 0;
  wait = 0;
  pushing = 0;
  nudged = 0;
  open = false;
  time = 0;
  phone = matchMedia(PHONE_MEDIA);
  built = false;

  constructor() {
    const mat = new THREE.MeshStandardMaterial({
      color: LOGO_COLOR,
      metalness: 1,
      roughness: 1 - AVATAR_TUNE.glassShine,
    });
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uBehind: this.uBehind,
        uAspect: this.uAspect,
        uGround: this.uGround,
        uGlassA: {
          value: new THREE.Vector4(
            AVATAR_TUNE.glassBend,
            AVATAR_TUNE.glassEdgeBend,
            AVATAR_TUNE.glassFrost,
            AVATAR_TUNE.glassParting * PARTING_FACTOR,
          ),
        },
        uGlassB: {
          value: new THREE.Vector4(
            AVATAR_TUNE.glassFolds,
            1 - AVATAR_TUNE.glassShine,
            AVATAR_TUNE.glassReflect,
            AVATAR_TUNE.glassRim,
          ),
        },
        uGlassTint: { value: new THREE.Vector3(...GLASS_CONFIG.tint) },
        uGlassDeep: { value: new THREE.Vector3(...GLASS_CONFIG.deep) },
      });
      shader.vertexShader =
        "varying vec4 vClip;varying vec3 vLogo;" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\n  vClip = gl_Position;\n  vLogo = position;",
        );
      shader.fragmentShader =
        LOGO_GLASS_HEAD +
        shader.fragmentShader.replace("#include <opaque_fragment>", `${LOGO_GLASS_FRAG}\n#include <opaque_fragment>`);
    };

    for (const spec of FRONT_LOGOS_SPEC) {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      mesh.rotation.set(spec.lean, spec.turn[1] * 7, spec.lean * 0.3);
      this.meshes.push(mesh);
      this.group.add(mesh);
    }
    this.group.visible = false;
  }

  build(): void {
    if (this.built) return;
    this.built = true;
    const geom = createGlassLogoGeometry();
    for (const m of this.meshes) {
      m.geometry.dispose();
      m.geometry = geom;
    }
  }

  show(open: boolean, instant = false): void {
    if (open) this.build();
    if (!open && instant) {
      this.come = 2;
      this.group.visible = false;
    }
    if (open !== this.open) {
      this.open = open;
      if (open) {
        this.come = 0;
        this.wait = sideDelay("left");
        this.pushing = 0;
      } else if (this.come > 0.001 && this.come < 1.999) {
        this.pushing = LEAVE_DURATION;
      } else {
        this.come = 2;
      }
    }
  }

  nudge(delta: number): void {
    if (this.open) this.nudged += delta;
  }

  update(dt: number, camera: THREE.PerspectiveCamera, slowMo: boolean): void {
    if (!document.body.classList.contains("is-loading")) {
      this.wait = Math.max(0, this.wait - dt);
    }
    if (this.open && !this.wait) {
      this.come = damp(this.come, 1, COME_DAMP, dt);
    }
    if (!this.open && this.come < 2) {
      this.pushing = Math.max(0, this.pushing - dt);
      if (!this.pushing) this.come = 2;
    }

    this.group.visible = this.come > 0.001 && this.come < 1.999;
    if (!this.group.visible) {
      this.nudged = 0;
      return;
    }

    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const nudgeStep = this.nudged * (1 - Math.exp(-3 * dt));
    this.nudged -= nudgeStep;

    const worldStep =
      ((nudgeStep * NUDGE_SCALE * 2 * tanHalfFov * (camera.position.z - NUDGE_Z_REF)) / innerHeight / AVG_RISE) *
      (slowMo ? DARK_NUDGE_FACTOR : 1);
    this.time += dt * (slowMo ? DARK_TIME_SCALE : 1) + worldStep;

    const spinStep = dt + Math.abs(worldStep) * (slowMo ? DARK_SPIN_FACTOR / DARK_NUDGE_FACTOR : NUDGE_SPIN_SCALE);
    const widthScale = THREE.MathUtils.clamp(camera.aspect / 1.7, 0.5, 1) * (this.phone.matches ? PHONE_WIDTH_SCALE : 1);

    FRONT_LOGOS_SPEC.forEach((spec, idx) => {
      const mesh = this.meshes[idx];
      const halfH = tanHalfFov * (camera.position.z - spec.z);
      const w = spec.width * widthScale;
      const span = 2 * (halfH + w * 0.6);
      const yCycle = (((spec.y * span + this.time * spec.rise) % span) + span) % span;
      const outEase = this.open ? 0 : 1 - (1 - (1 - this.pushing / LEAVE_DURATION)) ** 3;
      const slide = (this.come < 1 ? -(1 - this.come) : this.come - 1) + (outEase * LEAVE_OFFSET) / 2.4;

      mesh.position.set(spec.x * halfH * camera.aspect, -span / 2 + yCycle + slide * 2.4 * halfH, spec.z);
      mesh.scale.setScalar(w / 64);
      mesh.rotation.x += spec.turn[0] * spinStep;
      mesh.rotation.y += spec.turn[1] * spinStep;
    });
  }

  setBehind(tex: THREE.Texture | null): void {
    this.uBehind.value = tex;
  }

  setGround(color: THREE.Color): void {
    this.uGround.value.copy(color);
  }

  set aspect(val: number) {
    this.uAspect.value = val;
  }
}
