import * as THREE from "three";
import { loadingManager } from "../core/loadingManager.js";

// Catálogo de sons: nome lógico -> arquivo e volume base (0 a 1).
// Os arquivos são gerados por tools/generate_sounds.py.
const BASE_PATH = "./assets/sounds/";
export const SOUND_DEFS = {
  // player
  player_hit: { file: "player_hit.wav", volume: 0.8 },
  player_shoot: { file: "player_shoot.wav", volume: 0.6 },
  key_pickup: { file: "key_pickup.wav", volume: 0.8 },
  shield_block: { file: "shield_block.wav", volume: 0.7 },
  shield_up: { file: "shield_up.wav", volume: 0.5 },
  // inimigos
  enemy_hit: { file: "enemy_hit.wav", volume: 0.7 },
  enemy_shoot: { file: "enemy_shoot.wav", volume: 0.6 },
  enemy_die: { file: "enemy_die.wav", volume: 0.8 },
  // sistema
  door_open: { file: "door_open.wav", volume: 0.6 },
  portal_open: { file: "portal_open.wav", volume: 0.8 },
  portal_close: { file: "portal_close.wav", volume: 0.8 },
  key_placed: { file: "key_placed.wav", volume: 0.8 },
  game_over: { file: "game_over.wav", volume: 0.8 },
  victory: { file: "victory.wav", volume: 0.8 },
  bgm: { file: "bgm.wav", volume: 0.25 }
};

// Distância até a qual um som posicional toca com volume cheio.
const REFERENCE_DISTANCE = 12;

const buffers = new Map();
let listener = null;
let camera = null;
let music = null;
let musicEnabled = true; // a música começa ligada
let musicStarted = false;
let sfxEnabled = true;
try { sfxEnabled = localStorage.getItem("t3.sfx") !== "off"; } catch { /* mantém ligado */ }

export function initAudio(playerCamera) {
  camera = playerCamera;
  listener = new THREE.AudioListener();
  camera.add(listener);

  // o AudioLoader usa o loadingManager: os sons entram na barra da loading screen
  const loader = new THREE.AudioLoader(loadingManager);
  for (const [name, definition] of Object.entries(SOUND_DEFS)) {
    loader.load(
      BASE_PATH + definition.file,
      (buffer) => {
        buffers.set(name, buffer);
        if (name === "bgm") setupMusic(buffer);
      },
      undefined,
      (error) => console.error(`Erro ao carregar o som ${definition.file}`, error)
    );
  }
}

function setupMusic(buffer) {
  music = new THREE.Audio(listener);
  music.setBuffer(buffer);
  music.setLoop(true);
  music.setVolume(SOUND_DEFS.bgm.volume);
}

// Navegadores só liberam áudio depois de um gesto do usuário (o botão START).
export function unlockAudio() {
  if (!listener) return;
  listener.context.resume();
  musicStarted = true;
  if (musicEnabled && music && !music.isPlaying) music.play();
}

// Tecla Q. Retorna true se a música ficou ligada.
export function toggleMusic() {
  musicEnabled = !musicEnabled;
  if (!music || !musicStarted) return musicEnabled;
  if (musicEnabled) {
    if (!music.isPlaying) music.play();
  } else if (music.isPlaying) {
    music.pause();
  }
  return musicEnabled;
}

// Tecla M: liga ou desliga os efeitos sonoros (a música tem a tecla Q).
// A escolha fica salva no navegador. Retorna true se os efeitos ficaram ligados.
export function toggleSfx() {
  sfxEnabled = !sfxEnabled;
  try { localStorage.setItem("t3.sfx", sfxEnabled ? "on" : "off"); } catch { /* ignora */ }
  return sfxEnabled;
}

export function isSfxEnabled() {
  return sfxEnabled;
}

// position (opcional): Vector3 do emissor; o volume cai com a distância.
export function play(name, { volume = 1, rate = 1, position = null } = {}) {
  if (!sfxEnabled) return;
  const buffer = buffers.get(name);
  if (!buffer || !listener) return;

  let gain = SOUND_DEFS[name].volume * volume;
  if (position) {
    const distance = camera.position.distanceTo(position);
    gain *= Math.min(1, REFERENCE_DISTANCE / Math.max(distance, REFERENCE_DISTANCE));
    if (gain < 0.02) return;
  }

  const sound = new THREE.Audio(listener);
  sound.setBuffer(buffer);
  sound.setVolume(gain);
  sound.setPlaybackRate(rate);
  sound.onEnded = function onEnded() {
    this.isPlaying = false;
    this.disconnect();
  };
  sound.play();
}
