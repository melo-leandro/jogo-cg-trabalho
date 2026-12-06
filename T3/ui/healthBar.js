// Barra de HP (canto inferior esquerdo) e flash de dano na tela.

const COLORS = { high: "#4caf50", medium: "#f2c230", low: "#e53935", invincible: "#ffd54f" };

export function createHealthBar() {
  const root = document.createElement("div");
  Object.assign(root.style, {
    position: "fixed", left: "20px", bottom: "20px", width: "280px",
    font: "bold 13px sans-serif", color: "white", pointerEvents: "none",
    textShadow: "0 1px 3px black", zIndex: "50"
  });

  const label = document.createElement("div");
  label.textContent = "HP";
  label.style.marginBottom = "4px";

  const track = document.createElement("div");
  Object.assign(track.style, {
    width: "100%", height: "22px", boxSizing: "border-box",
    background: "rgba(20, 8, 8, 0.75)", border: "2px solid #d9d2c0",
    borderRadius: "4px", overflow: "hidden"
  });

  const fill = document.createElement("div");
  Object.assign(fill.style, {
    width: "100%", height: "100%", background: COLORS.high,
    transition: "width 0.2s ease-out, background-color 0.2s"
  });
  track.appendChild(fill);
  root.append(label, track);
  document.body.appendChild(root);

  const flash = document.createElement("div");
  Object.assign(flash.style, {
    position: "fixed", inset: "0", opacity: "0", pointerEvents: "none", zIndex: "40"
  });
  document.body.appendChild(flash);

  let ratio = 1;
  let invincible = false;

  function refresh() {
    fill.style.width = `${Math.round(ratio * 100)}%`;
    if (invincible) {
      fill.style.background = COLORS.invincible;
      track.style.borderColor = COLORS.invincible;
      label.textContent = "HP | INVENCÍVEL (G)";
      return;
    }
    fill.style.background = ratio > 0.5 ? COLORS.high : ratio > 0.25 ? COLORS.medium : COLORS.low;
    track.style.borderColor = "#d9d2c0";
    label.textContent = "HP";
  }

  return {
    set(newRatio, isInvincible = false) {
      ratio = Math.min(1, Math.max(0, newRatio));
      invincible = isInvincible;
      refresh();
    },
    // vermelho ao levar dano, azul se o escudo absorveu o golpe
    flash(shielded) {
      flash.style.background = shielded ? "rgba(80, 140, 255, 0.28)" : "rgba(210, 0, 0, 0.4)";
      flash.style.transition = "none";
      flash.style.opacity = "1";
      void flash.offsetWidth; // força o navegador a aplicar o opacity 1 antes da transição
      flash.style.transition = "opacity 0.4s ease-out";
      flash.style.opacity = "0";
    },
    setVisible(visible) {
      root.style.display = visible ? "block" : "none";
    }
  };
}
