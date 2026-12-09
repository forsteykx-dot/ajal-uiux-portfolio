import * as THREE from "three";
import { EDGE_LENS_SHADER } from "./shaders";

export class EdgeLensEffect {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
  samples: number;
  sharp: THREE.WebGLRenderTarget | null = null;
  plain: THREE.WebGLRenderTarget;
  glass: THREE.ShaderMaterial;
  quad = new THREE.Scene();
  quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  size = new THREE.Vector2();
  little?: THREE.WebGLRenderTarget;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, samples = 4) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.samples = samples;
    this.plain = new THREE.WebGLRenderTarget(1, 1, {
      colorSpace: THREE.SRGBColorSpace,
      depthBuffer: false,
    });
    this.glass = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(EDGE_LENS_SHADER.uniforms),
      vertexShader: EDGE_LENS_SHADER.vertexShader,
      fragmentShader: EDGE_LENS_SHADER.fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    const quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.glass);
    quadMesh.frustumCulled = false;
    this.quad.add(quadMesh);
  }

  setSize(height: number): void {
    const { x, y } = this.renderer.getDrawingBufferSize(this.size);
    this.sharp?.setSize(x, y);
    this.plain.setSize(x, y);
    this.glass.uniforms.uBand.value = (Math.min(Math.max(44, height * 0.065), 76) * 1.2) / height;
  }

  small(width: number, height: number, drawFn: () => void): void {
    const renderer = this.renderer;
    this.little ??= new THREE.WebGLRenderTarget(width, height, {
      colorSpace: THREE.SRGBColorSpace,
      samples: 4,
    });
    if (this.little.width !== width || this.little.height !== height) {
      this.little.setSize(width, height);
    }
    renderer.setRenderTarget(this.little);
    drawFn();
    renderer.setRenderTarget(null);
    this.glass.uniforms.tDiffuse.value = this.little.texture;
    renderer.getSize(this.size);
    const dpr = renderer.getPixelRatio();
    renderer.setViewport(0, 0, width / dpr, height / dpr);
    renderer.render(this.quad, this.quadCamera);
    renderer.setViewport(0, 0, this.size.x, this.size.y);
  }

  get band(): number {
    return this.glass.uniforms.uBand.value;
  }

  setNegative(neg: THREE.Vector3): void {
    this.glass.uniforms.uNegative.value.copy(neg);
  }

  render(useMSAA = true, box?: THREE.Vector4): void {
    const renderer = this.renderer;
    if (useMSAA && this.samples && !this.sharp) {
      this.sharp = new THREE.WebGLRenderTarget(this.plain.width, this.plain.height, {
        colorSpace: THREE.SRGBColorSpace,
        samples: this.samples,
      });
    }
    const target = useMSAA && this.sharp ? this.sharp : this.plain;
    target.scissorTest = !!box;
    if (box) {
      target.scissor.set(
        Math.floor(box.x * target.width),
        Math.floor(box.y * target.height),
        Math.ceil((box.z - box.x) * target.width) + 1,
        Math.ceil((box.w - box.y) * target.height) + 1,
      );
    }
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(null);
    this.glass.uniforms.tDiffuse.value = target.texture;
    if (box) {
      const { x, y } = renderer.getSize(this.size);
      renderer.setScissor(
        Math.floor(box.x * x),
        Math.floor(box.y * y),
        Math.ceil((box.z - box.x) * x) + 1,
        Math.ceil((box.w - box.y) * y) + 1,
      );
      renderer.setScissorTest(true);
    }
    renderer.render(this.quad, this.quadCamera);
    renderer.setScissorTest(false);
  }
}
