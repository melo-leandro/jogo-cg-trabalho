import * as THREE from "three";
import { loadingManager } from "../core/loadingManager.js";
import { CAMADA_ARMA } from "./gun.js";

// Textura de madeira carregada pelo loadingManager (aparece na loading screen).
const woodTexture = new THREE.TextureLoader(loadingManager).load("./assets/textures/wood.png");
woodTexture.colorSpace = THREE.SRGBColorSpace;
woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
woodTexture.repeat.set(1.1, 1.1);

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
export function createShieldModel() {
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
