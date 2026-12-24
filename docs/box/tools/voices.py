#!/usr/bin/env python3
"""Записва репликите от js/lines.js с Piper. Пускане: python3 voices.py <папка с моделите> [само този вид]
Модели (huggingface.co/rhasspy/piper-voices): bg_BG-dimitar-medium (CC0), norman.onnx и john.onnx (обществено достояние)."""
import json, pathlib, subprocess, sys, tempfile, wave
from piper_tts import PiperVoice, SynthesisConfig
D = pathlib.Path(__file__).resolve().parent.parent
M = pathlib.Path(sys.argv[1])
L = json.loads(subprocess.check_output(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(str(D / "js/lines.js"))})))']))
out = D / 'audio/k'; out.mkdir(exist_ok=True)
bg, en, co = (PiperVoice.load(str(M / f)) for f in ('bg_BG-dimitar-medium.onnx', 'norman.onnx', 'john.onnx'))
def rec(v, text, name, speed, pitch, eq):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        with wave.open(t.name, 'wb') as w: v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=speed * pitch, noise_scale=.5, noise_w_scale=.4))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-af', f'asetrate={int(22050 * pitch)},aresample=22050,{eq},silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-15:TP=-1.5', '-ar', '22050', '-ac', '1', '-b:a', '32k', str(out / f'{name}.mp3')], check=True)
TV = 'highpass=f=160,equalizer=f=2600:t=q:w=1.2:g=4,acompressor=threshold=0.1:ratio=3'
for k, ls in L['KL'].items():
    for i, (b, e) in enumerate(ls):
        rec(bg, b, f'{k}{i}_bg', 1.02, 1.07, TV); rec(en, e, f'{k}{i}_en', .9, 1.03, TV)
for k, (b, e) in L['TL'].items():
    rec(bg, b, f't_{k}_bg', 1.02, .88, 'bass=g=3'); rec(co, e, f't_{k}_en', 1.0, .92, 'bass=g=3')
print(len(list(out.glob('*.mp3'))), 'записа')
