"""Shared helpers: external binaries, time formatting, JSON io."""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path


class ToolMissing(RuntimeError):
    """A required external binary is not on PATH."""


INSTALL_HINT = {
    "ffmpeg": "apt-get install ffmpeg  (or: brew install ffmpeg)",
    "ffprobe": "apt-get install ffmpeg  (or: brew install ffmpeg)",
    "yt-dlp": "pip install -U yt-dlp",
}


def which(name: str, override: str | None = None) -> str:
    """Resolve an external binary, raising a message the user can act on."""
    cand = override or os.environ.get(name.upper().replace("-", "_")) or name
    path = shutil.which(cand)
    if not path:
        hint = INSTALL_HINT.get(name, "")
        raise ToolMissing(f"'{cand}' not found on PATH." + (f" Install: {hint}" if hint else ""))
    return path


def run(cmd: list[str], *, quiet: bool = False, check: bool = True) -> subprocess.CompletedProcess:
    """Run a command, surfacing stderr on failure instead of a bare exit code."""
    if not quiet:
        print("$ " + " ".join(_q(c) for c in cmd), file=sys.stderr)
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if check and proc.returncode != 0:
        tail = "\n".join((proc.stderr or "").strip().splitlines()[-25:])
        raise RuntimeError(f"command failed ({proc.returncode}): {cmd[0]}\n{tail}")
    return proc


def _q(s: str) -> str:
    return f'"{s}"' if " " in s else s


def hhmmss(seconds: float) -> str:
    """0.0 -> '00:00', 3725.0 -> '1:02:05'. For transcripts a human/model reads."""
    seconds = max(0, int(seconds))
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def ass_time(seconds: float) -> str:
    """ASS wants H:MM:SS.cc with exactly two centisecond digits."""
    seconds = max(0.0, seconds)
    cs = int(round(seconds * 100))
    h, rem = divmod(cs, 360000)
    m, rem = divmod(rem, 6000)
    s, cs = divmod(rem, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def slugify(text: str, limit: int = 40) -> str:
    """Filename-safe stem; keeps Hangul and CJK, which os filenames handle fine."""
    keep = []
    for ch in text.strip():
        if ch.isalnum():
            keep.append(ch)
        elif ch in " -_":
            keep.append("-")
    out = "".join(keep).strip("-")
    while "--" in out:
        out = out.replace("--", "-")
    return out[:limit] or "clip"


def read_json(path: str | Path) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def write_json(path: str | Path, data) -> Path:
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return p


def probe_duration(video: str | Path, ffprobe: str | None = None) -> float:
    proc = run(
        [
            which("ffprobe", ffprobe), "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(video),
        ],
        quiet=True,
    )
    return float(proc.stdout.strip())
