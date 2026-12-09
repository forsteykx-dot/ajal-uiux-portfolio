import * as THREE from "three";
import {
  CARD_REFLECT_DECLS,
  CARD_REFLECT_UNIFORMS,
  LOOK_FINAL,
  LOOK_HEAD,
} from "./shaders";
import { AVATAR_HEIGHT, clamp, damp } from "./utils";

async function withRetries<T>(fn: () => Promise<T>, delays = [800, 2500]): Promise<T> {
  for (const ms of delays) {
    try {
      return await fn();
    } catch (err) {
      console.warn("avatar: trying again", err);
      await new Promise((r) => setTimeout(r, ms));
    }
  }
  return fn();
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });
}

function medianOf(arr: number[]): number {
  arr.sort((a, b) => a - b);
  return arr[arr.length >> 1];
}

function edt1d(f: Float32Array, n: number, out: Float32Array, v: Int32Array, z: Float32Array): void {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = 0;
    while (true) {
      const r = v[k];
      s = (f[q] + q * q - (f[r] + r * r)) / (2 * q - 2 * r);
      if (s > z[k]) break;
      k--;
      if (k < 0) {
        k = 0;
        break;
      }
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const dx = q - v[k];
    out[q] = dx * dx + f[v[k]];
  }
}

function computeDistanceField(inside: Uint8Array, w: number, h: number): Float32Array {
  const inf = 1e9;
  const dt = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    dt[i] = inside[i] ? inf : 0;
  }
  const maxDim = Math.max(w, h);
  const f = new Float32Array(maxDim);
  const d = new Float32Array(maxDim);
  const v = new Int32Array(maxDim);
  const z = new Float32Array(maxDim + 1);

  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = dt[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) dt[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) f[x] = dt[row + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) dt[row + x] = Math.sqrt(d[x]);
  }
  return dt;
}

interface ProcessedSubject {
  colorMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  geometry: THREE.BufferGeometry;
}

