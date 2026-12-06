import * as THREE from "three";
import { FBXLoader } from "../build/jsm/loaders/FBXLoader.js";
import { loadingManager } from "../core/loadingManager.js";
import { CAMADA_ARMA } from "./gun.js";
import { loadTexture, woodMap } from "./materials.js";

const woodTexture = woodMap.clone();
woodTexture.repeat.set(1.1, 1.1);
const lionheartWood = loadTexture("lionheart-wood.jpg");
lionheartWood.wrapS = lionheartWood.wrapT = THREE.ClampToEdgeWrapping;

const materials = {
  wood: new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.85, metalness: 0 }),
  iron: new THREE.MeshStandardMaterial({ color: "#4b4e55", roughness: 0.45, metalness: 0.6 }),
  leather: new THREE.MeshStandardMaterial({ color: "#4a2d18", roughness: 0.9 })
};

function outline() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, 0.55);
  shape.lineTo(0.5, 0.55);
  shape.lineTo(0.5, -0.1);
  shape.quadraticCurveTo(0.45, -0.55, 0, -0.8);
  shape.quadraticCurveTo(-0.45, -0.55, -0.5, -0.1);
  shape.lineTo(-0.5, 0.55);
  return shape;
}

const DEPTH = 0.08;

function createProceduralShield() {
  const group = new THREE.Group();

  const board = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline(), {
      depth: DEPTH, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025,
      bevelSegments: 2, curveSegments: 16
    }),
    [materials.wood, materials.iron]
  );
  group.add(board);

  const points = outline().getPoints(24);
  const center = new THREE.Vector2(0, -0.1);
  const rim = new THREE.Shape(points);
  rim.holes.push(new THREE.Path(points.map((p) => center.clone().add(p.clone().sub(center).multiplyScalar(0.9)))));
  const rimMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rim, { depth: 0.03, bevelEnabled: false }),
    materials.iron
  );
  rimMesh.position.z = DEPTH + 0.025;
  group.add(rimMesh);

  const zFace = DEPTH + 0.025;
  for (const y of [0.28, -0.22]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.03), materials.leather);
    strap.position.set(0, y, zFace + 0.015);
    group.add(strap);
  }
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 10), materials.iron);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0, 0.03, zFace + 0.07);
  group.add(grip);

  group.traverse((object) => {
    object.layers.set(CAMADA_ARMA);
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
  group.rotation.x = -0.12; // topo levemente inclinado para longe do jogador
  return group;
}

const ASSET_URL = "./assets/shield/Lionheart_small.fbx";
const ASSET_SIZE = 1.3;                              // maior dimensão do modelo na tela (unidades de cena)
const ASSET_ROTATION = new THREE.Euler(0, Math.PI / 2, 0);
const ASSET_OFFSET = new THREE.Vector3(0, -0.1, 0);  // deslocamento fino do centro

function prepareAsset(model) {

  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);

  const pivot = new THREE.Group();
  pivot.add(model);
  pivot.scale.setScalar(ASSET_SIZE / Math.max(size.x, size.y, size.z));
  pivot.rotation.copy(ASSET_ROTATION);
  pivot.position.copy(ASSET_OFFSET);

  pivot.traverse((object) => {
    object.layers.set(CAMADA_ARMA);
    object.frustumCulled = false;
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
      const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of meshMaterials) {
        // O atlas mantém o brasão e as UVs do Lionheart e dá veios à tábua vista pelo jogador.
        if (material.map) material.map = lionheartWood;
      }
    }
  });
  return pivot;
}

export function createShieldModel() {
  const holder = createProceduralShield();
  loadingManager.itemStart(ASSET_URL);
  fetch(ASSET_URL, { method: "HEAD" })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      new FBXLoader(loadingManager).load(ASSET_URL, (fbx) => {
        holder.clear();
        holder.add(prepareAsset(fbx));
      });
    })
    .catch(() => console.info(`Asset ${ASSET_URL} não encontrado: usando o escudo procedural.`))
    .finally(() => loadingManager.itemEnd(ASSET_URL));
  return holder;
}
