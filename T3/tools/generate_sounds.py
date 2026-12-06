#!/usr/bin/env python3
"""Gera todos os efeitos sonoros e a trilha do T3 (sem depender de arquivos externos).

Uso (na pasta T3):  python3 tools/generate_sounds.py
Saida: assets/sounds/*.wav (mono, 22050 Hz, 16 bits)
"""
import os
import wave
import numpy as np

SR = 22050
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "sounds")
rng = np.random.default_rng(7)  # semente fixa: os arquivos sao reproduziveis


def time(d):
    return np.linspace(0, d, int(SR * d), endpoint=False)


def lowpass(x, k):
    """Media movel simples de k amostras (filtro passa-baixa barato)."""
    k = max(1, int(k))
    return np.convolve(x, np.ones(k) / k, mode="same")


def glide(f0, f1, d, wave_fn=np.sin):
    """Tom cuja frequencia vai de f0 a f1 (interpolacao exponencial)."""
    t = time(d)
    freq = f0 * (f1 / f0) ** (t / d)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return wave_fn(phase)


def saw(phase):
    return 2 * ((phase / (2 * np.pi)) % 1.0) - 1


def square(phase):
    return np.sign(np.sin(phase))


def tri(phase):
    return 2 * np.abs(saw(phase)) - 1


def decay(d, rate):
    return np.exp(-time(d) * rate)


def noise(d):
    return rng.uniform(-1, 1, int(SR * d))


def tone(f, d, rate=6, wave_fn=np.sin):
    return wave_fn(2 * np.pi * f * time(d)) * decay(d, rate)


def place(buf, clip, start):
    """Soma clip em buf a partir de start (segundos)."""
    i = int(start * SR)
    end = min(len(buf), i + len(clip))
    buf[i:end] += clip[: end - i]


def write(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x))
    if m > 0:
        x = x / m * peak
    fade = int(0.005 * SR)  # evita estalo no fim
    x[-fade:] *= np.linspace(1, 0, fade)
    data = (x * 32767).astype("<i2")
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print(f"{name:20s} {len(x) / SR:5.2f}s")


# ---------------- Player ----------------
def player_shoot():
    d = 0.32
    twang = glide(520, 170, d, saw) * decay(d, 13)
    click = lowpass(noise(d), 6) * decay(d, 60)
    return twang * 0.7 + click * 0.5


def player_hit():
    d = 0.45
    thump = glide(150, 45, d) * decay(d, 8)
    crunch = lowpass(noise(d), 10) * decay(d, 14)
    return thump + 0.6 * crunch


def shield_block():
    d = 0.55
    clang = sum(a * tone(f, d, 7) for f, a in [(520, 1), (790, 0.7), (1310, 0.5), (2150, 0.35)])
    click = noise(d) * decay(d, 90)
    return clang + 0.6 * click


def shield_up():
    d = 0.28
    swell = lowpass(noise(d), 18) * np.sin(np.pi * time(d) / d)
    knock = tone(160, d, 25)
    return swell + 0.7 * knock


def key_pickup():
    notes = [523.25, 659.25, 783.99, 1046.5]
    buf = np.zeros(int(SR * 0.62))
    for i, f in enumerate(notes):
        place(buf, tone(f, 0.3, 9) + 0.3 * tone(f * 2, 0.3, 12), i * 0.08)
    return buf


# ---------------- Inimigos ----------------
def enemy_hit():
    d = 0.22
    return glide(340, 140, d, square) * decay(d, 14) * 0.6 + lowpass(noise(d), 4) * decay(d, 30)


def enemy_shoot():
    d = 0.45
    t = time(d)
    vib = 1 + 0.04 * np.sin(2 * np.pi * 22 * t)
    base = glide(950, 260, d) * vib
    return base * np.sin(np.pi * np.minimum(t / 0.05, 1) * 0.5) * decay(d, 5)


def enemy_die():
    d = 0.9
    body = glide(520, 55, d, saw) * decay(d, 4.5)
    tail = lowpass(noise(d), 12) * decay(d, 6)
    return body * 0.8 + tail * 0.6


