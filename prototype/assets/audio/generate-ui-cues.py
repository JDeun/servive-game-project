#!/usr/bin/env python3
"""Generate the 6 first-release UI cues (docs/292 §19.2.1 canonical audio roles).

Synthesized with the stdlib `wave` module only — no external samples.
48 kHz mono 16-bit PCM WAV, peak -9 dBFS (0.355 amplitude), raised-cosine
attack/release to avoid clicks. Each cue is a simple sine tone / short
arpeggio; music and ambience roles are NOT synthesized here (they need
composition / recording — see docs/292 §19.2.1 production list).
Re-run: python3 generate-ui-cues.py
"""
import math
import struct
import wave
from pathlib import Path

SR = 48000
PEAK = 0.355  # -9 dBFS
OUT = Path(__file__).resolve().parent

# (filename, duration_s, [(freq_hz, start_s, end_s), ...])
CUES = [
    ("aud.ui.select.base.v001.wav",   0.08, [(880.00, 0.00, 0.08)]),
    ("aud.ui.review.base.v001.wav",   0.16, [(659.25, 0.00, 0.16)]),
    ("aud.ui.accept.base.v001.wav",   0.12, [(523.25, 0.00, 0.06),
                                              (783.99, 0.06, 0.12)]),
    ("aud.ui.reject.base.v001.wav",   0.24, [(196.00, 0.00, 0.24)]),
    ("aud.ui.complete.base.v001.wav", 0.32, [(523.25, 0.00, 0.107),
                                              (659.25, 0.107, 0.213),
                                              (783.99, 0.213, 0.32)]),
    ("aud.ui.receive.base.v001.wav",  0.40, [(880.00, 0.00, 0.20),
                                              (1174.66, 0.20, 0.40)]),
]

def envelope(t, dur, attack=0.005, release=0.010):
    """Raised-cosine attack, linear release tail; 1.0 in the middle."""
    if t < attack:
        return 0.5 * (1 - math.cos(math.pi * t / attack))
    if t > dur - release:
        return max(0.0, (dur - t) / release)
    return 1.0

def render(dur, segments):
    n = int(round(dur * SR))
    frames = bytearray()
    for i in range(n):
        t = i / SR
        sample = 0.0
        for freq, start, end in segments:
            if start <= t < end:
                sample += math.sin(2 * math.pi * freq * t)
        sample *= PEAK * envelope(t, dur)
        frames += struct.pack("<h", max(-32768, min(32767, int(sample * 32767))))
    return bytes(frames)

for name, dur, segments in CUES:
    data = render(dur, segments)
    path = OUT / name
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)
    print(f"{name}: {len(data) // 2} frames, {len(data) + 44} bytes")
