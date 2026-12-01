"""Compare Sarvam and Deepgram speech-to-text on Hinglish caller lines.

What it does:
1. Makes test audio for each caller line with Sarvam TTS (Bulbul v3), at 8 kHz
   (phone quality) and 16 kHz (web call quality). Saved in data/stt-test/.
   To test a real voice, replace any .wav there with your own recording of the
   same line (same file name). The script never overwrites an existing .wav.
2. Sends every file to each STT engine and checks whether the words that matter
   (BHK, budget, day, time, "not interested"...) came through.
3. Prints a score table and saves full transcripts to data/stt-test/results.json.

Keys are read from .env.local or .env (SARVAM_API_KEY, DEEPGRAM_API_KEY) and are
never printed.

Caveats: TTS audio is cleaner than a real caller, and this uses the REST APIs, so
latency here is not the same as live streaming latency in a call.

Usage:  python scripts/stt_compare.py
"""

import base64
import json
import re
import sys
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "stt-test"

# (id, text spoken by the "caller", {keyword: [accepted spellings]})
LINES = [
    ("01_name", "हाँ जी, मैं रोहित बोल रहा हूँ।",
     {"rohit": ["रोहित", "rohit"]}),
    ("02_enquiry", "हाँ, मैंने website पे enquiry की थी।",
     {"website": ["website", "वेबसाइट", "वेबसाईट"],
      "enquiry": ["enquiry", "inquiry", "इंक्वायरी", "एनक्वायरी", "इन्क्वायरी", "इंक्वारी", "इनक्वायरी"]}),
    ("03_bhk", "मुझे 2BHK flat चाहिए।",
     {"2bhk": ["2bhk", "टूबीएचके", "2बीएचके", "twobhk", "दोबीएचके"],
      "flat": ["flat", "फ्लैट", "फ़्लैट"]}),
    ("04_budget", "Budget around 80 लाख तक है।",
     {"budget": ["budget", "बजट"],
      "80": ["80", "अस्सी", "eighty"],
      "lakh": ["lakh", "लाख", "lac"]}),
    ("05_purpose", "अपने रहने के लिए चाहिए, investment के लिए नहीं।",
     {"rehne": ["रहने", "rehne"],
      "investment": ["investment", "इन्वेस्टमेंट", "इनवेस्टमेंट"]}),
    ("06_timeline", "अगले दो तीन महीने में लेना है।",
     {"teen": ["तीन", "3", "teen"],
      "mahine": ["महीने", "mahine", "months"]}),
    ("07_visit", "Saturday को सुबह 11 बजे site visit कर सकते हैं।",
     {"saturday": ["saturday", "सैटरडे", "शनिवार"],
      "11": ["11", "ग्यारह", "eleven"],
      "site": ["site", "साइट", "साईट"]}),
    ("08_busy", "अभी busy हूँ, कल शाम 6 बजे call करना।",
     {"busy": ["busy", "बिज़ी", "बिजी"],
      "kal": ["कल", "kal"],
      "6": ["6", "छह", "छः", "छे", "six"]}),
    ("09_not_interested", "नहीं, interested नहीं हूँ।",
     {"nahi": ["नहीं", "nahi", "nahin"],
      "interested": ["interested", "इंटरेस्टेड", "इंट्रेस्टेड"]}),
    ("10_wrong_number", "मैंने कोई enquiry नहीं की, wrong number है।",
     {"wrong": ["wrong", "रॉन्ग", "रोंग", "राॅन्ग"],
      "number": ["number", "नंबर", "नम्बर"]}),
    ("11_price", "Price क्या है? कोई offer चल रहा है क्या?",
     {"price": ["price", "प्राइस"],
      "offer": ["offer", "ऑफर", "आफर", "ऑफ़र"]}),
    ("12_phone", "मेरा number है 98765 43210।",
     {"phone_digits": ["9876543210"]}),
    ("13_project", "Whitefield वाले project के बारे में बताइए।",
     {"whitefield": ["whitefield", "व्हाइटफील्ड", "वाइटफील्ड", "व्हाइटफ़ील्ड"],
      "project": ["project", "प्रोजेक्ट"]}),
]

RATES = [8000, 16000]

# Rough per-minute STT prices in ₹ (see docs/pricing.md). Streaming is what calls use.
PRICE_PER_MIN = {
    "sarvam": 0.49,
    "deepgram": 0.0092 * 92,  # regular streaming rate; promo is lower (unverified)
}


def load_keys():
    keys = {}
    for name in (".env.local", ".env"):
        path = ROOT / name
        if not path.exists():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                keys.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    return keys


def norm(text):
    text = text.lower()
    text = text.replace("़", "").replace("ँ", "ं")  # nukta, chandrabindu
    return re.sub(r"[\s.,!?।\-'\"]+", "", text)


HINDI_DIGIT_WORDS = {
    "शून्य": "0", "ज़ीरो": "0", "जीरो": "0", "एक": "1", "दो": "2", "तीन": "3", "चार": "4",
    "पाँच": "5", "पांच": "5", "छह": "6", "छः": "6", "सात": "7", "आठ": "8", "नौ": "9",
}


