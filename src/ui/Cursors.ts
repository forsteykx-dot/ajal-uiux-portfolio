import gsap from "gsap";
import type { Stage } from "../gl/Stage";

const mirrorCorner = (x1: number, y1: number, x2: number, y2: number) =>
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]
    .map(([fx, fy]) => {
      const [ax, ay, bx, by] = [fx ? 14 - x1 : x1, fy ? 14 - y1 : y1, fx ? 14 - x2 : x2, fy ? 14 - y2 : y2];
      return `M${ax} ${ay}L${bx} ${by}`;
    })
    .join("");

const strokePath = (d: string, width: number) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;

const CLOSE_PATHS = strokePath(mirrorCorner(1, 1, 3.4, 3.4) + mirrorCorner(4.6, 4.6, 5.8, 5.8), 1.3);

export const closeIconSvg = (): string => `<svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">${CLOSE_PATHS}</svg>`;

export const closeCursorUrl = (): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="currentColor" color="#a6a6a6">${CLOSE_PATHS}</svg>`)}")`;

const FILTER_TOGGLE_PATHS =
  strokePath("M7 1L7 3.4M7 4.6L7 5.8M7 13L7 10.6M7 9.4L7 8.2M1 7L3.4 7M4.6 7L5.8 7M13 7L10.6 7M9.4 7L8.2 7", 1.3) +
  '<circle cx="7" cy="7" r="0.85"/>';

export const filterToggleCursorUrl = (): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="currentColor" color="#a6a6a6">${FILTER_TOGGLE_PATHS}</svg>`)}")`;

const cardCorner = (fx: number, fy: number) => {
  const pt = (x: number, y: number) => `${fx ? 14 - x : x} ${fy ? 14 - y : y}`;
  return `M${pt(1, 4.4)}L${pt(1, 1)}L${pt(4.4, 1)}M${pt(3.2, 3.2)}L${pt(5.2, 5.2)}`;
};
const CARD_PATHS = `<path d="${[
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
]
  .map(([fx, fy]) => cardCorner(fx, fy))
  .join("")}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="miter"/><circle cx="7" cy="7" r="0.85"/>`;

export const cardCursorUrl = (): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="currentColor" color="#a6a6a6">${CARD_PATHS}</svg>`)}")`;

const EXTERNAL_PATHS =
  strokePath("M1 1L13 1L13 13M10.8 3.2L8.8 5.2M5.2 8.8L3.2 10.8M2.4 11.6L1 13", 1.3).replace(
    "/>",
    ' stroke-linejoin="miter"/>',
  ) + '<circle cx="7" cy="7" r="0.85"/>';

export const externalCursorUrl = (): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="currentColor" color="#a6a6a6">${EXTERNAL_PATHS}</svg>`)}")`;

const burstRay = (deg: number) => {
  const pt = (r: number) => {
    const rad = (deg * Math.PI) / 180;
    return `${+(7 + r * Math.cos(rad)).toFixed(2)} ${+(7 + r * Math.sin(rad)).toFixed(2)}`;
  };
  return `M${pt(6)}L${pt(3.6)}M${pt(2.4)}L${pt(1.2)}`;
};
const GLASS_PATHS = strokePath(Array.from({ length: 8 }, (_, idx) => burstRay(idx * 45)).join(""), 1.3);

export const glassCursorUrl = (): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="currentColor" color="#a6a6a6">${GLASS_PATHS}</svg>`)}")`;

const arrowPath = (mapX: (x: number) => number) =>
  strokePath(
    `M${mapX(8)} 2L${mapX(13)} 7L${mapX(8)} 12M${mapX(10.8)} 7L${mapX(8.8)} 7M${mapX(5.2)} 7L${mapX(3.2)} 7M${mapX(2.4)} 7L${mapX(1)} 7`,
    1.3,
  ).replace("/>", ' stroke-linejoin="miter"/>') + '<circle cx="7" cy="7" r="0.85"/>';

