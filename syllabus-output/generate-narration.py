#!/usr/bin/env python3
"""
Quantum Basics Tutorial - Audio Narration Generator

Reads lesson JSON files, converts to spoken scripts, generates MP3s via Edge TTS,
and writes/updates src/data/audio-manifest.json.

Usage:
    pip install edge-tts          # optional, enables MP3 generation
    python generate-narration.py

If edge-tts is not installed the script writes spoken scripts to
src/data/audio-scripts/ and updates the manifest with Web Speech fallback entries
so the React app can narrate lessons using the browser speechSynthesis API.
"""

import asyncio
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
HERE = Path(__file__).parent
LESSONS_DIR   = HERE / "src" / "data" / "lessons"
SCRIPTS_DIR   = HERE / "src" / "data" / "audio-scripts"
AUDIO_DIR     = HERE / "public" / "audio"
MANIFEST_PATH = HERE / "src" / "data" / "audio-manifest.json"
SCAFFOLD_PATH = HERE / "src" / "data" / "beginner-scaffolds.json"

VOICE          = "en-US-AriaNeural"
WORDS_PER_SEC  = 2.3   # ~138 wpm professional narration pace
PAUSE_SEC      = 1.5   # seconds each "..." pause adds

# ---------------------------------------------------------------------------
# Text processing
# ---------------------------------------------------------------------------

ABBREVS = {
    "e.g.":  "for example",
    "i.e.":  "that is",
    " vs ":  " versus ",
    "etc.":  "et cetera",
    "APIs":  "A P Is",
    "API":   "A P I",
    "URLs":  "U R Ls",
    "URL":   "U R L",
    "HTML":  "H T M L",
    "CSS":   "C S S",
    " JS ":  " JavaScript ",
    " ML ":  " machine learning ",
    " AI ":  " A I ",
    "CLI":   "command line interface",
    "GPU":   "G P U",
    "CPU":   "C P U",
    " RAM ": " ram ",
    "npm":   "N P M",
    "NISQ":  "N I S Q",
    "VQE":   "V Q E",
    "QAOA":  "Q A O A",
    "QNode": "Q-node",
    "QNodes":"Q-nodes",
    "Q#":    "Q-sharp",
    "|0>":   "ket-zero",
    "|1>":   "ket-one",
    "|00>":  "ket-zero-zero",
    "|01>":  "ket-zero-one",
    "|10>":  "ket-one-zero",
    "|11>":  "ket-one-one",
    "RY":    "R-Y",
    "RX":    "R-X",
    "CNOT":  "C-NOT",
    "cx(":   "C-NOT gate at (",
    "H(":    "Hadamard gate at (",
}

CALLOUT_PREFIXES = {
    "interview-tip":   "Interview tip:",
    "pro-tip":         "Pro tip:",
    "common-mistake":  "Watch out for this common mistake:",
    "deep-dive":       "Going deeper:",
    "warning":         "Important warning:",
}

# Section headings that should NOT be announced (just read body directly)
SILENT_HEADINGS = {
    "Hook", "Analogy", "Misconception Alert", "Boundary of Analogy",
    "Reality Check", "Interpretation", "Common Pitfall", "Common Mistake",
    "Developer Mindset", "Best Practice", "Practical Rule", "Practical Framing",
    "Reporting", "Decision Guide", "Caution", "Optimization Mindset",
    "Debug Tip", "Practical Caveat", "Developer Tip", "Safety Habit",
    "Engineering Benefit", "Diagnostic Routine", "Troubleshooting",
    "Transfer Skill", "Evidence", "Validation Pattern", "Design Tip",
    "Incremental Exercise Setup",
}


