import * as THREE from "three";
import { resetCamera, restoreCamera, saveCamera } from "./controls/cameraStorage.js";
import { isBuildCameraEnabled, toggleBuildCamera } from "./controls/buildCamera.js";
import { createPlayerControls } from "./controls/playerControls.js";
import { isInOrbitMode, toggleOrbit, updateOrbit } from "./controls/orbitCamera.js";
import { criarArma } from "./models/gun.js";
import { backCastleDoors } from "./models/castle.js";
import { groundCollision, jump, resetPlayerGroundState, wallCollision } from "./mechanics/collision.js";
import { atirar, atualizarBesta, atualizarProjeteis } from "./mechanics/shooting.js";
import { renderWithWeapon } from "./world/renderWithWeapon.js";
import { createHud } from "./ui/hud.js";
import { nomeDaChave } from "./ui/keyPanel.js";
import { createWorld } from "./world/world.js";
import { castleDoors } from "./models/doors.js";
import { shortHouseDoors } from "./models/shortHouse.js";
import { tallHouseDoors } from "./models/tallHouse.js";
import { doorInteraction, doorLerping } from "./mechanics/doorMechanics.js";
import { aoMudarChaves, alternarTodasAsChaves, aoColetarChave } from "./mechanics/keys.js";
import { criarMecanicaPortal } from "./mechanics/portalMechanics.js";
import { createEnemies } from "./mechanics/enemies.js";
import { createVictorySwirl } from "./world/victorySwirl.js";
import {
  finishInit,
  prepareBeforeLoadingComplete,
  startRequested
} from "./core/loadingManager.js";
import "./core/difficultySelect.js";
import { initAudio, isSfxEnabled, play, toggleMusic, toggleSfx, unlockAudio } from "./audio/sound.js";
import { createPlayerHealth } from "./mechanics/playerHealth.js";
import { createEnemyProjectiles } from "./mechanics/enemyProjectiles.js";
import { createShield } from "./mechanics/shield.js";

const { scene, renderer, camera, grounds, wallCollisions, playerCollisions, toggleDayNight, updateSky, updateWater, updateTorches, portal } = createWorld();

initAudio(camera);

const initialCamera = camera.clone(false);
restoreCamera(camera);
window.addEventListener("pagehide", () => {
  if (!hasWon && !isDead && !restarting) saveCamera(camera);
});
// o dardo crava em paredes, pisos e também no chão
const boltColliders = [...wallCollisions, ...grounds.filter((object) => object.isMesh)];

const { controls, update: movePlayer } = createPlayerControls(
  camera,
  renderer.domElement,
  () => !hasWon && !isDead && !isInOrbitMode(),
  isBuildCameraEnabled
);
const besta = criarArma(camera);
const { arma } = besta;
const shield = createShield(camera, besta, () => play("shield_up"));
const hud = createHud();
hud.setSfx(isSfxEnabled());

// ---- vida do jogador ----
let isDead = false;
let restarting = false;
const health = createPlayerHealth({
  onChange: (ratio, { invincible }) => hud.setHealth(ratio, invincible),
  onDeath: () => {
    isDead = true;
    controls.unlock();
    enemyProjectiles.clear();
    play("game_over");
    hud.showGameOver();
  }
});

// Reiniciar recarrega a página (volta à loading screen) com a câmera na posição inicial.
function restartGame() {
  restarting = true;
  saveCamera(initialCamera);
  window.location.reload();
}
hud.onRestart(restartGame);