const arrowCursorUrl = (mapX: (x: number) => number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="currentColor" color="#a6a6a6">${arrowPath(mapX)}</svg>`)}")`;

const flipX = (x: number) => Math.round((14 - x) * 10) / 10;

export const stepArrowSvg = (prev = false): string =>
  `<svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">${arrowPath(prev ? flipX : (x) => x)}</svg>`;

export const nextCursorUrl = (): string => arrowCursorUrl((x) => x);
export const prevCursorUrl = (): string => arrowCursorUrl(flipX);

const TAG_HEIGHT = 35;
const TAG_PAD = 14;
const TAG_HYST = 40;

export class CursorHint {
  cube = document.createElement("div");
  label = document.createElement("div");
  parts: HTMLElement[];
  wanted = false;
  inside = false;
  room = 0;

  constructor(text: string, variant: string, asTag = false) {
    this.cube.className = `cursor-cube cursor-${variant}${asTag ? " cursor-tag" : ""}`;
    this.cube.innerHTML = asTag ? `<i><span><b>${text}</b></span></i>` : "<i></i>";
    this.label.className = `cursor-label cursor-${variant}`;
    this.label.innerHTML = `<span>${text}</span>`;
    this.parts = asTag ? [this.cube] : [this.cube, this.label];
    for (const part of this.parts) {
      part.setAttribute("aria-hidden", "true");
      document.body.append(part);
    }

    const setters = this.parts.map((part) => {
      const cfg = part === this.cube ? { duration: 0.15, ease: "power2.out" } : { duration: 0.3, ease: "power3.out" };
      return [gsap.quickTo(part, "x", cfg), gsap.quickTo(part, "y", cfg)] as const;
    });

    addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse") return;
      if (!this.inside) gsap.set(this.parts, { x: ev.clientX, y: ev.clientY });
      for (const [setX, setY] of setters) {
        setX(ev.clientX);
        setY(ev.clientY);
      }
      this.inside = true;
      if (asTag) this.fit(ev.clientX, ev.clientY);
      this.sync();
    });

    document.documentElement.addEventListener("pointerleave", () => {
      this.inside = false;
      this.sync();
    });
  }

  set(show: boolean): void {
    if (show && !this.wanted && this.parts.length === 1) {
      this.room = this.cube.offsetWidth;
    }
    this.wanted = show;
    this.sync();
  }

  icon(url: string): void {
    this.cube.style.setProperty("--icon", url);
  }

  fit(x: number, y: number): void {
    const flipLeft = this.cube.classList.contains("to-left");
    const flipUp = this.cube.classList.contains("to-up");
    this.cube.classList.toggle("to-left", x + this.room + TAG_PAD + (flipLeft ? TAG_HYST : 0) > innerWidth);
    this.cube.classList.toggle("to-up", y + TAG_HEIGHT + TAG_PAD + (flipUp ? TAG_HYST : 0) > innerHeight);
  }

  sync(): void {
    const active = this.wanted && this.inside;
    for (const part of this.parts) part.classList.toggle("is-shown", active);
  }
}

export const ABOUT_MARK_FULL_W = 1367;
export const ABOUT_MARK_SHORT_W = 406.4;
export const ABOUT_MARK_H = 321;
export const ABOUT_MARK_SHORT_OFFSET_X = -960.6;

