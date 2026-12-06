import * as THREE from "three";

function glowMaterial(color, intensity, extra = {}) {
  return new THREE.MeshLambertMaterial({
    color, emissive: color, emissiveIntensity: intensity, ...extra
  });
}

const sphere = new THREE.SphereGeometry(1, 16, 12);

const materials = {
  bloodCore: glowMaterial("#b0001a", 1.7),
  bloodTrail: glowMaterial("#7a0012", 1.2, { transparent: true, opacity: 0.8 }),
  slimeBlob: glowMaterial("#48ad4b", 1.6),
  slimeTrail: glowMaterial("#7dff70", 1.2, { transparent: true, opacity: 0.55 })
};

// a luz nunca é removida: mudar a quantidade de luzes recompila os shaders
export function createProjectileMesh(kind) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  let light = null;

  if (kind === "bat") {
    const core = new THREE.Mesh(sphere, materials.bloodCore);
    core.scale.set(0.26, 0.26, 0.42);
    body.add(core);
    // [x, y, z, raio]: z negativo fica atrás da gota
    [[0, 0, -0.55, 0.16], [0, 0, -0.9, 0.11], [0, 0, -1.2, 0.07],
     [0.32, 0.1, -0.35, 0.07], [-0.28, -0.14, -0.55, 0.06], [0.12, -0.3, -0.75, 0.05]].forEach(([x, y, z, radius]) => {
      const drop = new THREE.Mesh(sphere, materials.bloodTrail);
      drop.scale.setScalar(radius);
      drop.position.set(x, y, z);
      body.add(drop);
    });
    light = new THREE.PointLight("#ff1a2a", 0, 8, 2);
    group.add(light);
  } else {
    const blob = new THREE.Mesh(sphere, materials.slimeBlob);
    blob.scale.set(0.42, 0.34, 0.42);
    body.add(blob);
    [[-0.6, 0.2], [-1.0, 0.14], [-1.4, 0.09]].forEach(([z, radius]) => {
      const drop = new THREE.Mesh(sphere, materials.slimeTrail);
      drop.scale.setScalar(radius);
      drop.position.z = z;
      body.add(drop);
    });
  }

  group.traverse((object) => {
    object.userData.ignoreCollision = true;
    if (object.isMesh) object.castShadow = false;
  });
  return { group, body, light };
}
