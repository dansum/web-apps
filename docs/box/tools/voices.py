#!/usr/bin/env python3
"""Записва коментаторите и треньора от js/lines.js със Supertonic 3 (huggingface.co/Supertone/supertonic-3, лиценз OpenRAIL-M).
Пускане: pip install supertonic faster-whisper jiwer; python3 voices.py [--check] [--new] [--verify] [само тези видове, ...]; --new прави само липсващите
Гласове: M1 Мартин (водещ), F2 Деси (анализатор), M3 бай Стоян, F3 Лора, M4 Жоро. С --check всеки запис се разпознава с Whisper и лошите се правят отново."""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from supertonic import TTS
D = pathlib.Path(__file__).resolve().parent.parent
L = json.loads(subprocess.check_output(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(str(D / "js/lines.js"))})))']))
out = D / 'audio/k'; out.mkdir(exist_ok=True)
args = sys.argv[1:]; check = '--check' in args; only = [a for a in args if a[:2] != '--']
t = TTS(model='supertonic-3', auto_download=True); V = {v: t.get_voice_style(voice_name=v) for v in ('M1', 'F2', 'M3', 'F3', 'M4')}
HOT = {'bigR', 'bigB', 'upper', 'combo', 'super', 'counter', 'dodge', 'kd', 'up', 'back', 'ten', 'lowR', 'lowB', 'winR', 'winB', 'final', 'arena', 'tko'}
FX = 'highpass=f=95,equalizer=f=3200:t=q:w=1.3:g=2.5,acompressor=threshold=0.12:ratio=2.6:attack=6:release=90'
def rec(v, text, lang, name, sp, fx=FX):
    a, _ = t.synthesize(re.sub('[„“”]', '', text), voice_style=V[v], lang=lang, total_steps=20, speed=sp); a = np.squeeze(a)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, a, t.sample_rate)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-af', f'{fx},silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,apad=pad_dur=0.06,loudnorm=I=-15:TP=-1.5', '-ar', '24000', '-ac', '1', '-b:a', '32k', str(out / f'{name}.mp3')], check=True)
J = []
for k, ls in L['KL'].items():
    for i, l in enumerate(ls):
        w = l[2] if len(l) > 2 else 0; sp = 1.16 if k in HOT else 1.06
        for q, lang in enumerate(('bg', 'en')):
            J.append((k, ['M1', 'F2'][w], l[q], lang, f'{k}{i}_{lang}', sp))
            if len(l) > 3: J.append((k, ['F2', 'M1'][w], l[3][q], lang, f'{k}{i}r_{lang}', 1.08))
for k, (b, e) in L['TL'].items():
    for x, lang in ((b, 'bg'), (e, 'en')): J.append(('t', 'M3', x, lang, f't_{k}_{lang}', 1.0))
for i, (b, e, w) in enumerate(L['GL']):
    for x, lang in ((b, 'bg'), (e, 'en')): J.append(('g', {2: 'M3', 3: 'F3', 4: 'M4'}[w], x, lang, f'g{i}_{lang}', 1.05))
if only: J = [j for j in J if j[0] in only]
if '--new' in args: J = [j for j in J if not (out / f'{j[4]}.mp3').exists()]
if '--verify' in args: check = True  # само проверка на готовите записи; лошите се правят отново
for _, v, x, lang, n, sp in ([] if '--verify' in args else J): rec(v, x, lang, n, sp)
print(len(J), 'записа', flush=True)
if check:
    from faster_whisper import WhisperModel
    import jiwer
    W = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=2); nm = lambda s: ' '.join(re.sub(r"[^a-zа-я0-9 ]", ' ', s.lower()).split())
    def cer(n, x, lang):
        a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(out / f'{n}.mp3'), '-f', 'f32le', '-ar', '16000', '-ac', '1', '-'], capture_output=True).stdout
        g, _ = W.transcribe(np.frombuffer(a, np.float32), language=lang, beam_size=1); h = ' '.join(s.text for s in g); return jiwer.cer(nm(x), nm(h) or 'x'), h
    al = []
    for _, v, x, lang, n, sp in J:
        if lang == 'en': continue
        c, h = cer(n, x, lang)
        for r in range(3):
            if c <= .1: break
            keep = (out / f'{n}.mp3').read_bytes(); rec(v, x, lang, n, sp - .05 * (r + 1)); c2, h2 = cer(n, x, lang)
            if c2 < c: c, h = c2, h2
            else: (out / f'{n}.mp3').write_bytes(keep)
        al.append(c)
        if c > .1: print(f'{c:.2f} {n}: {x} -> {h}', flush=True)
    print('средно', round(float(np.mean(al)), 3), 'от', len(al), flush=True)
