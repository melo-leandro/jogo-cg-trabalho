import { icon } from "./icons.js";

// Painel de comandos (canto superior direito), com teclas em "keycaps".
// A tecla T recolhe e mostra o painel.
const NORMAL = [
  ["W A S D", "Mover"], ["Mouse", "Olhar"], ["Shift", "Correr"], ["Espaço", "Pular"],
  ["Clique esq.", "Atirar com a besta"], ["Clique dir. (segurar)", "Levantar o escudo"],
  ["Q", "Música"], ["M", "Efeitos sonoros"], ["G", "Invencibilidade"], ["H", "Dia e noite"], ["K", "Todas as chaves"],
  ["C", "Câmera orbital"], ["B", "Modo construção"], ["R", "Câmera inicial"]
];
const ORBIT = [
  ["Botão esq.", "Girar"], ["Botão dir.", "Arrastar"], ["Roda", "Zoom"],
  ["C", "Voltar ao jogo"], ["R", "Câmera inicial"]
];

export function createControlsPanel(parent = document.body) {
  const panel = document.createElement("div");
  panel.className = "controls-panel ui-panel";
  parent.appendChild(panel);

  let rows = NORMAL;
  let collapsed = false;

  function render() {
    const header =
      `<div class="controls-header"><span>${icon("info", { size: 14 })} COMANDOS</span>` +
      `<span><kbd>T</kbd> ${collapsed ? "mostrar" : "ocultar"}</span></div>`;
    const body = collapsed ? "" : `<ul>${rows.map(([key, label]) =>
      `<li><kbd>${key}</kbd><span>${label}</span></li>`).join("")}</ul>`;
    panel.innerHTML = header + body;
  }
  render();

  return {
    setMode(isOrbit) {
      rows = isOrbit ? ORBIT : NORMAL;
      render();
    },
    toggle() {
      collapsed = !collapsed;
      render();
    }
  };
}
