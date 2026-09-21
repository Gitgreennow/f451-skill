"""Build a per-clip ASS subtitle file, rebased to the clip's own timeline.

Burned-in captions are what make a Reel watchable on mute, so the styling is
opinionated: heavy weight, thick outline, lifted off the bottom edge where the
platform UI (caption, share row, progress bar) covers the frame.
"""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

from .util import ass_time

# Fallbacks in preference order; the first one fontconfig can actually resolve wins.
FONT_CANDIDATES = [
    "Pretendard", "Noto Sans KR", "NanumGothic", "Apple SD Gothic Neo",
    "Malgun Gothic", "WenQuanYi Zen Hei", "Noto Sans CJK KR", "DejaVu Sans",
]

# Without fontconfig there is no way to ask what is installed, so fall back to the
# Hangul-capable font the platform ships with. Guessing "Pretendard" on a stock
# Windows box renders every subtitle in a substituted font.
PLATFORM_DEFAULT = {"win32": "Malgun Gothic", "darwin": "Apple SD Gothic Neo"}

HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{font},{size},&H00FFFFFF,&H000000FF,&H00101010,&H90000000,-1,0,0,0,100,100,0,0,1,{outline},{shadow},2,{margin_x},{margin_x},{margin_v},1
Style: Hook,{font},{hook_size},&H0000F0FF,&H000000FF,&H00101010,&H90000000,-1,0,0,0,100,100,0,0,1,{outline},{shadow},8,{margin_x},{margin_x},{hook_margin},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def resolve_font(preferred: str | None = None) -> str:
    """Pick a font libass can actually load, so Hangul doesn't render as boxes."""
    if preferred:
        return preferred
    fc_match = shutil.which("fc-match")
    if not fc_match:
        return PLATFORM_DEFAULT.get(sys.platform, FONT_CANDIDATES[0])
    candidates = FONT_CANDIDATES
    for name in candidates:
        proc = subprocess.run(
            [fc_match, "-f", "%{family[0]}", name], capture_output=True, text=True
        )
        got = (proc.stdout or "").strip()
        # fc-match always answers; only trust it when it echoes the family asked for.
        if got and got.lower() == name.lower():
            return name
    return candidates[0]


def _cjk_ratio(text: str) -> float:
    if not text:
        return 0.0
    cjk = sum(1 for ch in text if "ᄀ" <= ch <= "ᇿ" or "぀" <= ch <= "鿿" or "가" <= ch <= "힯")
    return cjk / len(text)


def wrap(text: str) -> list[str]:
    """Wrap into display rows; CJK fits fewer characters per row at the same size."""
    limit = 16 if _cjk_ratio(text) > 0.3 else 30
    words = text.split()
    rows: list[str] = []
    cur = ""
    for word in words:
        if not cur:
            cur = word
        elif len(cur) + 1 + len(word) <= limit:
            cur = f"{cur} {word}"
        else:
            rows.append(cur)
            cur = word
    if cur:
        rows.append(cur)

    if not rows:
        return []
    # A single space-less run (CJK, URLs) can still overflow — hard-split it.
    split: list[str] = []
    for row in rows:
        while len(row) > limit * 1.6:
            split.append(row[: int(limit)])
            row = row[int(limit):]
        split.append(row)
    return split


def escape(text: str) -> str:
    """Neutralize the three characters libass reads as markup."""
    return text.replace("\\", "\\\\").replace("{", "\\{").replace("}", "\\}")


def join_rows(rows: list[str]) -> str:
    r"""Escape each row first — escaping after the join would turn \N into a literal."""
    return "\\N".join(escape(r) for r in rows)


def clip_lines(transcript: dict, start: float, end: float) -> list[dict]:
    """Caption lines overlapping the clip, clamped and rebased to start at 0."""
    source = transcript.get("lines") or transcript.get("segments", [])
    out = []
    for ln in source:
        if ln["end"] <= start or ln["start"] >= end:
            continue
        out.append({
            "start": max(0.0, ln["start"] - start),
            "end": min(end, ln["end"]) - start,
            "text": ln["text"],
        })
    return out


def build_ass(
    transcript: dict,
    clip: dict,
    out_path: str | Path,
    *,
    width: int = 1080,
    height: int = 1920,
    font: str | None = None,
    size: int = 62,
    hook: bool = True,
    hook_seconds: float = 2.5,
) -> Path:
    scale = height / 1920
    events = []

    if hook and clip.get("hook"):
        rows = wrap(clip["hook"])
        events.append(
            f"Dialogue: 0,{ass_time(0)},{ass_time(hook_seconds)},Hook,,0,0,0,,"
            + join_rows(rows)
        )

    for ln in clip_lines(transcript, clip["start"], clip["end"]):
        rows = wrap(ln["text"])
        if not rows:
            continue
        # More than two rows: split the line's own span into equal cards.
        cards = [rows[i:i + 2] for i in range(0, len(rows), 2)]
        span = max(0.2, ln["end"] - ln["start"]) / len(cards)
        for k, card in enumerate(cards):
            s = ln["start"] + k * span
            events.append(
                f"Dialogue: 0,{ass_time(s)},{ass_time(s + span)},Sub,,0,0,0,,"
                + join_rows(card)
            )

    header = HEADER.format(
        width=width,
        height=height,
        font=resolve_font(font),
        size=int(size * scale),
        hook_size=int(size * 1.15 * scale),
        outline=round(4 * scale, 1),
        shadow=round(1.5 * scale, 1),
        margin_x=int(70 * scale),
        margin_v=int(360 * scale),
        hook_margin=int(300 * scale),
    )
    path = Path(out_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    return path
