// Pontos de vida do jogador. Não depende de Three.js: só regras (fácil de testar).

export const MAX_HP = 100;
export const HIT_DAMAGE = 10;    // 10% da vida ao ser atingido
export const SHIELD_DAMAGE = 1;  // 1% da vida se o escudo estiver ativo
// depois de um golpe, o jogador fica um instante imune: dois projéteis que chegam
// quase juntos não contam como um golpe duplo
const INVULNERABILITY_TIME = 0.3;

export function createPlayerHealth({ onChange, onDeath } = {}) {
  let hp = MAX_HP;
  let dead = false;
  let invincible = false;          // modo de depuração (tecla G)
  let hpBeforeInvincible = MAX_HP; // valor restaurado ao desligar o modo
  let immunityLeft = 0;

  function notify() {
    onChange?.(hp / MAX_HP, { invincible });
  }

  // Retorna { hit, damage }: hit diz se o golpe contou (para som e efeitos),
  // damage é quanto de HP foi realmente perdido (0 no modo invencível).
  function damage(shielded) {
    if (dead || immunityLeft > 0) return { hit: false, damage: 0 };
    immunityLeft = INVULNERABILITY_TIME;
    if (invincible) return { hit: true, damage: 0 };

    const amount = shielded ? SHIELD_DAMAGE : HIT_DAMAGE;
    hp = Math.max(0, hp - amount);
    notify();
    if (hp === 0) {
      dead = true;
      onDeath?.();
    }
    return { hit: true, damage: amount };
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
    toggleInvincible,
    update,
    isDead: () => dead,
    isInvincible: () => invincible,
    getRatio: () => hp / MAX_HP
  };
}
