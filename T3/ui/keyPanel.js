import { CORES_CHAVES } from "../models/key.js";
import { icon } from "./icons.js";

const nomesChaves = ["Laranja", "Azul", "Verde", "Roxa"];

// nome da chave pela cor (usado nos pop-ups)
export function nomeDaChave(cor) {
  const index = CORES_CHAVES.indexOf(cor);
  return index >= 0 ? nomesChaves[index] : "";
}

// Painel de chaves: um ícone de chave por cor. Apagada = ausente, acesa = com você,
// com selo de visto = já colocada no pedestal.
export function createKeyPanel(parent = document.body) {
  const panel = document.createElement("div");
  panel.className = "keys-panel ui-panel";
  panel.innerHTML = `<div class="keys-title"><span>CHAVES</span><span class="keys-count" title="Chaves já colocadas nos pedestais">0/4</span></div><div class="keys-row"></div>`;
  parent.appendChild(panel);

  const row = panel.querySelector(".keys-row");
  const count = panel.querySelector(".keys-count");
  const slots = CORES_CHAVES.map((cor, i) => {
    const slot = document.createElement("div");
    slot.className = "key-slot";
    slot.style.setProperty("--key-color", cor);
    slot.innerHTML = icon("key", { size: 30, color: cor }) + `<span class="key-badge">${icon("check", { size: 12 })}</span>`;
    row.appendChild(slot);
    return slot;
  });
  const previous = CORES_CHAVES.map(() => "absent");

  // carried e placed: cores com o jogador e nos pedestais.
  return (carried, placed) => {
    CORES_CHAVES.forEach((cor, i) => {
      const state = placed.includes(cor) ? "placed" : carried.includes(cor) ? "owned" : "absent";
      const slot = slots[i];
      slot.classList.remove("absent", "owned", "placed");
      slot.classList.add(state);
      slot.title = `Chave ${nomesChaves[i]}: ${state === "placed" ? "no pedestal" : state === "owned" ? "com você" : "ausente"}`;
      slot.setAttribute("aria-label", slot.title);
      if (state !== "absent" && previous[i] === "absent") { // pequena animação ao ganhar a chave
        slot.classList.remove("gain");
        void slot.offsetWidth;
        slot.classList.add("gain");
      }
      previous[i] = state;
    });
    count.textContent = `${placed.length}/${CORES_CHAVES.length}`;
  };
}
