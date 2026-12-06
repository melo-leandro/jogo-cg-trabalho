import { icon } from "./icons.js";

// Painel de vida (canto inferior esquerdo): coração, barra com porcentagem,
// rastro do dano, ícone de escudo e pop-ups "-10%" flutuantes.
export function createHealthBar(parent = document.body) {
  const panel = document.createElement("div");
  panel.className = "hp-panel ui-panel";
  panel.innerHTML =
    `<div class="hp-icon">${icon("heart", { size: 28 })}</div>` +
    `<div class="hp-main">` +
      `<div class="hp-label"><span>VIDA</span><span class="hp-status"></span></div>` +
      `<div class="hp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Vida">` +
        `<div class="hp-ghost"></div><div class="hp-fill"></div><div class="hp-percent">100%</div>` +
      `</div>` +
    `</div>` +
    `<div class="hp-shield" title="Escudo (botão direito)">${icon("shield", { size: 26 })}</div>` +
    `<div class="hp-popups"></div>`;
  parent.appendChild(panel);

  const fill = panel.querySelector(".hp-fill");
  const ghost = panel.querySelector(".hp-ghost");
  const percent = panel.querySelector(".hp-percent");
  const status = panel.querySelector(".hp-status");
  const track = panel.querySelector(".hp-track");
  const shieldIcon = panel.querySelector(".hp-shield");
  const popups = panel.querySelector(".hp-popups");

  // flash de tela cheia ao levar dano
  const flash = document.createElement("div");
  flash.className = "damage-flash";
  document.body.appendChild(flash);

  let shieldOn = false;

  return {
    set(ratio, invincible = false) {
      const clamped = Math.min(1, Math.max(0, ratio));
      // ceil: com 0,4% de vida ainda aparece 1%, e 0% só quando morreu de fato
      const value = Math.ceil(clamped * 100 - 1e-9);
      fill.style.width = `${value}%`;
      ghost.style.width = `${value}%`; // o rastro demora mais para encolher (CSS)
      percent.textContent = `${value}%`;
      track.setAttribute("aria-valuenow", String(value));

      panel.classList.toggle("god", invincible);
      panel.classList.toggle("low", !invincible && clamped <= 0.25 && clamped > 0);
      panel.classList.toggle("mid", !invincible && clamped > 0.25 && clamped <= 0.5);
      status.innerHTML = invincible ? `${icon("star", { size: 12 })} INVENCÍVEL` : "";
    },

    // vermelho ao levar dano, azul se o escudo absorveu o golpe
    flash(shielded) {
      flash.className = `damage-flash ${shielded ? "shielded" : "hurt"}`;
      void flash.offsetWidth; // reinicia a animação CSS mesmo com golpes seguidos
      flash.classList.add("go");
    },

    // texto flutuante sobre o painel: "-10%", "-1%" (escudo) ou "IMUNE" (modo G)
    popDamage(amount, shielded) {
      const pop = document.createElement("div");
      pop.className = "hp-pop " + (amount === 0 ? "immune" : shielded ? "shielded" : "hurt");
      pop.innerHTML = amount === 0
        ? `${icon("star", { size: 16 })} IMUNE`
        : `${shielded ? icon("shield", { size: 16 }) : ""}-${amount}%`;
      popups.appendChild(pop);
      setTimeout(() => pop.remove(), 1100);
    },

    setShield(on) {
      if (on === shieldOn) return;
      shieldOn = on;
      shieldIcon.classList.toggle("on", on);
    },

    setVisible(visible) {
      panel.style.display = visible ? "flex" : "none";
    },

    element: panel
  };
}