def digits_only(text):
    """Digits in the transcript, counting spoken Hindi digit words as digits."""
    for word, digit in HINDI_DIGIT_WORDS.items():
        text = re.sub(rf"(?<!\S){word}(?=[\s।.,?!]|$)", digit, text)
    devanagari = str.maketrans("०१२३४५६७८९", "0123456789")
    return re.sub(r"\D", "", text.translate(devanagari))


def score(transcript, keywords):
    t, d = norm(transcript), digits_only(transcript)
    hits = {}
    for kw, variants in keywords.items():
        if kw == "phone_digits":
            hits[kw] = any(v in d for v in variants)
        else:
            hits[kw] = any(norm(v) in t for v in variants)
    return hits


def wav_seconds(path):
    import wave
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def make_audio(key, text, rate, path):
    r = requests.post(
        "https://api.sarvam.ai/text-to-speech",
        headers={"api-subscription-key": key},
        json={"text": text, "target_language_code": "hi-IN", "model": "bulbul:v3",
              "speech_sample_rate": rate},
        timeout=60,
    )
    if r.status_code != 200:
        sys.exit(f"Sarvam TTS failed ({r.status_code}): {r.text[:300]}")
    path.write_bytes(base64.b64decode(r.json()["audios"][0]))


def sarvam_stt(key, path, model):
    with open(path, "rb") as f:
        r = requests.post(
            "https://api.sarvam.ai/speech-to-text",
            headers={"api-subscription-key": key},
            files={"file": (path.name, f, "audio/wav")},
            data={"model": model, "language_code": "hi-IN"},
            timeout=60,
        )
    if r.status_code != 200:
        return None, f"HTTP {r.status_code}: {r.text[:200]}"
    return r.json().get("transcript", ""), None


def deepgram_stt(key, path, language):
    r = requests.post(
        "https://api.deepgram.com/v1/listen",
        params={"model": "nova-3", "language": language, "smart_format": "true"},
        headers={"Authorization": f"Token {key}", "Content-Type": "audio/wav"},
        data=path.read_bytes(),
        timeout=60,
    )
    if r.status_code != 200:
        return None, f"HTTP {r.status_code}: {r.text[:200]}"
    alt = r.json()["results"]["channels"][0]["alternatives"][0]
    return alt.get("transcript", ""), None


def main():
    keys = load_keys()
    sk, dk = keys.get("SARVAM_API_KEY"), keys.get("DEEPGRAM_API_KEY")
    if not sk:
        sys.exit("SARVAM_API_KEY missing in .env.local (needed to make test audio).")
    OUT.mkdir(parents=True, exist_ok=True)

    engines = [
        ("sarvam saarika:v2.5", "sarvam", lambda p: sarvam_stt(sk, p, "saarika:v2.5")),
        ("sarvam saaras:v3", "sarvam", lambda p: sarvam_stt(sk, p, "saaras:v3")),
    ]
    if dk:
        engines += [
            ("deepgram nova-3 multi", "deepgram", lambda p: deepgram_stt(dk, p, "multi")),
            ("deepgram nova-3 hi", "deepgram", lambda p: deepgram_stt(dk, p, "hi")),
        ]
    else:
        print("DEEPGRAM_API_KEY missing; testing Sarvam only.")

    results = []
    for rate in RATES:
        for line_id, text, keywords in LINES:
            path = OUT / f"{line_id}_{rate // 1000}k.wav"
            if not path.exists():
                make_audio(sk, text, rate, path)
            secs = wav_seconds(path)
            for name, provider, fn in engines:
                t0 = time.perf_counter()
                transcript, err = fn(path)
                ms = (time.perf_counter() - t0) * 1000
                hits = score(transcript or "", keywords)
                results.append({
                    "engine": name, "provider": provider, "rate": rate, "line": line_id,
                    "said": text, "heard": transcript, "error": err,
                    "hits": hits, "latency_ms": round(ms), "audio_s": round(secs, 2),
                })
                mark = "ERR" if err else f"{sum(hits.values())}/{len(hits)}"
                print(f"{rate // 1000}k {line_id:<18} {name:<22} {mark:<5} {transcript or err}")

    (OUT / "results.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")

    print("\nSummary (keyword accuracy = words that matter heard correctly)")
    print(f"{'engine':<24}{'audio':<7}{'keywords':<12}{'lines all ok':<14}{'errors':<8}{'avg ms':<8}{'₹/min':<6}")
    for name, provider, _ in engines:
        for rate in RATES:
            rows = [r for r in results if r["engine"] == name and r["rate"] == rate]
            ok = [r for r in rows if not r["error"]]
            kw_hit = sum(sum(r["hits"].values()) for r in ok)
            kw_all = sum(len(r["hits"]) for r in rows)
            perfect = sum(1 for r in ok if all(r["hits"].values()))
            avg_ms = round(sum(r["latency_ms"] for r in ok) / len(ok)) if ok else 0
            pct = f"{100 * kw_hit / kw_all:.0f}% ({kw_hit}/{kw_all})" if kw_all else "-"
            print(f"{name:<24}{rate // 1000}k{'':<5}{pct:<12}{perfect}/{len(rows):<12}"
                  f"{len(rows) - len(ok):<8}{avg_ms:<8}{PRICE_PER_MIN[provider]:.2f}")
    print(f"\nFull transcripts: {OUT / 'results.json'}")


if __name__ == "__main__":
    main()
