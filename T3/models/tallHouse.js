import * as THREE from 'three';
import { degreesToRadians } from "../libs/util/util.js";
import { interiorFloorMaterials, interiorWallMaterial, pavingMaterial, plasterMaterial, timberMaterial, tileSurfaces } from "./materials.js";
import { ZF, wall, floor, ramp, unirSolidos } from "./tools.js";
import { createSingleDoor } from "./doors.js";

let tallHouse = new THREE.Group();

const wallMaterial = interiorWallMaterial;
const floorMaterial = interiorFloorMaterials;
const woodMaterial = timberMaterial;

const sideWallGeometry = new THREE.BoxGeometry(1, 18, 20);
const frontWallGeometry = new THREE.BoxGeometry(1, 18, 6);
const insideRampGeometry = new THREE.BoxGeometry(2.5, 4.5, 2.5);
const thinWallGeometry = new THREE.BoxGeometry(0.22, 4.6, 5.09);

// -> PAREDES

// PAREDES LATERAIS
wall(162.297, 9, 25, null, null, null, degreesToRadians(76), tallHouse, wallMaterial, sideWallGeometry); // LADO DIREITO
wall(166.037, 9, 10, null, null, null, degreesToRadians(76), tallHouse, wallMaterial, sideWallGeometry);

// PAREDE DE TRÁS
wall(173.335, 9, 20, 1, 18, 15, degreesToRadians(166), tallHouse, wallMaterial);

// PAREDE DA FRENTE
// direita
wall(153.91, 9, 19.37, null, null, null, degreesToRadians(166), tallHouse, wallMaterial, frontWallGeometry);

// esquerda
wall(156.09, 9, 10.63, null, null, null, degreesToRadians(166), tallHouse, wallMaterial, frontWallGeometry);

// parede em cima da porta + parede em cima da janela
wall(155, 7.5, 15, 1, 7, 4, degreesToRadians(166), tallHouse, wallMaterial);
wall(155, 16, 15, 1, 4, 4, degreesToRadians(166), tallHouse, wallMaterial);

// PISOS + TELHADO

floor(164.17, 0.25, 17.5, 20 - 5 * ZF, 0.5 - 5 * ZF, 16 - 5 * ZF, degreesToRadians(166), tallHouse, floorMaterial); // chao
floor(162.25, 8.75, 17.01, 17, 0.5, 17, degreesToRadians(166), tallHouse, floorMaterial); // primeiro andar
floor(164.17, 18.25, 17.5, 21, 0.5, 17, degreesToRadians(166), tallHouse, pavingMaterial); // telhado

// RAMPAS/ESCADAS

ramp(161.528, 0.5, 21.95, 8, 4.249, 2.5, degreesToRadians(346), "saddlebrown", tallHouse, woodMaterial, 16); // primeira rampa
floor(170.2, 2.5, 25.4, null, null, null, degreesToRadians(76), tallHouse, woodMaterial, insideRampGeometry); // bloco entre as rampas
ramp(169.28, 4.75, 23.91, 9.71, 4.25, 2.5, degreesToRadians(76), "saddlebrown", tallHouse, woodMaterial, 16); // segunda rampa
floor(173.14, 6.75 - ZF, 13.58, null, null, null, degreesToRadians(166), tallHouse, woodMaterial, insideRampGeometry); // bloco no fim da escada

wall(170.01, 2.5, 21.44, null, null, null, degreesToRadians(166), tallHouse, woodMaterial, thinWallGeometry); // parede fina da direita
wall(171.72, 2.5, 14.55, null, null, null, degreesToRadians(166), tallHouse, woodMaterial, thinWallGeometry); // parede fina da esquerda

ramp(152.94, 0, 12.94, 2, 0.5, 3, degreesToRadians(346), "saddlebrown", tallHouse, woodMaterial, 2); // rampa da porta

const { group: tallHouseDoor, doors: tallHouseDoors } = createSingleDoor(3, 3.5, -1);
tallHouseDoor.position.set(154.558, 0.5, 14.89); // valores para porta no meio 155, 0.5, 15
tallHouseDoor.rotation.y = degreesToRadians(166);
tallHouse.add(tallHouseDoor);

tallHouse.scale.setScalar(2);
tileSurfaces(tallHouse, 3.5, wallMaterial, floorMaterial, pavingMaterial, woodMaterial);
const paredes = tallHouse.children.filter(objeto => objeto.material === wallMaterial);
tallHouse.add(unirSolidos(paredes, wallMaterial));

export { tallHouse, tallHouseDoors };


// https://www.youtube.com/watch?v=dQw4w9WgXcQ
let coolGeometry = new THREE.TorusKnotGeometry(0.5, 0.1, 128, 8, 2, 5);
let coolMaterial = plasterMaterial.clone();
coolMaterial.color.set("lawngreen");
let easterEgg = new THREE.Mesh(coolGeometry, coolMaterial);
easterEgg.position.set(173.2, 2, 13.5);
tallHouse.add(easterEgg);
