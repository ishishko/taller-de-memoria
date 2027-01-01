"""Mezcla los sonidos del sitio (SON-01). Escribe los 8 MP3 en src/sonidos.

Se corre a mano, sólo para cambiar un sonido: python3 -I scripts/sonidos.py <carpeta con las grabaciones>
Necesita ffmpeg y numpy. Las grabaciones no se guardan en el repositorio; todas son CC0:

  motor.wav, aplausos.wav   Freesound 243783 (fastson) y 221567 (AlaskaRobotics): los clips 5-243783-A-44 y
                            5-221567-A-22 de https://github.com/karolpiczak/ESC-50
  bocina.ogg                Freesound 278176 (kangaroovindaloo)
  trinquete.mp3             ratchet2, de https://opengameart.org/content/68-workshop-sounds
  kenney/                   https://kenney.nl/assets/impact-sounds y https://kenney.nl/assets/rpg-audio
  vsco/                     https://github.com/sgossner/VSCO-2-CE, con el nombre carpeta__archivo.wav

El burro de arranque es el mismo motor, girado despacio, con un zumbido generado.
"""

import glob
import os
import subprocess
import sys

import numpy as np

SALIDA = os.path.abspath(os.path.join(os.path.dirname(__file__), "../src/sonidos"))
os.chdir(sys.argv[1])

SR = 44100
rng = np.random.default_rng(7)


def leer(f):
    return np.frombuffer(
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
            capture_output=True,
        ).stdout,
        np.float32,
    ).astype(float)


def filtrar(x, lo=0, hi=1e9):
    S = np.fft.rfft(x)
    q = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(S / np.sqrt(1 + (lo / np.maximum(q, 1)) ** 4) / np.sqrt(1 + (q / hi) ** 4), len(x))


def entrar_y_salir(x, a=0.005, r=0.05):
    n = len(x)
    i = np.arange(n) / SR
    return x * np.minimum(1, i / a) * np.minimum(1, (n / SR - i) / r)


def nivelar(x, p):
    return x * p / np.abs(x).max()


def afinar(x, k):
    i = np.arange(0, len(x) - 1, k)
    return np.interp(i, np.arange(len(x)), x)


def mesa(d):  # una toma vacía de d segundos, en estéreo
    return np.zeros((int(d * SR), 2))


# Suma x a la toma en el segundo t, con volumen v y paneo p.
def poner(m, x, t, v=1, p=0):
    i = int(t * SR)
    x = x[: len(m) - i]
    m[i : i + len(x), 0] += x * v * np.cos((p + 1) * np.pi / 4) * 1.3
    m[i : i + len(x), 1] += x * v * np.sin((p + 1) * np.pi / 4) * 1.3


# Eco corto de galpón: d segundos, volumen v.
def sala(m, d, v):
    n = int(d * SR)
    e = (1 - np.arange(n) / n) ** 3.5
    o = m.copy()
    for c in (0, 1):
        ir = filtrar(rng.standard_normal(n) * e, 250, 5000)
        ir /= np.sqrt((ir**2).sum())
        L = len(m) + n
        o[:, c] += v * np.fft.irfft(np.fft.rfft(m[:, c], L) * np.fft.rfft(ir, L), L)[: len(m)]
    return o


def guardar(n, m, p, bit="80k"):
    m = m * p / np.abs(m).max()
    m[-800:] *= np.linspace(1, 0, 800)[:, None]
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "f32le",
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-i",
            "-",
            "-c:a",
            "libmp3lame",
            "-b:a",
            bit,
            f"{SALIDA}/{n}.mp3",
        ],
        input=m.astype(np.float32).tobytes(),
        check=True,
    )


K = "kenney/"


def golpe(f, d=0.4):
    x = leer(K + f)
    x = x[np.argmax(np.abs(x) > 0.1 * np.abs(x).max()) :][: int(d * SR)]
    return nivelar(x, 1)


# --- taller
m = mesa(0.35)
poner(m, golpe("rpg-audio/metalClick.mp3"), 0, 1)
guardar("tomar", sala(m, 0.25, 0.15), 0.7)
m = mesa(0.8)
poner(m, golpe("impact-sounds/impactMetal_medium_001.mp3"), 0, 1, -0.15)
poner(m, golpe("rpg-audio/metalLatch.mp3"), 0.085, 0.9, 0.2)
guardar("poner", sala(m, 0.5, 0.22), 0.75)
x = leer("trinquete.mp3")
a = np.abs(x)
picos = []
b = a.copy()
while len(picos) < 5:
    i = int(b.argmax())
    picos.append(i)
    b[max(0, i - 6000) : i + 6000] = 0
