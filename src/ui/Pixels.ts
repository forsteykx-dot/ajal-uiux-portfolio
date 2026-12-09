export const PALETTE: Record<string, string> = {
  k: "#000000",
  n: "#1d2b53",
  m: "#7e2553",
  e: "#008751",
  o: "#ab5236",
  d: "#5f574f",
  g: "#c2c3c7",
  w: "#fff1e8",
  p: "#ff295e",
  y: "#ffa300",
  Y: "#ffec27",
  l: "#00e436",
  b: "#29adff",
  v: "#83769c",
  P: "#ff77a8",
  s: "#ffccaa",
};

export const HIM_ANCHOR: [number, number] = [36, 60];
export const HIM_BODY = 78;

const FRAME_W = 72;
const FRAME_COUNT = 5;
const WAVE_FRAMES = 8;
const WAVE_AMP = 1;
const WAVE_PERIOD = 48;

export function makeSprite(rows: string[]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(...rows.map((r) => r.length));
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch !== "." && PALETTE[ch]) {
        ctx.fillStyle = PALETTE[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
  return canvas;
}

function quantizeSprite(img: HTMLImageElement, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.height = height;
  canvas.width = Math.round((img.naturalWidth * height) / img.naturalHeight);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.min(248, Math.round(data[i + c] / 8) * 8);
    }
    data[i + 3] = data[i + 3] > 120 ? 255 : 0;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function sliceWaveFrame(src: HTMLCanvasElement, phase: number): HTMLCanvasElement {
  const pad = Math.ceil(WAVE_AMP);
  const canvas = document.createElement("canvas");
  canvas.width = src.width + 2;
  canvas.height = src.height;
  const ctx = canvas.getContext("2d")!;
  for (let y = 0; y < src.height; y++) {
    const dx = Math.round(Math.sin((phase + y / WAVE_PERIOD) * Math.PI * 2) * WAVE_AMP);
    ctx.drawImage(src, 0, y, src.width, 1, pad + dx, y, src.width, 1);
  }
  return canvas;
}

export interface HimSprites {
  fall: HTMLCanvasElement[];
  hit: HTMLCanvasElement;
  star: HTMLCanvasElement;
}

let himLoadPromise: Promise<HimSprites> | null = null;
let menuDesktopImg: HTMLImageElement | null = null;

export function himBigFrames(height: number): HTMLCanvasElement[] | null {
  if (!menuDesktopImg) return null;
  const base = quantizeSprite(menuDesktopImg, height);
  return Array.from({ length: WAVE_FRAMES }, (_, i) => sliceWaveFrame(base, i / WAVE_FRAMES));
}

export function loadHimSprites(): Promise<HimSprites> {
  return (himLoadPromise ??= new Promise<HimSprites>((resolve, reject) => {
    const desk = new Image();
    desk.onload = () => {
      menuDesktopImg = desk;
    };
    desk.src = "/img/arcade/him-menu-desktop.png";

    const sheet = new Image();
    sheet.onload = () => {
      const frames = Array.from({ length: FRAME_COUNT }, (_, idx) => {
        const c = document.createElement("canvas");
        c.width = FRAME_W;
        c.height = sheet.naturalHeight;
        c.getContext("2d")!.drawImage(sheet, -idx * FRAME_W, 0);
        return c;
      });
      resolve({
        fall: [0, 1, 2, 1].map((i) => frames[i]),
        hit: frames[3],
        star: frames[4],
      });
    };
    sheet.onerror = (err) => reject(err);
    sheet.src = "/img/arcade/him-game.png";
  }));
}

const HEART_ROWS = [
  "..kkk....kkk..",
  ".kPPpk..kpppk.",
  "kPwPppkkppppmk",
  "kPPpppppppppmk",
  "kPpppppppppmmk",
  ".kppppppppmmk.",
  "..kppppppmmk..",
  "...kppppmmk...",
  "....kppmmk....",
  ".....kpmk.....",
  "......kk......",
];

export const HEART = makeSprite(HEART_ROWS);
export const HEART_EMPTY = makeSprite(
  HEART_ROWS.map((r) => r.replace(/[Pw]/g, "g").replace(/p/g, "d").replace(/m/g, "k")),
);

export const PIXEL_LOGO_PATH = new Path2D(
  "M0 17.8043C1.27474 23.3171 15.3069 25.5156 32.0017 22.9108V19.5331C24.3332 20.6856 17.5801 19.9362 14.4748 17.8043H0Z M32.0017 4.47023C39.6701 3.3177 46.4232 4.06718 49.5285 6.19903H64C62.7253 0.686191 48.6931 -1.51228 31.9983 1.09257V4.47023H32.0017Z M33.3297 19.3166C32.8837 19.3932 32.441 19.4665 32.0017 19.5298V22.9074C32.6307 22.8108 33.2664 22.7042 33.9021 22.5943C47.861 20.1493 59.2106 15.1095 62.8584 10.2129L42.163 10.2196C46.6429 13.7871 42.589 17.6944 33.3263 19.3166H33.3297Z M1.14161 13.7871H12.8539C14.112 10.1496 21.4077 6.30562 30.6703 4.68341C31.1163 4.6068 31.559 4.53352 31.9983 4.47023V1.09257C31.3693 1.18917 30.7336 1.29577 30.0979 1.40569C16.139 3.85066 4.78943 8.89383 1.14161 13.7871Z",
);

function paintCoinCircle(size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const half = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.hypot(x + 0.5 - half, y + 0.5 - half);
      if (dist > half) continue;
      const shade = (half - x - 0.5 + (half - y - 0.5)) / (half * 1.41);
      ctx.fillStyle =
        dist > half - 1.6
          ? PALETTE.m
          : dist > half - 3.4
            ? shade > 0.1
              ? "#ff9db8"
              : shade < -0.35
                ? "#b0164a"
                : PALETTE.p
            : shade > 0.45
              ? "#ff5f86"
              : shade < -0.4
                ? "#d81c50"
                : PALETTE.p;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const markW = size - 8;
  const markH = Math.round((markW * 24) / 64) + 1;
  const markCanvas = document.createElement("canvas");
  markCanvas.width = markW;
  markCanvas.height = markH;
  const mctx = markCanvas.getContext("2d")!;
  mctx.scale(markW / 64, markH / 24);
  mctx.fillStyle = "#fff";
  mctx.fill(PIXEL_LOGO_PATH);
  const img = mctx.getImageData(0, 0, markW, markH);
  for (let i = 0; i < img.data.length; i += 4) {
    const on = img.data[i + 3] > 90;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = on ? 255 : 0;
    img.data[i + 3] = on ? 255 : 0;
  }
  mctx.putImageData(img, 0, 0);
  ctx.drawImage(markCanvas, Math.round((size - markW) / 2), Math.round((size - markH) / 2));
  return canvas;
}

function squashFrame(src: HTMLCanvasElement, width: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = src.height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, width, src.height);
  return canvas;
}

