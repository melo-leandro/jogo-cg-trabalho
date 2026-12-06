import * as THREE from "three";
import {
  AIM_TOLERANCE,
  DISENGAGE_FACTOR,
  PLAYER_EYE_TO_CHEST
} from "./enemyConfig.js";
import { firstColliderHit } from "./collision.js";
import { getEnemyBehavior } from "./difficulty.js";

const origin = new THREE.Vector3();
const target = new THREE.Vector3();
const direction = new THREE.Vector3();

// leva um ângulo para o intervalo [-PI, PI]
export function wrapAngle(angle) {
  const turn = Math.PI * 2;
  const wrapped = ((angle + Math.PI) % turn + turn) % turn;
  return wrapped - Math.PI;
}

// gira "current" na direção de "goal" pelo caminho mais curto, no máximo maxStep
export function approachAngle(current, goal, maxStep) {
  const difference = wrapAngle(goal - current);
  if (Math.abs(difference) <= maxStep) return current + difference;
  return current + Math.sign(difference) * maxStep;
}

// Estados implícitos:
//   PATRULHA: engaged = false (o movimento de patrulha continua em enemies.js)
//   ALERTA:   engaged = true, vira para o player (animação de giro) e, alinhado,
//             atira de tempos em tempos.
// Retorna true se o inimigo está em alerta (e portanto NÃO deve patrulhar neste quadro).
export function updateEnemyAI(enemy, delta, camera, wallCollisions, shoot, playerAlive = true) {
  const behavior = getEnemyBehavior(enemy.kind);
  const position = enemy.group.position;
  enemy.cooldown = Math.max(0, enemy.cooldown - delta);

  const dx = camera.position.x - position.x;
  const dy = camera.position.y - PLAYER_EYE_TO_CHEST - position.y;
  const dz = camera.position.z - position.z;
  const distance = Math.hypot(dx, dy, dz);

  const radius = behavior.alertRadius * (enemy.engaged ? DISENGAGE_FACTOR : 1);
  enemy.engaged = playerAlive && distance <= radius;

  const model = enemy.model;
  const turnStep = behavior.turnSpeed * delta;

  if (!enemy.engaged) {
    // sem alvo: volta, girando, ao lado de frente da patrulha
    if (model) {
      const patrolYaw = enemy.modelRotationY + enemy.turnRotation;
      model.rotation.y = approachAngle(model.rotation.y, patrolYaw, turnStep);
    }
    return false;
  }

  // gira (com animação) para encarar o player
  let aligned = true;
  if (model) {
    const targetYaw = Math.atan2(dx, dz) + behavior.frontOffset;
    model.rotation.y = approachAngle(model.rotation.y, targetYaw, turnStep);
    aligned = Math.abs(wrapAngle(targetYaw - model.rotation.y)) <= AIM_TOLERANCE;
  }

  // condições para atirar: alinhado, perto, recarregado e com linha de visada livre
  if (aligned && distance <= behavior.shootRadius && enemy.cooldown === 0) {
    origin.set(position.x, position.y + 0.5, position.z);
    target.set(camera.position.x, camera.position.y - PLAYER_EYE_TO_CHEST, camera.position.z);
    direction.subVectors(target, origin);
    const length = direction.length();
    direction.normalize();
    if (!firstColliderHit(origin, direction, length, wallCollisions)) {
      shoot(enemy, origin, target);
      enemy.cooldown = behavior.cooldown;
    }
  }
  return true;
}