export const ABOUT_MARK_SVG =
  '<svg width="1367" height="321" viewBox="0 0 1367 321" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M80.784 320.112C53.712 320.112 33.408 307.296 19.872 281.664C6.624 255.744 0 216.576 0 164.16C0 127.584 3.168 97.2 9.504 73.008C15.84 48.816 25.344 30.672 38.016 18.576C50.976 6.47999 67.104 0.431994 86.4 0.431994C107.712 0.431994 124.128 7.632 135.648 22.032C147.456 36.144 153.36 56.16 153.36 82.08H123.984C123.984 64.512 120.384 50.976 113.184 41.472C106.272 31.968 96.48 27.216 83.808 27.216C65.376 27.216 51.984 38.016 43.632 59.616C35.28 81.216 31.104 115.632 31.104 162.864V177.12L26.352 177.552C28.656 166.032 32.4 156.384 37.584 148.608C43.056 140.544 49.824 134.496 57.888 130.464C66.24 126.144 75.6 123.984 85.968 123.984C100.656 123.984 113.328 128.016 123.984 136.08C134.64 144.144 142.848 155.52 148.608 170.208C154.368 184.608 157.248 201.888 157.248 222.048C157.248 242.208 154.08 259.632 147.744 274.32C141.696 289.008 132.912 300.384 121.392 308.448C110.16 316.224 96.624 320.112 80.784 320.112ZM82.08 293.328C96.48 293.328 107.424 287.28 114.912 275.184C122.4 263.088 126.144 245.232 126.144 221.616C126.144 198 122.256 180.144 114.48 168.048C106.992 155.952 95.76 149.904 80.784 149.904C65.808 149.904 54.288 155.952 46.224 168.048C38.448 179.856 34.56 196.848 34.56 219.024C34.56 234.576 36.432 247.968 40.176 259.2C43.92 270.144 49.392 278.64 56.592 284.688C63.792 290.448 72.288 293.328 82.08 293.328Z" fill="black"/><path d="M267.664 320.112C246.064 320.112 227.921 314.352 213.232 302.832C198.833 291.024 188.033 273.6 180.833 250.56C173.633 227.232 170.033 198.288 170.033 163.728C170.033 128.88 173.488 99.36 180.4 75.168C187.6 50.976 197.969 32.544 211.505 19.872C225.04 6.91199 241.312 0.431994 260.32 0.431994C276.16 0.431994 289.841 4.75199 301.361 13.392C312.88 22.032 321.665 34.416 327.713 50.544C334.049 66.672 337.216 85.824 337.216 108H306.977C306.977 81.504 303.089 61.632 295.312 48.384C287.824 34.848 276.449 28.08 261.185 28.08C247.937 28.08 236.848 33.12 227.921 43.2C218.993 53.28 212.225 68.256 207.617 88.128C203.296 108 201.137 132.768 201.137 162.432C201.137 192.672 203.585 217.44 208.48 236.736C213.376 255.744 220.865 269.856 230.945 279.072C241.025 288 253.985 292.464 269.825 292.464C277.601 292.464 284.513 291.456 290.561 289.44C296.897 287.136 302.224 283.968 306.544 279.936L336.785 292.032C327.857 301.248 317.489 308.304 305.681 313.2C294.161 317.808 281.488 320.112 267.664 320.112ZM306.544 285.984V167.184L319.937 180.576H259.025V153.792H338.944V316.656H312.593L306.544 285.984Z" fill="black"/><path d="M518.144 320.112C498.56 320.112 482.144 316.8 468.896 310.176C455.648 303.264 445.568 293.616 438.656 281.232C432.032 268.56 428.432 253.44 427.856 235.872H458.528C459.104 253.44 464.576 267.264 474.944 277.344C485.6 287.424 500.576 292.464 519.872 292.464C537.728 292.464 551.84 288.288 562.208 279.936C572.576 271.296 577.76 258.912 577.76 242.784C577.76 229.824 574.736 219.6 568.688 212.112C562.64 204.336 554.72 198.288 544.928 193.968C535.424 189.648 525.056 185.76 513.824 182.304C502.88 178.56 492.08 174.528 481.424 170.208C470.768 165.888 461.408 160.272 453.344 153.36C445.28 146.16 438.944 136.944 434.336 125.712C430.016 114.192 427.856 99.648 427.856 82.08C427.856 64.512 431.456 50.112 438.656 38.88C446.144 27.648 456.224 19.296 468.896 13.824C481.856 8.06399 496.544 5.184 512.96 5.184C529.664 5.184 544.496 8.352 557.456 14.688C570.416 20.736 580.496 29.808 587.696 41.904C595.184 54 599.216 68.544 599.792 85.536H569.12C568.544 74.304 565.952 64.944 561.344 57.456C556.736 49.68 550.256 43.776 541.904 39.744C533.84 35.424 523.904 33.264 512.096 33.264C494.528 33.264 481.424 37.296 472.784 45.36C464.144 53.424 459.824 64.944 459.824 79.92C459.824 93.744 462.704 104.544 468.464 112.32C474.512 120.096 482.288 126.144 491.792 130.464C501.296 134.784 511.664 138.672 522.896 142.128C534.128 145.584 544.928 149.472 555.296 153.792C565.952 158.112 575.456 163.872 583.808 171.072C592.16 177.984 598.64 187.2 603.248 198.72C607.856 209.952 610.16 224.064 610.16 241.056C610.16 258.048 606.272 272.448 598.496 284.256C590.72 296.064 579.92 304.992 566.096 311.04C552.272 317.088 536.288 320.112 518.144 320.112Z" fill="black"/><path d="M681.535 316.656C665.407 316.656 654.319 312.48 648.271 304.128C642.223 295.488 639.199 281.808 639.199 263.088V109.296H612.847V84.672H639.199V31.536H669.007V84.672H702.703V109.296H669.007V263.088C669.007 273.744 670.303 281.088 672.895 285.12C675.487 288.864 680.671 290.736 688.447 290.736H703.999V316.656H681.535Z" fill="black"/><path d="M783.794 320.112C767.09 320.112 753.986 314.928 744.482 304.56C735.266 293.904 730.658 278.496 730.658 258.336V84.672H760.898V252.288C760.898 265.824 763.346 276.048 768.242 282.96C773.426 289.584 781.058 292.896 791.138 292.896C805.538 292.896 816.914 287.856 825.266 277.776C833.906 267.696 838.226 254.016 838.226 236.736V84.672H868.466V316.656H841.682L839.09 278.64L843.842 279.072C840.386 287.424 835.778 294.768 830.018 301.104C824.258 307.152 817.49 311.76 809.714 314.928C801.938 318.384 793.298 320.112 783.794 320.112Z" fill="black"/><path d="M976.706 320.112C959.426 320.112 944.45 315.36 931.778 305.856C919.394 296.064 909.89 282.384 903.266 264.816C896.642 246.96 893.33 225.792 893.33 201.312C893.33 176.544 896.642 155.232 903.266 137.376C909.89 119.52 919.394 105.84 931.778 96.336C944.45 86.544 959.426 81.648 976.706 81.648C986.786 81.648 995.858 83.808 1003.92 88.128C1011.99 92.16 1018.61 97.632 1023.79 104.544C1028.98 111.168 1032.43 118.512 1034.16 126.576L1028.11 128.304V8.64H1058.35V316.656H1031.14L1028.55 271.296L1034.16 273.024C1032.43 281.376 1028.98 289.152 1023.79 296.352C1018.61 303.552 1011.99 309.312 1003.92 313.632C995.858 317.952 986.786 320.112 976.706 320.112ZM976.274 292.896C987.506 292.896 997.01 289.584 1004.79 282.96C1012.56 276.048 1018.47 265.824 1022.5 252.288C1026.53 238.752 1028.55 221.76 1028.55 201.312C1028.55 180.576 1026.53 163.44 1022.5 149.904C1018.47 136.08 1012.56 125.712 1004.79 118.8C997.01 111.888 987.506 108.432 976.274 108.432C964.466 108.432 954.674 111.888 946.898 118.8C939.122 125.712 933.218 136.08 929.186 149.904C925.442 163.44 923.57 180.576 923.57 201.312C923.57 221.76 925.442 238.752 929.186 252.288C933.218 265.824 939.122 276.048 946.898 282.96C954.674 289.584 964.466 292.896 976.274 292.896Z" fill="black"/><path d="M1101.73 48V8.64H1131.54V48H1101.73ZM1101.73 316.656V84.672H1131.54V316.656H1101.73Z" fill="black"/><path d="M1238.3 320.112C1222.74 320.112 1208.92 315.648 1196.82 306.72C1184.73 297.792 1175.22 284.4 1168.31 266.544C1161.69 248.688 1158.38 226.8 1158.38 200.88C1158.38 174.96 1161.69 153.072 1168.31 135.216C1175.22 117.36 1184.73 103.968 1196.82 95.04C1208.92 86.112 1222.74 81.648 1238.3 81.648C1253.85 81.648 1267.53 86.112 1279.34 95.04C1291.43 103.968 1300.79 117.36 1307.42 135.216C1314.33 153.072 1317.78 174.96 1317.78 200.88C1317.78 226.8 1314.33 248.688 1307.42 266.544C1300.79 284.4 1291.43 297.792 1279.34 306.72C1267.53 315.648 1253.85 320.112 1238.3 320.112ZM1238.3 293.328C1249.24 293.328 1258.46 289.872 1265.94 282.96C1273.43 276.048 1279.05 265.68 1282.79 251.856C1286.54 238.032 1288.41 221.04 1288.41 200.88C1288.41 180.72 1286.54 163.728 1282.79 149.904C1279.05 136.08 1273.43 125.712 1265.94 118.8C1258.46 111.888 1249.24 108.432 1238.3 108.432C1227.35 108.432 1218.14 111.888 1210.65 118.8C1203.16 125.712 1197.54 136.08 1193.8 149.904C1190.06 163.728 1188.18 180.72 1188.18 200.88C1188.18 221.04 1190.06 238.032 1193.8 251.856C1197.54 265.68 1203.16 276.048 1210.65 282.96C1218.14 289.872 1227.35 293.328 1238.3 293.328Z" fill="black"/><path d="M1338.13 317.752C1323.09 317.752 1311.53 306.192 1311.53 291.152C1311.53 276.112 1323.09 264.552 1338.13 264.552C1353.03 264.552 1364.73 276.112 1364.73 291.152C1364.73 306.192 1353.03 317.752 1338.13 317.752ZM1338.13 314.928C1351.28 314.928 1361.9 304.308 1361.9 291.152C1361.9 277.996 1351.28 267.376 1338.13 267.376C1324.97 267.376 1314.35 277.996 1314.35 291.152C1314.35 304.308 1324.97 314.928 1338.13 314.928ZM1329.36 306.72V275.44H1339.96C1345.05 275.44 1348.29 278.68 1348.29 283.776C1348.29 287.884 1345.93 290.98 1342.11 291.772L1348.75 306.72H1345.44L1339.04 292.112H1332.16V306.72H1329.36ZM1332.16 289.296H1339.96C1343.39 289.296 1345.49 287.196 1345.49 283.776C1345.49 280.352 1343.39 278.252 1339.96 278.252H1332.16V289.296Z" fill="black"/></svg>';

