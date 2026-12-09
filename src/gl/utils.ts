import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const PHONE_MEDIA = "(max-width: 640px), (max-width: 1100px) and (orientation: portrait)";

export const HELIX_RADIUS = 3.9;
export const CARD_ANGLE_STEP = (Math.PI * 2) / 8;
export const CARD_Y_STEP = 0.6;
export const AVATAR_HEIGHT = 5.2;

export const clamp = (val: number, min: number, max: number): number => Math.min(max, Math.max(min, val));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const damp = (current: number, target: number, rate: number, dt: number): number =>
  lerp(current, target, 1 - Math.exp(-rate * dt));

const isWebKit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
const safariVersion = Number(/Version\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 0);
export const CAN_USE_BITMAP = typeof createImageBitmap !== "undefined" && (!isWebKit || safariVersion >= 17);

export function makeStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const tex = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  return tex;
}

export function createLogoShapes(): [THREE.Shape, THREE.Shape] {
  const top = new THREE.Shape();
  top.moveTo(32.0017, 4.47023);
  top.bezierCurveTo(39.6701, 3.3177, 46.4232, 4.06718, 49.5285, 6.19903);
  top.lineTo(64, 6.19903);
  top.bezierCurveTo(62.7253, 0.686191, 48.6931, -1.51228, 31.9983, 1.09257);
  top.bezierCurveTo(31.3693, 1.18917, 30.7336, 1.29577, 30.0979, 1.40569);
  top.bezierCurveTo(16.139, 3.85066, 4.78943, 8.89383, 1.14161, 13.7871);
  top.lineTo(12.8539, 13.7871);
  top.bezierCurveTo(14.112, 10.1496, 21.4077, 6.30562, 30.6703, 4.68341);
  top.bezierCurveTo(31.1163, 4.6068, 31.559, 4.53352, 32.0017, 4.47023);

  const bottom = new THREE.Shape();
  bottom.moveTo(0, 17.8043);
  bottom.bezierCurveTo(1.27474, 23.3171, 15.3069, 25.5156, 32.0017, 22.9108);
  bottom.bezierCurveTo(32.6307, 22.8108, 33.2664, 22.7042, 33.9021, 22.5943);
  bottom.bezierCurveTo(47.861, 20.1493, 59.2106, 15.1095, 62.8584, 10.2129);
  bottom.lineTo(42.163, 10.2196);
  bottom.bezierCurveTo(46.6429, 13.7871, 42.589, 17.6944, 33.3263, 19.3166);
  bottom.bezierCurveTo(32.8837, 19.3932, 32.441, 19.4665, 32.0017, 19.5298);
  bottom.bezierCurveTo(24.3332, 20.6856, 17.5801, 19.9362, 14.4748, 17.8043);
  bottom.lineTo(0, 17.8043);

  return [top, bottom];
}
