"""Command line entry point: `python run.py <stage> ...`.

Every stage is separately runnable and re-runnable against the same work
directory, so a bad clip selection costs one `select`+`cut`, not a re-download.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from . import cut as cut_mod
from . import fetch as fetch_mod
from . import select as select_mod
from . import transcript as tx_mod
from .util import ToolMissing, hhmmss, probe_duration, read_json, write_json


def require_workdir(args) -> Path:
    if not getattr(args, "workdir", None):
        raise ValueError("--workdir is required for this stage (fetch prints the one it created)")
    return Path(args.workdir)


def cmd_fetch(args) -> int:
    """Also fixes args.workdir, so `all` chains into the later stages."""
    if not getattr(args, "workdir", None):
        args.workdir = str(Path(args.root) / fetch_mod.video_id(args.url, args.yt_dlp))
    work = Path(args.workdir)
    state = fetch_mod.fetch(
        args.url, work,
        sub_langs=args.sub_langs,
        yt_dlp=args.yt_dlp,
        cookies_from_browser=args.cookies_from_browser,
    )
    print(f"\n{state['title']}\n  video: {state['video'] or '(none)'}"
          f"\n  subtitles: {len(state['subtitles'])}\n  workdir: {work}")
    return 0


def cmd_transcript(args) -> int:
    work = require_workdir(args)
    state = read_json(work / "source.json")
    sub = args.subtitle or fetch_mod.pick_subtitle(state["subtitles"], args.prefer_langs.split(","))
    if not sub:
        if not args.whisper:
            print("no subtitle track found. Re-run with --whisper, or pass --subtitle <file>.",
                  file=sys.stderr)
            return 2
        sub = fetch_mod.transcribe_with_whisper(state["video"], work / "source.whisper.vtt",
                                                model=args.whisper_model)

    duration = state.get("duration") or (probe_duration(state["video"]) if state.get("video") else 0.0)
    data = tx_mod.build(
        sub,
        video_id=state.get("video_id", ""), title=state.get("title", ""),
        url=state.get("url", ""), lang=Path(sub).suffixes[0].lstrip("."), duration=duration,
    )
    write_json(work / "transcript.json", data)
    print(f"transcript: {len(data['lines'])} caption lines -> {len(data['segments'])} segments, "
          f"{hhmmss(data['duration'])}")
    return 0


def cmd_select(args) -> int:
    work = require_workdir(args)
    data = read_json(work / "transcript.json")
    clips = select_mod.run(
        data, work,
        engine=args.engine, min_sec=args.min_sec, max_sec=args.max_sec,
        max_clips=args.max_clips, model=args.model,
    )
    if clips is None:
        return 3  # agent engine: waiting on the caller to write clips_raw.json
    for c in clips:
        print(f"  {c['n']:>2}. [{hhmmss(c['start'])}-{hhmmss(c['end'])}] "
              f"{int(c['duration']):>3}s  score {c['score']}  {c['title']}")
    return 0


def cmd_cut(args) -> int:
    work = require_workdir(args)
    state = read_json(work / "source.json")
    data = read_json(work / "transcript.json")
    clips = read_json(work / "clips.json")["clips"]
    if not clips:
        print("clips.json has no clips.", file=sys.stderr)
        return 2
    manifest = cut_mod.cut_all(
        state["video"], data, clips, Path(args.outdir) if args.outdir else work / "reels",
        layout=args.layout, subtitles=not args.no_subtitles, hook=not args.no_hook,
        font=args.font, font_size=args.font_size, crf=args.crf, preset=args.preset,
    )
    print(f"\n{len(manifest['clips'])} reels ready:")
    for c in manifest["clips"]:
        print(f"  {c['file']}")
    return 0


def cmd_all(args) -> int:
    rc = cmd_fetch(args)
    if rc:
        return rc
    for step in (cmd_transcript, cmd_select, cmd_cut):
        rc = step(args)
        if rc:
            return rc
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="reels", description="YouTube long-form -> vertical Reels")
    p.add_argument("--root", default="reels-work", help="parent dir for per-video work dirs")
    p.add_argument("--workdir", help="explicit work dir (default: <root>/<video id>)")
    sub = p.add_subparsers(dest="cmd", required=True)

    def add_common_args(sp):
        # Also accepted after the subcommand, which is where people reach for it.
        # SUPPRESS keeps an omitted flag from clobbering the value parsed above.
        sp.add_argument("--root", default=argparse.SUPPRESS)
        sp.add_argument("--workdir", default=argparse.SUPPRESS)

    def add_fetch_args(sp):
        sp.add_argument("url")
        sp.add_argument("--sub-langs", default="ko,ko-orig,en,en-orig")
        sp.add_argument("--yt-dlp", help="path to the yt-dlp binary")
        sp.add_argument("--cookies-from-browser", help="e.g. chrome — for age/member-gated video")

    def add_transcript_args(sp):
        sp.add_argument("--subtitle", help="use this subtitle file instead of the downloaded one")
        sp.add_argument("--prefer-langs", default="ko,en")
        sp.add_argument("--whisper", action="store_true", help="transcribe when no captions exist")
        sp.add_argument("--whisper-model", default="small")

    def add_select_args(sp):
        sp.add_argument("--engine", choices=["agent", "api"], default="agent")
        sp.add_argument("--model", default=select_mod.MODEL)
        sp.add_argument("--min-sec", type=float, default=20.0)
        sp.add_argument("--max-sec", type=float, default=75.0)
        sp.add_argument("--max-clips", type=int, default=6)

    def add_cut_args(sp):
        sp.add_argument("--layout", choices=["crop", "blur", "fit"], default="crop")
        sp.add_argument("--no-subtitles", action="store_true")
        sp.add_argument("--no-hook", action="store_true")
        sp.add_argument("--font", help="subtitle font family (default: first installed CJK font)")
        sp.add_argument("--font-size", type=int, default=62)
        sp.add_argument("--crf", type=int, default=20)
        sp.add_argument("--preset", default="medium")
        sp.add_argument("--outdir", help="where the mp4s land (default: <workdir>/reels)")

    specs = [
        ("fetch", "download video + subtitles", [add_fetch_args], cmd_fetch),
        ("transcript", "subtitles -> transcript.json", [add_transcript_args], cmd_transcript),
        ("select", "transcript.json -> clips.json", [add_select_args], cmd_select),
        ("cut", "clips.json -> vertical mp4s", [add_cut_args], cmd_cut),
        ("all", "run every stage end to end",
         [add_fetch_args, add_transcript_args, add_select_args, add_cut_args], cmd_all),
    ]
    for name, help_text, adders, func in specs:
        sp = sub.add_parser(name, help=help_text)
        add_common_args(sp)
        for add in adders:
            add(sp)
        sp.set_defaults(func=func)
    return p


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    try:
        return args.func(args)
    except ToolMissing as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 127
    except (RuntimeError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
