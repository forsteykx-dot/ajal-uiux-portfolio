import * as THREE from "three";
import { AVATAR_LOOKS } from "../data/portfolio";
import { AVATAR_HEIGHT, CARD_ANGLE_STEP, CARD_Y_STEP, HELIX_RADIUS } from "./utils";

const CARD_SHIMMER_CYCLE_S = 1.6;
const CARD_SHIMMER_BOOST = 0.3;
export const CARD_CORNER_RADIUS = 0.035;
export const CARD_PRESS_GROW = 0.1;

export const CARD_VERT = `
uniform float uCenter;
uniform vec2 uSize;
uniform float uBendH;
uniform float uBendV;
uniform vec2 uTumble;
uniform float uPress;
varying vec2 vUv;
varying float vBack;
varying float vFacing;
void main() {
  vUv = uv;
  vec3 start = position;
  vec3 out_ = normal;
  vec2 q = (uv - 0.5) * 2.0;
  vec3 p = start - out_ * ((1.0 - q.x * q.x) * uBendH + (1.0 - q.y * q.y) * uBendV) * uSize.y / 2.09;
  vec3 n = out_;
  vec3 c = vec3(0.0, 0.0, ${HELIX_RADIUS.toFixed(2)});
  p = c + (p - c) * (1.0 + uPress * ${CARD_PRESS_GROW.toFixed(3)});
  if (uTumble != vec2(0.0)) {
    mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTumble.x), sin(uTumble.x), 0.0, -sin(uTumble.x), cos(uTumble.x));
    mat3 rz = mat3(cos(uTumble.y), sin(uTumble.y), 0.0, -sin(uTumble.y), cos(uTumble.y), 0.0, 0.0, 0.0, 1.0);
    p = c + rz * rx * (p - c);
    n = rz * rx * n;
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vBack = clamp((-mv.z - uCenter) / ${HELIX_RADIUS.toFixed(2)} * 0.5 + 0.5, 0.0, 1.0);
  vFacing = abs(dot(normalize(normalMatrix * n), normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}`;

export const CARD_FRAG = `
uniform sampler2D uMap;
uniform vec2 uSize;
uniform vec3 uBg;
uniform float uHover;
uniform float uFade;
uniform float uHide;
uniform float uLoad;
uniform vec3 uTint[4];
uniform float uClock;
varying vec2 vUv;
varying float vBack;
varying float vFacing;
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  vec2 q = abs(p) - (uSize * 0.5 - ${CARD_CORNER_RADIUS.toFixed(3)});
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - ${CARD_CORNER_RADIUS.toFixed(3)};
  float w = fwidth(d);
  float alpha = 1.0 - smoothstep(-w, w, d);
  vec2 uv = vUv;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
  float back = vBack * (1.0 - uHover);
  vec3 col = texture2D(uMap, uv).rgb;
  if (uLoad > 0.0) {
    vec2 at2 = clamp((uv - 0.25) * 2.0, 0.0, 1.0);
    vec3 base = mix(mix(uTint[2], uTint[3], at2.x), mix(uTint[0], uTint[1], at2.x), at2.y);
    float at = fract(uClock / ${CARD_SHIMMER_CYCLE_S.toFixed(1)}) * 2.2 - 0.6;
    float band = exp(-pow((vUv.x * 0.8 + vUv.y * 0.2 - at) * 3.5, 2.0));
    vec3 lit = pow(mix(pow(base, vec3(1.0 / 2.2)), vec3(1.0), band * ${CARD_SHIMMER_BOOST.toFixed(2)}), vec3(2.2));
    col = mix(col, lit, uLoad);
  }
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(grey), back * 0.15);
  col *= mix(0.9, 1.0, vFacing);
  col = mix(col, uBg, back * ${0.15.toFixed(2)} + uFade);
  col = mix(col, uBg, uHide);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}`;