m = mesa(0.4)
for k in range(4):
    i = picos[k]
    poner(m, nivelar(entrar_y_salir(x[max(0, i - 200) : i + 2600], 0.001, 0.02), 1), k * 0.062, 1 - 0.08 * k, 0.1 * k - 0.15)
guardar("girar", sala(m, 0.25, 0.15), 0.75)
# --- motor diésel real: se repite sin corte y cambia de velocidad
d = nivelar(leer("motor.wav")[2000:-4000], 1)
w = int(0.25 * SR)
lo = d[:-w].copy()
f = np.linspace(0, np.pi / 2, w)
lo[:w] = lo[:w] * np.sin(f) + d[-w:] * np.cos(f)


def corre(vel):
    i = np.cumsum(vel) % (len(lo) - 1)
    return np.interp(i, np.arange(len(lo)), lo)


t = np.arange(int(6.5 * SR)) / SR
vel = np.interp(t, [0, 0.25, 0.55, 0.95, 1.8, 6.5], [0.55, 0.9, 1.75, 1.7, 1, 1])
g = np.interp(t, [0, 0.08, 0.55, 0.95, 1.5, 5.2, 6.5], [0, 0.8, 1.15, 1.05, 0.3, 0.28, 0])
mo = np.tanh(1.5 * filtrar(corre(vel), 45)) * g
ot = np.tanh(1.3 * filtrar(corre(vel * 0.997 + 0), 45)) * g
m = mesa(6.5)
poner(m, mo, 0, 0.8, -0.25)
poner(m, np.roll(ot, 500), 0, 0.8, 0.25)
guardar("motor", sala(m, 0.5, 0.12), 0.8, "96k")
# burro: el mismo motor girado despacio, compresión por compresión, y el
# zumbido del motorcito eléctrico
t = np.arange(int(1.02 * SR)) / SR
pul = 0.25 + 0.75 * np.abs(np.sin(np.pi * 8.6 * t)) ** 1.6
fz = np.cumsum(np.interp(t, [0, 0.12, 1], [90, 178, 190]) * (1 - 0.07 * pul)) / SR
zu = sum(
    np.sin(2 * np.pi * fz * h) * a
    for h, a in ((1, 0.3), (2, 0.5), (3, 0.35), (5, 0.25), (7, 0.18), (11, 0.08))
)
cr = (
    filtrar(corre(np.full(len(t), 0.62)), 60) * pul * 1.5
    + filtrar(zu, 200, 2600) * (1.1 - 0.5 * pul) * 0.28
    + filtrar(rng.standard_normal(len(t)), 900, 3500) * pul * 0.07
)
m = mesa(1.25)
cl = golpe("impact-sounds/impactMetal_light_001.mp3")
poner(m, cl, 0, 0.5)
poner(m, entrar_y_salir(np.tanh(cr), 0.02, 0.06), 0.03)
guardar("burro", sala(m, 0.3, 0.15), 0.62)
# --- bocina de aire
x = leer("bocina.ogg")[int(11.5 * SR) : int(12.55 * SR)]
x = filtrar(x, 160)
m = mesa(1.9)
poner(m, entrar_y_salir(x[: int(0.3 * SR)], 0.03, 0.07), 0)
poner(m, entrar_y_salir(x, 0.03, 0.12), 0.42)
guardar("bocina", sala(m, 0.7, 0.25), 0.6)
# --- orquesta (VSCO 2)


def no(nom):
    a = nom[:-1]
    return 440 * 2 ** (("C C# D D# E F F# G G# A A# B".split().index(a) + 12 * (int(nom[-1]) + 1) - 69) / 12)


def inst(pat):
    o = {}
    for f in glob.glob(pat):
        n = f.split("_v3")[0].split("_")[-1]
        x = leer(f)
        x = x[np.argmax(np.abs(x) > 0.04 * np.abs(x).max()) :][: int(4 * SR)]
        o[no(n[:-1] + str(int(n[-1]) + 1))] = x
    return o


