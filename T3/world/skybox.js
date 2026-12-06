import * as THREE from "three";
import { EXRLoader } from "../build/jsm/loaders/EXRLoader.js";
import { loadingManager } from "../core/loadingManager.js";

const SKY_ROTATION_SPEED = 0.01;
const NIGHT_BACKGROUND_INTENSITY = 0.003;

export function createDayNightSkybox(scene, renderer) {
  const skyboxes = { day: null, night: null };
  let isNight = false;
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
        if (isNight === (time === "night")) {
          scene.background = skybox.texture;
          scene.backgroundIntensity = isNight ? NIGHT_BACKGROUND_INTENSITY : 1;
        }
      },
      undefined,
      (error) => console.error(`Falha ao carregar skybox ${url}`, error)
    );
  }

  return {
    setNight(night) {
      isNight = night;
      scene.backgroundIntensity = night ? NIGHT_BACKGROUND_INTENSITY : 1;
      const skybox = skyboxes[isNight ? "night" : "day"];
      if (skybox) scene.background = skybox.texture;
    },
    update(delta) {
      scene.backgroundRotation.y += delta * SKY_ROTATION_SPEED;
    }
  };
}