export const CARD_REFLECT_DEFAULTS = {
  cardStrength: 0.04,
  cardBlur: 1.2,
  cardBrightness: 0.95,
  cardEdge: 0.35,
  cardCurve: 0.11,
  cardSaturation: 1,
  cardPink: 0,
};

export const CARD_REFLECT_UNIFORMS = {
  uCard: { value: new THREE.Vector4(0.04, 1.2, 0.95, 0.35) },
  uCardB: { value: new THREE.Vector4(0.11, 1, 0, 0) },
};

export const CARD_REFLECT_DECLS = `
  uniform vec4 uCard;
  uniform vec4 uCardB;
`;

export const CARD_REFLECT_BLOCK = `
  {
    if (uCardsOn > 0.001) {
      vec3 cardNormal = normalize(mix(vec3(0.0, 0.0, 1.0), normalize(nonPerturbedNormal), uCardB.x));
      vec3 cardDir = inverseTransformDirection(reflect(-geometryViewDir, cardNormal), viewMatrix);
      vec3 toUs = inverseTransformDirection(vec3(0.0, 0.0, 1.0), viewMatrix);
      vec4 cards = textureLod(uCards, cardDir, uCard.y);
      float ours = smoothstep(0.05, 0.35, dot(cardDir, toUs));
      float k = cards.a * ours * uCardsOn * uCard.x * (1.0 + uCard.w * pow(1.0 - facing, 2.0));
      vec3 c = cards.rgb / max(cards.a, 0.001) * uCard.z;
      float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(mix(vec3(grey), c, uCardB.y), uEdge * grey * 2.0, uCardB.z);
      outgoingLight = mix(outgoingLight, max(c, 0.0), clamp(k, 0.0, 1.0));
    }
  }
`;

export const GLASSES_UNIFORMS = {
  uGloss: { value: [0, 0, 0, 3] },
  uGlossSharp: { value: 220 },
  uLensA: { value: [0.008, 0.15, 0.3] },
  uLensB: { value: [0.5, 2.2, 1, 2] },
};

export const GLASSES_DECLS = `
  uniform vec4 uGloss;
  uniform float uGlossSharp;
  uniform vec3 uLensA;
  uniform vec4 uLensB;
  const vec2 PARTS_LENS_A[18] = vec2[18](vec2(-16.125, 71.194), vec2(-15.708, 71.611), vec2(-14.806, 71.889), vec2(-13.417, 72.056), vec2(-11.889, 72.056), vec2(-10.917, 71.750), vec2(-10.153, 71.264), vec2(-9.806, 70.708), vec2(-9.806, 70.014), vec2(-10.083, 69.319), vec2(-10.639, 68.694), vec2(-11.333, 68.208), vec2(-12.306, 68.000), vec2(-13.278, 68.208), vec2(-14.250, 68.625), vec2(-15.153, 69.250), vec2(-15.708, 69.875), vec2(-16.056, 70.569));
  const vec2 PARTS_LENS_B[18] = vec2[18](vec2(-6.542, 70.917), vec2(-6.056, 71.472), vec2(-5.639, 71.653), vec2(-5.222, 71.819), vec2(-4.111, 72.028), vec2(-2.722, 71.889), vec2(-1.750, 71.403), vec2(-1.333, 70.708), vec2(-1.194, 69.875), vec2(-1.403, 69.042), vec2(-2.028, 68.278), vec2(-2.931, 67.722), vec2(-3.972, 67.444), vec2(-4.806, 67.653), vec2(-5.639, 68.347), vec2(-6.056, 68.972), vec2(-6.403, 69.667), vec2(-6.681, 70.361));
  float partsOutline(vec2 p, vec2 v[18]) {
    float d = dot(p - v[0], p - v[0]);
    float s = 1.0;
    for (int i = 0, j = 17; i < 18; j = i, i++) {
      vec2 e = v[j] - v[i];
      vec2 w = p - v[i];
      vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
      d = min(d, dot(b, b));
      bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
      if (all(c) || all(not(c))) s = -s;
    }
    return s * sqrt(d);
  }
  vec3 partsStudio(vec3 d) {
    vec3 c = mix(vec3(0.015), vec3(0.6), smoothstep(-0.25, 0.7, d.y));
    c += 5.0 * smoothstep(0.72, 0.92, dot(d, normalize(vec3(-0.55, 0.6, 0.6))));
    c += 2.2 * smoothstep(0.1, 0.03, abs(d.x - 0.78)) * smoothstep(-0.4, 0.1, d.y) * smoothstep(0.6, 0.1, d.z);
    return c;
  }
`;

