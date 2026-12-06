import { getDifficultyId, setDifficulty } from "../mechanics/difficulty.js";

const buttons = document.querySelectorAll("#difficulty-select .diff-btn");

function refresh() {
  for (const button of buttons) {
    const selected = button.dataset.level === getDifficultyId();
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-checked", String(selected));
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    setDifficulty(button.dataset.level);
    refresh();
  });
}
refresh();
