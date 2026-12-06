import * as THREE from 'three';
import { foundationMaterial, grassMap, interiorWallMaterial, loadTexture, tileUVs } from "./materials.js";
import { unirSolidos } from "./tools.js";

const bridge = new THREE.Group();
const grassMaterial = new THREE.MeshStandardMaterial({
    map: grassMap, roughness: 1, color: "#e6e0c7"
});
const gravelMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("Pebbles_002_COLOR.jpg"),
    normalMap: loadTexture("Pebbles_002_NRM.jpg", THREE.NoColorSpace),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.96
});
const ruinMaterial = interiorWallMaterial.clone();
ruinMaterial.color.set("#81776a");
ruinMaterial.normalScale.setScalar(0.65);

const ALTURA_BASE = 3.5;
const ALTURA_GRAMA = 0.03;
const FIM_DA_PONTE = 216;
const pedras = [];
const grama = [];
for (const [geometry, x, widthScale] of [
    [new THREE.CylinderGeometry(18, 18, 3.5, 8), 122, 1.1],
    [new THREE.BoxGeometry(14, 3.5, 7), 144, 1],
    [new THREE.BoxGeometry(54, 3.5, 18), 178, 1],
    [new THREE.BoxGeometry(FIM_DA_PONTE - 205, 3.5, 15), (205 + FIM_DA_PONTE) / 2, 1]
]) {
    tileUVs(geometry, 7);
    const stone = new THREE.Mesh(geometry, foundationMaterial);
    stone.position.set(x, -(ALTURA_BASE + ALTURA_GRAMA) / 2, 0);
    stone.scale.set(widthScale, (ALTURA_BASE - ALTURA_GRAMA) / ALTURA_BASE, 1);
    const grass = new THREE.Mesh(geometry, grassMaterial);
    grass.position.set(x, -ALTURA_GRAMA / 2, 0);
    grass.scale.set(widthScale, ALTURA_GRAMA / ALTURA_BASE, 1);
    grass.userData.walkable = true;
    pedras.push(stone);
    grama.push(grass);
}
const base = unirSolidos(pedras, foundationMaterial);
const cobertura = unirSolidos(grama, grassMaterial);
bridge.add(base, cobertura, ...grama);

const path = new THREE.Mesh(
    tileUVs(new THREE.BoxGeometry(136, 0.06, 6), 2.5),
    gravelMaterial
);
path.position.set(172, 0.03, 0);
path.userData.walkable = true;
bridge.add(path);

const ruinShape = new THREE.Shape();
ruinShape.moveTo(0, 0);
for (const [x, y] of [
    [0, 10], [2, 10], [2, 12], [4, 12], [4, 14.5],
    [7, 16.5], [10, 15], [10, 13], [14, 13], [14, 11], [18, 9], [18, 0]
]) ruinShape.lineTo(x, y);
ruinShape.closePath();
const opening = new THREE.Path();
opening.moveTo(2, 0.1);
opening.lineTo(5, 0.1);
opening.lineTo(5, 7.5);
opening.absarc(3.5, 7.5, 1.5, 0, Math.PI, false);
opening.closePath();
ruinShape.holes.push(opening);
const ruin = new THREE.Mesh(
    tileUVs(new THREE.ExtrudeGeometry(ruinShape, { depth: 2, bevelEnabled: false, curveSegments: 6 }), 7),
    ruinMaterial
);
ruin.position.set(152, 0.06, 6);
bridge.add(ruin);

export { bridge, sand as bridgeSand };