export const GLASSES_MASK = `
  float glassesPart = 0.0;
  float lensPart = 0.0;
  #ifndef PIECES
  if (L < 0.5) {
    vec3 p = vRest;
    float top = 72.0 + clamp((p.z + 22.0) / 5.0, 0.0, 1.0);
    float low = mix(67.1, 70.4, clamp((-p.z - 16.5) / 2.0, 0.0, 1.0));
    float inBox = step(6.0, p.x) * step(p.x, 17.5) * step(low, p.y) * step(p.y, top) * step(-26.0, p.z) * step(p.z, 2.0);
    if (inBox > 0.5) {
      float darkest = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
      glassesPart = 1.0 - smoothstep(0.07, 0.11, darkest);
      float inside = min(partsOutline(p.zy, PARTS_LENS_A), partsOutline(p.zy, PARTS_LENS_B));
      lensPart = (1.0 - smoothstep(-0.06, 0.06, inside));
    }
  }
  #endif
`;

export const GLASSES_ROUGH = `
  if (glassesPart > 0.001) {
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.01), glassesPart);
    roughnessFactor = mix(roughnessFactor, 0.08, glassesPart);
  }
`;

export const GLASSES_LIGHT = `
  if (glassesPart > 0.001) {
    vec3 n = normalize(mix(normal, nonPerturbedNormal, 0.8));
    vec3 r = inverseTransformDirection(reflect(-geometryViewDir, n), viewMatrix);
    vec3 env = partsStudio(r);
    if (uCardsOn > 0.001) {
      vec4 cards = textureLod(uCards, r, 1.0);
      env = mix(env, cards.rgb / max(cards.a, 0.001), cards.a * uCardsOn);
    }
    float fres = pow(1.0 - facing, 4.0);
    vec3 key = normalize((viewMatrix * vec4(-3.0, 6.0, 8.0, 0.0)).xyz);
    float spot = pow(max(dot(reflect(-geometryViewDir, n), key), 0.0), max(uGlossSharp, 1.0));
    vec3 c = vec3(uGloss.x) + env * (uGloss.y + uGloss.z * fres) + spot * uGloss.w;
    if (lensPart > 0.001) {
      vec3 rl = inverseTransformDirection(reflect(-geometryViewDir, nonPerturbedNormal), viewMatrix);
      float sky = smoothstep(-0.1, 0.12, rl.y);
      vec3 above = mix(uGround * 0.8 + 0.12, vec3(1.0), smoothstep(0.05, 0.7, rl.y)) * uLensB.x;
      vec3 below = vec3(0.004) + uGround * 0.02;
      vec3 seen = mix(below, above, sky);
      float window = smoothstep(0.26, 0.2, abs(rl.x + 0.32)) * smoothstep(0.19, 0.13, abs(rl.y - 0.48)) * smoothstep(0.08, 0.2, fract((rl.x + 0.32) * 4.2 + 0.5));
      seen += window * uLensB.y;
      if (uCardsOn > 0.001) {
        vec4 lensCards = textureLod(uCards, rl, uLensB.w);
        seen = mix(seen, lensCards.rgb / max(lensCards.a, 0.001), lensCards.a * uCardsOn * uLensB.z);
      }
      float shine = mix(uLensA.y, uLensA.z, pow(1.0 - facing, 3.0));
      c = mix(c, mix(vec3(uLensA.x), seen, clamp(shine, 0.0, 1.0)), lensPart);
    }
    outgoingLight = mix(outgoingLight, c, glassesPart);
  }
`;

