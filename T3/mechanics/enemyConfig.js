// Parâmetros de comportamento dos inimigos. Ajuste os números aqui, sem mexer na lógica.
// Distâncias em unidades de cena, velocidades em unidades por segundo.

// "kind" de cada inimigo: morcego (modelo bat.glb) ou slime (modelo slime.glb)
export const ENEMY_BEHAVIOR = {
  bat: {
    alertRadius: 40,        // a partir daqui o inimigo para de patrulhar e vira para o player
    shootRadius: 30,        // só atira se o player estiver mais perto que isso
    turnSpeed: 4,           // rad/s ao girar na direção do player
    cooldown: 2.2,          // segundos entre tiros
    projectileSpeed: 20,    // o dardo do player voa a 80: o projétil é 4x mais lento
    projectileRadius: 0.35,
    frontOffset: 0          // ajuste do "lado da frente" do modelo (rad), se ele olhar torto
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
// depois de alertado, só desiste quando o player passa de alertRadius * este fator
// (evita que ele fique alternando entre patrulha e alerta na borda do raio)
export const DISENGAGE_FACTOR = 1.3;

export const PROJECTILE_RANGE = 70;    // distância máxima percorrida
export const PROJECTILE_LIFETIME = 4;  // segundos de vida
// a câmera fica nos olhos; o alvo da mira é o peito, um pouco abaixo
export const PLAYER_EYE_TO_CHEST = 1.5;
