"""Pick the Reels-worthy moments out of a transcript.

Two engines, same output file (clips.json):

  api    — call Claude directly (needs ANTHROPIC_API_KEY). Standalone/headless.
  agent  — write the prompt to disk for the agent already in the loop to answer.
           No API key, no extra spend: the agent reading this repo *is* the model.

The model chooses segment *indices*, never raw seconds. Timestamps come from the
transcript, so a hallucinated number cannot produce a clip that cuts mid-word.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

from .transcript import render_for_model
from .util import hhmmss, write_json

MODEL = "claude-opus-5"

SYSTEM = """You are a short-form video editor. You find the moments in a long video that work as standalone vertical Reels.

A clip earns its place only if it satisfies ALL of these:
1. HOOK — the first sentence makes a viewer who knows nothing about the video stop scrolling: a claim, a number, a contradiction, a question, a mistake being named.
2. SELF-CONTAINED — it makes sense with no prior context. No "as I said earlier", no unresolved "this" or "that", no setup that lives in an earlier part of the video.
3. PAYOFF — it resolves inside the clip. A point is made, not merely started.
4. CLEAN EDGES — it starts at the beginning of a thought and ends at the end of one.

Reject: intros, sponsor reads, sign-offs, throat-clearing, tangents, anything whose meaning depends on what is on screen but not in the words.

Be selective. Six strong clips beat fifteen mediocre ones, and a video with only two good moments should return two."""

USER_TEMPLATE = """Video: {title}
Length: {duration}
Target clip length: {min_sec}-{max_sec} seconds. Return at most {max_clips} clips.

Transcript below. Each line is `[index] timestamp text`. Choose clips by index range.

<transcript>
{transcript}
</transcript>

For each clip give:
- start_index / end_index: inclusive segment index range (end_index >= start_index)
- title: 4-8 words, what the clip is about
- hook: the on-screen text for the first 2 seconds, under 40 characters, in the transcript's language
- reason: one sentence — why this stops a scroll
- score: 1-10 confidence that this works as a standalone Reel

