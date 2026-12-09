import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createLogoShapes } from "./utils";

function makeBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#6a6a6a";
  ctx.fillRect(0, 0, 256, 256);

  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const spots: Array<[number, number, number]> = [
    [60, 60, 0.06],
    [240, 24, 0.07],
    [900, 8, 0.08],
  ];
  for (const [count, radius, alpha] of spots) {
    for (let i = 0; i < count; i++) {
      const light = rand() < 0.5;
      const x = rand() * 256;
      const y = rand() * 256;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, `rgb(${light ? "255 255 255" : "0 0 0"} / ${alpha})`);
      grad.addColorStop(1, `rgb(${light ? "255 255 255" : "0 0 0"} / 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = `rgb(${rand() < 0.5 ? "255 255 255" : "0 0 0"} / 0.05)`;
    ctx.fillRect(rand() * 256, rand() * 256, 20 + rand() * 70, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / 40, 1 / 40);
  return tex;
}

function makeLightStudioScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050506);
  const addCard = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    r: number,
    g: number,
    b: number,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  addCard(0, 6, 11, 18, 8, 0.95, 0.95, 1);
  addCard(0, -5, 11, 18, 8, 0.24, 0.24, 0.26);
  addCard(0, 11, 0, 14, 7, 4, 4, 4.2);
  addCard(-11, 1, 4, 1.6, 14, 8, 8, 8.4);
  addCard(11, 1, 4, 1.6, 14, 8, 8, 8.4);
  addCard(-8, 2, -9, 2, 12, 5, 5, 5);
  addCard(8, 2, -9, 2, 12, 5, 5, 5);
  addCard(8, -9, 4, 8, 4, 7, 3.2, 2.4);
  addCard(-8, -9, 4, 8, 4, 1.8, 3.2, 8);
  return scene;
}

const FRUSTUM_HEIGHT = 48;
const FOV_DEG = 18;
const EXPOSURE = 1.05;
const DEPTH = 2.6;
const BEVEL = 0.42;

export class MetalLogo {
  canvas = document.createElement("canvas");
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  logo: THREE.Mesh;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    this.renderer.setClearColor(0, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = EXPOSURE;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(makeLightStudioScene(), 0.015).texture;
    pmrem.dispose();

    const rawGeom = new THREE.ExtrudeGeometry(createLogoShapes(), {
      depth: DEPTH,
      curveSegments: 40,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelOffset: -0.42,
      bevelSegments: 3,
    });
    rawGeom.rotateX(Math.PI);
    rawGeom.translate(-32, 12, DEPTH / 2);
    const geom = mergeVertices(rawGeom, 0.9);
    rawGeom.dispose();

    const pos = geom.attributes.position;
    const norm = geom.attributes.normal;
    const frontGroup = geom.groups[0];
    for (let i = frontGroup.start; i < frontGroup.start + frontGroup.count; i++) {
      norm.setXYZ(i, 0, 0, Math.sign(pos.getZ(i)));
    }

    const metalTex = makeBrushedMetalTexture();
    const faceMat = new THREE.MeshStandardMaterial({
      metalness: 1,
      roughness: 0.55,
      roughnessMap: metalTex,
      bumpMap: metalTex,
      bumpScale: 0.3,
      color: 0xf2f2f4,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      metalness: 1,
      roughness: 0.08,
      color: 0xffffff,
    });

    this.logo = new THREE.Mesh(geom, [faceMat, rimMat]);
    this.scene.add(this.logo);

    const camDist = FRUSTUM_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(FOV_DEG / 2));
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 2, 1, camDist * 2);
    this.camera.position.z = camDist + DEPTH / 2 + BEVEL;
  }

  size(width: number, height: number): void {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 3));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  draw(rotY: number, rotX: number): void {
    this.logo.rotation.y = rotY;
    this.logo.rotation.x = rotX;
    this.renderer.render(this.scene, this.camera);
  }
}
