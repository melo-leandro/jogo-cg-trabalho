import * as THREE from "three";
import { Water } from "../build/jsm/objects/Water.js";
import { loadingManager } from "../core/loadingManager.js";

export function createWater() {
  const normalTexture = new THREE.TextureLoader(loadingManager).load(
    "./assets/textures/waternormals.jpg",
    (texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
    }
  );
  const water = new Water(new THREE.PlaneGeometry(600, 600), {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: normalTexture,
    sunDirection: new THREE.Vector3(-0.4, 0.8, 0.4).normalize(),
    sunColor: 0xffffff,
    waterColor: 0x155e75,
    distortionScale: 3.7
  });

  water.rotation.x = -Math.PI / 2;
  water.position.y = -3;
  water.receiveShadow = true;

  return {
    mesh: water,
    update(delta) {
      water.material.uniforms.time.value += delta;
    }
  };
}
