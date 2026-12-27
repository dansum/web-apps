#!/usr/bin/env python3
"""Прави музиката на играта: три собствени мелодии, написани тук като ноти.
Инструменти: FluidR3 GM (лиценз MIT). Пускане: apt install fluidsynth fluid-soundfont-gm; pip install mido; python3 music.py [папка за проверка]"""
import mido, pathlib, random, re, subprocess, sys, tempfile
D = pathlib.Path(__file__).resolve().parent.parent; OUT = D / 'audio'; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; Q = 480
N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'])}; N.update({'Ab': 8, 'Db': 1, 'D#': 3, 'Gb': 6, 'A#': 10})
def p(s): m = re.match(r'([A-G][#b]?)(-?\d)$', s); return N[m[1]] + 12 * (int(m[2]) + 1)
CH = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), '5': (0, 7), 'sus': (0, 5, 7), 'maj7': (0, 4, 7, 11)}
def ch(s): m = re.match(r'([A-G][#b]?)(.*)$', s); return N[m[1]], CH[m[2]]
class Song:
    def __init__(s, name, bpm, bar, seed): s.name, s.bpm, s.bar, s.ev, s.r, s.ch, s.end = name, bpm, bar, [], random.Random(seed), {}, 0
    def inst(s, n, prog, vol=90, pan=64, rev=40, cho=0): c = [x for x in range(16) if x != 9][len([k for k in s.ch if k != 'dr'])]; s.ch[n] = c; s._cc(c, prog, vol, pan, rev, cho)
    def drums(s, kit=0, vol=100, rev=25): s.ch['dr'] = 9; s._cc(9, kit, vol, 64, rev, 0)
    def _cc(s, c, prog, vol, pan, rev, cho): s.ev += [(0, 0, mido.Message('program_change', channel=c, program=prog))] + [(0, 1, mido.Message('control_change', channel=c, control=k, value=v)) for k, v in ((7, vol), (10, pan), (91, rev), (93, cho))]
    def n(s, i, t, d, k, v=90, hum=.008):
        c = s.ch[i]; t = max(0, t + s.r.gauss(0, hum)); v = max(1, min(127, int(v + s.r.gauss(0, 4)))); a = int(t * Q); b = int((t + d) * Q); s.ev += [(a, 3, mido.Message('note_on', channel=c, note=k, velocity=v)), (max(b, a + 20), 2, mido.Message('note_off', channel=c, note=k))]; s.end = max(s.end, t + d)
    def mel(s, i, t, line, v=95, tr=0, leg=.94, harm=None):
        """„E5:1 .:.5 G5+B5:.5“ – нота:времетраене; точка е пауза"""
        for x in line.split():
            a, d = x.split(':'); d = float(d)
            if a != '.':
                for q in a.split('+'): s.n(i, t, d * leg, p(q) + tr, v + (6 if t % 1 == 0 else 0))
            t += d
        return t
    def save(s, chk):
        m = mido.MidiFile(ticks_per_beat=Q); tk = mido.MidiTrack(); m.tracks.append(tk); tk.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm))); last = 0
        for a, _, e in sorted(s.ev, key=lambda e: (e[0], e[1])): tk.append(e.copy(time=a - last)); last = a
        with tempfile.TemporaryDirectory() as d:
            m.save(f'{d}/a.mid'); subprocess.run(['fluidsynth', '-ni', '-g', '.45', '-r', '44100', '-o', 'synth.reverb.room-size=0.55', '-o', 'synth.reverb.level=0.5', '-F', f'{d}/a.wav', SF, f'{d}/a.mid'], check=True, capture_output=True)
            L = s.end * 60 / s.bpm + 1.8
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{d}/a.wav', '-t', f'{L:.2f}', '-af', f'highpass=f=32,equalizer=f=70:t=q:w=1:g=2,equalizer=f=350:t=q:w=1:g=-2,equalizer=f=5200:t=q:w=.9:g=2.5,acompressor=threshold=0.16:ratio=2.4:attack=12:release=140:makeup=1.6,loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=out:st={L - 1.6:.2f}:d=1.6', '-ar', '44100', '-b:a', '112k', str(OUT / f'm_{s.name}.mp3')], check=True)
        if chk: m.save(f'{chk}/{s.name}.mid')
        print(s.name, f'{L:.0f} с')
