#!/usr/bin/env python3
"""Сглобява играта в един файл. Пускане: python3 build-single.py <изход.html> [--cdn]
С --cdn three.js се зарежда от jsdelivr (версията за claude.ai); без него всичко е вградено и играта върви без интернет."""
import base64, json, pathlib, re, sys
D = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode((D / p).read_bytes()).decode()
h = (D / 'index.html').read_text()
h = re.sub(r'<script src="\.\./(ai-note|consent)\.js" defer></script>\n', '', h)
h = re.sub(r'<link rel="icon"[^>]*>\n', '', h)
h = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f'url(data:font/woff2;base64,{b64(m[1])})', h)
h = h.replace('src="media/obr-logo-light.svg"', f'src="data:image/svg+xml;base64,{b64("media/obr-logo-light.svg")}"')
snd = json.dumps({('k_' if p.parent.name == 'k' else '') + p.stem: b64(p.relative_to(D)) for p in sorted((D / 'audio').rglob('*.mp3'))})
three = '<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>' if '--cdn' in sys.argv else '<script>' + (D / 'vendor/three.min.js').read_text() + '</script>'
h = h.replace('<script src="vendor/three.min.js"></script>', three + f'\n<script>window.SNDB64={snd}</script>')
h = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>\n' + (D / m[1]).read_text() + '\n</script>', h)
pathlib.Path(sys.argv[1]).write_text(h)
