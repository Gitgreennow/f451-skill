# /reels — Turn a Long Video Into Vertical Reels

Hand it a YouTube URL. It downloads the video, reads the transcript, picks the
moments that stand on their own, and cuts each one into a 9:16 mp4 with
burned-in subtitles.

The interesting part is not the cutting — ffmpeg does that. It is **which 40
seconds out of 40 minutes**. That judgement is yours (the agent's), not a
heuristic's: the pipeline hands you an indexed transcript and takes back a list
of index ranges.

## Locale

Detect the user's language from their first message.
- Respond in the **same language the user writes in**.
- Technical terms appear in English with a native-language translation in parentheses.
  Example (Korean): `hook` → `hook (첫 2초에 시선을 잡는 문구)`
- Hooks, titles and subtitles are written in **the language spoken in the video**,
  not the language of the conversation.

## User-invocable
Run when the user types `/reels`.

## Arguments
- `/reels <youtube-url>` — full run: fetch → transcript → select → cut
- `/reels <url> --layout blur` — keep the whole 16:9 frame over a blurred background
- `/reels <url> --max-clips 3` — cap how many clips come out
- `/reels <url> --min-sec 30 --max-sec 60` — clip length window
- `/reels --workdir <dir> --resume` — re-select and re-cut without downloading again
- `/reels <url> --engine api` — let the script call Claude itself (needs `ANTHROPIC_API_KEY`)

## Before You Start

Ask once, and do not skip it: **is this the user's own video, or one they hold
the rights to reuse?** Cutting someone else's upload into Reels is a copyright
problem the pipeline cannot solve. If the answer is no, stop there.

Then check the tools:

```bash
command -v ffmpeg yt-dlp || echo "missing"
# ffmpeg:  apt-get install ffmpeg   |  brew install ffmpeg
# yt-dlp:  pip install -U yt-dlp
```

On Windows (PowerShell), `winget install Gyan.FFmpeg` then **open a new terminal**
so the PATH change takes effect; `pip install -U yt-dlp` for the other. Subtitles
default to Malgun Gothic there, since Windows has no fontconfig to ask.

`SCRIPTS=<this skill dir>/scripts` for every command below. Paths are relative to
the repository root, so run from there — or use the absolute path to `run.py`.

## Instructions

### Step 1: Fetch

```bash
python3 $SCRIPTS/run.py fetch "<url>"
```

Downloads to `reels-work/<video id>/`: `source.mp4`, `source.info.json`,
subtitle tracks, and `source.json` describing what landed.

If it reports `subtitles: 0`, the video has no captions. Tell the user, and offer
`transcript --whisper` (needs `pip install faster-whisper`, and it is slow) as
the alternative.

### Step 2: Transcript

```bash
python3 $SCRIPTS/run.py transcript --workdir reels-work/<id>
```

Writes `transcript.json` with two granularities: `lines` (caption-level, used for
subtitles) and `segments` (sentence-level, indexed, used for your selection).
YouTube's rolling auto-captions are de-duplicated here — a raw `.vtt` repeats
every line two or three times.

### Step 3: Select — this is your job

```bash
python3 $SCRIPTS/run.py select --workdir reels-work/<id>
```

In the default `agent` engine this writes `select_request.md` and exits with
code 3. **Read that file.** It contains the full indexed transcript and the
selection rules. Then write your answer to `clips_raw.json` in the same directory:

```json
{"clips": [
  {"start_index": 42, "end_index": 51,
   "title": "왜 캐시가 범인이 아니었나",
   "hook": "캐시 탓이 아니었다",
   "reason": "흔한 오해를 첫 문장에서 뒤집는다",
   "score": 9}
]}
```

Hold the bar the request file sets — hook, self-contained, payoff, clean edges.
Six strong clips beat fifteen mediocre ones. A video with two good moments
should return two; say so rather than padding the list.

Then run `select` again. It converts your indices to timestamps, snaps the
edges to segment boundaries, grows anything under `--min-sec` by whole
segments, drops overlaps (higher score wins) and writes `clips.json`.

Show the user the resulting table — timestamp, length, score, title — and let
them cut clips before encoding. Editing `clips.json` by hand is fine.

### Step 4: Cut

```bash
python3 $SCRIPTS/run.py cut --workdir reels-work/<id> --layout crop
```

Each clip becomes `reels/NN-<title>.mp4` at 1080×1920, plus `manifest.json`.

| `--layout` | What it does | Use for |
|---|---|---|
| `crop` (default) | fills the frame, cuts the sides | a centered speaker |
| `blur` | whole frame centered over a blurred copy | slides, demos, screen recordings |
| `fit` | letterboxed onto black | when nothing may be cropped |

Other flags: `--no-subtitles`, `--no-hook`, `--font "Pretendard"`, `--font-size`,
`--crf` (lower is better quality), `--preset` (`veryfast` for a quick look,
`slow` for the upload).

### Step 5: Report

Give the user the file list with timestamps and hooks, and say plainly what to
check before uploading:
- Does the crop keep the speaker in frame? (`--layout blur` if not)
- Do the subtitles sit above the platform UI? (`--font-size`, or edit the `.ass`)
- Does each clip start on a full sentence?

## Re-running

Every stage reads and writes plain JSON in the work directory, so a bad
selection costs one `select` + `cut` — never a re-download. To try a different
cut: delete `clips_raw.json`, run `select` again, choose differently.

## Running It Without an Agent

`--engine api` makes `select` call Claude itself (`claude-opus-5`, structured
output constrained to the clip schema, server-side refusal fallback enabled).
That path needs `pip install anthropic` and `ANTHROPIC_API_KEY`, and it exists
so the whole thing can run from cron. When an agent is already in the loop, the
default `agent` engine is better and free — you are the model.

## What This Does Not Do

- No face tracking. The crop is centered; a speaker standing off to one side
  needs `--layout blur`.
- No silence trimming or filler-word removal inside a clip.
- No upload. `manifest.json` is deliberately the last step.
