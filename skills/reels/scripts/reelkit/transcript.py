"""Turn subtitle files into a normalized, timestamped transcript.

YouTube auto-captions are "rolling": each cue repeats the previous line and
appends a few new words, with inline <00:00:03.200><c>word</c> karaoke tags.
Feeding that to an LLM triples the token count and wrecks the timestamps, so the
parser strips the tags and drops consecutive repeats before merging lines into
sentence-sized segments.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, asdict
from pathlib import Path

# 00:00:02.669 --> 00:00:05.000 align:start position:0%   (vtt)
# 00:00:02,669 --> 00:00:05,000                           (srt)
CUE_RE = re.compile(
    r"(?P<sh>\d{1,3}):(?P<sm>\d{2}):(?P<ss>\d{2})[.,](?P<sms>\d{1,3})"
    r"\s*-->\s*"
    r"(?P<eh>\d{1,3}):(?P<em>\d{2}):(?P<es>\d{2})[.,](?P<ems>\d{1,3})"
)
TAG_RE = re.compile(r"<[^>]*>")           # <c>, </c>, <00:00:03.200>, <i>
ENTITY = {"&amp;": "&", "&lt;": "<", "&gt;": ">", "&nbsp;": " ", "&#39;": "'", "&quot;": '"'}
SENTENCE_END = tuple(".?!。？！…")


@dataclass
class Segment:
    i: int
    start: float
    end: float
    text: str


def _clock(h: str, m: str, s: str, ms: str) -> float:
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms.ljust(3, "0")) / 1000.0


def clean_line(line: str) -> str:
    line = TAG_RE.sub("", line)
    for k, v in ENTITY.items():
        line = line.replace(k, v)
    return " ".join(line.split())


def parse_cues(text: str) -> list[tuple[float, float, list[str]]]:
    """Parse VTT or SRT into (start, end, lines) tuples. Format-agnostic."""
    cues: list[tuple[float, float, list[str]]] = []
    start = end = None
    lines: list[str] = []
    for raw in text.replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        m = CUE_RE.search(raw)
        if m:
            if start is not None:
                cues.append((start, end, lines))
            start = _clock(m["sh"], m["sm"], m["ss"], m["sms"])
            end = _clock(m["eh"], m["em"], m["es"], m["ems"])
            lines = []
        elif start is not None:
            if raw.strip() == "":
                cues.append((start, end, lines))
                start = end = None
                lines = []
            else:
                lines.append(raw)
    if start is not None:
        cues.append((start, end, lines))
    return cues


def dedupe_rolling(cues) -> list[Segment]:
    """Flatten cues to lines, collapsing the rolling repeats into one entry each."""
    out: list[Segment] = []
    for start, end, raw_lines in cues:
        for line in raw_lines:
            text = clean_line(line)
            if not text:
                continue
            if out and out[-1].text == text:
                # Same line re-displayed by the next cue: extend, don't duplicate.
                out[-1].end = max(out[-1].end, end)
                continue
            if out and text.startswith(out[-1].text) and len(out[-1].text) > 4:
                # Cue grew the same line word by word: keep the longest form.
                out[-1].text = text
                out[-1].end = max(out[-1].end, end)
                continue
            out.append(Segment(i=0, start=start, end=max(end, start), text=text))
    return out


def merge_segments(lines: list[Segment], max_seconds: float = 12.0, max_chars: int = 140) -> list[Segment]:
    """Group caption lines into sentence-ish blocks the model can reason about."""
    merged: list[Segment] = []
    for ln in lines:
        if not merged:
            merged.append(Segment(0, ln.start, ln.end, ln.text))
            continue
        cur = merged[-1]
        would_be = f"{cur.text} {ln.text}".strip()
        too_long = (ln.end - cur.start) > max_seconds or len(would_be) > max_chars
        closed = cur.text.endswith(SENTENCE_END)
        gap = ln.start - cur.end
        if too_long or closed or gap > 2.0:
            merged.append(Segment(0, ln.start, ln.end, ln.text))
        else:
            cur.text = would_be
            cur.end = max(cur.end, ln.end)
    for i, seg in enumerate(merged):
        seg.i = i
    return merged


def build(sub_path: str | Path, *, video_id="", title="", url="", lang="", duration=0.0) -> dict:
    """Both granularities: `lines` drive the burned-in subtitles, `segments` the model."""
    text = Path(sub_path).read_text(encoding="utf-8", errors="replace")
    lines = dedupe_rolling(parse_cues(text))
    for i, ln in enumerate(lines):
        ln.i = i
    segments = merge_segments([Segment(0, l.start, l.end, l.text) for l in lines])
    return {
        "video_id": video_id,
        "title": title,
        "url": url,
        "lang": lang,
        "duration": duration or (segments[-1].end if segments else 0.0),
        "source_subtitle": str(sub_path),
        "segments": [asdict(s) for s in segments],
        "lines": [asdict(l) for l in lines],
    }


def render_for_model(transcript: dict, max_chars: int = 240_000) -> str:
    """Index-tagged plain text. The model picks index ranges; we own the seconds."""
    from .util import hhmmss

    rows = []
    for seg in transcript["segments"]:
        rows.append(f"[{seg['i']}] {hhmmss(seg['start'])} {seg['text']}")
    body = "\n".join(rows)
    if len(body) > max_chars:  # never silently truncate without saying so
        raise ValueError(
            f"transcript is {len(body)} chars, over the {max_chars} limit. "
            "Split the video or raise --max-transcript-chars."
        )
    return body