Order the clips by score, highest first."""

SCHEMA = {
    "type": "object",
    "properties": {
        "clips": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "start_index": {"type": "integer"},
                    "end_index": {"type": "integer"},
                    "title": {"type": "string"},
                    "hook": {"type": "string"},
                    "reason": {"type": "string"},
                    "score": {"type": "integer"},
                },
                "required": ["start_index", "end_index", "title", "hook", "reason", "score"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["clips"],
    "additionalProperties": False,
}


def build_prompt(transcript: dict, *, min_sec: int, max_sec: int, max_clips: int) -> str:
    return USER_TEMPLATE.format(
        title=transcript.get("title") or "(untitled)",
        duration=hhmmss(transcript.get("duration", 0)),
        min_sec=min_sec,
        max_sec=max_sec,
        max_clips=max_clips,
        transcript=render_for_model(transcript),
    )


def select_with_api(prompt: str, *, model: str = MODEL, max_tokens: int = 16000) -> dict:
    """Ask Claude for the clip list, constrained to SCHEMA."""
    try:
        import anthropic
    except ImportError as exc:
        raise RuntimeError("pip install anthropic — or use --engine agent") from exc

    client = anthropic.Anthropic()
    kwargs = dict(
        model=model,
        max_tokens=max_tokens,
        system=SYSTEM,
        messages=[{"role": "user", "content": prompt}],
        thinking={"type": "adaptive"},
        output_config={"format": {"type": "json_schema", "schema": SCHEMA}},
    )

    try:
        # Server-side fallback keeps a refusal from ending the run empty-handed.
        with client.beta.messages.stream(
            betas=["server-side-fallback-2026-07-01"], fallbacks="default", **kwargs
        ) as stream:
            message = stream.get_final_message()
    except (TypeError, anthropic.BadRequestError):
        with client.messages.stream(**kwargs) as stream:
            message = stream.get_final_message()

    if message.stop_reason == "refusal":
        detail = getattr(message, "stop_details", None)
        raise RuntimeError(f"model declined to answer (stop_reason=refusal, {detail})")
    if message.stop_reason == "max_tokens":
        raise RuntimeError("response hit max_tokens before finishing; raise --max-tokens")

    text = next(b.text for b in message.content if b.type == "text")
    return json.loads(text)


def normalize(
    raw: dict,
    transcript: dict,
    *,
    min_sec: float = 20.0,
    max_sec: float = 75.0,
    max_clips: int = 6,
    pad_start: float = 0.25,
    pad_end: float = 0.60,
) -> list[dict]:
    """Turn model-chosen index ranges into non-overlapping, in-bounds cut points."""
    segments = transcript["segments"]
    duration = float(transcript.get("duration") or (segments[-1]["end"] if segments else 0.0))
    last = len(segments) - 1
    out: list[dict] = []

    for item in raw.get("clips", []):
        try:
            si = int(item["start_index"])
            ei = int(item["end_index"])
        except (KeyError, TypeError, ValueError):
            continue
        si, ei = max(0, min(si, last)), max(0, min(ei, last))
        if ei < si:
            si, ei = ei, si

        # Grow the tail one whole segment at a time until the clip is long enough,
        # so a clip is never lengthened by cutting into the middle of a sentence.
        while ei < last and (segments[ei]["end"] - segments[si]["start"]) < min_sec:
            ei += 1

        start = max(0.0, segments[si]["start"] - pad_start)
        end = min(duration, segments[ei]["end"] + pad_end) if duration else segments[ei]["end"] + pad_end
        if end - start > max_sec:
            end = start + max_sec
        if end - start < 3.0:
            continue

        out.append({
            "start": round(start, 3),
            "end": round(end, 3),
            "duration": round(end - start, 3),
            "start_index": si,
            "end_index": ei,
            "title": str(item.get("title", "")).strip(),
            "hook": str(item.get("hook", "")).strip(),
            "reason": str(item.get("reason", "")).strip(),
            "score": int(item.get("score", 0) or 0),
        })

    # Overlapping clips would ship the same moment twice — keep the better one.
    # Compare segment ranges, not padded seconds: back-to-back clips overlap by a
    # fraction of a second purely from pad_start/pad_end, and dropping one of those
    # loses a perfectly good moment.
    out.sort(key=lambda c: (-c["score"], c["start"]))
    kept: list[dict] = []
    for clip in out:
        if any(clip["start_index"] <= k["end_index"] and k["start_index"] <= clip["end_index"]
               for k in kept):
            continue
        kept.append(clip)
        if len(kept) >= max_clips:
            break

    kept.sort(key=lambda c: c["start"])
    for n, clip in enumerate(kept, 1):
        clip["n"] = n
    return kept


def write_agent_request(workdir: str | Path, prompt: str) -> Path:
    """Drop the prompt where the calling agent can read it and answer in clips_raw.json."""
    work = Path(workdir)
    work.mkdir(parents=True, exist_ok=True)
    path = work / "select_request.md"
    path.write_text(
        "<!-- Answer by writing clips_raw.json (schema below) into this directory. -->\n\n"
        f"## System\n\n{SYSTEM}\n\n## Task\n\n{prompt}\n\n"
        "## Expected clips_raw.json\n\n```json\n"
        '{"clips": [{"start_index": 12, "end_index": 18, "title": "...", '
        '"hook": "...", "reason": "...", "score": 9}]}\n```\n',
        encoding="utf-8",
    )
    return path


def run(
    transcript: dict,
    workdir: str | Path,
    *,
    engine: str = "agent",
    min_sec: float = 20.0,
    max_sec: float = 75.0,
    max_clips: int = 6,
    model: str = MODEL,
) -> list[dict] | None:
    """Produce clips.json. Returns None in agent mode when the answer isn't in yet."""
    work = Path(workdir)
    prompt = build_prompt(transcript, min_sec=int(min_sec), max_sec=int(max_sec), max_clips=max_clips)
    (work / "select_prompt.txt").write_text(prompt, encoding="utf-8")

    raw_path = work / "clips_raw.json"
    if engine == "api":
        raw = select_with_api(prompt, model=model)
        write_json(raw_path, raw)
    else:
        if not raw_path.exists():
            path = write_agent_request(work, prompt)
            print(f"\nagent engine: read {path}, then write {raw_path} with the chosen clips.")
            return None
        raw = json.loads(raw_path.read_text(encoding="utf-8"))

    clips = normalize(raw, transcript, min_sec=min_sec, max_sec=max_sec, max_clips=max_clips)
    write_json(work / "clips.json", {"video_id": transcript.get("video_id", ""), "clips": clips})
    return clips