const hexToVec3Expr = (hex: string) => {
  const comps = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join(", ");
  return `sRGBTransferEOTF(vec4(vec3(${comps}), 1.0)).rgb`;
};

const PATENT = {
  color: 0.55,
  rough: 0.08,
  mirror: 0.04,
  edge: 0.19,
  shine: 2,
  sharp: 160,
  tint: 0.25,
  cards: 1.3,
  smooth: 0.8,
};

export const PATENT_UNIFORMS = {
  uPatentA: { value: [PATENT.color, PATENT.rough, PATENT.mirror, PATENT.edge] },
  uPatentB: { value: [PATENT.shine, PATENT.sharp, PATENT.tint, PATENT.cards] },
  uPatentSmooth: { value: PATENT.smooth },
};

export const PATENT_DECLS = `
  uniform vec4 uPatentA;
  uniform vec4 uPatentB;
  uniform float uPatentSmooth;
`;

export const PATENT_MASK = `
  float shoe = 0.0;
  float shoeTone = 1.0;
  #ifndef PIECES
  if (L < 0.5) {
    float red = diffuseColor.r - max(diffuseColor.g, diffuseColor.b);
    float low = smoothstep(0.3500, 0.4500, 1.0 - (vRest.y - uMin.y) / uSize.y);
    float notSkin = smoothstep(-0.0100, 0.0200, diffuseColor.b - diffuseColor.g);
    shoe = smoothstep(0.0400, 0.1400, red) * low * notSkin;
    shoeTone = clamp(diffuseColor.r / 0.75, 0.35, 1.25);
  }
  #endif
`;

export const PATENT_ROUGH = `
  if (shoe > 0.001) {
    diffuseColor.rgb = mix(diffuseColor.rgb, ${hexToVec3Expr("#ff295e")} * uPatentA.x * shoeTone, shoe);
    roughnessFactor = mix(roughnessFactor, uPatentA.y, shoe);
    metalnessFactor = mix(metalnessFactor, 0.0, shoe);
  }
`;

export const PATENT_NORMAL = `
  if (shoe > 0.001) normal = normalize(mix(normal, nonPerturbedNormal, uPatentSmooth * shoe));
`;

export const PATENT_LIGHT = `
  if (shoe > 0.001) {
    vec3 keyDir = normalize((viewMatrix * vec4(-3.0, 6.0, 8.0, 0.0)).xyz);
    vec3 seen = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    vec3 studio = mix(vec3(0.015), vec3(0.55), smoothstep(-0.25, 0.7, seen.y));
    studio += 5.0 * smoothstep(0.72, 0.92, dot(seen, normalize(vec3(-0.55, 0.6, 0.6))));
    studio += 2.2 * smoothstep(0.1, 0.03, abs(seen.x - 0.78)) * smoothstep(-0.4, 0.1, seen.y) * smoothstep(0.6, 0.1, seen.z);
    if (uCardsOn > 0.001) {
      vec4 cards = textureLod(uCards, seen, 1.0);
      studio = mix(studio, cards.rgb / max(cards.a, 0.001) * uPatentB.w, cards.a * uCardsOn);
    }
    float shine = max(dot(reflect(-geometryViewDir, normal), keyDir), 0.0);
    float fres = pow(1.0 - facing, 5.0);
    vec3 mirror = studio * mix(vec3(1.0), ${hexToVec3Expr("#ff429e")}, uPatentB.z) * (uPatentA.z + uPatentA.w * fres) + pow(shine, max(uPatentB.y, 1.0)) * uPatentB.x;
    outgoingLight = mix(outgoingLight, outgoingLight + mirror, shoe);
  }
`;

