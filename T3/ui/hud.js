import { createKeyPanel } from "./keyPanel.js";
import { createHealthBar } from "./healthBar.js";
import { createToaster } from "./toast.js";
import { createControlsPanel } from "./controlsPanel.js";
import { icon } from "./icons.js";
import { getDifficulty, getDifficultyId } from "../mechanics/difficulty.js";

export function createHud() {
  // ---- mira e barra de recarga da besta ----
  const crosshair = document.createElement("div");
  crosshair.className = "crosshair";
  crosshair.innerHTML = "<i></i><i></i><i></i><i></i><b></b>";
  document.body.appendChild(crosshair);

  const hitMarker = document.createElement("div");
  hitMarker.className = "hitmarker";
  hitMarker.innerHTML = "<i></i><i></i><i></i><i></i>";
  document.body.appendChild(hitMarker);

  const reloadBar = document.createElement("div");
  reloadBar.className = "reload-bar";
  const reloadFill = document.createElement("div");
  reloadBar.appendChild(reloadFill);
  document.body.appendChild(reloadBar);
  let crosshairVisible = true;

  // ---- painéis ----
  const toaster = createToaster();
  const controls = createControlsPanel();

  // canto inferior esquerdo: chaves em cima, vida embaixo
  const bottomLeft = document.createElement("div");
  bottomLeft.className = "hud-bottom-left";
  document.body.appendChild(bottomLeft);
  const setKeys = createKeyPanel(bottomLeft);
  const healthBar = createHealthBar(bottomLeft);

  // canto superior esquerdo: indicadores de música e de dia ou noite
  const chips = document.createElement("div");
  chips.className = "hud-chips";
  chips.innerHTML =
    `<div class="chip" id="chip-music" title="Música (Q)"><span class="chip-icon"></span><kbd>Q</kbd></div>` +
    `<div class="chip" id="chip-sfx" title="Efeitos sonoros (M)"><span class="chip-icon"></span><kbd>M</kbd></div>` +
    `<div class="chip" id="chip-daynight" title="Dia e noite (H)"><span class="chip-icon"></span><kbd>H</kbd></div>`;
  document.body.appendChild(chips);
  const musicChip = chips.querySelector("#chip-music");
  const dayNightChip = chips.querySelector("#chip-daynight");
  const sfxChip = chips.querySelector("#chip-sfx");

  // dificuldade escolhida na loading screen (só mostra; para trocar, reinicie)
  const levelChip = document.createElement("div");
  levelChip.className = `chip chip-level level-${getDifficultyId()}`;
  levelChip.title = "Dificuldade dos monstros (escolhida na tela inicial)";
  levelChip.innerHTML = `<span class="chip-icon">${icon("skull", { size: 20 })}</span><span>${getDifficulty().label}</span>`;
  chips.appendChild(levelChip);

  function refreshDifficulty() {
    levelChip.className = `chip chip-level level-${getDifficultyId()}`;
    levelChip.lastElementChild.textContent = getDifficulty().label;
  }

  function setSfx(on) {
    sfxChip.classList.toggle("off", !on);
    sfxChip.firstElementChild.innerHTML = icon(on ? "volume" : "volumeOff", { size: 20 });
  }

  function setMusic(on) {
    musicChip.classList.toggle("off", !on);
    musicChip.firstElementChild.innerHTML = icon(on ? "music" : "musicOff", { size: 20 });
  }
  function setNight(isNight) {
    dayNightChip.firstElementChild.innerHTML = icon(isNight ? "moon" : "sun", { size: 20 });
    dayNightChip.classList.toggle("night", isNight);
  }
  setMusic(true); // a música começa ligada
  setNight(false);

  window.addEventListener("keydown", (event) => {
    if (event.code === "KeyT" && !event.repeat) controls.toggle();
  });

  // ---- telas de fim de jogo ----
  let restartHandler = () => window.location.reload();

  function createEndScreen({ id, iconName, iconColor, title, text, className }) {
    const screen = document.createElement("div");
    screen.id = id;
    screen.className = `end-screen ${className}`;
    screen.setAttribute("role", "alert");
    screen.innerHTML =
      `<div class="end-card">` +
        `<div class="end-icon">${icon(iconName, { size: 64, color: iconColor })}</div>` +
        `<h1>${title}</h1><p>${text}</p>` +
        `<button class="btn-restart" type="button">Reiniciar <kbd>R</kbd></button>` +
      `</div>`;
    screen.querySelector("button").addEventListener("click", () => restartHandler());
    document.body.appendChild(screen);
    return screen;
  }

  const gameOverScreen = createEndScreen({
    id: "game-over", className: "end-death", iconName: "skull", iconColor: "#ff6b6b",
    title: "Você morreu", text: "Os monstros do castelo foram mais fortes. Tente de novo."
  });
  const victoryScreen = createEndScreen({
    id: "victory", className: "end-victory", iconName: "portal", iconColor: "#8fb4ff",
    title: "Você escapou do castelo!", text: "As quatro chaves abriram o caminho. Fim de jogo."
  });

  function notify(text, options) {
    toaster.show(text, options);
  }

  let previousRatio = 1;

  return {
    // pop-up com ícone: notify("texto", { type: "success", icon: "key", color: "#fff", duration: 3000 })
    notify,
    showMessage: (text) => notify(text),
    setMusic,
    setSfx,
    refreshDifficulty,
    setNight,

    showVictory(progress) {
      victoryScreen.style.display = "grid";
      victoryScreen.style.opacity = String(progress);
      // o botão só fica clicável quando a tela terminou de aparecer
      victoryScreen.style.pointerEvents = progress >= 0.95 ? "auto" : "none";
    },

    setHealth(ratio, invincible = false) {
      healthBar.set(ratio, invincible);
      if (ratio <= 0.25 && ratio > 0 && previousRatio > 0.25) {
        notify("Vida baixa! Use o escudo (botão direito).", { type: "warning", icon: "heart", color: "#ff6b6b", duration: 3500 });
      }
      previousRatio = ratio;
    },

    flashDamage(shielded) {
      healthBar.flash(shielded);
    },

    popDamage(amount, shielded) {
      healthBar.popDamage(amount, shielded);
    },

    setShieldActive(on) {
      healthBar.setShield(on);
      crosshair.classList.toggle("dim", on);
    },

    // marcador ao acertar um inimigo com o dardo (vermelho quando ele morre)
    hitMarker(killed) {
      hitMarker.classList.remove("go", "kill");
      void hitMarker.offsetWidth;
      hitMarker.classList.add("go");
      if (killed) hitMarker.classList.add("kill");
    },

    showGameOver() {
      healthBar.setVisible(false);
      crosshair.style.display = "none";
      reloadBar.style.display = "none";
      gameOverScreen.style.display = "grid";
    },

    // quem decide o que "reiniciar" significa é o game.js
    onRestart(handler) {
      restartHandler = handler;
    },

    setCrosshairVisible(visible) {
      crosshairVisible = visible;
      crosshair.style.display = visible ? "block" : "none";
      if (!visible) reloadBar.style.display = "none";
    },

    // progress: 0 (acabou de disparar) .. 1 (besta carregada)
    setReloadProgress(progress) {
      const reloading = crosshairVisible && progress < 1;
      reloadBar.style.display = reloading ? "block" : "none";
      reloadFill.style.width = `${Math.round(progress * 100)}%`;
    },

    showCameraMode(isOrbiting) {
      controls.setMode(isOrbiting);
    },

    showBuildMode(isBuildMode) {
      notify(isBuildMode ? "Modo construção ativado" : "Modo construção desativado", { icon: "info" });
    },

    setKeys
  };
}