function buildSculptedSubject(img: HTMLImageElement): ProcessedSubject {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w;
  srcCanvas.height = h;
  const srcCtx = srcCanvas.getContext("2d")!;
  srcCtx.drawImage(img, 0, 0, w, h);
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  // Estimate per-row backdrop gradient from outer 16px margins
  const bgR = new Float32Array(h);
  const bgG = new Float32Array(h);
  const bgB = new Float32Array(h);
  for (let y = 0; y < h; y++) {
    const rs: number[] = [];
    const gs: number[] = [];
    const bs: number[] = [];
    for (let x = 0; x < 16; x++) {
      const iL = (y * w + x) * 4;
      const iR = (y * w + (w - 1 - x)) * 4;
      rs.push(srcData[iL], srcData[iR]);
      gs.push(srcData[iL + 1], srcData[iR + 1]);
      bs.push(srcData[iL + 2], srcData[iR + 2]);
    }
    bgR[y] = medianOf(rs);
    bgG[y] = medianOf(gs);
    bgB[y] = medianOf(bs);
  }

  const isFloorReflection = (x: number, y: number): boolean =>
    y >= Math.round(h * 0.9357) ||
    (y >= Math.round(h * 0.8597) && x > Math.round(w * 0.4508)) ||
    (y >= Math.round(h * 0.9226) && x > Math.round(w * 0.322));

  const waistY = Math.round(h * 0.3766);
  const pocketY = Math.round(h * 0.3697);

  const isBgPixel = (x: number, y: number): boolean => {
    if (isFloorReflection(x, y)) return true;
    const p = (y * w + x) * 4;
    const r = srcData[p];
    const g = srcData[p + 1];
    const b = srcData[p + 2];
    if (Math.max(r, g, b) < 80) return false;
    // Protect genuine purple cargo pants below waist (dark green channel, saturated violet/plum)
    if (y > waistY && g < 88 && b > g + 30) return false;
    const dr = r - bgR[y];
    const dg = g - bgG[y];
    const db = b - bgB[y];
    const dist = Math.hypot(dr, dg, db);
    const nx = (x - w * 0.5) / (w * 0.5);
    const cx = 1 - nx * nx;
    return b - r > 30 && dist < 72 + 45 * cx;
  };

  // Flood-fill backdrop starting from borders + upper-zone enclosed studio backdrop holes (arm loop)
  const vis = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;

  const pushSeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (!vis[idx] && isBgPixel(x, y)) {
      vis[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x === 0 || x === w - 1 || y === 0 || y === h - 1 || isFloorReflection(x, y) || (y < pocketY && isBgPixel(x, y))) {
        pushSeed(x, y);
      }
    }
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    if (cx > 0) pushSeed(cx - 1, cy);
    if (cx + 1 < w) pushSeed(cx + 1, cy);
    if (cy > 0) pushSeed(cx, cy - 1);
    if (cy + 1 < h) pushSeed(cx, cy + 1);
  }

  // Keep only the largest foreground connected component
  const compVis = new Uint8Array(w * h);
  const fgMask = new Uint8Array(w * h);
  let bestCount = 0;
  let bestPixels: number[] = [];

  for (let i = 0; i < w * h; i++) {
    if (vis[i] || compVis[i]) continue;
    compVis[i] = 1;
    let cHead = 0;
    let cTail = 0;
    queue[cTail++] = i;
    while (cHead < cTail) {
      const cur = queue[cHead++];
      const cx = cur % w;
      const cy = (cur / w) | 0;
      const tryPush = (nx: number, ny: number) => {
        const ni = ny * w + nx;
        if (!vis[ni] && !compVis[ni]) {
          compVis[ni] = 1;
          queue[cTail++] = ni;
        }
      };
      if (cx > 0) tryPush(cx - 1, cy);
      if (cx + 1 < w) tryPush(cx + 1, cy);
      if (cy > 0) tryPush(cx, cy - 1);
      if (cy + 1 < h) tryPush(cx, cy + 1);
    }
    if (cTail > bestCount) {
      bestCount = cTail;
      bestPixels = Array.from(queue.subarray(0, cTail));
    }
  }

  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  for (let i = 0; i < bestPixels.length; i++) {
    const idx = bestPixels[i];
    fgMask[idx] = 1;
    const x = idx % w;
    const y = (idx / w) | 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const pad = 6;
  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const x1 = Math.min(w - 1, maxX + pad);
  const y1 = Math.min(h - 1, maxY + pad);
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;

  // Build cropped texture with smooth perimeter decontamination & mipmap edge dilation
  const outCanvas = document.createElement("canvas");
  outCanvas.width = cw;
  outCanvas.height = ch;
  const outCtx = outCanvas.getContext("2d")!;
  const outImg = outCtx.createImageData(cw, ch);
  const outData = outImg.data;
  const cropMask = new Uint8Array(cw * ch);

  for (let cy = 0; cy < ch; cy++) {
    const sy = y0 + cy;
    for (let cx = 0; cx < cw; cx++) {
      const sx = x0 + cx;
      const si = (sy * w + sx) * 4;
      const di = (cy * cw + cx) * 4;
      const on = fgMask[sy * w + sx];
      cropMask[cy * cw + cx] = on;
      outData[di] = srcData[si];
      outData[di + 1] = srcData[si + 1];
      outData[di + 2] = srcData[si + 2];
      outData[di + 3] = on ? 255 : 0;
    }
  }

  // Smooth 1px silhouette fringe + remove residual purple/cyan backdrop spill on border pixels
  for (let cy = 1; cy < ch - 1; cy++) {
    const sy = y0 + cy;
    for (let cx = 1; cx < cw - 1; cx++) {
      const idx = cy * cw + cx;
      if (!cropMask[idx]) continue;
      let fgNeighbors = 0;
      let avgR = 0;
      let avgG = 0;
      let avgB = 0;
      let solidCount = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const ni = (cy + oy) * cw + (cx + ox);
          if (cropMask[ni]) {
            fgNeighbors++;
            if (ox || oy) {
              const p = ni * 4;
              avgR += outData[p];
              avgG += outData[p + 1];
              avgB += outData[p + 2];
              solidCount++;
            }
          }
        }
      }
      if (fgNeighbors < 9 && solidCount > 0) {
        const di = idx * 4;
        const r = outData[di];
        const g = outData[di + 1];
        const b = outData[di + 2];
        const distBg = Math.hypot(r - bgR[sy], g - bgG[sy], b - bgB[sy]);
        if (b - r > 18 && distBg < 95) {
          outData[di] = Math.round(r * 0.4 + (avgR / solidCount) * 0.6);
          outData[di + 1] = Math.round(g * 0.4 + (avgG / solidCount) * 0.6);
          outData[di + 2] = Math.round(b * 0.4 + (avgB / solidCount) * 0.6);
        }
        if (fgNeighbors <= 4) outData[di + 3] = 175;
        else if (fgNeighbors <= 7) outData[di + 3] = 225;
      }
    }
  }

  // Dilate foreground RGB outward 4px into transparent border so bilinear/mipmap filtering never bleeds backdrop
  let dilateSrc = new Uint8Array(cropMask);
  for (let pass = 0; pass < 4; pass++) {
    const nextMask = new Uint8Array(dilateSrc);
    for (let cy = 1; cy < ch - 1; cy++) {
      for (let cx = 1; cx < cw - 1; cx++) {
        const idx = cy * cw + cx;
        if (dilateSrc[idx]) continue;
        let rr = 0;
        let gg = 0;
        let bb = 0;
        let cnt = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const ni = (cy + oy) * cw + (cx + ox);
            if (dilateSrc[ni]) {
              const p = ni * 4;
              rr += outData[p];
              gg += outData[p + 1];
              bb += outData[p + 2];
              cnt++;
            }
          }
        }
        if (cnt > 0) {
          const p = idx * 4;
          outData[p] = Math.round(rr / cnt);
          outData[p + 1] = Math.round(gg / cnt);
          outData[p + 2] = Math.round(bb / cnt);
          nextMask[idx] = 1;
        }
      }
    }
    dilateSrc = nextMask;
  }

  outCtx.putImageData(outImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(outCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;
  colorMap.minFilter = THREE.LinearMipmapLinearFilter;
  colorMap.magFilter = THREE.LinearFilter;
  colorMap.wrapS = colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.needsUpdate = true;

  // Compute cropped tangent-space normal map from subtle smoothed luma folds for 3D fabric relief
  const nw = 256;
  const nh = Math.round(256 * (ch / cw));
  const luma = new Float32Array(nw * nh);
  for (let ny = 0; ny < nh; ny++) {
    const sy = Math.min(ch - 1, Math.floor((ny / (nh - 1)) * (ch - 1)));
    for (let nx = 0; nx < nw; nx++) {
      const sx = Math.min(cw - 1, Math.floor((nx / (nw - 1)) * (cw - 1)));
      const p = (sy * cw + sx) * 4;
      luma[ny * nw + nx] = (0.299 * outData[p] + 0.587 * outData[p + 1] + 0.114 * outData[p + 2]) / 255;
    }
  }
  const nData = new Uint8Array(nw * nh * 4);
  const strength = 2.1;
  for (let ny = 0; ny < nh; ny++) {
    const ym = Math.max(0, ny - 1);
    const yp = Math.min(nh - 1, ny + 1);
    for (let nx = 0; nx < nw; nx++) {
      const xm = Math.max(0, nx - 1);
      const xp = Math.min(nw - 1, nx + 1);
      const gx = (luma[ny * nw + xp] - luma[ny * nw + xm]) * strength;
      const gy = (luma[yp * nw + nx] - luma[ym * nw + nx]) * strength;
      const len = Math.hypot(gx, gy, 1);
      const p = (ny * nw + nx) * 4;
      nData[p] = Math.round((-gx / len * 0.5 + 0.5) * 255);
      nData[p + 1] = Math.round((gy / len * 0.5 + 0.5) * 255);
      nData[p + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
      nData[p + 3] = 255;
    }
  }
  const normalMap = new THREE.DataTexture(nData, nw, nh, THREE.RGBAFormat);
  normalMap.minFilter = THREE.LinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.flipY = true;
  normalMap.needsUpdate = true;

  // Build volumetric closed 3D geometry from the cropped silhouette mask
  const gw = 152;
  const gh = Math.round(gw * (ch / cw));
  const gridInside = new Uint8Array(gw * gh);
  const gridLuma = new Float32Array(gw * gh);

  for (let gy = 0; gy < gh; gy++) {
    const cy = Math.min(ch - 1, Math.round((gy / (gh - 1)) * (ch - 1)));
    for (let gx = 0; gx < gw; gx++) {
      const cx = Math.min(cw - 1, Math.round((gx / (gw - 1)) * (cw - 1)));
      // Sample 3x3 neighborhood so thin fingers & hair tips never get dropped
      let hit = 0;
      for (let oy = -2; oy <= 2 && !hit; oy += 2) {
        const py = clamp(cy + oy, 0, ch - 1);
        for (let ox = -2; ox <= 2; ox += 2) {
          const px = clamp(cx + ox, 0, cw - 1);
          if (cropMask[py * cw + px]) {
            hit = 1;
            break;
          }
        }
      }
      gridInside[gy * gw + gx] = hit;
      const p = (cy * cw + cx) * 4;
      gridLuma[gy * gw + gx] = (0.299 * outData[p] + 0.587 * outData[p + 1] + 0.114 * outData[p + 2]) / 255;
    }
  }

  const dist = computeDistanceField(gridInside, gw, gh);
  // Smooth distance field twice for fluid organic curvature
  let smoothD = dist;
  for (let pass = 0; pass < 2; pass++) {
    const nextD = new Float32Array(gw * gh);
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        const idx = gy * gw + gx;
        if (!gridInside[idx]) continue;
        let sum = 0;
        let cnt = 0;
        for (let oy = -1; oy <= 1; oy++) {
          const py = gy + oy;
          if (py < 0 || py >= gh) continue;
          for (let ox = -1; ox <= 1; ox++) {
            const px = gx + ox;
            if (px < 0 || px >= gw) continue;
            sum += smoothD[py * gw + px];
            cnt++;
          }
        }
        nextD[idx] = sum / cnt;
      }
    }
    smoothD = nextD;
  }

  const aspect = cw / ch;
  const width3D = AVATAR_HEIGHT * aspect;
  const height3D = AVATAR_HEIGHT;
  const thickness = 0.68;
  const maxBodyRad = gw * 0.115;

  const frontZ = new Float32Array(gw * gh);
  const backZ = new Float32Array(gw * gh);

  for (let gy = 0; gy < gh; gy++) {
    const ny = gy / (gh - 1); // 0 = top, 1 = bottom
    for (let gx = 0; gx < gw; gx++) {
      const idx = gy * gw + gx;
      const d = smoothD[idx];
      if (!gridInside[idx] || d <= 0.01) {
        frontZ[idx] = backZ[idx] = 0;
        continue;
      }
      const nx = gx / (gw - 1);
      // Smooth rounded elliptical profile + subtle fabric fold relief + pose parallax
      const profile = Math.pow(clamp(d / maxBodyRad, 0, 1), 0.54);
      const foldRelief = (gridLuma[idx] - 0.5) * 0.08 * clamp(d / 3, 0, 1);

      // Dynamic 3D pose Z-offset: extended pointing arm, front bent hand, forward left knee/shoe vs trailing back leg
      let poseZ = 0;
      if (nx > 0.64 && ny < 0.36) poseZ += 0.18 * smoothstep01((nx - 0.64) / 0.36);
      if (nx < 0.44 && ny > 0.14 && ny < 0.44) poseZ += 0.16 * smoothstep01((0.44 - nx) / 0.25);
      if (nx < 0.54 && ny > 0.46) poseZ += 0.16 * smoothstep01((ny - 0.46) / 0.35);
      if (nx > 0.56 && ny > 0.56) poseZ -= 0.16 * smoothstep01((nx - 0.56) / 0.3);

      const halfZ = Math.max(0.02, thickness * profile + foldRelief);
      frontZ[idx] = poseZ + halfZ;
      backZ[idx] = poseZ - halfZ * 0.92;
    }
  }

  // Emit closed watertight Front & Back vertices + boundary seam welds
  const activeQuad = new Uint8Array((gw - 1) * (gh - 1));
  for (let gy = 0; gy < gh - 1; gy++) {
    for (let gx = 0; gx < gw - 1; gx++) {
      const a = gy * gw + gx;
      const b = (gy + 1) * gw + gx;
      const c = (gy + 1) * gw + (gx + 1);
      const d = gy * gw + (gx + 1);
      if (gridInside[a] + gridInside[b] + gridInside[c] + gridInside[d] >= 3) {
        activeQuad[gy * (gw - 1) + gx] = 1;
      }
    }
  }

  const frontMap = new Int32Array(gw * gh).fill(-1);
  const backMap = new Int32Array(gw * gh).fill(-1);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const getVertex = (gx: number, gy: number, isFront: boolean): number => {
    const idx = gy * gw + gx;
    const isBoundary = !gridInside[idx] || frontZ[idx] === backZ[idx];
    const map = isFront || isBoundary ? frontMap : backMap;
    if (map[idx] >= 0) return map[idx];
    const vIdx = positions.length / 3;
    map[idx] = vIdx;
    const px = (gx / (gw - 1) - 0.5) * width3D;
    const py = (0.5 - gy / (gh - 1)) * height3D;
    const pz = isBoundary ? (frontZ[idx] + backZ[idx]) * 0.5 : isFront ? frontZ[idx] : backZ[idx];
    positions.push(px, py, pz);
    uvs.push(gx / (gw - 1), 1 - gy / (gh - 1));
    return vIdx;
  };

  for (let gy = 0; gy < gh - 1; gy++) {
    for (let gx = 0; gx < gw - 1; gx++) {
      if (!activeQuad[gy * (gw - 1) + gx]) continue;
      const fa = getVertex(gx, gy, true);
      const fb = getVertex(gx, gy + 1, true);
      const fc = getVertex(gx + 1, gy + 1, true);
      const fd = getVertex(gx + 1, gy, true);
      indices.push(fa, fb, fc, fa, fc, fd);

      const ba = getVertex(gx, gy, false);
      const bb = getVertex(gx, gy + 1, false);
      const bc = getVertex(gx + 1, gy + 1, false);
      const bd = getVertex(gx + 1, gy, false);
      indices.push(ba, bc, bb, ba, bd, bc);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();

  return { colorMap, normalMap, geometry };
}

function smoothstep01(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

const SWEEP_IN_S = 1.6;
const SWEEP_OUT_S = 1.8;
const SWEEP_BAND = 0.07;
const BURN_COLOR = new THREE.Color("#ff295e");
const NO_LOOK = -1;
const CRACK_REACHES = [1.25, 1.8, 9];
const CRACK_BLOWS: Array<[number, number, number]> = [
  [0.44, 0.72, 0.6],
  [0.56, 0.44, 0.5],
  [0.5, 0.58, 0.55],
];
const CRACK_SPEED = 13;
const SHATTER_LIFE = 1.7;
const MEND_AT = 1.05;
const FLY_REACH = 0.8;
const GIVE_MAX_WAIT = 3;
const GRAVITY_PULL = 1.5;
const ZERO_G_SHATTER_PACE = 0.3;
const SHARD_CELL: [number, number, number] = [0.5, 0.72, 0.5];
const SHARD_SPLIT_CHANCE = 0.45;
const SHARD_YIELD_EVERY = 5000;

const BASE_YAW = 0;
const GRAB_TUNING = { yaw: 0.011, pitch: 0.004, tipMax: 0.5, friction: 2.2, level: 2.4 };

export interface AvatarTune {
  veil: number;
  shine: number;
  metal: number;
  relief: number;
  exposure: number;
  contrast: number;
  saturation: number;
  glassReflect: number;
  glassRim: number;
  glassShine: number;
  glassFrost: number;
  glassBend: number;
  glassEdgeBend: number;
  glassParting: number;
  glassFolds: number;
}

export class Avatar {
  group = new THREE.Group();
  mesh?: THREE.Mesh & { isSkinnedMesh?: boolean; skeleton?: THREE.Skeleton; bindMatrix?: THREE.Matrix4 };
  body: THREE.Object3D = new THREE.Group();
  uTime = { value: 0 };
  uEdge = { value: BURN_COLOR.clone() };
  uLookFrom = { value: NO_LOOK };
  uLookTo = { value: NO_LOOK };
  uSweep = { value: 1 };
  uBehind: { value: THREE.Texture | null } = { value: null };
  uScreen = { value: new THREE.Vector2(1, 1) };
  uGround = { value: new THREE.Color(1, 1, 1) };
  uGlassA = { value: new THREE.Vector4(0.016, 0.05, 0.0065, 0.5) };
  uGlassB = { value: new THREE.Vector4(0.55, 0.2, 0.11, 0.68) };
  uGlassTint = { value: new THREE.Vector3(0.975, 0.98, 0.995) };
  uGrade = { value: new THREE.Vector4(0, 1, 1, 1) };
  cloth?: AvatarTune;
  uGlassDeep = { value: new THREE.Vector3(0.5, 0.56, 0.74) };
  uCards: { value: THREE.CubeTexture | null } = { value: null };
  uCardsOn = { value: 0 };
  turn = new THREE.Quaternion();
  euler = new THREE.Euler();
  weightless = false;
  weight = 0;
  uCracks = { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] };
  cracksTo = [0, 0, 0];
  blows = 0;
  pieces?: THREE.Mesh;
  piecesReady = false;
  giving = -1;
  uShatter = { value: -1 };
  uPull = { value: 0 };
  pace = 1;
  broken = false;
  sweep = 1;
  wanted = 0;
  shown = false;
  present = true;
  lean = 0;
  grabYaw = 0;
  grabPitch = 0;
  grabSpin = 0;
  grabbing = false;
  scale = 1;
  center = 0;
  sample: number[] = [];
  outlineCache = new Float32Array();
  v = new THREE.Vector3();
  triangles = new Float32Array();
  spans = new Float32Array();
  inverse = new THREE.Matrix4();
  local = new THREE.Ray();
  own?: { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial };

  async load(imageUrl: string): Promise<void> {
    const img = await withRetries(() => loadHtmlImage(imageUrl));
    const { colorMap, normalMap, geometry } = buildSculptedSubject(img);

    const mat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughness: 0.72,
      metalness: 0,
      transparent: true,
      alphaTest: 0.08,
    });

    const bbox = geometry.boundingBox!;
    const vertCount = geometry.attributes.position.count;
    for (let i = 0; i < vertCount; i += 6) this.sample.push(i);

    const mesh = new THREE.Mesh(geometry, mat);
    mesh.frustumCulled = false;

    this.body = new THREE.Group();
    this.body.add(mesh);
    this.body.updateMatrixWorld(true);
    this.mesh = mesh;
    this.readTriangles(mesh);

    let minY = Infinity;
    let maxY = -Infinity;
    for (const idx of this.sample) {
      const y = this.v.fromBufferAttribute(geometry.attributes.position, idx).applyMatrix4(mesh.matrixWorld).y;
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    this.scale = AVATAR_HEIGHT / (maxY - minY);
    this.center = (minY + maxY) / 2;
    this.group.add(this.body);

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.uniforms.uEdge = this.uEdge;
      shader.uniforms.uLookFrom = this.uLookFrom;
      shader.uniforms.uLookTo = this.uLookTo;
      shader.uniforms.uSweep = this.uSweep;
      shader.uniforms.uBehind = this.uBehind;
      shader.uniforms.uScreen = this.uScreen;
      shader.uniforms.uGround = this.uGround;
      shader.uniforms.uGlassA = this.uGlassA;
      shader.uniforms.uGlassB = this.uGlassB;
      shader.uniforms.uGlassTint = this.uGlassTint;
      shader.uniforms.uGlassDeep = this.uGlassDeep;
      shader.uniforms.uGrade = this.uGrade;
      shader.uniforms.uCracks = this.uCracks;
      shader.uniforms.uShatter = this.uShatter;
      shader.uniforms.uPull = this.uPull;
      Object.assign(shader.uniforms, CARD_REFLECT_UNIFORMS);
      shader.uniforms.uCards = this.uCards;
      shader.uniforms.uCardsOn = this.uCardsOn;
      shader.uniforms.uMin = { value: new THREE.Vector2(bbox.min.x, bbox.min.y) };
      shader.uniforms.uSize = { value: new THREE.Vector2(bbox.max.x - bbox.min.x, bbox.max.y - bbox.min.y) };
      shader.uniforms.uMidZ = { value: (bbox.min.z + bbox.max.z) / 2 };

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uTime;
          uniform vec2 uMin;
          uniform vec2 uSize;
          uniform float uMidZ;
          uniform float uSweep;
          uniform float uLookTo;
          varying vec3 vRest;
          varying vec3 vPosed;
          vec3 swing(vec3 p, vec3 pivot, vec3 axis, float angle) {
            vec3 v = p - pivot;
            float c = cos(angle);
            return pivot + v * c + cross(axis, v) * sin(angle) + axis * dot(axis, v) * (1.0 - c);
          }
          #ifdef PIECES
            attribute vec4 aPiece;
            uniform float uShatter;
            uniform float uPull;
          #endif`,
        )
        .replace(
          "#include <beginnormal_vertex>",
          `#ifdef PIECES
            vec3 pieceRandom = fract(aPiece.w * vec3(127.1, 311.7, 74.7)) * 2.0 - 1.0;
            vec3 pieceAxis = normalize(pieceRandom + vec3(0.01));
            float pieceTurn = uShatter * (1.2 + 4.5 * fract(aPiece.w * 57.3));
          #endif
          #include <beginnormal_vertex>
          #ifdef PIECES
            objectNormal = swing(objectNormal, vec3(0.0), pieceAxis, pieceTurn);
          #endif`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vRest = position;
          #ifdef PIECES
            {
              float unit = uSize.y / ${AVATAR_HEIGHT.toFixed(1)};
              vec3 pivot = aPiece.xyz + (transformed - position);
              vec3 from = (aPiece.xyz - vec3(uMin.x + uSize.x * 0.5, uMin.y + uSize.y * 0.55, uMidZ)) / unit;
              vec3 away = normalize(from * vec3(1.0, 1.0, 0.55) + pieceRandom * 0.9 + vec3(0.0, 0.0, 0.001));
              float gone = (1.0 + 3.6 * pow(fract(aPiece.w * 91.3), 2.0)) * (1.0 - exp(-uShatter * 3.4)) + uShatter * 0.35;
              float life = clamp(uShatter / (${SHATTER_LIFE.toFixed(2)} * (0.6 + 0.4 * fract(aPiece.w * 13.7))), 0.0, 1.0);
              transformed = pivot + (swing(transformed, pivot, pieceAxis, pieceTurn) - pivot) * (1.0 - smoothstep(0.5, 1.0, life)) + away * gone * unit;
              transformed.y -= uPull * uShatter * uShatter * unit;
              if (uShatter < 0.0) transformed = vec3(0.0);
            }
          #endif`,
        )
        .replace(
          "#include <project_vertex>",
          `#include <project_vertex>
          vPosed = transformed;`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform vec3 uEdge;
          uniform vec2 uMin;
          uniform vec2 uSize;
          varying vec3 vRest;
          varying vec3 vPosed;
          ${LOOK_HEAD}
          uniform samplerCube uCards;
          uniform float uCardsOn;
          ${CARD_REFLECT_DECLS}
          uniform float uMidZ;`,
        )
        .replace(
          "#include <map_fragment>",
          `vec3 q = vRest * (${AVATAR_HEIGHT.toFixed(1)} / uSize.y);
          #ifdef PIECES
          float L = L_GLASS;
          float burn = 0.0;
          #else
          float patches = uSweep < 1.0 ? smoothstep(0.2, 0.8, noise3(q * 1.7) * 0.65 + noise3(q * 4.3 + 7.0) * 0.35) : 0.0;
          float fromHead = 1.0 - (vPosed.y - uMin.y) / uSize.y;
          float field = fromHead * 0.8 + patches * 0.2;
          float cutC = mix(-${SWEEP_BAND.toFixed(2)}, ${(1 + SWEEP_BAND).toFixed(2)}, uSweep);
          bool swept = field <= cutC;
          float L = swept ? uLookTo : uLookFrom;
          if (L < 0.0) discard;
          float burn = uSweep >= 1.0 ? 0.0 : swept ? smoothstep(cutC - ${SWEEP_BAND.toFixed(2)}, cutC, field) : uLookTo < 0.0 ? 1.0 - smoothstep(cutC, cutC + ${SWEEP_BAND.toFixed(2)}, field) : 0.0;
          #endif
          #include <map_fragment>
          if (diffuseColor.a < 0.08) discard;
          diffuseColor.rgb = mix(diffuseColor.rgb, uEdge, burn);`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += uEdge * burn;`,
        )
        .replace("#include <opaque_fragment>", `${LOOK_FINAL}\n          #include <opaque_fragment>`);
    };

    this.own = { geometry, material: mat };
    this.dress();
  }

  readTriangles(mesh: THREE.Mesh): void {
    const index = mesh.geometry.index;
    const count = index ? index.count : mesh.geometry.attributes.position.count;
    this.triangles = new Float32Array(count * 3);
    this.spans = new Float32Array((count / 3) * 4);
    const { v } = this;
    const pos = mesh.geometry.attributes.position;

    for (let i = 0; i < count; i++) {
      v.fromBufferAttribute(pos, index ? index.getX(i) : i).toArray(this.triangles, i * 3);
      const tri = Math.floor(i / 3) * 4;
      if (i % 3 === 0) {
        this.spans[tri] = this.spans[tri + 2] = v.x;
        this.spans[tri + 1] = this.spans[tri + 3] = v.y;
      } else {
        this.spans[tri] = Math.min(this.spans[tri], v.x);
        this.spans[tri + 1] = Math.min(this.spans[tri + 1], v.y);
        this.spans[tri + 2] = Math.max(this.spans[tri + 2], v.x);
        this.spans[tri + 3] = Math.max(this.spans[tri + 3], v.y);
      }
    }
  }

  hit(worldRay: THREE.Ray): number {
    const t = this.cast(worldRay);
    if (t === Infinity) return Infinity;
    return this.v
      .copy(this.local.direction)
      .multiplyScalar(t)
      .add(this.local.origin)
      .applyMatrix4(this.mesh!.matrixWorld)
      .distanceTo(worldRay.origin);
  }

  cast(worldRay: THREE.Ray): number {
    const mesh = this.mesh;
    if (!mesh || !this.own) return Infinity;
    const bbox = this.own.geometry.boundingBox!;
    const { origin, direction } = this.local.copy(worldRay).applyMatrix4(this.inverse.copy(mesh.matrixWorld).invert());
    const flatZ = Math.abs(direction.z) < 1e-4;
    const [z0, z1] = flatZ ? [0, 0] : [(bbox.min.z - origin.z) / direction.z, (bbox.max.z - origin.z) / direction.z];
    const [minX, maxX] = flatZ
      ? [-Infinity, Infinity]
      : [Math.min(origin.x + direction.x * z0, origin.x + direction.x * z1), Math.max(origin.x + direction.x * z0, origin.x + direction.x * z1)];
    const [minY, maxY] = flatZ
      ? [-Infinity, Infinity]
      : [Math.min(origin.y + direction.y * z0, origin.y + direction.y * z1), Math.max(origin.y + direction.y * z0, origin.y + direction.y * z1)];

    const { spans, triangles } = this;
    let best = Infinity;
    for (let s = 0, len = spans.length; s < len; s += 4) {
      if (spans[s + 2] < minX || spans[s] > maxX || spans[s + 3] < minY || spans[s + 1] > maxY) continue;
      const base = (s / 4) * 9;
      const e1x = triangles[base + 3] - triangles[base];
      const e1y = triangles[base + 4] - triangles[base + 1];
      const e1z = triangles[base + 5] - triangles[base + 2];
      const e2x = triangles[base + 6] - triangles[base];
      const e2y = triangles[base + 7] - triangles[base + 1];
      const e2z = triangles[base + 8] - triangles[base + 2];
      const px = direction.y * e2z - direction.z * e2y;
      const py = direction.z * e2x - direction.x * e2z;
      const pz = direction.x * e2y - direction.y * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const tx = origin.x - triangles[base];
      const ty = origin.y - triangles[base + 1];
      const tz = origin.z - triangles[base + 2];
      const u = (tx * px + ty * py + tz * pz) / det;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y;
      const qy = tz * e1x - tx * e1z;
      const qz = tx * e1y - ty * e1x;
      const v = (direction.x * qx + direction.y * qy + direction.z * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (t > 0 && t < best) best = t;
    }
    return best;
  }

  knock(withGravity: boolean): number {
    const idx = this.blows;
    if (idx > CRACK_REACHES.length || !this.mesh) return 0;
    if (idx === CRACK_REACHES.length) {
      this.giving = 0;
      this.uPull.value = withGravity ? GRAVITY_PULL : 0;
      this.pace = this.breakPace(withGravity);
      return ++this.blows;
    }
    const { min, max } = this.mesh.geometry.boundingBox!;
    const unitScale = AVATAR_HEIGHT / (max.y - min.y);
    const [fx, fy, fz] = CRACK_BLOWS[idx];
    this.uCracks.value[idx].set(
      (min.x + (max.x - min.x) * fx) * unitScale,
      (min.y + (max.y - min.y) * fy) * unitScale,
      (min.z + (max.z - min.z) * fz) * unitScale,
      0.05,
    );
    this.cracksTo[idx] = CRACK_REACHES[idx];
    return ++this.blows;
  }

  get whole(): boolean {
    return !!this.mesh && this.blows <= CRACK_REACHES.length;
  }

  mend(): void {
    this.blows = 0;
    this.cracksTo = [0, 0, 0];
    for (const c of this.uCracks.value) c.w = 0;
  }

  async makePieces(): Promise<THREE.Mesh> {
    const { triangles } = this;
    const unitScale = AVATAR_HEIGHT / (this.own!.geometry.boundingBox!.max.y - this.own!.geometry.boundingBox!.min.y);
    const triCount = triangles.length / 9;
    const cellIds = new Int32Array(triCount);
    const map = new Map<number, number>();
    const accum: number[] = [];
    let bestHash = 0;

    const findCell = (x: number, y: number, z: number) => {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const iz = Math.floor(z);
      let bestDist = Infinity;
      let cellKey = 0;
      for (let ox = ix - 1; ox <= ix + 1; ox++) {
        for (let oy = iy - 1; oy <= iy + 1; oy++) {
          for (let oz = iz - 1; oz <= iz + 1; oz++) {
            let h = Math.imul(ox, 73856093) ^ Math.imul(oy, 19349663) ^ Math.imul(oz, 83492791);
            h = Math.imul(h ^ (h >>> 13), 1274126177);
            h = (h ^ (h >>> 16)) >>> 0;
            const dx = ox + (h & 255) / 255 - x;
            const dy = oy + ((h >>> 8) & 255) / 255 - y;
            const dz = oz + ((h >>> 16) & 255) / 255 - z;
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < bestDist) {
              bestDist = d2;
              cellKey = ((ox + 1024) * 2048 + oy + 1024) * 2048 + oz + 1024;
              bestHash = h;
            }
          }
        }
      }
      return cellKey;
    };

    for (let i = 0; i < triCount; i++) {
      if (i && i % SHARD_YIELD_EVERY === 0) await new Promise((r) => requestAnimationFrame(r));
      const base = i * 9;
      const cx = (triangles[base] + triangles[base + 3] + triangles[base + 6]) / 3;
      const cy = (triangles[base + 1] + triangles[base + 4] + triangles[base + 7]) / 3;
      const cz = (triangles[base + 2] + triangles[base + 5] + triangles[base + 8]) / 3;
      const nx = (cx * unitScale) / SHARD_CELL[0];
      const ny = (cy * unitScale) / SHARD_CELL[1];
      const nz = (cz * unitScale) / SHARD_CELL[2];
      let cell = findCell(nx, ny, nz);
      if (bestHash >>> 24 < 255 * SHARD_SPLIT_CHANCE) cell = findCell(nx * 2, ny * 2, nz * 2) + 2 ** 40;
      let id = map.get(cell);
      if (id === undefined) {
        id = map.size;
        map.set(cell, id);
        accum.push(0, 0, 0, 0);
      }
      cellIds[i] = id;
      accum[id * 4] += cx;
      accum[id * 4 + 1] += cy;
      accum[id * 4 + 2] += cz;
      accum[id * 4 + 3]++;
    }

    const nonIndexed = this.own!.geometry.toNonIndexed();
    const pieceAttr = new Float32Array(triCount * 12);
    for (let i = 0; i < triCount; i++) {
      const idx = cellIds[i] * 4;
      const count = accum[idx + 3];
      const seed = (cellIds[i] * 0.6180339887) % 1;
      for (let k = 0; k < 3; k++) {
        pieceAttr.set([accum[idx] / count, accum[idx + 1] / count, accum[idx + 2] / count, seed], (i * 3 + k) * 4);
      }
    }
    nonIndexed.setAttribute("aPiece", new THREE.BufferAttribute(pieceAttr, 4));

    const baseMat = this.own!.material;
    const piecesMat = baseMat.clone();
    piecesMat.side = THREE.DoubleSide;
    piecesMat.defines = { ...piecesMat.defines, PIECES: "" };
    piecesMat.onBeforeCompile = baseMat.onBeforeCompile;
    piecesMat.customProgramCacheKey = () => "pieces";

    this.pieces = new THREE.Mesh(nonIndexed, piecesMat);
    this.pieces.frustumCulled = false;
    this.pieces.visible = false;
    return this.pieces;
  }

  shatter(): void {
    this.giving = -1;
    this.broken = true;
    this.uLookFrom.value = this.uLookTo.value = NO_LOOK;
    this.sweep = this.uSweep.value = 1;
    this.uShatter.value = 0;
    if (this.pieces && this.piecesReady) this.pieces.visible = true;
  }

  breakPace(withGravity: boolean): number {
    return withGravity ? 1 : ZERO_G_SHATTER_PACE;
  }

  stopShatter(): void {
    this.giving = this.uShatter.value = -1;
    if (this.pieces) this.pieces.visible = false;
    if (this.broken) {
      this.broken = false;
      this.aim();
    }
  }

  get flying(): number {
    return this.uShatter.value >= 0 ? FLY_REACH : 0;
  }

  get reach(): number {
    return this.flying;
  }

  get outline(): Float32Array {
    if (!this.mesh) return new Float32Array();
    if (!this.outlineCache.length) {
      this.group.updateMatrixWorld(true);
      const pts = new Float32Array(this.sample.length * 3);
      const attr = (this.own?.geometry ?? this.mesh.geometry).attributes.position;
      this.sample.forEach((vertIdx, outIdx) => pts.set(this.v.fromBufferAttribute(attr, vertIdx).toArray(), outIdx * 3));
      this.outlineCache = pts;
    }
    return this.outlineCache;
  }

  tune(cfg: AvatarTune): void {
    this.cloth = cfg;
    this.uGrade.value.set(cfg.veil, cfg.saturation, cfg.contrast, cfg.exposure);
    this.uGlassA.value.set(cfg.glassBend, cfg.glassEdgeBend, cfg.glassFrost, cfg.glassParting);
    this.uGlassB.value.set(cfg.glassFolds, 1 - cfg.glassShine, cfg.glassReflect, cfg.glassRim);
    this.dress();
  }

  dress(): void {
    const cfg = this.cloth;
    if (!cfg) return;
    for (const mat of [this.own?.material, this.pieces?.material as THREE.MeshStandardMaterial | undefined]) {
      if (mat) {
        mat.roughness = 1 - cfg.shine;
        mat.metalness = cfg.metal;
        mat.normalScale.setScalar(cfg.relief * 0.45);
      }
    }
  }

  cloneForFront(): THREE.Group {
    return this.group.clone();
  }

  pose(): void {
    this.group.updateMatrixWorld(true);
  }

  syncFront(frontGroup: THREE.Object3D): void {
    frontGroup.position.copy(this.group.position);
    frontGroup.quaternion.copy(this.group.quaternion);
    const frontBody = frontGroup.children[0];
    if (!frontBody) return;
    frontBody.position.copy(this.body.position);
    frontBody.quaternion.copy(this.body.quaternion);
    frontBody.scale.copy(this.body.scale);
    frontBody.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && this.mesh && m !== this.pieces) m.material = this.mesh.material;
    });
  }

  grab(): void {
    this.grabbing = true;
    this.grabSpin = 0;
  }

  drag(dx: number, dy: number, dt: number): void {
    const yawStep = dx * GRAB_TUNING.yaw;
    this.grabYaw += yawStep;
    this.grabPitch = clamp(this.grabPitch + dy * GRAB_TUNING.pitch, -GRAB_TUNING.tipMax, GRAB_TUNING.tipMax);
    if (dt > 0) this.grabSpin += (yawStep / dt - this.grabSpin) * Math.min(1, dt * 18);
  }

  release(): void {
    this.grabbing = false;
    this.grabSpin = clamp(this.grabSpin, -40, 40);
  }

  turnByHand(dt: number): void {
    if (this.grabbing || dt <= 0) return;
    this.grabYaw += this.grabSpin * dt;
    this.grabSpin *= Math.exp(-GRAB_TUNING.friction * dt);
    this.grabPitch = damp(this.grabPitch, 0, GRAB_TUNING.level, dt);
    this.grabYaw %= Math.PI * 2;
  }

  update(time: number, dt: number, airSpeed: number, pointer: THREE.Vector2): void {
    if (!this.mesh) return;
    this.body.scale.setScalar(this.scale);
    this.body.position.y = -this.center * this.scale;
    this.lean = damp(this.lean, clamp(airSpeed * 0.04, -0.25, 0.25), 3, dt);

    const g = this.group;
    g.position.y = Math.sin(time * 0.9) * 0.12;
    this.turnByHand(dt);
    g.rotation.y = BASE_YAW + Math.sin(time * 0.31) * 0.22 + pointer.x * 0.528 + this.grabYaw;
    g.rotation.x = Math.sin(time * 0.47) * 0.05 - pointer.y * 0.24 - this.lean + this.grabPitch;
    g.rotation.z = Math.sin(time * 0.53) * 0.06;

    this.uTime.value = time;
    this.weight = damp(this.weight, +!!this.weightless, 0.8, dt);
    this.body.quaternion.identity();
  }

  show(): void {
    this.shown = true;
    this.aim();
  }

  setPresent(present: boolean): void {
    this.present = present;
    this.aim();
  }

  get settled(): boolean {
    return !!this.mesh && this.shown && this.present && !this.broken && this.giving < 0 && this.sweep >= 1;
  }

  get away(): boolean {
    return !this.present && this.uLookTo.value === NO_LOOK && this.sweep >= 1 && this.uShatter.value < 0;
  }

  get entrance(): { front: number; fresh: boolean } | null {
    if (!this.mesh || this.sweep >= 1) return null;
    const cut = -0.07 + 1.1400000000000001 * this.uSweep.value;
    return {
      front: clamp(cut / 0.8 + 0.05, 0, 1),
      fresh: this.uLookFrom.value === NO_LOOK,
    };
  }

  setBehind(tex: THREE.Texture | null): void {
    this.uBehind.value = tex;
  }

  setScreen(w: number, h: number): void {
    this.uScreen.value.set(w, h);
  }

  setGround(color: THREE.Color): void {
    this.uGround.value.copy(color);
  }

  setLook(look: number): void {
    this.wanted = look;
    this.aim();
  }

  aim(): void {
    const target = this.shown && this.present && !this.broken ? this.wanted : NO_LOOK;
    const to = this.uLookTo.value;
    if (target === to) return;
    if (this.uLookFrom.value === NO_LOOK && target !== NO_LOOK && this.sweep < 1) {
      this.uLookTo.value = target;
    } else {
      if (this.sweep >= 0.5) this.uLookFrom.value = to;
      this.uLookTo.value = target;
      this.sweep = this.uSweep.value = 0;
    }
  }

  setCards(cubeTex: THREE.CubeTexture | null, amount: number): void {
    this.uCards.value = cubeTex;
    this.uCardsOn.value = cubeTex ? amount : 0;
  }

  updateLook(dt: number): void {
    this.uCracks.value.forEach((c, idx) => {
      if (this.cracksTo[idx]) c.w = damp(c.w, this.cracksTo[idx], CRACK_SPEED, dt);
    });
    if (this.giving >= 0) {
      this.giving += dt;
      if (this.piecesReady || this.giving >= GIVE_MAX_WAIT) this.shatter();
    }
    if (this.uShatter.value >= 0) {
      this.uShatter.value += dt * this.pace;
      if (this.broken && this.uShatter.value >= MEND_AT) {
        this.broken = false;
        this.mend();
        this.aim();
      }
      if (this.uShatter.value >= SHATTER_LIFE) {
        this.uShatter.value = -1;
        if (this.pieces) this.pieces.visible = false;
      }
    }
    if (this.mesh && this.sweep < 1) {
      this.sweep = Math.min(1, this.sweep + dt / (this.uLookFrom.value === NO_LOOK ? SWEEP_OUT_S : SWEEP_IN_S));
      this.uSweep.value = 1 - (1 - this.sweep) ** 2;
    }
  }
}
