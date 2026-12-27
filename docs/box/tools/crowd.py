#!/usr/bin/env python3
"""Публиката: скандирания, отделни викове, ахване, радост и ръкопляскане. Пускане: python3 crowd.py <папка с моделите>"""
import numpy as np, soundfile as sf, subprocess, sys, tempfile, wave, pathlib
from piper_tts import PiperVoice, SynthesisConfig
M, D = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent / 'audio'
SR = 22050; rng = np.random.default_rng(7)
V = {'bg': [PiperVoice.load(str(M / 'bg_BG-dimitar-medium.onnx'))], 'en': [PiperVoice.load(str(M / f)) for f in ('john.onnx', 'norman.onnx')]}
def tts(l, t, sp=1.0, i=0):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        v = V[l][i % len(V[l])]
        with wave.open(f.name, 'wb') as w: v.synthesize_wav(t, w, syn_config=SynthesisConfig(length_scale=sp, noise_scale=.45, noise_w_scale=.3))
        a, _ = sf.read(f.name)
    k = np.where(np.abs(a) > .015)[0]; return a[max(0, k[0] - 200):k[-1] + 900]
def pitch(a, p): return np.interp(np.arange(0, len(a) - 1, p), np.arange(len(a)), a)
def hall(x, wet, sec=.7):
    n = int(SR * sec); ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * sec / 5)); ir[:int(.012 * SR)] = 0; L = len(x) + n
    r = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); y = np.pad(x, (0, n)); return y / np.abs(y).max() + wet * r / np.abs(r).max()
def save(n, a, br='48k'):
    a = np.concatenate([a, np.zeros(400)]); a[-2000:] *= np.linspace(1, 0, 2000)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, a / np.abs(a).max() * .9, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-af', 'highpass=f=110,loudnorm=I=-16:TP=-1.5', '-ar', str(SR), '-ac', '1', '-b:a', br, str(D / f'{n}.mp3')], check=True)
    print(n, round(len(a) / SR, 1))
def claps(n, dur, dens):
    x = np.zeros(int(SR * dur)); 
    for _ in range(int(dens * dur)):
        s = rng.integers(0, len(x) - 700); b = rng.normal(0, 1, 600) * np.exp(-np.arange(600) / rng.uniform(50, 130)); x[s:s + 600] += b * rng.uniform(.15, 1)
    return x
# скандиране: всички казват цялата фраза заедно; двама водещи са по-силни, за да се чува ясно
def chant(name, l, text, reps, sp=1.05, clap=True, n=8):
    T = [tts(l, text, sp), tts(l, text, sp)]; ln = max(map(len, T)); per = ln + int(.34 * SR); x = np.zeros(per * reps + SR // 2)
    for k in range(n):
        p = [1, 1.06, .93, 1.22, 1.13, .97, 1.3, .9, 1.17, 1.03, 1.26][k % 11]; g = 1.9 if k == 0 else .9 if k == 1 else .42; a = pitch(T[k % 2], 1.0) if k < 2 else T[k % 2]
        # височината се сменя без промяна на дължината, за да са гласовете в такт
        if p != 1:
            b = tts(l, text, sp * p); a = pitch(b, p)
        for r in range(reps):
            s = int(.05 * SR + r * per + max(0, rng.normal(0, .012 * SR))); m = min(len(a), len(x) - s); x[s:s + m] += a[:m] * g
    if clap:
        for r in range(reps):
            for j in range(3):
                for _ in range(14):
                    s = int((r + 1) * per - .30 * SR + j * .115 * SR + abs(rng.normal(0, .008 * SR))); 
                    if s + 500 < len(x): x[s:s + 500] += rng.normal(0, 1, 500) * np.exp(-np.arange(500) / 80) * .05
    save(name, hall(x, .14))
def shout(name, l, text, p, i=0): save(name, hall(pitch(tts(l, text, .98 * p, i), p), .12, .5), '40k')
C = {'red': ('Давай, червен ъгъл!', 'Come on, red corner!'), 'blue': ('Давай, син ъгъл!', 'Come on, blue corner!'), 'red2': ('Червеният ще победи!', 'Red is going to win!'), 'blue2': ('Синият ще победи!', 'Blue is going to win!'), 'more': ('Искаме още!', 'We want more!'), 'getup': ('Ставай! Ставай!', 'Get up! Get up!')}
for k, t in C.items():
    for l, s in zip(('bg', 'en'), t): chant(f'c_{k}_{l}', l, s, 2)
chant('nashite', 'bg', 'Хайде, нашите!', 3); chant('yunatsi', 'bg', 'Българи, юнаци!', 3)
S = {'red': [('Браво, червен ъгъл!', 'Well done, red corner!', 1.0), ('Хайде, червен, ти можеш!', 'You can do it, red!', 1.22)], 'blue': [('Браво, син ъгъл!', 'Well done, blue corner!', 1.0), ('Хайде, син, ти можеш!', 'You can do it, blue!', 1.22)],
     'hands': [('Вдигни ръцете!', 'Hands up! Guard!', .95)], 'hold': [('Дръж се!', 'Hang in there!', 1.2)], 'legs': [('Мърдай краката!', 'Move your feet!', .92)], 'super': [('Страхотен удар!', 'What a punch!', 1.15)], 'dodge': [('Какво избягване!', 'Nice dodge!', 1.05)]}
for k, L in S.items():
    for i, (b, e, p) in enumerate(L): shout(f's_{k}{i}_bg', 'bg', b, p); shout(f's_{k}{i}_en', 'en', e, p, i)
def many(l, t, n, spread, glide=0):
    x = np.zeros(int(SR * 3))
    for k in range(n):
        p = rng.uniform(.82, 1.5); a = pitch(tts(l, t, 1.5 * p, k), p); s = int(abs(rng.normal(0, spread)) * SR); m = min(len(a), len(x) - s); x[s:s + m] += a[:m] * rng.uniform(.4, 1)
    return x
save('gasp', hall(many('en', 'Oooh!', 18, .06), .3)); save('yeah', hall(many('en', 'Yeaaah!', 24, .16) + claps(0, 3, 90) * .05, .3))
save('clap', hall(claps(0, 4, 170) * np.concatenate([np.linspace(.2, 1, SR // 2), np.ones(SR * 2), np.linspace(1, 0, SR * 4 - SR // 2 - SR * 2)]), .25, .4))