# ---------------- Sistema ----------------
def door_open():
    d = 1.25
    t = time(d)
    freq = 85 + 35 * np.sin(2 * np.pi * 3.1 * t) + 45 * t + 12 * lowpass(noise(d), 800)
    creak = lowpass(saw(2 * np.pi * np.cumsum(freq) / SR), 5)
    env = np.minimum(t / 0.1, 1) * np.minimum((d - t) / 0.3, 1)
    return creak * env


def portal_open():
    d = 1.6
    t = time(d)
    chord = sum(np.sin(2 * np.pi * f * t) for f in (110, 165, 220, 277))
    return chord * (np.sin(np.pi * t / d) ** 1.5) + 0.2 * lowpass(noise(d), 30) * (t / d)


def portal_close():
    d = 1.3
    boom = glide(95, 38, d) * decay(d, 3.2)
    rumble = lowpass(noise(d), 40) * decay(d, 3.5)
    clank = noise(0.08) * decay(0.08, 50)
    buf = boom + 0.6 * rumble
    place(buf, clank, 0.0)
    return buf


def key_placed():
    d = 0.9
    bell = sum(a * tone(f, d, 4.5) for f, a in [(880, 1), (1320, 0.6), (1760, 0.4), (2640, 0.2)])
    thump = glide(130, 60, 0.2) * decay(0.2, 18)
    buf = bell.copy()
    place(buf, thump * 1.2, 0)
    return buf


def game_over():
    notes = [440, 392, 330, 220]
    buf = np.zeros(int(SR * 2.0))
    for i, f in enumerate(notes):
        place(buf, tone(f, 0.8, 3.2, tri) + 0.4 * tone(f / 2, 0.8, 3.2), i * 0.38)
    return buf


def victory():
    notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
    buf = np.zeros(int(SR * 2.3))
    for i, f in enumerate(notes):
        place(buf, tone(f, 0.9, 3.5, tri) + 0.3 * tone(f * 2, 0.9, 4), i * 0.22)
    chord = sum(tone(f, 1.2, 2.5, tri) for f in (523.25, 659.25, 783.99))
    place(buf, chord, 1.15)
    return buf


def bgm():
    """Trilha de 32 s em Lá menor (Am, F, C, G), com final emendado no inicio (loop sem corte)."""
    chord_len = 4.0
    chords = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (261.63, 329.63, 392.0), (196.0, 246.94, 293.66)] * 2
    tail = 2.0
    total = chord_len * len(chords) + tail
    buf = np.zeros(int(SR * total))
    # pad: acordes com ataque e soltura lentos, sobrepostos
    for i, notes in enumerate(chords):
        d = chord_len + 1.5
        t = time(d)
        env = np.minimum(t / 1.2, 1) * np.minimum((d - t) / 1.5, 1)
        pad = np.zeros_like(t)
        for f in notes:
            for det in (-0.6, 0.0, 0.6):
                pad += tri(2 * np.pi * (f + det) * t) * 0.25
        pad = lowpass(pad, 6)
        place(buf, pad * env * 0.55, i * chord_len)
        # baixo (fundamental uma oitava abaixo)
        place(buf, tone(notes[0] / 2, chord_len + 0.5, 0.5) * 0.7, i * chord_len)
        # arpejo em colcheias
        pattern = [0, 1, 2, 1, 2, 1, 0, 2]
        for k, idx in enumerate(pattern):
            f = notes[idx] * 2
            place(buf, tone(f, 0.9, 6) * 0.22, i * chord_len + k * 0.5)
    # emenda: o que passou de 32 s volta para o comeco
    n = int(SR * chord_len * len(chords))
    extra = buf[n:]
    buf = buf[:n]
    buf[: len(extra)] += extra
    return buf


if __name__ == "__main__":
    for name, fn in [
        ("player_shoot.wav", player_shoot), ("player_hit.wav", player_hit),
        ("shield_block.wav", shield_block), ("shield_up.wav", shield_up),
        ("key_pickup.wav", key_pickup), ("enemy_hit.wav", enemy_hit),
        ("enemy_shoot.wav", enemy_shoot), ("enemy_die.wav", enemy_die),
        ("door_open.wav", door_open), ("portal_open.wav", portal_open),
        ("portal_close.wav", portal_close), ("key_placed.wav", key_placed),
        ("game_over.wav", game_over), ("victory.wav", victory),
    ]:
        write(name, fn())
    write("bgm.wav", bgm(), peak=0.8)
