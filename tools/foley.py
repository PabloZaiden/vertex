"""Bake with python tools/foley.py path/to/kenney_impact-sounds.zip
Requires numpy, scipy and soundfile. The browser build uses the baked bank.
"""
import io, json, sys, zipfile
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

out = Path(__file__).resolve().parents[1] / "assets"
pack = zipfile.ZipFile(sys.argv[1])
rng = np.random.default_rng(742)
sr = 24000
bank, cues = [], {}


def norm(x):
    return x / max(1e-6, np.max(np.abs(x)))


def band(x, a, b):
    return signal.sosfilt(signal.butter(2, [a, b], 'bandpass', fs=sr, output='sos'), x)


def sample(name, index, pitch, lo=54, hi=9300):
    data, rate = sf.read(io.BytesIO(pack.read(f"Audio/impact{name}_{index:03}.ogg")), always_2d=True)
    data = data.mean(axis=1)
    data = signal.resample(data, round(len(data)*sr/(rate*pitch)))
    data = norm(band(data, lo, hi))
    onset = np.argmax(abs(data) > .04)
    return data[max(0, onset-28):]


def place(y, x, t, level):
    i = round(t*sr)
    n = min(len(y)-i, len(x))
    if n > 0:
        y[i:i+n] += level*x[:n]


def air(duration, lo, hi, decay, attack=.004):
    t = np.arange(round(sr*duration))/sr
    x = band(rng.standard_normal(len(t)), lo, hi)
    return norm(x * np.exp(-decay*t) * np.minimum(1, t/attack))


def body(root, seconds, decay):
    # A transient-driven resonator. The upper modes carry the weight on
    # small speakers where the fundamental is barely audible.
    t = np.arange(round(sr*seconds))/sr
    phase = 2*np.pi*root*(t+.016*(1-np.exp(-t/.013)))
    modes = sum(g*np.sin(phase*f)*np.exp(-t*decay*f**.57)
                for f, g in [(1, 1), (1.54, .42), (2.28, .54), (3.36, .24), (5.4, .17)])
    return norm(modes*(1-np.exp(-1800*t)))


def track(seconds):
    return np.zeros(round(sr*seconds))


def save(name, x, loop=False):
    if loop:
        n = round(sr*.16)
        k = np.linspace(0, np.pi/2, n)
        x[:n] = x[-n:]*np.cos(k)+x[:n]*np.sin(k)
        x = x[:-n]
    else:
        x[:18] *= np.linspace(0, 1, 18)
        x[-720:] *= np.linspace(1, 0, 720)
    x = norm(np.tanh(norm(x)*1.6))
    cues[name] = [sum(map(len, bank)), len(x)]
    bank.append(x)


for i in range(3):
    y = track(.61)
    place(y, sample('Punch_heavy', i+1, .91), 0, .8)
    place(y, sample('Metal_heavy', i, .68), .006, .56)
    place(y, sample('Plate_medium', i+1, .74, 210), .023, .31)
    place(y, body(73+i*6, .38, 17), .01, .65)
    place(y, air(.24, 820, 7600, 44), .001, .34)
    save(f'hit{i}', y)

    y = track(.55)
    place(y, sample('Plate_heavy', i, .78), 0, .82)
    place(y, sample('Metal_medium', i, .57), .026, .39)
    place(y, sample('Metal_light', i, .73), .105, .22)
    place(y, sample('Metal_heavy', i+2, 1.34), .092, .38)
    place(y, body(105, .27, 20), .085, .55)
    save(f'latch{i}', y)

for i in range(2):
    y = track(1.44)
    place(y, body(52+i*7, 1, 7), .012, .85)
    place(y, air(1.44, 43, 230, 3.8), 0, .94)
    place(y, air(1.1, 180, 1600, 6.5), 0, .76)
    place(y, air(.48, 1100, 8200, 16), 0, .46)
    place(y, sample('Mining', i, .75), .047, .5)
    for t in [.081, .154, .223]:
        place(y, air(.42, 75, 650, 8), t, .34)
    save(f'blast{i}', y)

# Granular debris rain. Randomized offsets prevent the glass from turning
# into one sustained pitched note. Concrete has a denser, shorter tail.
for kind in ['glass', 'rubble']:
    y = track(1.74)
    glass = kind == 'glass'
    place(y, sample('Glass_heavy' if glass else 'Mining', 1, .77), 0, .71)
    place(y, air(.91, 720 if glass else 170, 10200 if glass else 2900, 5), .018, .53)
    for i in range(65 if glass else 29):
        t = .016+rng.random()**1.8*1.38
        name = rng.choice(['Glass_light','Glass_medium','Glass_heavy'] if glass else ['Mining','Plate_heavy','Wood_heavy'])
        x = sample(name, i%5, rng.uniform(.6, 2.6), 1300 if glass else 120)
        x *= np.exp(-np.arange(len(x))/sr*rng.uniform(10, 29))
        place(y, x, t, (.16+rng.random()*.48)*np.exp(-1.71*t))
    save(kind, y)

