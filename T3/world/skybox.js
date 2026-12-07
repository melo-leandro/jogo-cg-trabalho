import * as THREE from "three";
import { EXRLoader } from "../build/jsm/loaders/EXRLoader.js";
import { loadingManager } from "../core/loadingManager.js";

const SKY_ROTATION_SPEED = 0.01;
const NIGHT_BACKGROUND_INTENSITY = 0.003;
const SKY_RADIUS = 950;

const vertexShader = `
  varying vec3 vDirection;

  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform samplerCube daySky;
  uniform samplerCube nightSky;
  uniform float nightMix;
  uniform float nightIntensity;
  uniform float skyRotation;

  varying vec3 vDirection;

  vec3 rotateAroundY(vec3 direction, float angle) {
    float cosine = cos(angle);
    float sine = sin(angle);
    return vec3(
      cosine * direction.x + sine * direction.z,
      direction.y,
      -sine * direction.x + cosine * direction.z
    );
  }

  void main() {
    vec3 direction = rotateAroundY(normalize(vDirection), skyRotation);
    vec3 dayColor = textureCube(daySky, direction).rgb;
    vec3 nightColor = textureCube(nightSky, direction).rgb * nightIntensity;
    gl_FragColor = vec4(mix(dayColor, nightColor, nightMix), 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createDayNightSkybox(scene, renderer, camera) {
  const skyboxes = { day: null, night: null };
  const material = new THREE.ShaderMaterial({
    uniforms: {
      daySky: { value: null },
      nightSky: { value: null },
      nightMix: { value: 0 },
      nightIntensity: { value: NIGHT_BACKGROUND_INTENSITY },
      skyRotation: { value: 0 }
    },
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false
  });
  const skySphere = new THREE.Mesh(
    new THREE.SphereGeometry(SKY_RADIUS, 32, 24),
    material
  );
  skySphere.visible = false;
  skySphere.frustumCulled = false;
  skySphere.renderOrder = -1;
  skySphere.position.copy(camera.position);
  scene.background = null;
  scene.add(skySphere);

  const loader = new EXRLoader(loadingManager);
  loader.setDataType(THREE.HalfFloatType);

  for (const [time, url] of [
    ["day", "./assets/skySpheres/skyDay.exr"],
    ["night", "./assets/skySpheres/skyNight.exr"]
  ]) {
    loader.load(
      url,
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;

        const skybox = new THREE.WebGLCubeRenderTarget(
          Math.floor(texture.image.height / 2)
        );
        skybox.fromEquirectangularTexture(renderer, texture);
        texture.dispose();
        skyboxes[time] = skybox;
        material.uniforms[time === "day" ? "daySky" : "nightSky"].value = skybox.texture;

        if (skyboxes.day && skyboxes.night) skySphere.visible = true;
      },
      undefined,
      (error) => console.error(`Falha ao carregar skybox ${url}`, error)
    );
  }

  return {
    setNight(night) {
      material.uniforms.nightMix.value = night ? 1 : 0;
    },
    update(delta) {
      material.uniforms.skyRotation.value += delta * SKY_ROTATION_SPEED;
      skySphere.position.copy(camera.position);
    }
  };
}
