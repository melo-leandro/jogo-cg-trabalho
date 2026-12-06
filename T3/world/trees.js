import * as THREE from "three";
import { GLTFLoader } from "../build/jsm/loaders/GLTFLoader.js";
import { loadingManager } from "../core/loadingManager.js";

const TREE_ASSETS = [
  "./assets/trees/low-poly_tree1.glb",
  "./assets/trees/low_poly_tree2.glb"
];
const TREE_HEIGHT = 24;

export function createTrees(parent, placements) {
  const loader = new GLTFLoader(loadingManager);

  TREE_ASSETS.forEach((url, type) => {
    const instances = placements.filter((placement) => placement.type === type);
    if (instances.length === 0) return;

    loader.load(
      url,
      ({ scene: sourceTree }) => {
        normalizeTree(sourceTree);
        sourceTree.traverse((object) => {
          if (!object.isMesh) return;
          object.castShadow = true;
          object.receiveShadow = true;
        });

        for (const placement of instances) {
          const tree = new THREE.Group();
          tree.position.set(placement.x, 0, placement.z);
          tree.rotation.y = placement.rotationY;
          tree.scale.setScalar(placement.scale);
          tree.add(sourceTree.clone(true));
          parent.add(tree);
        }
      },
      undefined,
      (error) => console.error(`Falha ao carregar ${url}`, error)
    );
  });
}

function normalizeTree(tree) {
  tree.updateWorldMatrix(true, true);
  const initialBounds = new THREE.Box3().setFromObject(tree);
  const initialSize = initialBounds.getSize(new THREE.Vector3());
  if (initialSize.y <= 0) throw new Error("O modelo de árvore não tem altura válida.");

  tree.scale.multiplyScalar(TREE_HEIGHT / initialSize.y);
  tree.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().setFromObject(tree);
  tree.position.x -= (bounds.min.x + bounds.max.x) / 2;
  tree.position.y -= bounds.min.y;
  tree.position.z -= (bounds.min.z + bounds.max.z) / 2;
  tree.updateWorldMatrix(true, true);
}
