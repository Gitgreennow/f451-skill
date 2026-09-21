"""Download the source video, its metadata and its subtitles with yt-dlp.

Only run this on video you own or are licensed to reuse — repurposing someone
else's upload into Reels is a copyright problem the pipeline cannot solve for you.
"""

from __future__ import annotations

import glob
import json
import os
from pathlib import Path

from .util import run, which, write_json

# Prefer a real 1080p mp4 so the 9:16 crop has pixels to spare; fall back down.
FORMAT = "bv*[height<=1080]+ba/b[height<=1080]/bv*+ba/b"


def video_id(url: str, yt_dlp: str | None = None) -> str:
    proc = run([which("yt-dlp", yt_dlp), "--no-playlist", "--print", "id", url], quiet=True)
    return proc.stdout.strip().splitlines()[-1]


def fetch(
    url: str,
    workdir: str | Path,
    *,
    sub_langs: str = "ko,ko-orig,en,en-orig",
    yt_dlp: str | None = None,
    cookies_from_browser: str | None = None,
    skip_download: bool = False,
) -> dict:
    """Populate <workdir> with source.mp4, info.json and subtitle files."""
    work = Path(workdir)
    work.mkdir(parents=True, exist_ok=True)

    cmd = [
        which("yt-dlp", yt_dlp), "--no-playlist",
        "-f", FORMAT, "--merge-output-format", "mp4",
        "-o", str(work / "source.%(ext)s"),
        "--write-info-json",
        "--write-subs", "--write-auto-subs",
        "--sub-langs", sub_langs,
        "--convert-subs", "vtt",
        "--no-progress",
    ]
    if cookies_from_browser:
        cmd += ["--cookies-from-browser", cookies_from_browser]
    if skip_download:
        cmd += ["--skip-download"]
    cmd.append(url)
    run(cmd)

    return index(work)


def index(workdir: str | Path) -> dict:
    """Describe what actually landed in the work dir (yt-dlp names files itself)."""
    work = Path(workdir)
    info_files = sorted(work.glob("source.info.json")) or sorted(work.glob("*.info.json"))
    info = json.loads(info_files[0].read_text(encoding="utf-8")) if info_files else {}

    videos = [p for p in work.glob("source.*") if p.suffix.lower() in {".mp4", ".mkv", ".webm"}]
    subs = sorted(work.glob("source*.vtt")) + sorted(work.glob("source*.srt"))

    state = {
        "workdir": str(work),
        "video": str(videos[0]) if videos else "",
        "subtitles": [str(p) for p in subs],
        "video_id": info.get("id", ""),
        "title": info.get("title", ""),
        "url": info.get("webpage_url", ""),
        "duration": float(info.get("duration") or 0.0),
        "channel": info.get("channel", ""),
    }
    write_json(work / "source.json", state)
    return state


def pick_subtitle(subs: list[str], prefer: list[str] | None = None) -> str:
    """Prefer a human-written track in the preferred language over auto-captions."""
    prefer = prefer or ["ko", "en"]
    if not subs:
        return ""

    def rank(path: str) -> tuple:
        name = Path(path).name
        lang = name.split(".")[-2] if name.count(".") >= 2 else ""
        base = lang.split("-")[0]
        lang_rank = prefer.index(base) if base in prefer else len(prefer)
        auto = 1 if "orig" in lang or "auto" in name else 0
        return (lang_rank, auto, len(name))

    return sorted(subs, key=rank)[0]


def transcribe_with_whisper(video: str | Path, out_vtt: str | Path, *, model: str = "small") -> str:
    """Fallback when a video has no captions at all. Needs `pip install faster-whisper`."""
    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:  # pragma: no cover - depends on optional install
        raise RuntimeError(
            "no subtitles found and faster-whisper is not installed. "
            "Run: pip install faster-whisper — or pass --subtitle <file>."
        ) from exc

    whisper = WhisperModel(model, device="auto", compute_type="int8")
    segments, info = whisper.transcribe(str(video), vad_filter=True)

    def stamp(t: float) -> str:
        h, rem = divmod(int(t), 3600)
        m, s = divmod(rem, 60)
        return f"{h:02d}:{m:02d}:{s:02d}.{int((t % 1) * 1000):03d}"

    lines = ["WEBVTT", ""]
    for seg in segments:
        lines += [f"{stamp(seg.start)} --> {stamp(seg.end)}", seg.text.strip(), ""]
    Path(out_vtt).write_text("\n".join(lines), encoding="utf-8")
    print(f"whisper: detected language={info.language}")
    return str(out_vtt)
