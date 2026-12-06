import * as THREE from "three";
import { stoneMaterial } from "../models/tools.js";
import { createTrees } from "./trees.js";

const CELL_SIZE = 600;
const GROUND_DEPTH = 3.5;
const CELL_CENTERS = [-CELL_SIZE, 0, CELL_SIZE];
const PATH_WIDTH = 8;
const PATH_CENTER = CELL_SIZE / 2 + 20;
const PATH_SURFACE_Y = 0.04;
const PATH_JOIN_LIFT = 0.005;
const PATH_JOIN_OVERLAP = 0.25;
const PATH_JOIN_X = -(PATH_CENTER - PATH_WIDTH / 2) + PATH_JOIN_OVERLAP;
const WATER_EDGE_X = -CELL_SIZE / 2;
const JUNCTION_CLEARANCE_X = 42;
const JUNCTION_CLEARANCE_Z = 24;

export function createExteriorEnvironment(scene, bridgePath) {
  const grassMaterial = new THREE.MeshLambertMaterial({ color: "#62922f" });
  const groundMaterials = [
    stoneMaterial,
    stoneMaterial,
    grassMaterial,
    stoneMaterial,
    stoneMaterial,
    stoneMaterial
  ];
  const groundGeometry = new THREE.BoxGeometry(CELL_SIZE, GROUND_DEPTH, CELL_SIZE);
  const grounds = [];

  for (const x of CELL_CENTERS) {
    for (const z of CELL_CENTERS) {
      if (x === 0 && z === 0) continue;

      const ground = new THREE.Mesh(groundGeometry, groundMaterials);
      ground.position.set(x, -GROUND_DEPTH / 2, z);
      ground.receiveShadow = true;
      ground.userData.walkable = true;
      scene.add(ground);
      grounds.push(ground);
    }
  }

  const pathMaterial = new THREE.MeshLambertMaterial({ color: "#ceb38b" });
  const bridgeExtension = createBridgeExtension(bridgePath, pathMaterial);
  const landConnector = createLandConnector(pathMaterial);
  const perimeterPath = createPerimeterPath(pathMaterial);
  scene.add(bridgeExtension, landConnector, perimeterPath);
  grounds.push(bridgeExtension, landConnector, perimeterPath);

  const treePlacements = createTreePlacements().filter((placement) => (
    Math.abs(placement.x + PATH_CENTER) > JUNCTION_CLEARANCE_X ||
    Math.abs(placement.z) > JUNCTION_CLEARANCE_Z
  ));
  createTrees(scene, treePlacements);

  return { grounds };
}

function createBridgeExtension(bridgeSand, material) {
  bridgeSand.updateWorldMatrix(true, true);
  const bridgeOuterEndX = new THREE.Box3().setFromObject(bridgeSand).min.x + PATH_JOIN_OVERLAP;
  const extensionLength = bridgeOuterEndX - WATER_EDGE_X;
  const materials = [
    stoneMaterial,
    stoneMaterial,
    material,
    stoneMaterial,
    stoneMaterial,
    stoneMaterial
  ];
  const extension = new THREE.Mesh(
    new THREE.BoxGeometry(extensionLength, GROUND_DEPTH + PATH_SURFACE_Y, 6),
    materials
  );
  extension.position.set(
    (bridgeOuterEndX + WATER_EDGE_X) / 2,
    (PATH_SURFACE_Y - GROUND_DEPTH) / 2,
    0
  );
  extension.receiveShadow = true;
  extension.userData.walkable = true;
  return extension;
}

function createLandConnector(material) {
  const connectorStartX = WATER_EDGE_X + PATH_JOIN_OVERLAP;
  const connectorLength = connectorStartX - PATH_JOIN_X;
  const connectorTopY = PATH_SURFACE_Y + PATH_JOIN_LIFT;
  const connector = new THREE.Mesh(
    new THREE.BoxGeometry(connectorLength, connectorTopY, 6),
    material
  );
  connector.position.set(
    (connectorStartX + PATH_JOIN_X) / 2,
    connectorTopY / 2,
    0
  );
  connector.receiveShadow = true;
  connector.userData.walkable = true;
  return connector;
}

function createPerimeterPath(material) {
  const path = new THREE.Shape();
  const outerEdge = PATH_CENTER + PATH_WIDTH / 2;
  const innerEdge = PATH_CENTER - PATH_WIDTH / 2;
  path.moveTo(-outerEdge, -outerEdge);
  path.lineTo(outerEdge, -outerEdge);
  path.lineTo(outerEdge, outerEdge);
  path.lineTo(-outerEdge, outerEdge);
  path.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-innerEdge, -innerEdge);
  hole.lineTo(-innerEdge, innerEdge);
  hole.lineTo(innerEdge, innerEdge);
  hole.lineTo(innerEdge, -innerEdge);
  hole.closePath();
  path.holes.push(hole);

  const perimeter = new THREE.Mesh(new THREE.ShapeGeometry(path), material);
  perimeter.rotation.x = -Math.PI / 2;
  perimeter.position.y = PATH_SURFACE_Y;
  perimeter.receiveShadow = true;
  perimeter.userData.walkable = true;
  return perimeter;
}

function createTreePlacements() {
  const placements = [];
  const lanes = [-17, 26];
  const positions = [];

  for (let coordinate = -270; coordinate <= 270; coordinate += 45) {
    positions.push(coordinate);
  }

  positions.forEach((coordinate, index) => {
    for (const side of [-1, 1]) {
      lanes.forEach((lane, laneIndex) => {
        const sideIndex = side === -1 ? 0 : 1;
        const offset = PATH_CENTER + lane;
        const variation = ((index % 3) - 1) * 2;
        const rotationY = (index * 73 + sideIndex * 31 + laneIndex * 17) * Math.PI / 180;
        const scale = 0.85 + ((index + sideIndex + laneIndex * 2) % 5) * 0.07;

        placements.push({
          type: (index + sideIndex + laneIndex) % 2,
          x: coordinate + variation,
          z: side * offset,
          rotationY,
          scale
        });
        placements.push({
          type: (index + sideIndex + laneIndex + 1) % 2,
          x: side * offset,
          z: coordinate + variation,
          rotationY: -rotationY,
          scale
        });
      });
    }
  });

  const cornerOffset = PATH_CENTER + PATH_WIDTH / 2 + 6;
  let cornerIndex = 0;
  for (const xSide of [-1, 1]) {
    for (const zSide of [-1, 1]) {
      placements.push({
        type: cornerIndex % 2,
        x: xSide * cornerOffset,
        z: zSide * cornerOffset,
        rotationY: cornerIndex * Math.PI / 3,
        scale: 0.9 + cornerIndex % 3 * 0.05
      });
      cornerIndex++;
    }
  }

  return placements;
}
