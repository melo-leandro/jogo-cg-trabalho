import * as THREE from "three";

// Um único LoadingManager para todo o jogo: texturas, modelos 3D e sons passam por ele.
// Assim a barra da loading screen reflete o carregamento real dos assets.
export const loadingManager = new THREE.LoadingManager();

const screen = document.getElementById("loading-screen");
const fill = document.getElementById("loading-bar-fill");
const percent = document.getElementById("loading-percent");
const label = document.getElementById("loading-label");
const button = document.getElementById("myBtn");

const failedUrls = [];
const loadingPreparations = [];
let resolveStart;
// resolve quando o jogador clica em START
export const startRequested = new Promise((resolve) => { resolveStart = resolve; });

export function prepareBeforeLoadingComplete(callback) {
  loadingPreparations.push(callback);
}

// "init" é um item artificial que mantém o manager ocupado enquanto o mundo
// ainda está sendo montado. Sem ele, onLoad poderia disparar cedo demais, entre
// duas levas de carregamentos.
const INIT_ITEM = "init";
loadingManager.itemStart(INIT_ITEM);
export function finishInit() {
  loadingManager.itemEnd(INIT_ITEM);
}

const KINDS = {
  glb: "Modelo 3D", gltf: "Modelo 3D",
  wav: "Som", mp3: "Som", ogg: "Som",
  png: "Textura", jpg: "Textura", jpeg: "Textura",
  exr: "Skysphere"
};

function describe(url) {
  const name = decodeURIComponent(url.split("?")[0].split("/").pop());
  const kind = KINDS[name.split(".").pop().toLowerCase()] ?? "Arquivo";
  return `${kind}: ${name}`;
}

function showProgress(url, loaded, total) {
  const ratio = total > 0 ? loaded / total : 0;
  if (fill) fill.style.width = `${Math.round(ratio * 100)}%`;
  if (percent) percent.textContent = `${Math.round(ratio * 100)}%`;
  if (label && url !== INIT_ITEM) label.textContent = describe(url);
}

loadingManager.onStart = showProgress;
loadingManager.onProgress = showProgress;

loadingManager.onError = (url) => {
  failedUrls.push(url);
  console.error(`Falha ao carregar ${url}`);
};

function finishLoading(preparationFailed = false) {
  if (fill) fill.style.width = "100%";
  if (percent) percent.textContent = "100%";
  if (label) {
    if (preparationFailed) {
      label.textContent = "Falha ao preparar a cena; consulte o console";
    } else {
      label.textContent = failedUrls.length > 0
        ? `Pronto, com ${failedUrls.length} arquivo(s) ausente(s)`
        : "Tudo carregado";
    }
  }
  if (screen) {
    screen.style.setProperty("--speed1", "0s");
    screen.style.setProperty("--speed2", "0s");
    screen.style.setProperty("--speed3", "0s");
  }
  if (button) {
    button.disabled = false;
    button.textContent = "START";
  }
}

loadingManager.onLoad = () => {
  const preparations = loadingPreparations.splice(0);
  if (preparations.length === 0) {
    finishLoading();
    return;
  }

  if (label) label.textContent = "Preparando a cena...";
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      let preparationFailed = false;
      for (const prepare of preparations) {
        try {
          prepare();
        } catch (error) {
          preparationFailed = true;
          console.error("Falha ao preparar a cena", error);
        }
      }
      finishLoading(preparationFailed);
    });
  });
};

if (button && screen) {
  button.addEventListener("click", () => {
    if (button.disabled) return;
    screen.classList.add("fade-out");
    screen.addEventListener("transitionend", () => screen.remove(), { once: true });
    resolveStart();
  });
} else {
  resolveStart(); // página sem loading screen: começa direto
}
