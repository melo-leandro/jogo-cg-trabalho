// Níveis de dificuldade. Só os monstros mudam; o dano que o jogador recebe
// continua o das regras (10% por golpe, 1% com escudo).
// Cada número é um multiplicador sobre os valores base de enemyConfig.js.
import { ENEMY_BEHAVIOR } from "./enemyConfig.js";

export const DIFFICULTIES = {
  easy: {
    label: "Fácil",
    health: 0.67,       // vida dos monstros (3 vira 2, 5 vira 3)
    alertRadius: 0.8,   // distância em que eles notam o jogador
    shootRadius: 0.8,   // distância em que eles atiram
    turnSpeed: 0.7,     // velocidade ao girar para mirar
    cooldown: 1.5,      // multiplica o intervalo entre tiros (maior = atira menos)
    projectileSpeed: 0.8
  },
  normal: {
    label: "Normal",
    health: 1, alertRadius: 1, shootRadius: 1, turnSpeed: 1, cooldown: 1, projectileSpeed: 1
  },
  hard: {
    label: "Difícil",
    health: 1.67,       // 3 vira 5, 5 vira 8
    alertRadius: 1.25,
    shootRadius: 1.2,
    turnSpeed: 1.4,
    cooldown: 0.6,
    projectileSpeed: 1.25
  }
};

const STORAGE_KEY = "t3.difficulty";
let current = "normal";
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && DIFFICULTIES[saved]) current = saved;
} catch { /* armazenamento indisponível: fica em "normal" */ }

export function getDifficultyId() {
  return current;
}

export function getDifficulty() {
  return DIFFICULTIES[current];
}

export function setDifficulty(id) {
  if (!DIFFICULTIES[id]) return;
  current = id;
  try { localStorage.setItem(STORAGE_KEY, id); } catch { /* ignora */ }
}

// vida do monstro já com a dificuldade aplicada (nunca menos que 1)
export function scaledEnemyHealth(base) {
  return Math.max(1, Math.round(base * getDifficulty().health));
}

// comportamento do monstro (enemyConfig + multiplicadores do nível atual)
export function getEnemyBehavior(kind) {
  const base = ENEMY_BEHAVIOR[kind];
  const level = getDifficulty();
  return {
    ...base,
    alertRadius: base.alertRadius * level.alertRadius,
    shootRadius: base.shootRadius * level.shootRadius,
    turnSpeed: base.turnSpeed * level.turnSpeed,
    cooldown: base.cooldown * level.cooldown,
    projectileSpeed: base.projectileSpeed * level.projectileSpeed
  };
}
