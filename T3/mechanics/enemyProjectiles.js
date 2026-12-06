import * as THREE from "three";
import { createProjectileMesh } from "../models/enemyProjectile.js";
import { firstColliderHit } from "./collision.js";
import {
  PLAYER_EYE_TO_CHEST,
  PROJECTILE_LIFETIME,
  PROJECTILE_RANGE
} from "./enemyConfig.js";
import { getEnemyBehavior } from "./difficulty.js";

// Quantidade de projéteis pré-criados por tipo (se acabarem, o inimigo espera).
const POOL_SIZE = { bat: 4, slime: 4 };
const BAT_LIGHT_INTENSITY = 6;
// folga entre o projétil e o corpo do player na hora de contar o acerto
const PLAYER_BODY_RADIUS = 0.7;
// quanto o corpo do player se estende abaixo e acima da câmera
const PLAYER_FEET = 3.6;
const PLAYER_HEAD = 0.2;

const aim = new THREE.Vector3();
const closest = new THREE.Vector3();

// colliders: paredes e pisos onde o projétil se desfaz
// onPlayerHit(projétil): chamado quando um projétil acerta o player
export function createEnemyProjectiles(scene, colliders, { onPlayerHit } = {}) {
  const pool = [];
  for (const [kind, count] of Object.entries(POOL_SIZE)) {
    for (let i = 0; i < count; i++) {
      const item = createProjectileMesh(kind);
      item.body.visible = false;
      scene.add(item.group);
      pool.push({
        ...item,
        kind,
        active: false,
        direction: new THREE.Vector3(),
        speed: 0,
        radius: 0,
        traveled: 0,
        life: 0
      });
    }
  }

  function deactivate(projectile) {
    projectile.active = false;
    projectile.body.visible = false;
    if (projectile.light) projectile.light.intensity = 0;
  }

  // Cria um projétil saindo de "origin" em direção a "target". Retorna false se não havia livre.
  function fire(enemy, origin, target) {
    const projectile = pool.find((item) => item.kind === enemy.kind && !item.active);
    if (!projectile) return false;
    const behavior = getEnemyBehavior(enemy.kind);

    projectile.direction.subVectors(target, origin).normalize();
    // nasce um pouco à frente do inimigo, fora do corpo dele
    projectile.group.position.copy(origin).addScaledVector(projectile.direction, 1.4);
    projectile.group.lookAt(aim.copy(projectile.group.position).add(projectile.direction));
    projectile.speed = behavior.projectileSpeed;
    projectile.radius = behavior.projectileRadius;
    projectile.traveled = 0;
    projectile.life = 0;
    projectile.active = true;
    projectile.body.visible = true;
    if (projectile.light) projectile.light.intensity = BAT_LIGHT_INTENSITY;
    return true;
  }

  function update(delta, camera, active = true) {
    if (!active) return;
    for (const projectile of pool) {
      if (!projectile.active) continue;

      projectile.life += delta;
      const step = projectile.speed * delta;

      // animação: o morcego gira, a gosma pulsa
      if (projectile.kind === "bat") projectile.body.rotation.z += delta * 8;
      else projectile.body.scale.setScalar(1 + 0.12 * Math.sin(projectile.life * 14));

      // parede ou piso no caminho: o projétil se desfaz
      const wallHit = firstColliderHit(
        projectile.group.position, projectile.direction, step + projectile.radius, colliders
      );
      if (wallHit) {
        deactivate(projectile);
        continue;
      }

      projectile.group.position.addScaledVector(projectile.direction, step);
      projectile.traveled += step;

      // acerto no player: distância até o "segmento" vertical que representa o corpo
      const position = projectile.group.position;
      closest.set(
        camera.position.x,
        THREE.MathUtils.clamp(position.y, camera.position.y - PLAYER_FEET, camera.position.y + PLAYER_HEAD),
        camera.position.z
      );
      if (position.distanceTo(closest) <= projectile.radius + PLAYER_BODY_RADIUS) {
        deactivate(projectile);
        onPlayerHit?.(projectile);
        continue;
      }

      if (projectile.traveled > PROJECTILE_RANGE || projectile.life > PROJECTILE_LIFETIME) {
        deactivate(projectile);
      }
    }
  }

  function clear() {
    for (const projectile of pool) deactivate(projectile);
  }

  return { fire, update, clear };
}
