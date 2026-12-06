import { icon } from "./icons.js";

// Pop-ups de aviso empilhados no topo da tela. Cada um tem ícone, texto e some sozinho.
const DEFAULT_ICON = { info: "info", success: "check", warning: "warning", danger: "skull", key: "key" };
const MAX_TOASTS = 4;

export function createToaster() {
  const stack = document.createElement("div");
  stack.className = "toast-stack";
  stack.setAttribute("role", "status");
  stack.setAttribute("aria-live", "polite");
  document.body.appendChild(stack);

  // type: info | success | warning | danger | key
  // icon: nome em icons.js (padrão depende do tipo); color: cor do ícone
  function show(text, { type = "info", icon: iconName, color, duration = 2800 } = {}) {
    // mensagem repetida: troca a antiga em vez de empilhar duas iguais
    for (const old of [...stack.children]) {
      if (old.dataset.text === text) old.remove();
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.dataset.text = text;

    const iconBox = document.createElement("span");
    iconBox.className = "toast-icon";
    iconBox.innerHTML = icon(iconName ?? DEFAULT_ICON[type] ?? "info", { size: 22, color });
    const label = document.createElement("span");
    label.className = "toast-text";
    label.textContent = text; // textContent: o texto nunca é interpretado como HTML
    toast.append(iconBox, label);
    stack.appendChild(toast);

    while (stack.children.length > MAX_TOASTS) stack.firstChild.remove();
    requestAnimationFrame(() => toast.classList.add("in"));

    setTimeout(() => {
      toast.classList.remove("in");
      setTimeout(() => toast.remove(), 400); // espera a animação de saída
    }, duration);
  }

  return { show };
}
