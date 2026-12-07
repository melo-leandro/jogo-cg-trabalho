// Pontos de vida do jogador. Não depende de Three.js: só regras (fácil de testar).

export const MAX_HP = 100;
export const HIT_DAMAGE = 10;    // 10% da vida ao ser atingido
export const SHIELD_DAMAGE = 1;
const INVULNERABILITY_TIME = 0.3;

export function createPlayerHealth({ onChange, onDeath } = {}) {
  let hp = MAX_HP;
  let dead = false;
  let invincible = false;
  let hpBeforeInvincible = MAX_HP;
  let immunityLeft = 0;

  function notify() {
    onChange?.(hp / MAX_HP, { invincible });
  }

  function die(cause = "enemy") {
    if (dead) return false;
    dead = true;
    onDeath?.(cause);
    return true;
  }

  function damage(shielded) {
    if (dead || immunityLeft > 0) return { hit: false, damage: 0 };
    immunityLeft = INVULNERABILITY_TIME;
    if (invincible) return { hit: true, damage: 0 };

    const amount = shielded ? SHIELD_DAMAGE : HIT_DAMAGE;
    hp = Math.max(0, hp - amount);
    notify();
    if (hp === 0) die();
    return { hit: true, damage: amount };
  }

  function kill(cause = "enemy") {
    if (dead) return false;
    hp = 0;
    notify();
    return die(cause);
  }

  // Tecla G: liga e desliga. Ao desligar, a barra volta ao estado de antes de ligar.
  function toggleInvincible() {
    if (dead) return invincible;
    invincible = !invincible;
    if (invincible) hpBeforeInvincible = hp;
    else hp = hpBeforeInvincible;
    notify();
    return invincible;
  }

  function update(delta) {
    immunityLeft = Math.max(0, immunityLeft - delta);
  }

  return {
    damage,
    kill,
    toggleInvincible,
    update,
    isDead: () => dead,
    isInvincible: () => invincible,
    getRatio: () => hp / MAX_HP
  };
}
