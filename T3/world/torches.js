import * as THREE from "three";
import { GLTFLoader } from "../build/jsm/loaders/GLTFLoader.js";
import { loadingManager } from "../core/loadingManager.js";
import Fire from "../libs/util/shaders/fire.js";
import { CAMADA_ARMA } from "../models/gun.js";

// Asset: "PS1/PSX Wooden Torch" by adamrobo86, licensed under CC BY 4.0.
const TORCH_ASSET = "./assets/ps1psx_wooden_torch.glb";
const FIRE_TEXTURE = "./assets/textures/fire.png";
const FLAME_SIZE = new THREE.Vector3(0.5, 1.15, 0.5);
const PLAYER_EYE_HEIGHT = 4;

export function createTorches(scene, placements) {
  const fireTexture = new THREE.TextureLoader(loadingManager).load(FIRE_TEXTURE);
  fireTexture.colorSpace = THREE.SRGBColorSpace;
  const flames = [];

  new GLTFLoader(loadingManager).load(TORCH_ASSET, ({ scene: sourceTorch }) => {
    // A hierarquia interna do GLB já orienta a tocha verticalmente.
    sourceTorch.updateWorldMatrix(true, true);
    const sourceBounds = new THREE.Box3().setFromObject(sourceTorch);
    const torchHeight = sourceBounds.max.y - sourceBounds.min.y;

    for (const placement of placements) {
      const { parent, position } = placement;
      const scale = placement.scale ?? 1;
      const flameSize = placement.flameSize ?? FLAME_SIZE;
      const basePosition = parent.localToWorld(position.clone());
      if (placement.flameAtEyeLevel) {
        basePosition.y += PLAYER_EYE_HEIGHT - torchHeight * scale / 2;
      }
      const torch = sourceTorch.clone(true);
      const mount = new THREE.Group();
      mount.position.set(
        basePosition.x,
        basePosition.y + torchHeight * scale,
        basePosition.z
      );
      mount.rotation.y = placement.rotationY ?? 0;
      mount.scale.setScalar(scale);

      const torchTilt = new THREE.Group();
      if (placement.wallClearance !== undefined) {
        torchTilt.rotation.x = Math.atan2(
          placement.wallClearance,
          torchHeight * scale
        );
      }
      mount.add(torchTilt);
      torch.position.y = -sourceBounds.max.y;
      torch.traverse((object) => {
        if (!object.isMesh) return;
        object.castShadow = true;
        object.receiveShadow = true;
      });
      torchTilt.add(torch);
      scene.add(mount);

      const flame = new Fire(fireTexture);
      flame.scale.copy(flameSize);
      flame.setFileScale(flameSize.clone());
      flame.position.set(
        basePosition.x,
        basePosition.y + torchHeight * scale + flameSize.y / 2,
        basePosition.z
      );
      scene.add(flame);
      flames.push(flame);

      const light = new THREE.PointLight("#ff9a3c", 8, 14, 2);
      light.layers.enable(CAMADA_ARMA);
      light.position.set(
        basePosition.x,
        basePosition.y + torchHeight * scale + 0.2,
        basePosition.z
      );
      scene.add(light);
    }
  });

  return {
    update(clock) {
      for (const flame of flames) flame.update(clock);
    }
  };
}
