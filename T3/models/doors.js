import * as THREE from 'three';
import { ironMaterial, timberMaterial, tileUVs } from "./materials.js";

const frontDoor = new THREE.Group();
const doorMaterial = timberMaterial.clone();
doorMaterial.color.set("#986b43");
const handleGeometry = new THREE.TorusGeometry(0.18, 0.04, 8, 16, Math.PI);
const FOLGA_PORTA = 0.005;

function addHandle(door, x, y, z, side) {
    const handle = new THREE.Mesh(handleGeometry, ironMaterial);
    handle.userData.ignoreCollision = true;
    handle.position.set(x, y, z);
    handle.rotation.z = -side * Math.PI / 2;
    door.add(handle);
}

export function createDoubleDoor(width, height, handleSide) {
    const leafWidth = width / 2 - 2 * FOLGA_PORTA;
    const leafHeight = height - 2 * FOLGA_PORTA;
    const leafGeometry = tileUVs(new THREE.BoxGeometry(0.1, leafHeight, leafWidth), 2.4);
    leafGeometry.translate(0, height / 2, leafWidth / 2);

    const rightDoor = new THREE.Mesh(leafGeometry, doorMaterial);
    rightDoor.userData.dynamicCollider = true;
    rightDoor.position.z = -width / 2 + FOLGA_PORTA;
    addHandle(rightDoor, handleSide * 0.05, height / 2, leafWidth - 0.3, handleSide);
    addHandle(rightDoor, -handleSide * 0.05, height / 2, leafWidth - 0.3, -handleSide);

    const leftDoor = rightDoor.clone();
    leftDoor.scale.z = -1;
    leftDoor.position.z = width / 2 - FOLGA_PORTA;

    const group = new THREE.Group();
    group.add(leftDoor, rightDoor);

    return {
        group,
        doors: [
            [leftDoor, handleSide * Math.PI / 2],
            [rightDoor, -handleSide * Math.PI / 2]
        ]
    };
}

export function createSingleDoor(width, height, handleSide) {
    const doorGeometry = tileUVs(new THREE.BoxGeometry(0.1, height, width), 2.4);
    doorGeometry.translate(0, height / 2, width / 2);

    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.userData.dynamicCollider = true;
    door.position.z = -width / 2;
    addHandle(door, handleSide * 0.05, height / 2, width - 0.18, handleSide);
    addHandle(door, -handleSide * 0.05, height / 2, width - 0.18, -handleSide);

    const group = new THREE.Group();
    group.add(door);

    return {
        group,
        doors: [[door, handleSide * Math.PI / 2, 0.12]]
    };
}

const doorShape = new THREE.Shape();
doorShape.moveTo(0, 0);
doorShape.lineTo(1.5, 0);
doorShape.lineTo(1.5, 3.2);
doorShape.quadraticCurveTo(0.98, 4.12, 0, 4.35);
doorShape.closePath();

const doorGeometry = new THREE.ExtrudeGeometry(doorShape, {
    depth: 0.1,
    bevelEnabled: false
});
doorGeometry.translate(-1.5, FOLGA_PORTA, -0.1);
doorGeometry.rotateY(Math.PI / 2);
doorGeometry.scale(1, 1, (1.5 - 2 * FOLGA_PORTA) / 1.5);
tileUVs(doorGeometry, 2.4);

const rightDoor = new THREE.Mesh(doorGeometry, doorMaterial);
rightDoor.userData.dynamicCollider = true;
rightDoor.position.set(71.6 + FOLGA_PORTA, 0, -1.5 + FOLGA_PORTA);
addHandle(rightDoor, -0.1, 1.5, 1.2, -1);
addHandle(rightDoor, 0, 1.5, 1.2, 1);

const leftDoor = rightDoor.clone();
leftDoor.scale.z = -1;
leftDoor.position.z = 1.5 - FOLGA_PORTA;

frontDoor.add(leftDoor, rightDoor);

const castleDoors = [[leftDoor, -Math.PI / 2], [rightDoor, Math.PI / 2]];

export { frontDoor, castleDoors };
