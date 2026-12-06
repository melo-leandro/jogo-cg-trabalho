import * as THREE from "three";
import { createShieldModel } from "../models/shield.js";

const RAISE_TIME = 0.25;
const ACTIVE_THRESHOLD = 0.2;
const GUN_DROP = 1.6;

const LOWERED = new THREE.Vector3(0, -2.9, -2.4);  // fora da tela, embaixo
const RAISED = new THREE.Vector3(0, -0.35, -2.4);

export function createShield(camera, weapon, onRaise) {
  const group = createShieldModel();
  group.position.copy(LOWERED);
  group.visible = false;
  camera.add(group);

  const gun = weapon.arma;
  const gunBase = gun.position.clone();
  let held = false;
  let progress = 0;

  function setHeld(value) {
    if (value === held) return;
    held = value;
    if (held) onRaise?.();
  }

  function update(delta, enabled = true) {
    const goal = enabled && held ? 1 : 0;
    const step = delta / RAISE_TIME;
    progress += THREE.MathUtils.clamp(goal - progress, -step, step);

    const eased = THREE.MathUtils.smoothstep(progress, 0, 1); // ease-in-out
    group.position.lerpVectors(LOWERED, RAISED, eased);
    gun.position.set(gunBase.x, gunBase.y - GUN_DROP * eased, gunBase.z);
    group.visible = enabled && progress > 0.001;
  }

  return {
    group,
    setHeld,
    update,
    isActive: () => held && progress >= ACTIVE_THRESHOLD,
    // a besta só dispara com o escudo totalmente abaixado
    canShoot: () => !held && progress < 0.05
  };
}
