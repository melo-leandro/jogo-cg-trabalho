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

// Contorno de um escudo "heater" (largo no alto, pontudo embaixo), em unidades do modelo.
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

// O escudo é visto por trás: o jogador só enxerga a face interna (+Z, voltada para a câmera).
function createProceduralShield() {
  const group = new THREE.Group();

  // tábua de madeira. Em ExtrudeGeometry o grupo 0 são as tampas (frente e trás) e o 1 as laterais.
  // As UVs das tampas são as próprias coordenadas x, y do contorno, então a madeira
  // mantém uma escala constante na face interna.
  const board = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline(), {
      depth: DEPTH, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025,
      bevelSegments: 2, curveSegments: 16
    }),
    [materials.wood, materials.iron]
  );
  group.add(board);

  // aro de ferro na face interna: o contorno menos o contorno encolhido a 90% em direção ao centro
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

  // duas correias de couro na face interna e a empunhadura no meio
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

  // o escudo é desenhado junto da besta, por cima do mundo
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

// ---- escudo vindo de um asset (arquivo .fbx) ----
// O modelo (Lionheart_small.fbx e sua textura PNG) fica em assets/shield/. Se o arquivo não existir ou falhar ao carregar,
// o escudo procedural acima continua sendo usado.
const ASSET_URL = "./assets/shield/Lionheart_small.fbx";
const ASSET_SIZE = 1.3;                              // maior dimensão do modelo na tela (unidades de cena)
// No arquivo Lionheart_small.fbx a frente do escudo aponta para +X e a empunhadura fica em -X.
// Girar 90 graus em Y leva a frente para -Z (longe do jogador) e a empunhadura para a câmera.
const ASSET_ROTATION = new THREE.Euler(0, Math.PI / 2, 0);
const ASSET_OFFSET = new THREE.Vector3(0, -0.1, 0);  // deslocamento fino do centro
// Se trocar o arquivo por outro modelo, ajuste ASSET_ROTATION conforme a orientação dele.

function prepareAsset(model) {

  // centraliza no centro da caixa que envolve o modelo e escala para ASSET_SIZE
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);

  const pivot = new THREE.Group();
  pivot.add(model);
  pivot.scale.setScalar(ASSET_SIZE / Math.max(size.x, size.y, size.z));
  pivot.rotation.copy(ASSET_ROTATION);
  pivot.position.copy(ASSET_OFFSET);

  // desenhado junto da besta, por cima do mundo, sem sombras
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

// Devolve o grupo do escudo. Começa com o procedural e troca pelo asset quando ele carregar.
export function createShieldModel() {
  const holder = createProceduralShield();
  // o arquivo é opcional: só pede ao loadingManager se ele existir, para a loading
  // screen não registrar falha quando o escudo procedural basta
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