def toca(I, n, d, r=0.09, rel=None):
    h = no(n)
    b = min(I, key=lambda q: abs(np.log2(q / h)))
    x = afinar(I[b], h / b)[: int((d + r) * SR)]
    x = x / np.sqrt((x[: int(0.3 * SR)] ** 2).mean()) * 0.1
    return entrar_y_salir(x, 0.004, r)


TR = inst("vsco/sus__Sum_SHTrumpet_sus_*")
TS = inst("vsco/stac__Sum_SHTrumpet_stac_*")
TS = {k: v for k, v in TS.items()}
TB = inst("vsco/sus__tenortbn_sus_*_v3_*")


def perc(f, fa=1):
    x = leer(f)
    return nivelar(afinar(x[max(0, np.argmax(np.abs(x) > 0.05 * np.abs(x).max()) - 50) :], fa), 1)


TI = {
    "C": perc("vsco/Timpani__Timpani3_Hit_v4_rr2_Sum.wav", 130.8 / 142.7),
    "G": perc("vsco/Timpani__Timpani5_Hit_v4_rr2_Sum.wav", 196 / 198),
}
CJ = [perc(f"vsco/drum3_marching__snare3_{q}.wav") for q in ("mp_1", "f_1", "f_2")]
PL = perc("vsco/clash__crash_hit_ff_loose.wav")
m = mesa(4.6)
q = 0.155


def ac(t, ns, d):
    for j, n in enumerate(ns):
        poner(m, toca(TR if d > 0.3 else TS, n, d), t, 1, (j - 1) * 0.35)


def bj(t, ns, d):
    for j, n in enumerate(ns):
        poner(m, toca(TB, n, d), t, 1.1, (j - 0.5) * 0.6)


for k in range(3):
    ac(k * q, ["G4"], 0.1)
    poner(m, CJ[k % 3], k * q, 0.16 + 0.04 * k, 0.15)
ac(3 * q, ["E4", "G4", "C5"], 0.42)
bj(3 * q, ["C3", "G3"], 0.42)
poner(m, TI["C"], 3 * q, 0.42)
ac(6 * q, ["F4", "A4", "C5"], 0.2)
bj(6 * q, ["F3", "A3"], 0.3)
ac(8 * q, ["G4", "B4", "D5"], 0.2)
bj(8 * q, ["G3", "B3"], 0.25)
poner(m, TI["G"][: int(0.5 * SR)], 8 * q, 0.34)
for k in range(4):
    poner(m, CJ[1 + k % 2], (8 + k * 0.5) * q, 0.1 + 0.04 * k, 0.15)
ac(10 * q, ["G4", "C5", "E5"], 1.5)
bj(10 * q, ["C3", "G3", "E3"], 1.5)
poner(m, TI["C"], 10 * q, 0.55)
poner(m, PL, 10 * q, 0.3, 0.1)
poner(m, CJ[2], 10 * q, 0.25)
m = sala(m, 1.1, 0.3)
ap = leer("aplausos.wav")
ap = filtrar(ap[: int(3.1 * SR)], 200)
ap = nivelar(ap, 1) * np.interp(np.arange(len(ap)) / SR, [0, 0.25, 2, 3.1], [0, 1, 0.8, 0])
poner(m, ap, 9.3 * q, 0.28 * np.abs(m).max(), -0.1)
poner(m, np.roll(ap, 900), 9.3 * q, 0.22 * np.abs(m).max(), 0.5)
guardar("festejo", m, 0.98, "112k")
# --- casi: dos notas de marimba
MA = {}
for n, f in (("C5", "C4"), ("F4", "F3"), ("G5", "G4")):
    MA[no(n)] = perc(glob.glob(f"vsco/Marimba*_{f}_*")[0])
m = mesa(1.3)
b = golpe("impact-sounds/impactMetal_medium_003.mp3")
poner(m, b, 0, 0.35)
for t0, n, v in ((0.16, "G4", 0.9), (0.42, "E4", 1)):
    h = no(n)
    k = min(MA, key=lambda z: abs(np.log2(z / h)))
    poner(m, entrar_y_salir(afinar(MA[k], h / k)[: int(0.85 * SR)], 0.001, 0.3), t0, v)
guardar("casi", sala(m, 0.6, 0.2), 0.6)
