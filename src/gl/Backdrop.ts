import * as THREE from "three";

const BACKDROP_TRANSITION_S = 0.4;

export class Backdrop {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  progress = 1;
  now = new THREE.Color();

  constructor() {
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: {
          uFrom: { value: new THREE.Color("#ffffff") },
          uTo: { value: new THREE.Color("#ffffff") },
          uMix: { value: 1 },
        },
        depthTest: false,
        depthWrite: false,
        vertexShader: `void main() { gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
        fragmentShader: `
          uniform vec3 uFrom;
          uniform vec3 uTo;
          uniform float uMix;
          void main() {
            gl_FragColor = vec4(mix(uFrom, uTo, uMix), 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }

  get color(): THREE.Color {
    return this.mesh.material.uniforms.uTo.value;
  }

  get shown(): THREE.Color {
    const u = this.mesh.material.uniforms;
    return this.now.copy(u.uFrom.value).lerp(u.uTo.value, u.uMix.value);
  }

  set(color: THREE.Color, instant = false): void {
    const u = this.mesh.material.uniforms;
    if (u.uTo.value.equals(color)) return;
    u.uFrom.value.lerp(u.uTo.value, u.uMix.value);
    u.uTo.value.copy(color);
    this.progress = +!!instant;
    if (instant) u.uFrom.value.copy(color);
  }

  update(dt: number): void {
    this.progress = Math.min(1, this.progress + dt / BACKDROP_TRANSITION_S);
    this.mesh.material.uniforms.uMix.value = 1 - (1 - this.progress) ** 4;
  }
}
