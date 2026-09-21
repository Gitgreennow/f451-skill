"""Cut each selected span into a 9:16 vertical mp4 with burned-in subtitles."""

from __future__ import annotations

from pathlib import Path

from .subtitle import build_ass
from .util import run, slugify, which, write_json

WIDTH, HEIGHT = 1080, 1920


def escape_filter_path(path: str | Path) -> str:
    r"""Make a path safe inside a filtergraph.

    `:` separates filter options and `'` quotes them, so both are escaped. Windows
    separators are converted to `/` rather than escaped: ffmpeg's own parser eats
    backslashes before libass sees them, so `C:\a\b.ass` has to become `C\:/a/b.ass`.
    """
    return str(path).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")


def video_filter(layout: str = "crop", *, ass_path: str | Path | None = None,
                 width: int = WIDTH, height: int = HEIGHT) -> str:
    """Build the 16:9 -> 9:16 filtergraph for one of three framing styles."""
    if layout == "crop":
        # Fill the frame and cut the sides. Best for a centered speaker.
        base = (
            f"scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,"
            f"crop={width}:{height}"
        )
    elif layout == "blur":
        # Keep the whole frame, fill the bars with a blurred copy. Best for slides/demos.
        base = (
            f"split=2[bg][fg];"
            f"[bg]scale={width}:{height}:force_original_aspect_ratio=increase,"
            f"crop={width}:{height},gblur=sigma=32,eq=brightness=-0.12[bgb];"
            f"[fg]scale={width}:-2:flags=lanczos[fgs];"
            f"[bgb][fgs]overlay=(W-w)/2:(H-h)/2"
        )
    elif layout == "fit":
        base = (
            f"scale={width}:{height}:force_original_aspect_ratio=decrease:flags=lanczos,"
            f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:black"
        )
    else:
        raise ValueError(f"unknown layout {layout!r}; use crop, blur or fit")

    if ass_path:
        base += f",ass='{escape_filter_path(ass_path)}'"
    return f"{base},format=yuv420p"


def ffmpeg_cmd(source, out, start, duration, vf, *, ffmpeg="ffmpeg", crf=20, preset="medium", fps=30):
    """`-ss` before `-i` seeks fast; ffmpeg still decodes to the exact frame."""
    return [
        ffmpeg, "-y", "-hide_banner", "-loglevel", "error",
        "-ss", f"{start:.3f}", "-i", str(source), "-t", f"{duration:.3f}",
        "-map", "0:v:0", "-map", "0:a:0?",
        "-vf", vf,
        "-c:v", "libx264", "-preset", preset, "-crf", str(crf),
        "-profile:v", "high", "-level", "4.1", "-r", str(fps),
        "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        str(out),
    ]


def cut_all(
    source: str | Path,
    transcript: dict,
    clips: list[dict],
    outdir: str | Path,
    *,
    layout: str = "crop",
    subtitles: bool = True,
    hook: bool = True,
    font: str | None = None,
    font_size: int = 62,
    crf: int = 20,
    preset: str = "medium",
    ffmpeg: str | None = None,
) -> dict:
    out = Path(outdir)
    (out / "ass").mkdir(parents=True, exist_ok=True)
    binary = which("ffmpeg", ffmpeg)
    made = []

    for clip in clips:
        stem = f"{clip['n']:02d}-{slugify(clip.get('title') or 'clip')}"
        ass_path = None
        if subtitles:
            ass_path = build_ass(
                transcript, clip, out / "ass" / f"{stem}.ass",
                font=font, size=font_size, hook=hook,
            )
        target = out / f"{stem}.mp4"
        run(ffmpeg_cmd(
            source, target, clip["start"], clip["duration"],
            video_filter(layout, ass_path=ass_path),
            ffmpeg=binary, crf=crf, preset=preset,
        ))
        made.append({**clip, "file": str(target), "subtitle_file": str(ass_path) if ass_path else ""})

    manifest = {
        "video_id": transcript.get("video_id", ""),
        "title": transcript.get("title", ""),
        "url": transcript.get("url", ""),
        "layout": layout,
        "size": f"{WIDTH}x{HEIGHT}",
        "clips": made,
    }
    write_json(out / "manifest.json", manifest)
    return manifest
