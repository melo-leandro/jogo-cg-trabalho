import * as THREE from "three";

// Todos os projéteis têm brilho próprio: emissive no material.
function glowMaterial(color, intensity, extra = {}) {
  return new THREE.MeshLambertMaterial({
    color, emissive: color, emissiveIntensity: intensity, ...extra
  });
}

const sphere = new THREE.SphereGeometry(1, 16, 12);
const ringGeometry = new THREE.TorusGeometry(0.5, 0.05, 8, 24);

const materials = {
  batCore: glowMaterial("#b544d6", 2.2),
  batRing: glowMaterial("#d89bff", 1.5, { transparent: true, opacity: 0.7 }),
  slimeBlob: glowMaterial("#48ad4b", 1.6),
  slimeTrail: glowMaterial("#7dff70", 1.2, { transparent: true, opacity: 0.55 })
};

// Retorna { group, body, light }.
//   group: posição/orientação (o +Z aponta para onde o projétil voa)
//   body:  malhas que aparecem e somem (a luz fica no group e nunca é removida,
//          pois mudar a quantidade de luzes na cena recompila os shaders)
//   light: luz pontual (só o morcego) ou null
export function createProjectileMesh(kind) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  let light = null;

  if (kind === "bat") {
    // pulso sônico: núcleo roxo com dois anéis cruzados
    const core = new THREE.Mesh(sphere, materials.batCore);
    core.scale.setScalar(0.3);
    const ringA = new THREE.Mesh(ringGeometry, materials.batRing);
    const ringB = new THREE.Mesh(ringGeometry, materials.batRing);
    ringB.rotation.x = Math.PI / 2;
    body.add(core, ringA, ringB);
    light = new THREE.PointLight("#c050ff", 0, 8, 2);
    group.add(light);
  } else {
    // gosma: gota achatada com três gotículas de rastro atrás dela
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
