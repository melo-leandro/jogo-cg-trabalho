import * as THREE from "three";
import { GLTFLoader } from "../build/jsm/loaders/GLTFLoader.js";
import { loadingManager } from "../core/loadingManager.js";

const TREE_ASSETS = [
  "./assets/trees/low-poly_tree1.glb",
  "./assets/trees/low_poly_tree2.glb"
];
const TREE_HEIGHT = 24;
const TREE_TRUNK_RADIUS = 1.25;
const treeColliderGeometry = new THREE.CylinderGeometry(
  TREE_TRUNK_RADIUS,
  TREE_TRUNK_RADIUS,
  TREE_HEIGHT,
  12
);
const treeColliderMaterial = new THREE.MeshBasicMaterial({ visible: false });

export function createTrees(parent, placements) {
  const loader = new GLTFLoader(loadingManager);
  const treeGroups = TREE_ASSETS.map(() => []);
  const colliders = [];

  for (const placement of placements) {
    const tree = new THREE.Group();
    tree.position.set(placement.x, 0, placement.z);
    tree.rotation.y = placement.rotationY;
    tree.scale.setScalar(placement.scale);

    const collider = new THREE.Mesh(treeColliderGeometry, treeColliderMaterial);
    collider.position.y = TREE_HEIGHT / 2;
    collider.visible = false;
    tree.add(collider);
    parent.add(tree);
    tree.updateWorldMatrix(true, true);

    treeGroups[placement.type].push(tree);
    colliders.push(collider);
  }

  TREE_ASSETS.forEach((url, type) => {
    const instances = treeGroups[type];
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

        for (const tree of instances) tree.add(sourceTree.clone(true));
      },
      undefined,
      (error) => console.error(`Falha ao carregar ${url}`, error)
    );
  });

  return colliders;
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