def strip_markdown(text: str) -> str:
    """Strip markdown syntax, keeping readable inner text."""
    if not text:
        return ""
    text = re.sub(r"```[\s\S]*?```", "", text)         # code fences
    text = re.sub(r"`([^`]+)`", r"\1", text)            # inline code
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)      # bold
    text = re.sub(r"\*([^*]+)\*", r"\1", text)          # italic
    text = re.sub(r"\[([^\]]+)\]\([^\)]+\)", r"\1", text)  # links
    text = re.sub(r"^#{1,6}\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"^[-*]\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"^\d+\.\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"<[^>]+>", "", text)
    for abbrev, expansion in ABBREVS.items():
        text = text.replace(abbrev, expansion)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def section_to_speech(section: dict) -> str:
    heading = section.get("heading", "")
    body    = strip_markdown(section.get("body", ""))
    key_pt  = strip_markdown(section.get("keyPoint", ""))
    stype   = section.get("type", "")

    if stype == "callout":
        style  = section.get("style", "")
        prefix = CALLOUT_PREFIXES.get(style, "Note:")
        return f"{prefix} {body}"

    if stype in ("code-example", "diagram"):
        return ""   # handled separately

    if heading in SILENT_HEADINGS or not heading:
        parts = [body]
    else:
        parts = [f"{heading}. {body}"]

    if key_pt:
        parts.append(f"Key point: {key_pt}")
    return " ".join(p for p in parts if p)


def scaffold_to_speech(scaffold: dict | None) -> str:
    if not scaffold:
        return ""

    parts = [
        "Beginner bridge.",
        strip_markdown(scaffold.get("plainLanguage", "")),
    ]

    assumptions = scaffold.get("beforeYouStart", [])
    if assumptions:
        parts.append("Assume only this.")
        for item in assumptions:
            parts.append(strip_markdown(item))

    ladder = scaffold.get("conceptLadder", [])
    if ladder:
        parts.append("Concept ladder.")
        for index, item in enumerate(ladder, 1):
            parts.append(f"{index}. {strip_markdown(item)}")

    math_translation = strip_markdown(scaffold.get("mathTranslation", ""))
    learner_check = strip_markdown(scaffold.get("learnerCheck", ""))
    if math_translation:
        parts.append(f"Math translation: {math_translation}")
    if learner_check:
        parts.append(f"Check your intuition: {learner_check}")

    return " ".join(part for part in parts if part)


def lesson_to_script(lesson: dict, scaffold: dict | None = None) -> str:
    """Convert a lesson dict to a full spoken script string."""
    parts: list[str] = []

    title = strip_markdown(lesson.get("title", ""))
    parts.append(f"{title}.")
    parts.append("...")

    scaffold_speech = scaffold_to_speech(scaffold)
    if scaffold_speech:
        parts.append(scaffold_speech)
        parts.append("...")

    # Content sections
    for section in lesson.get("contentSections", []):
        speech = section_to_speech(section)
        if speech:
            parts.append(speech)
            parts.append("...")

    # Top-level code examples
    for ex in lesson.get("codeExamples", []):
        ex_title = ex.get("title", "")
        annotations = ex.get("annotations", [])
        parts.append(f"Here's a code example: {ex_title}.")
        for note in annotations:
            parts.append(strip_markdown(note))
        parts.append("...")

    # Exercises
    exercises = lesson.get("exercises", [])
    if exercises:
        parts.append("Let's practice.")
        for ex in exercises:
            step   = ex.get("step", "")
            prompt = strip_markdown(ex.get("prompt", ""))
            parts.append(f"Step {step}: {prompt}")
        parts.append("...")

    # Takeaways
    takeaways = lesson.get("takeaways", [])
    if takeaways:
        parts.append("Let's recap the key takeaways.")
        for i, t in enumerate(takeaways, 1):
            parts.append(f"{i}. {strip_markdown(t)}")

    return " ".join(p for p in parts if p)


def estimate_duration(script: str) -> int:
    """Return estimated duration in whole seconds."""
    words  = len(script.split())
    pauses = script.count("...") * PAUSE_SEC
    return max(1, int(words / WORDS_PER_SEC + pauses))


def section_timestamps(script: str, total: int) -> list[dict]:
    """Approximate per-section timestamps by splitting on pause markers."""
    chunks = [c.strip() for c in script.split("...") if c.strip()]
    labels = ["intro", "concept", "concept", "concept", "concept",
              "exercises", "summary"]
    elapsed = 0
    result  = []
    for i, chunk in enumerate(chunks):
        start = elapsed
        dur   = max(1, int(len(chunk.split()) / WORDS_PER_SEC + PAUSE_SEC))
        end   = start + dur
        label = labels[i] if i < len(labels) else "concept"
        result.append({"type": label, "startTime": start, "endTime": end})
        elapsed = end
    return result


# ---------------------------------------------------------------------------
# Lesson loading
# ---------------------------------------------------------------------------

def load_all_lessons() -> list[dict]:
    lessons = []
    for path in sorted(LESSONS_DIR.glob("mod-*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        lessons.extend(data.get("lessons", []))
    return lessons


def load_scaffolds() -> dict:
    if not SCAFFOLD_PATH.exists():
        return {}
    return json.loads(SCAFFOLD_PATH.read_text(encoding="utf-8"))


# ---------------------------------------------------------------------------
# Edge TTS (async)
# ---------------------------------------------------------------------------

async def _tts_to_file(text: str, mp3_path: Path, vtt_path: Path) -> None:
    import edge_tts  # type: ignore
    communicate = edge_tts.Communicate(text=text, voice=VOICE)
    sub_maker   = edge_tts.SubMaker()
    with open(mp3_path, "wb") as audio_file:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_file.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                # edge-tts 7.x uses feed/get_srt; older releases expose create_sub/generate_subs.
                if hasattr(sub_maker, "feed"):
                    sub_maker.feed(chunk)
                elif hasattr(sub_maker, "create_sub"):
                    sub_maker.create_sub(
                        (chunk["offset"], chunk["duration"]), chunk["text"]
                    )

    subtitles = ""
    if hasattr(sub_maker, "get_srt"):
        subtitles = sub_maker.get_srt()
    elif hasattr(sub_maker, "generate_subs"):
        subtitles = sub_maker.generate_subs()
    vtt_path.write_text(subtitles, encoding="utf-8")


async def generate_mp3(lesson_id: str, script: str,
                       mp3_path: Path, vtt_path: Path) -> bool:
    try:
        await _tts_to_file(script, mp3_path, vtt_path)
        return True
    except Exception as exc:
        print(f"  [WARN] edge-tts failed for {lesson_id}: {exc}", file=sys.stderr)
        return False


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    SCRIPTS_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    # Check edge-tts availability
    try:
        import edge_tts as _  # noqa: F401
        edge_tts_ok = True
        print("edge-tts detected — will generate MP3 files.")
    except ImportError:
        edge_tts_ok = False
        print("edge-tts not found — using Web Speech fallback.")
        print("  To enable MP3 generation: pip install edge-tts\n")

    lessons = load_all_lessons()
    scaffolds = load_scaffolds()
    print(f"Loaded {len(lessons)} lessons from {LESSONS_DIR}\n")

    manifest_entries: list[dict] = []
    manifest_tracks: list[dict] = []
    total_duration = 0
    mp3_count = 0

    for lesson in lessons:
        lesson_id = lesson["lessonId"]
        title     = lesson.get("title", lesson_id)
        print(f"  {lesson_id}  {title}")

        script   = lesson_to_script(lesson, scaffolds.get(lesson_id))
        duration = estimate_duration(script)
        total_duration += duration

        # Always write script text file (useful for debugging / re-runs)
        script_path = SCRIPTS_DIR / f"{lesson_id}.txt"
        script_path.write_text(script, encoding="utf-8")

        mp3_path = AUDIO_DIR / f"{lesson_id}.mp3"
        vtt_path = AUDIO_DIR / f"{lesson_id}.vtt"

        if edge_tts_ok:
            success = asyncio.run(generate_mp3(lesson_id, script, mp3_path, vtt_path))
            if success:
                mp3_count += 1
                size_kb = mp3_path.stat().st_size // 1024
                print(f"    -> {lesson_id}.mp3  ({size_kb} KB, ~{duration}s)")
                manifest_entries.append({
                    "lessonId":     lesson_id,
                    "title":        title,
                    "audioFile":    f"/audio/{lesson_id}.mp3",
                    "subtitleFile": f"/audio/{lesson_id}.vtt",
                    "duration":     duration,
                    "sizeKB":       size_kb,
                    "sections":     section_timestamps(script, duration),
                })
                manifest_tracks.append({
                    "lessonId": lesson_id,
                    "title": title,
                    "src": f"/audio/{lesson_id}.mp3",
                })
                continue
            # Fall through to fallback on partial failure

        # Web Speech fallback entry (script embedded)
        manifest_entries.append({
            "lessonId": lesson_id,
            "title":    title,
            "script":   script,
            "duration": duration,
            "sections": section_timestamps(script, duration),
        })

    provider = "edge-tts" if mp3_count == len(lessons) else "web-speech"
    if 0 < mp3_count < len(lessons):
        provider = "mixed"

    manifest = {
        "tutorialTitle":          "Quantum Computing Foundations for Qiskit, Q#, and PennyLane",
        "voice":                  VOICE,
        "provider":               provider,
        "generatedAt":            datetime.now(timezone.utc).isoformat(),
        "totalLessons":           len(lessons),
        "totalDuration":          total_duration,
        "totalDurationFormatted": f"{total_duration // 60}m {total_duration % 60}s",
        "tracks":                 manifest_tracks,
        "lessons":                manifest_entries,
    }
    if provider != "edge-tts":
        manifest["fallbackNote"] = (
            "Edge TTS was unavailable. Scripts are embedded for browser speechSynthesis. "
            "Run `pip install edge-tts && python generate-narration.py` to produce MP3 files."
        )

    MANIFEST_PATH.write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    print(f"\nDone.")
    print(f"  Provider       : {provider}")
    print(f"  Lessons        : {len(lessons)}")
    print(f"  MP3s generated : {mp3_count}")
    print(f"  Total duration : ~{total_duration // 60}m {total_duration % 60}s")
    print(f"  Manifest       : {MANIFEST_PATH}")
    if provider != "edge-tts":
        print(f"  Scripts        : {SCRIPTS_DIR}")


if __name__ == "__main__":
    main()
