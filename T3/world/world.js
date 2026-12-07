import * as THREE from "three";
import {
  initRenderer,
  onWindowResize
} from "../libs/util/util.js";
import { castelo } from "../models/castle.js";
import { tallHouse } from "../models/tallHouse.js";
import { shortHouse } from "../models/shortHouse.js";
import { createWallCollision } from "../mechanics/collision.js";
import { bridge, bridgeSand } from "../models/bridge.js";
import { criarPortal } from "../models/portal.js";
import { grassMap, tileUVs } from "../models/materials.js";
import { configureWorldShadows, createDayNightLighting } from "./lighting.js";
import { createWater } from "./water.js";
import { createTorches } from "./torches.js";
import { createExteriorEnvironment } from "./exterior.js";
import { createDayNightSkybox } from "./skybox.js";

export function createWorld() {
  const scene = new THREE.Scene();
  const castleCenterX = 286.5;
  const renderer = initRenderer("rgb(135, 206, 235)");
  const toggleLighting = createDayNightLighting(scene, renderer);
  const water = createWater();

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(120 - castleCenterX, 4, 0);
  camera.lookAt(new THREE.Vector3(225 - castleCenterX, 25, 0));
  scene.add(camera);

  // scene.add(new THREE.AxesHelper(12));

  const castleArea = new THREE.Group();
  castleArea.position.x = -castleCenterX;
  castleArea.add(bridge, castelo, tallHouse, shortHouse);
  const courtyard = new THREE.Mesh(
    tileUVs(new THREE.PlaneGeometry(141, 114), 7),
    new THREE.MeshStandardMaterial({
      map: grassMap, roughness: 1, color: "#e6e0c7",
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    })
  );
  courtyard.rotation.x = -Math.PI / 2;
  courtyard.position.set(castleCenterX, 0, 0);
  castleArea.add(courtyard);
  scene.add(water.mesh, castleArea);

  const portal = criarPortal();
  portal.grupo.position.set(castleCenterX - 25, 0, 40);
  castleArea.add(portal.grupo);
  const exterior = createExteriorEnvironment(scene, bridgeSand);
  const collisionObjects = [bridge, castelo, tallHouse, shortHouse, portal.grupo];
  const wallCollisions = [
    ...createWallCollision(collisionObjects),
    ...exterior.treeCollisions
  ];
  const playerCollisions = [
    ...createWallCollision(collisionObjects, true),
    ...exterior.treeCollisions
  ];
  configureWorldShadows(scene);
  const skybox = createDayNightSkybox(scene, renderer, camera);

  function toggleDayNight() {
    const isNight = toggleLighting();
    skybox.setNight(isNight);
    return isNight;
  }

  const torchPlacements = [
    {
      parent: castelo,
      position: new THREE.Vector3(115.76, 12.04, -20),
      rotationY: Math.PI / 2,
      wallClearance: 0.52,
      flameAtEyeLevel: true
    },
    {
      parent: castelo,
      position: new THREE.Vector3(75.24, 12.04, -20),
      rotationY: -Math.PI / 2,
      wallClearance: 0.52,
      flameAtEyeLevel: true
    },
    {
      parent: castelo,
      position: new THREE.Vector3(115.76, 13.04, 20),
      rotationY: Math.PI / 2,
      wallClearance: 0.52,
      flameAtEyeLevel: true
    },
    {
      parent: castelo,
      position: new THREE.Vector3(75.24, 12.04, 20),
      rotationY: -Math.PI / 2,
      wallClearance: 0.52,
      flameAtEyeLevel: true
    },
    {
      parent: castelo,
      position: new THREE.Vector3(67.9, 1.6, -2.7),
      rotationY: -Math.PI / 2,
      scale: 1.3,
      flameSize: new THREE.Vector3(0.6, 1.35, 0.6)
    },
    {
      parent: castelo,
      position: new THREE.Vector3(67.9, 1.6, 2.7),
      rotationY: -Math.PI / 2,
      scale: 1.3,
      flameSize: new THREE.Vector3(0.6, 1.35, 0.6)
    },
    {
      parent: tallHouse,
      position: new THREE.Vector3(165.852, 0.52, 10.741),
      rotationY: THREE.MathUtils.degToRad(-14),
      wallClearance: 0.264,
      flameAtEyeLevel: true
    },
    {
      parent: tallHouse,
      position: new THREE.Vector3(165.852, 9.02, 10.741),
      rotationY: THREE.MathUtils.degToRad(-14),
      wallClearance: 0.264,
      flameAtEyeLevel: true
    },
    {
      parent: shortHouse,
      position: new THREE.Vector3(137.764, 1.02, -20),
      rotationY: Math.PI / 2,
      wallClearance: 0.264,
      flameAtEyeLevel: true
    },
    {
      parent: shortHouse,
      position: new THREE.Vector3(165.236, 11.02, -12.75),
      rotationY: -Math.PI / 2,
      wallClearance: 0.264,
      flameAtEyeLevel: true
    },
    ...portal.pedestais.map((pedestal) => ({
      parent: pedestal.grupo,
      position: new THREE.Vector3(
        Math.sign(pedestal.grupo.position.x) * 1.8,
        0,
        Math.sign(pedestal.grupo.position.z) * 1.8
      )
    }))
  ];
  const torches = createTorches(scene, torchPlacements);

  window.addEventListener("resize", () => onWindowResize(camera, renderer));

  return {
    scene,
    renderer,
    camera,
    waterLevel: water.mesh.position.y,
    grounds: [water.mesh, courtyard, bridge, tallHouse, castelo, shortHouse, portal.grupo, ...exterior.grounds],
    wallCollisions,
    playerCollisions,
    toggleDayNight,
    updateSky: skybox.update,
    updateWater: water.update,
    updateTorches: torches.update,
    portal
  };
}