K, S, C, H, O, TL, TM, TH, CR, RD, CL, TB, SH = 36, 38, 39, 42, 46, 41, 45, 48, 49, 51, 39, 54, 70
def beat(s, t, pat, v=1.0):
    """pat: {удар: „x---X---“} по шестнайсетини; X е акцент, o е тих"""
    for k, q in pat.items():
        for i, c in enumerate(q):
            if c != '-': s.n('dr', t + i / 4, .1, k, {'X': 118, 'x': 96, 'o': 58}[c] * v, .004)
def fill(s, t):
    for i, k in enumerate([S, S, TH, TH, TM, TM, TL, TL]): s.n('dr', t + 2 + i / 4, .1, k, 78 + i * 5)

def ring():  # „На ринга“: ми минор, фанфари и рок ритъм
    s = Song('ring', 108, 4, 3); s.drums(16, 106); s.inst('bass', 34, 104, 64, 8); s.inst('gtr', 29, 62, 30, 25); s.inst('gtr2', 30, 54, 98, 25); s.inst('brs', 61, 104, 58, 55); s.inst('tpt', 56, 92, 74, 55); s.inst('hrn', 60, 88, 44, 65); s.inst('str', 48, 70, 80, 70); s.inst('tim', 47, 96, 64, 60); s.inst('bel', 14, 60, 64, 80)
    A = ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'B']; B = ['C', 'D', 'Em', 'Em', 'C', 'D', 'G', 'B']
    mA = ['B4:1.5 E5:.5 F#5:1 G5:1', 'G5:.75 F#5:.25 E5:1 C5:2', 'D5:1.5 G5:.5 A5:1 B5:1', 'A5:3 .:1', 'B4:1.5 E5:.5 G5:1 B5:1', 'C6:.75 B5:.25 G5:1 E5:2', 'A5:1 G5:.5 E5:.5 C5:1 E5:1', 'F#5:2 D#5:1 F#5:1']
    mB = ['E5:.5 G5:.5 C6:2 B5:1', 'A5:.5 B5:.5 A5:1 F#5:2', 'G5:.5 F#5:.5 E5:2 B4:1', 'E5:1 F#5:1 G5:1 A5:1', 'C6:1.5 B5:.5 G5:2', 'A5:1.5 B5:.5 D6:2', 'B5:1 D6:1 G5:2', 'F#5:1 B5:1 D#6:2']
    def rh(t, L, v=1, g=True):
        for i, c in enumerate(L):
            r, iv = ch(c); b = t + i * 4; lo = 28 + (r - 4) % 12
            for j, (o, d) in enumerate([(0, .7), (.75, .2), (1.5, .45), (2, .7), (3, .45), (3.5, .45)]): s.n('bass', b + o, d, lo + (12 if j == 4 else 0), 100 * v)
            if g:
                for o, d in [(0, 1.3), (1.5, .4), (2, 1.3), (3.5, .4)]:
                    for q in ('gtr', 'gtr2'): [s.n(q, b + o, d, x, 88 * v, .012) for x in (lo + 12, lo + 19, lo + 24)]
            for x in iv: s.n('str', b, 3.9, 60 + (r + x) % 12, 66 * v)
    G = {K: 'X-----x-X-x-----', S: '----X-------X--o', H: 'x-o-x-o-x-o-x-o-'}
    # встъпление: тимпани и гонг
    for i in range(4):
        b = i * 4; beat(s, b, {K: 'X-----x-X-------'}); [s.n('tim', b + o, .4, 40 if o != 3 else 35, 100) for o in (0, 1.5, 2, 3)]
        if i > 1: beat(s, b, {S: '----x-------x-xx', H: 'x-x-x-x-x-x-x-x-'})
    for k in (0, .55, 1.1): s.n('bel', k, 1.5, 88, 90)
    s.mel('hrn', 4, '.:2 B3:.5 E4:.5 B4:1 A4:2 F#4:1 A4:1 B4:2 E4+G4:.5 F#4+A4:.5 G4+B4:1'); fill(s, 12); t = 16
    def sec(L, m, top, harm):
        nonlocal t; rh(t, L); s.n('dr', t, 1, CR, 110)
        for i in range(8):
            beat(s, t + i * 4, G if i % 4 != 3 else {**G, S: '----X-------X-xX'})
            r, iv = ch(L[i]); s.mel(top, t + i * 4, m[i], 100)
            if harm: s.mel('hrn', t + i * 4, m[i], 84, -12)
        fill(s, t + 28); t += 32
    sec(A, mA, 'brs', False); sec(B, mB, 'tpt', True)
    # пауза с хор от валдхорни, после финал
    for i, c in enumerate(['Am', 'C', 'Em', 'B']):
        r, iv = ch(c); b = t + i * 4; [s.n(q, b, 3.8, o + (r + x) % 12, 76) for x in iv for q, o in (('str', 60), ('hrn', 48))]; s.n('bass', b, 3.6, 28 + (r - 4) % 12, 96); beat(s, b, {K: 'X-------X-------', S: '------------o-oo' if i < 3 else 'x-x-x-x-xxxxXXXX', H: 'x---x---x---x---'})
    t += 16; sec(B, mB, 'brs', True)
    for q in ('gtr', 'gtr2', 'str'): [s.n(q, t, 3, k, 96) for k in (40, 47, 52, 59)]
    [s.n('brs', t, 3, k, 108) for k in (64, 67, 71, 76)]; s.n('bass', t, 3, 28, 110); s.n('dr', t, 1, CR, 120); s.n('dr', t, .2, K, 120); s.n('tim', t, 2, 40, 110); s.n('bel', t, 3, 88, 95); return s