// Aplica o dano de um projétil. shielded: o escudo estava ativo?
function damagePlayer(shielded) {
  const result = health.damage(shielded);
  if (result.hit) {
    play(shielded ? "shield_block" : "player_hit");
    if (result.damage > 0) hud.flashDamage(shielded);
    hud.popDamage(result.damage, shielded);
  }
  return result;
}
let updateVictorySwirl = null;
let hasWon = false;
// o jogo só começa depois que a loading screen termina e o jogador clica em START
let started = false;
startRequested.then(() => {
  started = true;
  enemySystem.applyDifficulty();
  hud.refreshDifficulty();
  unlockAudio(); // o clique em START libera o áudio e a música começa ligada
  try { controls.lock(true); } catch (error) { console.warn("Nao foi possivel travar o mouse.", error); }
});
// projéteis dos inimigos: se desfazem em paredes e pisos e machucam o player
const enemyProjectiles = createEnemyProjectiles(scene, boltColliders, {
  onPlayerHit: () => damagePlayer(shield.isActive())
});
const enemySystem = createEnemies(scene, wallCollisions, playerCollisions, grounds, {
  isPlayerAlive: () => !isDead && !hasWon,
  onEnemyShoot: (enemy, origin, target) => {
    if (enemyProjectiles.fire(enemy, origin, target)) play("enemy_shoot", { position: origin });
  },
  onEnemyHit: (enemy) => { play("enemy_hit", { position: enemy.group.position }); hud.hitMarker(false); },
  onEnemyDie: (enemy) => { play("enemy_die", { position: enemy.group.position }); hud.hitMarker(true); }
});
prepareBeforeLoadingComplete(() => {
  enemySystem.setNight(true);
  try {
    renderer.compile(scene, camera);
    renderer.render(scene, camera);
  } finally {
    enemySystem.setNight(false);
  }
});
const buildModeEnabled = isBuildCameraEnabled();
arma.visible = !buildModeEnabled;
hud.setCrosshairVisible(!buildModeEnabled);

window.addEventListener("keydown", (event) => {
  if (event.code === "KeyR" && !event.repeat) {
    if (hasWon || isDead) {
      restartGame();
      return;
    }
    if (isInOrbitMode()) toggleOrbit(camera, renderer, controls);
    resetCamera(camera, initialCamera);
    resetPlayerGroundState();
    arma.visible = !isBuildCameraEnabled();
    hud.setCrosshairVisible(arma.visible);
    hud.showCameraMode(false);
    hud.notify("Câmera de volta ao início", { icon: "info" });
  }
  if (started && !hasWon && event.code === "KeyH" && !event.repeat) {
    const night = toggleDayNight();
    enemySystem.setNight(night);
    hud.setNight(night);
    hud.notify(night ? "Noite: os inimigos despertaram" : "Dia: os inimigos dormem", { type: night ? "warning" : "info", icon: night ? "moon" : "sun" });
  }
});

// chaves e portal
aoMudarChaves((carregadas, colocadas) => hud.setKeys(carregadas, colocadas));
aoColetarChave((cor) => {
  play("key_pickup");
  hud.notify(`Chave ${nomeDaChave(cor)} coletada`, { type: "key", icon: "key", color: cor });
});
const portalMechanics = criarMecanicaPortal(portal, {
  aoColocarEsfera: (colocadas, total) => {
    play("key_placed");
    hud.notify(`Chave colocada no pedestal (${colocadas}/${total})`, { type: "success", icon: "check" });
  },
  aoAbrir: () => {
    play("portal_open");
    hud.notify("O portal se abriu! Entre no círculo para escapar.", { type: "success", icon: "portal", duration: 5000 });
  },
  aoEntrar: () => {
    play("portal_close");
    enemyProjectiles.clear();
    setTimeout(() => play("victory"), 1200);
    hasWon = true;
    saveCamera(initialCamera);
    controls.unlock();
    arma.visible = false;
    hud.setCrosshairVisible(false);
    updateVictorySwirl = createVictorySwirl(renderer, scene, camera);
  }
});

window.addEventListener("keydown", (event) => {
  if (hasWon || event.code !== "KeyK" || event.repeat) return;

  const ativo = alternarTodasAsChaves();
  hud.notify(ativo ? "Todas as chaves recebidas" : "Chaves anteriores restauradas", { type: "key", icon: "key" });
});

window.addEventListener("keydown", (event) => {
  if (hasWon || event.code !== "KeyC" || event.repeat || isBuildCameraEnabled()) return;

  toggleOrbit(camera, renderer, controls);
  arma.visible = !isInOrbitMode();
  hud.setCrosshairVisible(!isInOrbitMode());
  hud.showCameraMode(isInOrbitMode());
});

// modo construção
window.addEventListener("keydown", (event) => {
  if (hasWon || event.code !== "KeyB" || event.repeat || isInOrbitMode()) return;

  const enabled = toggleBuildCamera();
  arma.visible = !enabled;
  hud.setCrosshairVisible(!enabled);
  hud.showBuildMode(enabled);
});

window.addEventListener("keydown", (event) => {
  if (
    event.code !== "Space" ||
    hasWon ||
    event.repeat ||
    !controls.isLocked ||
    isInOrbitMode() ||
    isBuildCameraEnabled()
  ) return;

  jump();
});