const ABOUT_MARK_PATH_LIST = [...ABOUT_MARK_SVG.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]);
const ABOUT_MARK_PATHS = ABOUT_MARK_PATH_LIST.map((d) => new Path2D(d));
const REGISTERED_IDX = ABOUT_MARK_PATHS.length - 1;
const ALL_LETTERS = ABOUT_MARK_PATHS.map((_, i) => i);
const SHORT_LETTERS = [0, 1, REGISTERED_IDX];

export function drawAboutMarkInk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  regOffsetY = 0,
  lifts?: number[],
  short = false,
): void {
  ctx.fillStyle = "#000000";
  (short ? SHORT_LETTERS : ALL_LETTERS).forEach((pathIdx, i) => {
    const path = ABOUT_MARK_PATHS[pathIdx];
    const isReg = pathIdx === REGISTERED_IDX;
    ctx.save();
    ctx.setTransform(
      scale,
      0,
      0,
      scale,
      x + (short && isReg ? ABOUT_MARK_SHORT_OFFSET_X * scale : 0),
      y + (isReg ? regOffsetY : 0),
    );
    const lift = lifts?.[i] ?? 0;
    if (lift) {
      ctx.beginPath();
      ctx.rect(-1, -1, 1369, 323);
      ctx.clip();
      ctx.translate(0, lift);
    }
    ctx.fill(path);
    ctx.restore();
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

const PREVIEW_W = 245;
const PREVIEW_LEAVE_DELAY_MS = 80;
const PREVIEW_BLUR_LEVELS = 5;
const PREVIEW_STALE_MS = 150;
const PREVIEW_KEYFRAMES: Keyframe[] = [{ opacity: 0 }, { opacity: 1, offset: 0.01 }, { opacity: 1 }];
const PREVIEW_DUR_MS = 460;

export function createInvertPreview(
  stage: Stage,
  drawAboutWords: (ctx: CanvasRenderingContext2D, scale: number) => void,
  drawContactWords: (ctx: CanvasRenderingContext2D, scale: number) => void,
): void {
  if (!matchMedia("(hover: hover)").matches) return;
  const host = document.createElement("div");
  host.className = "invert-preview";
  host.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  host.append(canvas);
  document.body.append(host);

  const ctx = canvas.getContext("2d", { alpha: false })!;
  let anim: Animation | null = null;
  let leaveTimer = 0;
  let scale = 1;
  let previewH = 0;
  let blurLevel = 0;
  let clientLines: HTMLElement[] = [];
  let aboutMarks: Array<{ svg: SVGSVGElement; register: Element | null; short: boolean }> = [];

  const mainShot = document.createElement("canvas");
  const mainShotCtx = mainShot.getContext("2d", { alpha: false })!;
  let mainShotAt = -1e9;
  const frontShot = document.createElement("canvas");
  const frontShotCtx = frontShot.getContext("2d")!;
  let frontShotReady = false;

  interface LineSpanMetrics {
    el: HTMLElement;
    text: string;
    weight: string;
    size: number;
    family: string;
    spacing: number;
    light: boolean;
  }
  const spanCache = new WeakMap<HTMLElement, LineSpanMetrics[]>();

  const getSpans = (line: HTMLElement): LineSpanMetrics[] => {
    let cached = spanCache.get(line);
    if (!cached) {
      cached = [...line.querySelectorAll<HTMLElement>("span")]
        .filter((s) => !s.firstElementChild && s.textContent)
        .map((s) => {
          const st = getComputedStyle(s);
          return {
            el: s,
            text: (s.textContent ?? "").toUpperCase(),
            weight: st.fontWeight,
            size: parseFloat(st.fontSize),
            family: st.fontFamily,
            spacing: parseFloat(st.letterSpacing) || 0,
            light: !!s.closest(".cl-head"),
          };
        });
      spanCache.set(line, cached);
    }
    return cached;
  };

  const setBlurResolution = (level: number) => {
    const mult = Math.min(devicePixelRatio, 2) * 2 ** -level;
    blurLevel = level;
    canvas.width = Math.max(1, Math.round(PREVIEW_W * mult));
    canvas.height = Math.max(1, Math.round(previewH * mult));
    scale = canvas.width / innerWidth;
    ctx.imageSmoothingQuality = "medium";
    ctx.textBaseline = "middle";
  };

  const drawClientsPreview = () => {
    const dark = document.documentElement.classList.contains("is-dark");
    ctx.fillStyle = dark ? "#ff295e" : "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const faded = dark ? "#80152f" : "#ff97b3";
    if (!clientLines[0]?.isConnected) clientLines = [...document.querySelectorAll<HTMLElement>(".cl-line")];
    for (const line of clientLines) {
      if (line.style.visibility === "hidden") continue;
      const small = !!line.closest(".is-small");
      for (const span of getSpans(line)) {
        ctx.fillStyle = (small ? span.light : line.classList.contains("is-focus")) ? "#000000" : faded;
        const rect = span.el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight) continue;
        ctx.font = `${span.weight} ${span.size * scale}px ${span.family}`;
        ctx.letterSpacing = `${span.spacing * scale}px`;
        ctx.fillText(span.text, rect.left * scale, (rect.top + rect.height / 2) * scale);
      }
    }
  };

  const drawAboutMarks = () => {
    for (const { svg, register, short } of aboutMarks) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) continue;
      const s = rect.width / (short ? ABOUT_MARK_SHORT_W : ABOUT_MARK_FULL_W);
      const regOffsetY =
        register instanceof HTMLElement ? new DOMMatrixReadOnly(register.style.transform || "none").m42 * s : 0;
      drawAboutMarkInk(ctx, rect.left * scale, rect.top * scale, s * scale, regOffsetY * scale, undefined, short);
    }
  };

  const syncBlurProgress = () => {
    if (!anim) return;
    const prog = anim.effect?.getComputedTiming().progress;
    const progress = typeof prog === "number" ? prog : 1;
    const nextLevel = Math.ceil((1 - progress) * PREVIEW_BLUR_LEVELS);
    if (nextLevel !== blurLevel) setBlurResolution(nextLevel);
  };

  const onOtherMain = (srcCanvas: HTMLCanvasElement, w: number, h: number) => {
    if (mainShot.width !== w || mainShot.height !== h) {
      mainShot.width = w;
      mainShot.height = h;
    }
    mainShotCtx.drawImage(srcCanvas, 0, srcCanvas.height - h, w, h, 0, 0, w, h);
    mainShotAt = performance.now();
  };

  const onOtherFront = (srcCanvas: HTMLCanvasElement, w: number, h: number) => {
    if (frontShot.width !== w || frontShot.height !== h) {
      frontShot.width = w;
      frontShot.height = h;
    } else {
      frontShotCtx.clearRect(0, 0, w, h);
    }
    frontShotCtx.drawImage(srcCanvas, 0, srcCanvas.height - h, w, h, 0, 0, w, h);
    frontShotReady = true;
  };

  const multiplyGrid = (mainEl: HTMLCanvasElement) => {
    const share = stage.otherGridShare;
    if (share <= 1) return;
    ctx.globalCompositeOperation = "multiply";
    for (let rem = share - 1; rem > 0.01; --rem) {
      ctx.globalAlpha = Math.min(1, rem);
      ctx.drawImage(mainEl, 0, 0, canvas.width, canvas.height);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  };

  const onRendered = (mainEl: HTMLCanvasElement, frontEl: HTMLCanvasElement | null, split: number) => {
    syncBlurProgress();
    const cls = document.body.classList;
    if (cls.contains("on-pink")) {
      drawClientsPreview();
    } else {
      ctx.drawImage(performance.now() - mainShotAt < PREVIEW_STALE_MS ? mainShot : mainEl, 0, 0, canvas.width, canvas.height);
    }
    if (cls.contains("on-about") || cls.contains("on-contact")) multiplyGrid(mainEl);
    if (cls.contains("on-about")) {
      drawAboutMarks();
      drawAboutWords(ctx, scale);
    }
    if (cls.contains("on-contact")) {
      drawContactWords(ctx, scale);
    }
    const overlay = frontShotReady ? frontShot : frontEl;
    frontShotReady = false;
    if (frontEl && overlay) {
      ctx.globalAlpha = split;
      ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
  };

  const hideNow = () => {
    anim?.cancel();
    anim = null;
    host.classList.remove("is-shown");
    stage.onRendered = null;
    stage.onOther = null;
    stage.onOtherHim = null;
  };

  const showPreview = () => {
    clearTimeout(leaveTimer);
    if (anim) {
      anim.playbackRate = 1;
      anim.play();
      return;
    }
    previewH = Math.round((PREVIEW_W * innerHeight) / innerWidth);
    canvas.style.width = `${PREVIEW_W}px`;
    canvas.style.height = `${previewH}px`;
    clientLines = [...document.querySelectorAll<HTMLElement>(".cl-line")];
    aboutMarks = [...document.querySelectorAll<SVGSVGElement>(".about-mark svg")].map((svg) => ({
      svg,
      register: svg.querySelector(".about-register"),
      short: svg.classList.contains("mark-short"),
    }));
    setBlurResolution(PREVIEW_BLUR_LEVELS);
    host.classList.add("is-shown");
    stage.onRendered = onRendered;
    stage.onOther = onOtherMain;
    stage.onOtherHim = onOtherFront;
    const dpr = Math.min(devicePixelRatio, 2);
    stage.otherSize = [Math.round(PREVIEW_W * dpr), Math.round(previewH * dpr)];
    anim = host.animate(PREVIEW_KEYFRAMES, { duration: PREVIEW_DUR_MS, easing: "linear", fill: "both" });
    anim.onfinish = () => {
      if (anim && anim.playbackRate < 0) hideNow();
    };
  };

  const hidePreview = (delayMs: number) => {
    clearTimeout(leaveTimer);
    leaveTimer = window.setTimeout(() => {
      if (anim) {
        anim.playbackRate = -2;
        anim.play();
      }
    }, delayMs);
  };

  for (const el of document.querySelectorAll<HTMLElement>(".worlds .theme, .worlds-switch .switch")) {
    el.addEventListener("pointerenter", (ev) => {
      if (ev.pointerType === "mouse") showPreview();
    });
    el.addEventListener("pointerleave", () => hidePreview(PREVIEW_LEAVE_DELAY_MS));
  }
}
