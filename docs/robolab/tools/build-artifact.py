#!/usr/bin/env python3
"""Сглобява версията на Робо-лабораторията за артефакт в claude.ai.

Пуска се така:  python3 docs/robolab/tools/build-artifact.py <изходна папка>

В артефакта мрежата е затворена, затова:
  - wasm файлът на MuJoCo се вгражда (gzip + base64) във vendor/mujoco/mujoco-wasm.js;
  - index.html губи обвивката <html>/<head>/<body> (платформата слага своя);
  - връзките към сайта стават пълни адреси.
"""
import base64, gzip, pathlib, re, shutil, sys

SRC = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://dansum.github.io/web-apps/'
out = pathlib.Path(sys.argv[1]).resolve()
if out.exists():
    shutil.rmtree(out)
out.mkdir(parents=True)

for d in ['js', 'fonts', 'media']:
    shutil.copytree(SRC / d, out / d)
# артефактът не приема DOCTYPE в SVG; махаме само този ред (цветовете и пропорциите остават)
for svg in (out / 'media').glob('*.svg'):
    svg.write_text(re.sub(r'<!DOCTYPE[^>]*>\s*', '', svg.read_text(encoding='utf-8')), encoding='utf-8')
(out / 'vendor/mujoco').mkdir(parents=True)
shutil.copy(SRC / 'vendor/three.module.min.js', out / 'vendor/three.module.min.js')
shutil.copy(SRC / 'vendor/mujoco/mujoco.js', out / 'vendor/mujoco/mujoco.js')
shutil.copy(SRC / 'consent.js', out / 'consent.js')
(out / 'tools').mkdir()
shutil.copy(SRC / 'tools/check-physics.html', out / 'tools/check-physics.html')

wasm = (SRC / 'vendor/mujoco/mujoco.wasm').read_bytes()
b64 = base64.b64encode(gzip.compress(wasm, 9)).decode()
(out / 'vendor/mujoco/mujoco-wasm.js').write_text(
    '// MuJoCo 4.0.0 (Apache 2.0), wasm gzip+base64 for the claude.ai artifact\nwindow.MUJOCO_WASM_GZ_B64="' + b64 + '";\n')

html = (SRC / 'index.html').read_text(encoding='utf-8')
head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', html, re.S).group(1)
title = re.search(r'<title>.*?</title>', head, re.S).group(0)
style = re.search(r'<style>.*?</style>', head, re.S).group(0)
body = body.replace('href="../"', f'href="{SITE}"')
(out / 'index.html').write_text(title + '\n' + style + '\n' + body.strip() + '\n', encoding='utf-8')
print(out, 'wasm.js', len(b64) // 1024, 'KB')