// botão esquerdo dispara a besta (respeitando a recarga); botão direito segurado levanta o escudo
function canUseWeapons() {
  return !hasWon && !isDead && !isInOrbitMode() && !isBuildCameraEnabled() && controls.isLocked;
}

window.addEventListener("mousedown", (event) => {
  if (!canUseWeapons()) return;
  if (event.button === 2) {
    shield.setHeld(true);
  } else if (event.button === 0 && shield.canShoot()) {
    if (atirar(scene, camera, besta, boltColliders)) play("player_shoot");
  }
});
window.addEventListener("mouseup", (event) => {
  if (event.button === 2) shield.setHeld(false);
});
// perdeu o foco ou o ponteiro: solta o escudo para não ficar preso levantado
document.addEventListener("pointerlockchange", () => {
  if (!controls.isLocked) shield.setHeld(false);
});
window.addEventListener("blur", () => shield.setHeld(false));

// G liga e desliga a invencibilidade (depuração)
window.addEventListener("keydown", (event) => {
  if (event.code !== "KeyG" || event.repeat || hasWon || isDead) return;
  const god = health.toggleInvincible();
  hud.notify(god ? "Invencibilidade ligada" : "Invencibilidade desligada", { type: god ? "success" : "info", icon: "shield" });
});

// Q liga e desliga a música de fundo
window.addEventListener("keydown", (event) => {
  if (event.code !== "KeyQ" || event.repeat) return;
  const musicOn = toggleMusic();
  hud.setMusic(musicOn);
  hud.notify(musicOn ? "Música ligada" : "Música desligada", { icon: musicOn ? "music" : "musicOff" });
});

// Tecla M: liga e desliga os efeitos sonoros (independente da música)
window.addEventListener("keydown", (event) => {
  if (event.code !== "KeyM" || event.repeat) return;
  const sfxOn = toggleSfx();
  hud.setSfx(sfxOn);
  hud.notify(sfxOn ? "Efeitos sonoros ligados" : "Efeitos sonoros desligados", { icon: sfxOn ? "volume" : "volumeOff" });
  if (sfxOn) play("key_pickup", { volume: 0.5 });
});
document.addEventListener("contextmenu", (event) => event.preventDefault());


// interação com portas
const doorGroups = [castleDoors, backCastleDoors, shortHouseDoors, tallHouseDoors]
  .map((doors) => ({ doors, isOpen: false }));


const clock = new THREE.Timer();
clock.connect(document);

// o mundo terminou de ser montado: libera o onLoad da loading screen
finishInit();
render();

function render() {
  clock.update();
  const delta = Math.min(clock.getDelta(), 0.05);
  updateSky(delta);
  updateWater(delta);
  updateTorches(clock);

  if (hasWon) {
    hud.showVictory(updateVictorySwirl(delta));
    requestAnimationFrame(render);
    return;
  }
  if (isInOrbitMode()) {
    updateOrbit();
  } else if (controls.isLocked) {
    const previousPosition = camera.position.clone();
    movePlayer(delta);

    if (!isBuildCameraEnabled()) {
      wallCollision(camera, previousPosition, playerCollisions);
      groundCollision(camera, grounds, delta);
    }
  }

  health.update(delta);
  const wasOpen = doorGroups.map((doorGroup) => doorGroup.isOpen);
  doorInteraction(doorGroups, camera);
  doorGroups.forEach((doorGroup, index) => {
    if (doorGroup.isOpen && !wasOpen[index]) {
      play("door_open", { position: doorGroup.doors[0][0].getWorldPosition(new THREE.Vector3()) });
    }
  });
  const isPlaying = started && !hasWon && !isDead && controls.isLocked && !isInOrbitMode() && !isBuildCameraEnabled();
  enemySystem.update(delta, camera, isPlaying);
  enemyProjectiles.update(delta, camera, isPlaying);

  for (const doorGroup of doorGroups) {
    for (const [door, openRotation, animationSpeed = 0.05] of doorGroup.doors) {
      doorLerping(door, doorGroup.isOpen ? openRotation : 0, animationSpeed);
    }
  }

  portalMechanics.atualizar(delta, camera, isPlaying);

  hud.setReloadProgress(atualizarBesta(delta, besta, camera));
  atualizarProjeteis(delta, scene, boltColliders, enemySystem.targets);
  shield.update(delta, arma.visible && !isDead);
  hud.setShieldActive(shield.isActive());
  renderWithWeapon(renderer, scene, camera, arma, shield.group);
  requestAnimationFrame(render);
}