export function coinFrames(): HTMLCanvasElement[] {
  const full = paintCoinCircle(32);
  const mid = squashFrame(full, 20);
  return [full, mid, squashFrame(full, 8), mid];
}

export function coinSheetUrl(scale = 1): string {
  const canvas = document.createElement("canvas");
  canvas.width = 128 * scale;
  canvas.height = 32 * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  coinFrames().forEach((frame, idx) => {
    ctx.drawImage(frame, (idx * 32 + (32 - frame.width) / 2) * scale, 0, frame.width * scale, frame.height * scale);
  });
  return canvas.toDataURL();
}

export const COFFEE = makeSprite([
  ".....w....w.....",
  "....w....w......",
  ".....w....w.....",
  "......w....w....",
  ".kkkkkkkkkkkk...",
  "kwwwwwwwwwwggkkk",
  "kwwwwwwwwwwggk.k",
  "kwppppppppwggk.k",
  "kwppppppppwggk.k",
  "kwppppppppwggkkk",
  "kwwwwwwwwwwggk..",
  "kwwwwwwwwwwggk..",
  ".kgggggggggdk...",
  "..kkkkkkkkkk....",
]);

export const HOURGLASS = makeSprite([
  "kkkkkkkkkkkkkk",
  ".kYYYYYYYYYYk.",
  ".kwYYYYYYYYgk.",
  ".kwyYYYYYYygk.",
  "..kwyYYYYygk..",
  "...kwyYYygk...",
  "....kwyygk....",
  ".....kwgk.....",
  ".....kYgk.....",
  "....kg.Ygk....",
  "...kg..Y.gk...",
  "..kg...Y..gk..",
  ".kg...YYY..gk.",
  ".kg..YYYYY.gk.",
  ".kYYYYYYYYYYk.",
  "kkkkkkkkkkkkkk",
]);

export function shieldRing(radius: number, color: string): HTMLCanvasElement {
  const size = radius * 2 + 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2);
      if (dist < radius + 1 && dist > radius - 1) ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

const ARROW_ROWS = [
  "k...........",
  "kk..........",
  "kwk.........",
  "kwwk........",
  "kwwwk.......",
  "kwwwwk......",
  "kwwwwwk.....",
  "kwwwwwwk....",
  "kwwwwwwwk...",
  "kwwwwwwwwk..",
  "kwwwwwwwwwk.",
  "kwwwwwwkkkkk",
  "kwwwkwwk....",
  "kwwk.kwwk...",
  "kwk..kwwk...",
  "kk....kwwk..",
  "k.....kwwk..",
  ".......kk...",
];

export function arrowCursor(): string {
  const rects = ARROW_ROWS.flatMap((row, y) =>
    [...row].map((ch, x) =>
      ch === "." ? "" : `<rect x="${x * 2}" y="${y * 2}" width="2" height="2" fill="${ch === "k" ? "#000" : "#fff"}"/>`,
    ),
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" shape-rendering="crispEdges">${rects}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0, auto`;
}