export const LOOK_HEAD = `
  ${AVATAR_LOOKS.map((name, idx) => `#define L_${name.toUpperCase()} ${idx + 1}.0`).join("\n")}
  uniform float uLookFrom;
  uniform float uLookTo;
  uniform vec4 uGrade;
  uniform float uSweep;
  uniform float uTime;
  uniform sampler2D uBehind;
  uniform vec2 uScreen;
  uniform vec3 uGround;
  uniform vec4 uGlassA;
  uniform vec4 uGlassB;
  uniform vec3 uGlassTint;
  uniform vec3 uGlassDeep;
  uniform vec4 uCracks[3];
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1) * 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + 1.0), f.x), f.y),
      f.z);
  }
  vec3 hue(float h) {
    return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  }
  vec3 cellAt(vec3 c) {
    vec3 p = fract(c * vec3(0.1031, 0.103, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }
  vec2 shard(vec3 p) {
    vec3 at = floor(p);
    vec3 in_ = fract(p);
    float first = 64.0;
    float second = 64.0;
    vec3 home = vec3(0.0);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 d = g + cellAt(at + g) - in_;
      float dist = dot(d, d);
      if (dist < first) { second = first; first = dist; home = at + g; }
      else if (dist < second) second = dist;
    }
    return vec2(sqrt(second) - sqrt(first), cellAt(home).x);
  }
`;

export const LOOK_FINAL = `
  {
    float facing = clamp(dot(nonPerturbedNormal, geometryViewDir), 0.0, 1.0);
    if (L == L_GLASS) {
      float edge = pow(1.0 - facing, 2.2);
      vec2 wide = vec2(uScreen.y / uScreen.x, 1.0);
      vec2 at = gl_FragCoord.xy / uScreen - normal.xy * (uGlassA.x + uGlassA.y * edge) * wide;
      float crack = 0.0;
      float shardLight = 0.0;
      for (int i = 0; i < 3; i++) {
        float reach = uCracks[i].w;
        if (reach <= 0.0) continue;
        vec3 from = q - uCracks[i].xyz;
        float far = length(from);
        if (far >= reach) continue;
        float ragged = far < reach * 0.51 ? reach : reach * (0.72 + 0.28 * noise3(q * 1.6 + float(i) * 9.0));
        if (far >= ragged) continue;
        vec2 s = shard((from / max(far, 1e-3)) * (3.4 + 1.5 * log(far + 0.22)) + float(i) * 5.0);
        float inside = smoothstep(ragged, ragged * 0.72, far);
        float line = 1.0 - smoothstep(0.0, max(fwidth(s.x) * 1.3, 0.008) * (0.55 + 0.75 * inside), s.x);
        crack = max(crack, line);
        shardLight += (s.y - 0.5) * inside;
        at += (vec2(s.y, fract(s.y * 7.13)) - 0.5) * 0.034 * inside * wide;
      }
      vec2 parted = normal.xy * uGlassA.w * (uGlassA.x + uGlassA.y * edge) * wide;
      float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
      float level = log2(max(1.0, 0.7 * uGlassA.z * float(textureSize(uBehind, 0).y)));
      int reads = uGlassA.z > 0.0 ? 8 : 1;
      vec3 seen = vec3(0.0);
      for (int i = 0; i < reads; i++) {
        float turn = spin + float(i) * 2.39996;
        vec2 p = at + vec2(cos(turn), sin(turn)) * sqrt((float(i) + 0.5) / float(reads)) * uGlassA.z * wide;
        seen.r += textureLod(uBehind, p - parted, level).r;
        seen.g += textureLod(uBehind, p, level).g;
        seen.b += textureLod(uBehind, p + parted, level).b;
      }
      seen /= float(reads);
      vec3 through = mix(uGlassTint, uGlassDeep, edge);
      vec3 surface = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.299, 0.587, 0.114))), 0.35);
      outgoingLight = mix(seen * uGround * through, surface, clamp(uGlassB.z + uGlassB.w * edge, 0.0, 1.0));
      outgoingLight = mix(outgoingLight * (1.0 + shardLight * 0.22), vec3(1.0), crack * 0.92);
    }
    if (L < 0.5) {
      vec3 baseTex = diffuseColor.rgb;
      float keyShade = clamp(dot(normal, normalize(vec3(-0.32, 0.52, 0.85))) * 0.5 + 0.5, 0.0, 1.0);
      float sculpt = mix(0.84, 1.05, smoothstep(0.05, 0.95, keyShade));
      float backShade = mix(0.76, 1.0, smoothstep(-0.08, 0.08, vRest.z));
      float rim = pow(1.0 - facing, 3.2) * 0.08;
      vec3 c = baseTex * sculpt * backShade + vec3(rim);
      c *= uGrade.w;
      c = max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, uGrade.y), 0.0);
      c = 0.18 * pow(max(c / 0.18, vec3(0.0001)), vec3(uGrade.z));
      outgoingLight = mix(c, vec3(1.0), max(uGrade.x, 0.0));
    }
    ${CARD_REFLECT_BLOCK}
    outgoingLight = mix(outgoingLight, uEdge, burn);
    diffuseColor.a = 1.0;
  }`;

export const TUBE_RADIUS = 32;
export const TUBE_HEIGHT = 220;
export const TUBE_SEGMENTS_X = 160;
export const TUBE_CELL_SIZE = (2 * Math.PI * TUBE_RADIUS) / TUBE_SEGMENTS_X;
export const TUBE_TWIST = 0.06;
export const TUBE_RISE = 0.2;

export const TUBE_VERT = `
uniform float uFlat;
uniform float uUnscale;
uniform float uBendH;
uniform float uBendV;
varying vec2 vUv;
varying float vY;
void main() {
  vUv = uv;
  vY = position.y;
  float theta = uv.x * 6.2831853;
  vec3 laid = vec3(-${TUBE_RADIUS.toFixed(1)} * (theta - 3.1415927) * uUnscale, position.y, -${TUBE_RADIUS.toFixed(1)});
  vec4 at = projectionMatrix * modelViewMatrix * vec4(mix(position, laid, uFlat), 1.0);
  if (at.w > 0.0) {
    vec2 q = clamp(at.xy / at.w, -1.0, 1.0);
    at.xy *= 1.0 - ${(0.15).toFixed(3)} * ((1.0 - q.x * q.x) * uBendH + (1.0 - q.y * q.y) * uBendV) * (1.0 - uFlat);
  }
  gl_Position = at;
}`;

export const TUBE_FRAG = `
uniform float uScroll;
uniform float uFlat;
uniform float uAlpha;
uniform float uStrength;
uniform vec3 uColor;
uniform float uLine;
varying vec2 vUv;
varying float vY;
float lines(vec2 p) {
  vec2 d = abs(fract(p - 0.5) - 0.5);
  vec2 w = fwidth(p);
  float px = max(uLine, 1.0);
  vec2 l = 1.0 - smoothstep(vec2(0.0), w * px, d);
  return max(l.x, l.y) * uLine / px;
}
void main() {
  vec2 p = vec2(
    vUv.x * ${TUBE_SEGMENTS_X.toFixed(1)} + uScroll * ${((TUBE_TWIST * CARD_ANGLE_STEP) / (2 * Math.PI) * TUBE_SEGMENTS_X).toFixed(4)} * (1.0 - uFlat),
    (vY - uScroll * ${(TUBE_RISE * CARD_Y_STEP).toFixed(4)}) / ${TUBE_CELL_SIZE.toFixed(4)}
  );
  float a = lines(p / 4.0) * uStrength;
  a *= 1.0 - smoothstep(${(TUBE_HEIGHT / 2 - 40).toFixed(1)}, ${(TUBE_HEIGHT / 2).toFixed(1)}, abs(vY));
  gl_FragColor = vec4(uColor, a * uAlpha);
  #include <colorspace_fragment>
}`;

export const TRAIL_BLOOM_POW = 1.4;

export const TRAIL_LAYER_FRAG = `
  uniform sampler2D uAvatar;
  uniform vec4 uBox;
  uniform float uTrailWarp;
  uniform sampler2D uTrail;
  uniform float uTrailOn;
  uniform float uTrailBlur;
  vec4 trailField(vec2 uv) {
    float r = uTrailBlur;
    return (
      texture2D(uTrail, uv + vec2(-r, -r)) + texture2D(uTrail, uv + vec2(r, -r)) +
      texture2D(uTrail, uv + vec2(-r, r)) + texture2D(uTrail, uv + vec2(r, r)) +
      2.0 * (texture2D(uTrail, uv + vec2(0.0, -r)) + texture2D(uTrail, uv + vec2(-r, 0.0)) +
             texture2D(uTrail, uv + vec2(r, 0.0)) + texture2D(uTrail, uv + vec2(0.0, r))) +
      4.0 * texture2D(uTrail, uv)
    ) / 16.0;
  }
  uniform vec2 uViewport;
  uniform vec3 uTrailLow;
  uniform vec3 uTrailMid;
  uniform vec3 uTrailHigh;
  uniform float uTrailSign;
  uniform vec2 uTrailGlow;
  vec3 trailColor(float b) {
    float speed = clamp(b, 0.0, 1.0);
    vec3 ramp = mix(mix(uTrailLow, uTrailMid, smoothstep(0.0, 0.5, speed)), uTrailHigh, smoothstep(0.5, 1.0, speed));
    float glow = clamp(pow(uTrailGlow.y / max(1.0 - speed, 0.001), ${TRAIL_BLOOM_POW.toFixed(3)}), 0.0, 4.0);
    return ramp * speed * (1.0 + glow) * uTrailGlow.x;
  }
  vec3 withTrail(vec3 linear, vec3 trail) {
    vec3 shown = clamp(sRGBTransferOETF(vec4(linear, 1.0)).rgb + uTrailSign * trail, 0.0, 1.0);
    return sRGBTransferEOTF(vec4(shown, 1.0)).rgb;
  }
  vec4 himAt(vec2 at) {
    if (at.x < uBox.x || at.y < uBox.y || at.x > uBox.z || at.y > uBox.w) return vec4(0.0);
    return texture2D(uAvatar, at);
  }
  void main() {
    vec2 uv = gl_FragCoord.xy / uViewport;
    bool on = uTrailOn > 0.5;
    vec4 field = on ? trailField(uv) : vec4(0.0);
    vec4 avatar = himAt(uv + field.rg * uTrailWarp);
    if (avatar.a < 0.002) discard;
    vec4 him = on ? vec4(withTrail(avatar.rgb / avatar.a, trailColor(field.b)) * avatar.a, avatar.a) : avatar;
    gl_FragColor = vec4(him.rgb / him.a, him.a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`;

export const EDGE_LENS_SHADER = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uBand: { value: 0.12 },
    uNegative: { value: new THREE.Vector3() },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uBand;
    uniform vec3 uNegative;
    varying vec2 vUv;
    vec2 lens(vec2 uv, float spread) {
      float d = min(uv.y, 1.0 - uv.y);
      float t = clamp(1.0 - d / uBand, 0.0, 1.0);
      float k = t * t * (3.0 - 2.0 * t) * spread;
      float x = 0.5 + (uv.x - 0.5) / (1.0 + 0.3 * k);
      float ds = uBand - max(uBand - d, 0.0) / (1.0 + 0.9 * k);
      ds = d < uBand ? ds : d;
      return vec2(x, uv.y < 0.5 ? ds : 1.0 - ds);
    }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (min(vUv.y, 1.0 - vUv.y) < uBand) {
        c = texture2D(tDiffuse, lens(vUv, 1.0));
        c.r = texture2D(tDiffuse, lens(vUv, 1.1)).r;
        c.b = texture2D(tDiffuse, lens(vUv, 0.9)).b;
      }
      gl_FragColor = c;
      #include <colorspace_fragment>
      float a = max(gl_FragColor.a, 0.0001);
      gl_FragColor.rgb = abs(gl_FragColor.rgb / a - uNegative) * gl_FragColor.a;
    }
  `,
};

export const AVATAR_HEIGHT_CONST = AVATAR_HEIGHT;
