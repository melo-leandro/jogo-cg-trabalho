export const ENEMY_BEHAVIOR = {
  bat: {
    alertRadius: 40,
    shootRadius: 30,        // só atira se o player estiver mais perto que isso
    turnSpeed: 4,
    cooldown: 2.2,
    projectileSpeed: 20,
    projectileRadius: 0.35,
    frontOffset: 0
  },
  slime: {
    alertRadius: 34,
    shootRadius: 26,
    turnSpeed: 2.5,
    cooldown: 3,
    projectileSpeed: 16,
    projectileRadius: 0.45,
    frontOffset: 0
  }
};

// o inimigo só atira quando o ângulo até o player é menor que isso (12 graus)
export const AIM_TOLERANCE = 12 * Math.PI / 180;
export const DISENGAGE_FACTOR = 1.3;

export const PROJECTILE_RANGE = 70;
export const PROJECTILE_LIFETIME = 4;  // segundos de vida
export const PLAYER_EYE_TO_CHEST = 1.5;