def funk():  # „Загрявка“: сол миксолидийски, фънк
    s = Song('funk', 116, 4, 5); s.drums(25, 108); s.inst('bass', 36, 108, 64, 6); s.inst('clv', 7, 74, 36, 20); s.inst('gtr', 28, 66, 92, 20); s.inst('org', 16, 58, 50, 35, 30); s.inst('brs', 61, 98, 70, 40); s.inst('sax', 65, 88, 56, 45); s.inst('ld', 80, 50, 64, 50, 30); s.inst('ep', 4, 72, 80, 35, 30)
    A = ['G7', 'G7', 'C7', 'G7', 'G7', 'F', 'C7', 'D7']; B = ['Em7', 'C', 'G', 'D', 'Em7', 'C', 'F', 'D7']
    bl = [(0, .4, 0), (.75, .2, 0), (1, .2, 12), (1.75, .2, 10), (2.5, .4, 0), (3, .2, 7), (3.5, .2, 10), (3.75, .2, 12)]
    G = {K: 'X--x--x---X--x--', S: '----X--o-o--X--o', H: 'x-xxx-xxx-xxx-x-', O: '--------------x-', TB: '--x---x---x---x-'}
    def rh(t, L, dr=G, keys=1):
        for i, c in enumerate(L):
            r, iv = ch(c); b = t + i * 4; lo = 31 + (r - 7) % 12
            for o, d, x in bl: s.n('bass', b + o, d, lo + (x if not (x == 10 and 10 not in iv) else 9), 104 if x in (0, 12) else 88)
            beat(s, b, dr if i % 4 != 3 else {**dr, S: '----X--o-o--X-xX'})
            if keys:
                V = [60 + (r + x) % 12 for x in iv]
                for o in (.5, 1.25, 1.75, 2.5, 3.25): [s.n('clv', b + o, .16, k, 84) for k in V]
                for o in (1, 3): [s.n('gtr', b + o, .12, k + 12, 88) for k in V]
                [s.n('org', b, 3.8, k, 62) for k in V]
    beat(s, 0, {K: 'X---X---X---X---', H: '--x---x---x---x-'}); beat(s, 4, {K: 'X---X---X---X---', H: '--x---x---x---x-', CL: '----X-------X---'}); rh(8, ['G7', 'G7'], keys=0); fill(s, 12); t = 16
    mA = ['.:.5 D5:.5 F5:.25 G5:.75 .:.5 G5:.5 F5:.5 D5:.5', 'G5:.75 F5:.25 D5:.5 B4:.5 G4:1 .:1', '.:.5 E5:.5 G5:.25 A5:.75 .:.5 Bb5:.5 A5:.5 G5:.5', 'D5:.75 F5:.25 G5:2 .:1', '.:.5 D5:.5 F5:.25 G5:.75 .:.5 B5:.5 A5:.5 G5:.5', 'A5:.75 G5:.25 F5:.5 C5:.5 A4:1 C5:1', 'E5:.5 G5:.5 Bb5:1 A5:.5 G5:.5 E5:1', 'F#5:.5 A5:.5 D6:1.5 .:.5 D5:1']
    mB = ['B5:1.5 G5:.5 E5:1 G5:1', 'C6:1 B5:.5 G5:1.5 E5:1', 'D5:.5 G5:.5 B5:1 D6:2', 'A5:1.5 F#5:.5 D5:2', 'B5:1.5 G5:.5 E5:1 B5:1', 'C6:1 D6:.5 E6:1.5 C6:1', 'A5:1 C6:1 F5:1 A5:1', 'F#5:.5 A5:.5 C6:1 D6:2']
    st = [(0, .3), (1.5, .2), (1.75, .2), (3.5, .3)]
    def stab(b, c, v=100): r, iv = ch(c); [s.n('brs', b + o, d, 60 + (r + x) % 12 + (12 if (r + x) % 12 < 4 else 0), v) for o, d in st for x in iv]
    rh(t, A); s.n('dr', t, 1, CR, 105); [s.mel('sax', t + i * 4, m, 98, 0, .85) for i, m in enumerate(mA)]; [stab(t + i * 4, A[i]) for i in (1, 3, 5, 7)]; fill(s, t + 28); t += 32
    rh(t, B); s.n('dr', t, 1, CR, 108); [(s.mel('brs', t + i * 4, m, 96, 0, .9), s.mel('ld', t + i * 4, m, 80), s.mel('sax', t + i * 4, m, 84, -12)) for i, m in enumerate(mB)]; fill(s, t + 28); t += 32
    # пляскане и бас, после отново припев
    for i, c in enumerate(['G7', 'G7', 'C7', 'D7']):
        rh(t + i * 4, [c], {K: 'X---X---X---X---', CL: '----X-------X-x-', H: 'x-x-x-x-x-x-x-x-'}, 0); s.mel('ep', t + i * 4, ['G5:.25 .:.25 D5:.25 .:.25 F5:.25 .:.25 G5:.5 .:2', '.:2 B5:.25 A5:.25 G5:.5 F5:.5 D5:.5', 'E5:.25 .:.25 G5:.25 .:.25 Bb5:.5 A5:.5 .:2', '.:1 A5:.5 C6:.5 D6:1 F#5:1'][i], 96)
    fill(s, t + 12); t += 16; rh(t, B); s.n('dr', t, 1, CR, 110); [(s.mel('brs', t + i * 4, m, 102, 0, .9), s.mel('sax', t + i * 4, m, 90, 0), s.mel('ld', t + i * 4, m, 78, 12)) for i, m in enumerate(mB)]; fill(s, t + 28); t += 32
    [s.n('brs', t, .6, k, 112) for k in (67, 71, 74, 79)]; s.n('bass', t, .6, 31, 112); s.n('dr', t, 1, CR, 118); s.n('dr', t, .2, K, 120); return s

