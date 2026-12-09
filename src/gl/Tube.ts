import * as THREE from "three";
import { TUBE_FRAG, TUBE_HEIGHT, TUBE_RADIUS, TUBE_VERT } from "./shaders";

const LINE_DESKTOP = 1.2;
const LINE_PHONE = 0.4;

export class Tube {
  mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.ShaderMaterial>;

  constructor() {
    this.mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(TUBE_RADIUS, TUBE_RADIUS, TUBE_HEIGHT, 256, 72, true),
      new THREE.ShaderMaterial({
        vertexShader: TUBE_VERT,
        fragmentShader: TUBE_FRAG,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uScroll: { value: 0 },
          uFlat: { value: 0 },
          uUnscale: { value: 1 },
          uAlpha: { value: 1 },
          uStrength: { value: 0.09 },
          uColor: { value: new THREE.Color(0, 0, 0) },
          uLine: { value: LINE_DESKTOP },
          uBendH: { value: 0 },
          uBendV: { value: 0 },
        },
      }),
    );
    this.mesh.renderOrder = -1;
    this.mesh.frustumCulled = false;
  }

  setBend(bendH: number, bendV: number): void {
    const u = this.mesh.material.uniforms;
    u.uBendH.value = bendH;
    u.uBendV.value = bendV;
  }

  setScreen(dpr: number, isPhone: boolean): void {
    this.mesh.material.uniforms.uLine.value = isPhone ? LINE_PHONE * dpr : LINE_DESKTOP;
  }

  update(scroll: number, alpha: number, radius = TUBE_RADIUS, color?: THREE.Color, strength = 0.09, flat = 0): void {
    const u = this.mesh.material.uniforms;
    u.uScroll.value = scroll;
    u.uFlat.value = flat;
    u.uAlpha.value = alpha;
    this.mesh.visible = alpha * strength > 1e-4;
    u.uStrength.value = strength;
    if (color) u.uColor.value.copy(color);
    const scale = radius / TUBE_RADIUS;
    this.mesh.scale.set(scale, 1, scale);
    u.uUnscale.value = 1 / scale;
  }
}