for name, dur, crest, low, high in [('swipe', .43, .148, 180, 3600),
                                    ('drive', .68, .16, 66, 4500),
                                    ('vent', .55, .04, 540, 7200),
                                    ('rush', .86, .092, 90, 6400)]:
    y = track(dur)
    for i in range(10):
        height = 1-(i/9)**1.6
        t = crest*(i/9)**1.4
        place(y, air(dur-t, low*(1+height*3), high*(.3+.7*height), 4/dur, .018), t, .5)
    place(y, air(dur, low, low*3, 4.5/dur, crest), 0, 1.4)
    if name in ['drive','rush']:
        place(y, body(87, .42, 12), .018, .62)
        place(y, sample('Plate_heavy', 2, 1.34), 0, .58)
    save(name, y)

for name, low, high in [('wind', 140, 4800), ('core', 37, 390), ('strain', 85, 1740)]:
    y = air(2.44, low, high, 0)
    t = np.arange(len(y))/sr
    if name == 'strain':
        y *= (.62+.22*np.sin(137*t)+.15*np.sin(237*t))
        for i in range(6):
            place(y, sample('Metal_heavy', i%5, .59, 120, 1100), .18+i*.347, .19)
    if name != 'wind':
        phase = t+.00047*np.sin(t*9.3)+.00023*np.cos(15.2*t)
        for f in [93, 158, 233, 317, 507, 851]:
            y += (.093 if f<320 else .032)*np.sin(phase*2*np.pi*f)
    save(name, y, True)

# Short, damped ceramic taps reserved for HUD feedback.
for name, root in [('tick', 660), ('warning', 965)]:
    t = np.arange(7200)/sr
    y = sum(np.sin(t*2*np.pi*root*f)*g*np.exp(-t*d)
            for f,g,d in [(1,.64,24),(1.51,.36,31),(2.27,.19,71)])
    save(name, y*np.minimum(1,t/.005))

# Preserve the original attack and add a separate material decay. Bake the
# spatial response once instead of running long convolutions on the phone.
def ring_out(name, dry):
    if name.startswith(('latch', 'hit')):
        duration, decay, wet = 1.52, 3.75, .22
    elif name.startswith('blast'):
        duration, decay, wet = 3.28, 1.42, .38
    elif name in ('glass', 'rubble'):
        duration, decay, wet = 3.72, 1.81, .28
    elif name in ('drive', 'swipe', 'rush', 'vent'):
        duration, decay, wet = (1.82 if name in ('drive','rush') else 1.16), 2.85, .29
    else:
        return dry
    y = track(duration)
    place(y, dry, 0, 1)
    # Short, bright reflections at the facade. The lower frequencies
    # return later from the street, with irregular diffuse reflections.
    for delay, lo, hi, speed, volume in [(.058, 370, 5900, 1.65, .66),
                                         (.121, 72, 1550, 1, 1)]:
        response = air(duration, lo, hi, decay*speed, .11)
        tail = signal.fftconvolve(dry, response)
        place(y, norm(tail), delay, wet*volume)
    if name in ('glass', 'rubble'):
        for i in range(31):
            at = .32+2.87*rng.random()**1.6
            source = 'Glass_light' if name == 'glass' else 'Mining'
            x = sample(source, i%5, rng.uniform(.67, 1.8), 600 if name=='glass' else 130)
            place(y, x, at, rng.uniform(.14,.36)*np.exp(-.56*at))
    if name.startswith(('latch','hit')):
        place(y, sample('Metal_light', 3, .43), .041, .095)
    if name.startswith('blast'):
        place(y, air(3.04, 47, 364, 1.12, .39), .175, .38)
    if name in ('drive','rush'):
        place(y, air(1.52, 110, 1470, 2.33, .22), .174, .32)
    y[-round(.19*sr):] *= np.linspace(1, 0, round(.19*sr))**2
    return norm(y)


extended = []
for name, clip in zip(cues, bank):
    mix = ring_out(name, clip)
    cues[name] = [sum(map(len, extended)), len(mix)]
    extended.append(mix)
bank = extended

# Logarithmic companding, with exact integer offsets and no codec latency.
x = np.concatenate(bank)
u = np.rint(127*np.sign(x)*np.log1p(255*np.abs(x))/np.log(256)).astype(np.int8)
(out/'foley.mulaw').write_bytes(u.tobytes())
(out/'foley.json').write_text(json.dumps(dict(rate=sr, cues=cues), indent=2)+'\n')