def horo():  # „Ръченица“: 7/8 (2+2+3), ре минор с повишена четвърта и шеста, кавал, акордеон и тъпан; четвъртинката е осмина
    s = Song('horo', 424, 7, 7); s.drums(0, 100); s.inst('bass', 33, 104, 64, 8); s.inst('acc', 21, 84, 44, 45); s.inst('cla', 71, 100, 76, 50); s.inst('flt', 75, 92, 54, 60); s.inst('gtr', 25, 84, 96, 30); s.inst('tap', 116, 112, 64, 35); s.inst('str', 48, 60, 64, 60); s.inst('vio', 40, 82, 84, 50)
    A = ['Dm', 'Dm', 'Gm', 'Dm', 'Dm', 'C', 'Bb', 'A']; B = ['F', 'C', 'Gm', 'Dm', 'F', 'C', 'A', 'Dm']
    # всеки такт е 7 осмини: 2+2+3
    mA = ['D5:1 E5:1 F5:1 G5:1 A5:2 G5:1', 'F5:1 E5:1 F5:1 A5:1 D5:3', 'G5:1 A5:1 Bb5:1 A5:1 G5:2 F5:1', 'A5:2 F5:1 E5:1 D5:3', 'D5:1 E5:1 F5:1 G5:1 A5:2 D6:1', 'C6:1 Bb5:1 G5:1 E5:1 C5:3', 'D5:1 F5:1 Bb5:1 A5:1 F5:2 D5:1', 'E5:1 A5:1 G5:1 E5:1 C#5:3']
    mB = ['A5:2 C6:2 A5:2 F5:1', 'G5:1 A5:1 G5:1 E5:1 C5:3', 'Bb5:2 D6:2 Bb5:2 G5:1', 'A5:1 Bb5:1 A5:1 F5:1 D5:3', 'A5:2 C6:2 F6:2 C6:1', 'E6:1 D6:1 C6:1 Bb5:1 G5:3', 'A5:1 C#6:1 E6:1 C#6:1 A5:2 G5:1', 'F5:1 E5:1 D5:1 A4:1 D5:3']
    def rh(t, L, full=1):
        for i, c in enumerate(L):
            r, iv = ch(c); b = t + i * 7; lo = 26 + (r - 2) % 12
            for o, d, x in ((0, 1.7, 0), (2, 1.7, 7), (4, 1.4, 0), (6, .8, 7)): s.n('bass', b + o, d, lo + 12 + (x if x == 0 else x - 12 if lo > 32 else x), 100, .02)
            for o in (1, 3, 5, 6): [s.n('gtr', b + o, .6, 57 + (r + x - 9) % 12, 84, .02) for x in iv]
            for o, v in ((0, 118), (4, 108)): s.n('tap', b + o, 1, 48, v, .01)
            for o in (2, 5, 6): s.n('dr', b + o, .1, 37, 78, .01)
            if full:
                [s.n('dr', b + o, .1, K, v, .01) for o, v in ((0, 112), (4, 100))]; [s.n('dr', b + o, .1, S, v, .01) for o, v in ((2, 92), (6, 104))]; [s.n('dr', b + o, .1, H, 74 if o in (0, 2, 4) else 52, .01) for o in range(7)]; [s.n('str', b, 6.8, 60 + (r + x) % 12, 62) for x in iv]
    def fl(t): [s.n('dr', t + o, .1, k, 84 + 6 * j) for j, (o, k) in enumerate(((3, TH), (4, TH), (4.5, TM), (5, TM), (5.5, TL), (6, TL), (6.5, S)))]
    for i in range(4):
        [s.n('tap', i * 7 + o, 1, k, v, .01) for o, k, v in ((0, 48, 120), (2, 60, 76), (4, 48, 112), (6, 60, 84))]
        if i > 1: rh(i * 7, ['Dm'], 0)
    s.mel('flt', 14, 'A5:2 Bb5:1 A5:1 G5:1 F5:2 E5:1 F5:1 G5:1 E5:1 D5:3', 92); t = 28
    def sec(L, m, lead, *also):
        nonlocal t; rh(t, L); s.n('dr', t, 2, CR, 100)
        for i, x in enumerate(m):
            s.mel(lead, t + i * 7, x, 102, 0, .9)
            for q, tr in also: s.mel(q, t + i * 7, x, 84, tr, .9)
        fl(t + 49); t += 56
    sec(A, mA, 'cla'); sec(A, mA, 'cla', ('acc', 0), ('flt', 12)); sec(B, mB, 'acc', ('vio', 0)); sec(B, mB, 'cla', ('acc', 0), ('vio', -12))
    rh(t, ['Dm', 'Gm', 'A', 'Dm'], 0); s.mel('flt', t, 'D6:3 C6:1 A5:3 Bb5:2 A5:1 G5:1 D5:3 E5:1 G5:1 A5:1 C#6:1 E6:3 D6:4 A5:3', 98); fl(t + 21); t += 28
    sec(A, mA, 'cla', ('acc', 0), ('flt', 12), ('vio', 0)); sec(B, mB, 'cla', ('acc', 0), ('flt', 0), ('vio', -12))
    for q, ks in (('acc', (62, 65, 69, 74)), ('cla', (74,)), ('gtr', (50, 57, 62, 65)), ('bass', (38,))): [s.n(q, t, 3, k, 108) for k in ks]
    s.n('tap', t, 2, 48, 124); s.n('dr', t, 2, CR, 112); return s
if __name__ == '__main__':
    chk = sys.argv[1] if len(sys.argv) > 1 else None
    for f in (ring, funk, horo): f().save(chk)
