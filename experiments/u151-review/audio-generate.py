"""U151 original research confirmation tone. Standard-library PCM, no samples/downloads.
Run from repository root:
    python experiments/u151-review/audio-generate.py --output /tmp/u151-signal.wav
This prints mechanical generation evidence; human production/listening effort is unmeasured.
"""
import argparse
import hashlib
import json
import math
import struct
import time
import wave
from pathlib import Path


def render():
    sample_rate = 22050
    duration_seconds = 1.2
    samples = []
    # A single soft-onset tonal gesture, not a real emergency or restoration signal.
    for n in range(round(sample_rate * duration_seconds)):
        t = n / sample_rate
        local = (t - 0.10) / 0.90
        if 0.0 <= local <= 1.0:
            envelope = math.sin(math.pi * local) ** 2
            value = envelope * (0.10 * math.sin(2 * math.pi * 330.0 * t)
                                + 0.018 * math.sin(2 * math.pi * 660.0 * t))
        else:
            value = 0.0
        samples.append(round(value * 32767))
    return sample_rate, duration_seconds, samples


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.suffix.lower() != ".wav":
        raise ValueError("output must be a .wav file")
    start = time.perf_counter()
    sample_rate, duration_seconds, samples = render()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.output), "wb") as target:
        target.setnchannels(1)
        target.setsampwidth(2)
        target.setframerate(sample_rate)
        target.writeframes(struct.pack("<" + "h" * len(samples), *samples))
    elapsed = time.perf_counter() - start
    raw = args.output.read_bytes()
    peak = max(abs(v) for v in samples) / 32767
    rms = math.sqrt(sum((v / 32767) ** 2 for v in samples) / len(samples))
    result = {
        "assetId": "u151.confirmation-tone.v1",
        "path": str(args.output),
        "format": "RIFF/WAVE PCM signed 16-bit little-endian",
        "sampleRateHz": sample_rate,
        "channels": 1,
        "durationSeconds": duration_seconds,
        "frames": len(samples),
        "bytes": len(raw),
        "sha256": hashlib.sha256(raw).hexdigest(),
        "gitBlob": hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest(),
        "peakDbFS": 20 * math.log10(peak),
        "rmsDbFS": 20 * math.log10(rms),
        "clippedSamples": sum(abs(v) >= 32767 for v in samples),
        "mechanicalGenerationSeconds": elapsed,
        "humanProductionMinutes": None,
        "humanListeningReview": "not_performed",
        "thirdPartySamplesOrRecording": False,
        "rightsDisposition": "project-authored research source; no external sample incorporated; commercial approval and repository license remain unresolved",
        "interpretation": "dBFS describes digital samples only, not listening loudness or comfort on actual hardware"
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

