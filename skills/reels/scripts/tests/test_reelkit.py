"""Unit tests plus one real ffmpeg round trip.

Run: python3 skills/reels/scripts/tests/test_reelkit.py
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
import unittest.mock
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from reelkit import cut, select, subtitle, transcript  # noqa: E402
from reelkit.util import ass_time, hhmmss, slugify  # noqa: E402

# A YouTube auto-caption sample: rolling repeats plus inline karaoke tags.
ROLLING_VTT = """WEBVTT
Kind: captions
Language: ko

00:00:00.160 --> 00:00:02.669 align:start position:0%
안녕하세요<00:00:00.640><c> 여러분</c>

00:00:02.669 --> 00:00:02.679 align:start position:0%
안녕하세요 여러분

00:00:02.679 --> 00:00:05.000 align:start position:0%
안녕하세요 여러분
오늘은<00:00:03.200><c> 캐시에</c><00:00:03.900><c> 대해</c>

00:00:05.000 --> 00:00:05.010 align:start position:0%
오늘은 캐시에 대해

00:00:05.010 --> 00:00:08.400 align:start position:0%
오늘은 캐시에 대해
이야기해 보겠습니다.
"""

PLAIN_VTT = """WEBVTT

00:00:00.000 --> 00:00:03.000
First sentence here.

00:00:03.000 --> 00:00:06.000
Second sentence follows it.

00:00:20.000 --> 00:00:24.000
A much later thought after a long gap.
"""


class TestTranscript(unittest.TestCase):
    def test_rolling_captions_collapse(self):
        lines = transcript.dedupe_rolling(transcript.parse_cues(ROLLING_VTT))
        texts = [l.text for l in lines]
        self.assertEqual(texts, ["안녕하세요 여러분", "오늘은 캐시에 대해", "이야기해 보겠습니다."])

    def test_karaoke_tags_stripped(self):
        lines = transcript.dedupe_rolling(transcript.parse_cues(ROLLING_VTT))
        self.assertFalse(any("<" in l.text for l in lines))

    def test_repeated_line_extends_instead_of_duplicating(self):
        lines = transcript.dedupe_rolling(transcript.parse_cues(ROLLING_VTT))
        self.assertAlmostEqual(lines[0].start, 0.160, places=3)
        self.assertGreaterEqual(lines[0].end, 2.669)

    def test_srt_comma_timestamps_parse(self):
        srt = "1\n00:00:01,500 --> 00:00:04,000\nHello there.\n"
        cues = transcript.parse_cues(srt)
        self.assertEqual(len(cues), 1)
        self.assertAlmostEqual(cues[0][0], 1.5)
        self.assertAlmostEqual(cues[0][1], 4.0)

    def test_merge_breaks_on_sentence_end_and_long_gap(self):
        segs = transcript.merge_segments(transcript.dedupe_rolling(transcript.parse_cues(PLAIN_VTT)))
        self.assertEqual(len(segs), 3)
        self.assertEqual([s.i for s in segs], [0, 1, 2])
        self.assertAlmostEqual(segs[2].start, 20.0)

    def test_merge_respects_max_seconds(self):
        lines = [transcript.Segment(0, i * 2.0, i * 2.0 + 2.0, f"w{i}") for i in range(20)]
        segs = transcript.merge_segments(lines, max_seconds=6.0, max_chars=1000)
        self.assertTrue(all(s.end - s.start <= 6.0 + 1e-6 for s in segs))

    def test_build_keeps_both_granularities(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "s.ko.vtt"
            p.write_text(ROLLING_VTT, encoding="utf-8")
            data = transcript.build(p, video_id="abc", title="T")
            self.assertEqual(len(data["lines"]), 3)
            self.assertLessEqual(len(data["segments"]), len(data["lines"]))

    def test_render_refuses_to_truncate(self):
        data = {"segments": [{"i": 0, "start": 0, "end": 1, "text": "x" * 100}]}
        with self.assertRaises(ValueError):
            transcript.render_for_model(data, max_chars=10)

    def test_render_is_index_tagged(self):
        data = {"segments": [{"i": 0, "start": 65.0, "end": 70.0, "text": "hi"}]}
        self.assertEqual(transcript.render_for_model(data), "[0] 01:05 hi")


def make_transcript(n=30, step=5.0):
    segs = [{"i": i, "start": i * step, "end": i * step + step, "text": f"sentence {i}"}
            for i in range(n)]
    return {"video_id": "v", "title": "T", "duration": n * step, "segments": segs, "lines": segs}


class TestSelect(unittest.TestCase):
    def test_indices_map_to_segment_boundaries(self):
        tx = make_transcript()
        clips = select.normalize({"clips": [{"start_index": 2, "end_index": 6, "title": "a",
                                             "hook": "h", "reason": "r", "score": 9}]},
                                 tx, pad_start=0.0, pad_end=0.0)
        self.assertEqual(clips[0]["start"], 10.0)
        self.assertEqual(clips[0]["end"], 35.0)

    def test_short_pick_grows_by_whole_segments(self):
        tx = make_transcript()
        clips = select.normalize({"clips": [{"start_index": 0, "end_index": 0, "title": "a",
                                             "hook": "h", "reason": "r", "score": 5}]},
                                 tx, min_sec=20.0, pad_start=0.0, pad_end=0.0)
        self.assertGreaterEqual(clips[0]["duration"], 20.0)
        self.assertEqual(clips[0]["end"] % 5.0, 0.0)  # still on a segment edge

    def test_long_pick_is_capped(self):
        tx = make_transcript()
        clips = select.normalize({"clips": [{"start_index": 0, "end_index": 29, "title": "a",
                                             "hook": "h", "reason": "r", "score": 5}]},
                                 tx, max_sec=60.0)
        self.assertLessEqual(clips[0]["duration"], 60.0)

    def test_out_of_range_indices_are_clamped(self):
        tx = make_transcript(n=5)
        clips = select.normalize({"clips": [{"start_index": 99, "end_index": 400, "title": "a",
                                             "hook": "h", "reason": "r", "score": 5}]},
                                 tx, min_sec=1.0)
        self.assertTrue(clips)
        self.assertLessEqual(clips[0]["end"], tx["duration"])

    def test_reversed_indices_are_swapped(self):
        tx = make_transcript()
        clips = select.normalize({"clips": [{"start_index": 8, "end_index": 3, "title": "a",
                                             "hook": "h", "reason": "r", "score": 5}]},
                                 tx, min_sec=1.0, pad_start=0.0, pad_end=0.0)
        self.assertEqual(clips[0]["start"], 15.0)

    def test_overlapping_clips_keep_the_higher_score(self):
        tx = make_transcript()
        raw = {"clips": [
            {"start_index": 0, "end_index": 5, "title": "low", "hook": "", "reason": "", "score": 4},
            {"start_index": 3, "end_index": 8, "title": "high", "hook": "", "reason": "", "score": 9},
        ]}
        clips = select.normalize(raw, tx, min_sec=1.0)
        self.assertEqual([c["title"] for c in clips], ["high"])

    def test_back_to_back_clips_both_survive_padding(self):
        # pad_end on one and pad_start on the next made adjacent clips "overlap".
        tx = make_transcript()
        raw = {"clips": [
            {"start_index": 1, "end_index": 3, "title": "a", "hook": "", "reason": "", "score": 9},
            {"start_index": 4, "end_index": 5, "title": "b", "hook": "", "reason": "", "score": 9},
        ]}
        clips = select.normalize(raw, tx, min_sec=15.0, pad_start=0.25, pad_end=0.6)
        self.assertEqual([c["title"] for c in clips], ["a", "b"])

    def test_max_clips_and_chronological_numbering(self):
        tx = make_transcript(n=60)
        raw = {"clips": [{"start_index": i * 6, "end_index": i * 6 + 4, "title": f"c{i}",
                          "hook": "", "reason": "", "score": 10 - i} for i in range(8)]}
        clips = select.normalize(raw, tx, min_sec=1.0, max_clips=3)
        self.assertEqual(len(clips), 3)
        self.assertEqual([c["n"] for c in clips], [1, 2, 3])
        self.assertEqual(clips, sorted(clips, key=lambda c: c["start"]))

    def test_malformed_entries_are_skipped_not_fatal(self):
        tx = make_transcript()
        raw = {"clips": [{"title": "no indices"}, {"start_index": "x", "end_index": 2},
                         {"start_index": 1, "end_index": 4, "title": "ok", "hook": "",
                          "reason": "", "score": 7}]}
        clips = select.normalize(raw, tx, min_sec=1.0)
        self.assertEqual([c["title"] for c in clips], ["ok"])

    def test_prompt_contains_transcript_and_limits(self):
        prompt = select.build_prompt(make_transcript(n=3), min_sec=20, max_sec=75, max_clips=6)
        self.assertIn("[0] 00:00 sentence 0", prompt)
        self.assertIn("20-75 seconds", prompt)

    def test_agent_engine_writes_request_and_stops(self):
        with tempfile.TemporaryDirectory() as td:
            result = select.run(make_transcript(), td, engine="agent")
            self.assertIsNone(result)
            request = (Path(td) / "select_request.md")
            self.assertTrue(request.exists())
            # The file must name the same path the CLI tells the agent to write.
            self.assertIn("clips_raw.json", request.read_text(encoding="utf-8"))

    def test_agent_engine_consumes_written_answer(self):
        with tempfile.TemporaryDirectory() as td:
            (Path(td) / "clips_raw.json").write_text(json.dumps(
                {"clips": [{"start_index": 1, "end_index": 6, "title": "t", "hook": "h",
                            "reason": "r", "score": 8}]}), encoding="utf-8")
            clips = select.run(make_transcript(), td, engine="agent")
            self.assertEqual(len(clips), 1)
            self.assertIn("clips", json.loads((Path(td) / "clips.json").read_text()))


class TestSubtitle(unittest.TestCase):
    def test_cjk_wraps_shorter_than_latin(self):
        ko = subtitle.wrap("가나다라마바사아자차카타파하 가나다라마바사아자차카타파하")
        en = subtitle.wrap("alpha bravo charlie delta echo foxtrot golf hotel india juliet")
        self.assertTrue(all(len(r) <= 20 for r in ko))
        self.assertTrue(all(len(r) <= 32 for r in en))

    def test_space_less_run_is_hard_split(self):
        rows = subtitle.wrap("가" * 90)
        self.assertTrue(all(len(r) <= 26 for r in rows))

    def test_braces_escaped_so_libass_reads_them_as_text(self):
        self.assertEqual(subtitle.escape("{b}"), "\\{b\\}")

    def test_row_break_survives_escaping(self):
        # Escaping the joined string instead of each row printed a literal backslash.
        self.assertEqual(subtitle.join_rows(["첫 줄", "둘째 줄"]), "첫 줄\\N둘째 줄")
        self.assertEqual(subtitle.join_rows(["a\\b", "c"]), "a\\\\b\\Nc")

    def test_wrapped_subtitle_has_no_stray_backslash_before_the_break(self):
        tx = {"lines": [{"start": 0.0, "end": 4.0,
                         "text": "캐시를 지우면 문제가 사라지는 이유는 따로 있습니다"}]}
        clip = {"start": 0.0, "end": 4.0, "hook": ""}
        with tempfile.TemporaryDirectory() as td:
            body = subtitle.build_ass(tx, clip, Path(td) / "c.ass").read_text(encoding="utf-8")
        dialogue = [l for l in body.splitlines() if l.startswith("Dialogue:")][0]
        self.assertIn("\\N", dialogue)
        self.assertNotIn("\\\\N", dialogue)

    def test_lines_are_clamped_and_rebased(self):
        tx = {"lines": [{"start": 8.0, "end": 12.0, "text": "a"},
                        {"start": 12.0, "end": 30.0, "text": "b"},
                        {"start": 40.0, "end": 45.0, "text": "c"}]}
        got = subtitle.clip_lines(tx, 10.0, 25.0)
        self.assertEqual([g["text"] for g in got], ["a", "b"])
        self.assertAlmostEqual(got[0]["start"], 0.0)
        self.assertAlmostEqual(got[1]["end"], 15.0)

    def test_ass_file_has_styles_and_events(self):
        tx = make_transcript(n=10)
        clip = {"start": 5.0, "end": 25.0, "duration": 20.0, "hook": "이건 진짜다", "n": 1}
        with tempfile.TemporaryDirectory() as td:
            path = subtitle.build_ass(tx, clip, Path(td) / "c.ass")
            text = path.read_text(encoding="utf-8")
        self.assertIn("PlayResX: 1080", text)
        self.assertIn("Style: Sub,", text)
        self.assertIn("Dialogue: 0,0:00:00.00,0:00:02.50,Hook,", text)
        self.assertGreaterEqual(text.count("Dialogue:"), 4)

    def test_ass_timestamps_use_centiseconds(self):
        self.assertEqual(ass_time(3661.239), "1:01:01.24")
        self.assertEqual(ass_time(-5), "0:00:00.00")


class TestCut(unittest.TestCase):
    def test_filter_path_escaping(self):
        self.assertEqual(cut.escape_filter_path("/a b/c:d.ass"), "/a b/c\\:d.ass")

    def test_windows_path_becomes_forward_slashes(self):
        # ffmpeg consumes backslashes before libass sees the path.
        self.assertEqual(
            cut.escape_filter_path(r"C:\Users\ygram\work\01.ass"),
            "C\\:/Users/ygram/work/01.ass",
        )
        self.assertNotIn("\\\\", cut.escape_filter_path(r"C:\a\b.ass"))

    def test_crop_fills_the_vertical_frame(self):
        vf = cut.video_filter("crop")
        self.assertIn("force_original_aspect_ratio=increase", vf)
        self.assertIn("crop=1080:1920", vf)
        self.assertTrue(vf.endswith("format=yuv420p"))

    def test_blur_layout_keeps_the_whole_frame(self):
        vf = cut.video_filter("blur")
        self.assertIn("gblur", vf)
        self.assertIn("overlay=(W-w)/2:(H-h)/2", vf)

    def test_subtitles_append_an_ass_filter(self):
        self.assertIn("ass='/tmp/a.ass'", cut.video_filter("fit", ass_path="/tmp/a.ass"))

    def test_unknown_layout_is_rejected(self):
        with self.assertRaises(ValueError):
            cut.video_filter("tiktok")

    def test_ffmpeg_seeks_before_input(self):
        cmd = cut.ffmpeg_cmd("in.mp4", "out.mp4", 12.5, 30.0, "null")
        self.assertLess(cmd.index("-ss"), cmd.index("-i"))
        self.assertEqual(cmd[cmd.index("-t") + 1], "30.000")
        self.assertIn("+faststart", cmd)

    def test_missing_audio_stream_is_optional(self):
        self.assertIn("0:a:0?", cut.ffmpeg_cmd("i", "o", 0, 1, "null"))


@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "ffmpeg not installed")
class TestEndToEndCut(unittest.TestCase):
    """Cuts a synthetic 16:9 video and checks the real output, not the command string."""

    def test_produces_a_1080x1920_clip_with_burned_subtitles(self):
        with tempfile.TemporaryDirectory() as td:
            work = Path(td)
            source = work / "source.mp4"
            subprocess.run([
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-f", "lavfi", "-i", "testsrc=size=1280x720:rate=30:duration=40",
                "-f", "lavfi", "-i", "sine=frequency=440:duration=40",
                "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-shortest", str(source),
            ], check=True, capture_output=True)

            tx = {"video_id": "t", "title": "T", "duration": 40.0,
                  "segments": [], "lines": [
                      {"start": 10.0, "end": 14.0, "text": "첫 번째 자막입니다"},
                      {"start": 14.0, "end": 19.0, "text": "두 번째 자막이 이어집니다"}]}
            clip = {"n": 1, "start": 10.0, "end": 20.0, "duration": 10.0,
                    "title": "테스트 클립", "hook": "이게 핵심이다", "score": 9}

            manifest = cut.cut_all(source, tx, [clip], work / "reels",
                                   layout="crop", preset="ultrafast")
            out = Path(manifest["clips"][0]["file"])
            self.assertTrue(out.exists(), "no output file")

            probe = subprocess.run([
                "ffprobe", "-v", "error", "-select_streams", "v:0",
                "-show_entries", "stream=width,height", "-show_entries", "format=duration",
                "-of", "json", str(out)], capture_output=True, text=True, check=True)
            info = json.loads(probe.stdout)
            self.assertEqual(info["streams"][0]["width"], 1080)
            self.assertEqual(info["streams"][0]["height"], 1920)
            self.assertAlmostEqual(float(info["format"]["duration"]), 10.0, delta=0.5)
            self.assertTrue((work / "reels" / "manifest.json").exists())

    def test_blur_layout_also_encodes(self):
        with tempfile.TemporaryDirectory() as td:
            work = Path(td)
            source = work / "s.mp4"
            subprocess.run([
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-f", "lavfi", "-i", "testsrc=size=1280x720:rate=30:duration=8",
                "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", str(source),
            ], check=True, capture_output=True)
            tx = {"duration": 8.0, "segments": [], "lines": []}
            clip = {"n": 1, "start": 1.0, "end": 5.0, "duration": 4.0, "title": "blur", "hook": ""}
            manifest = cut.cut_all(source, tx, [clip], work / "out",
                                   layout="blur", preset="ultrafast")
            self.assertTrue(Path(manifest["clips"][0]["file"]).exists())


class TestFontFallback(unittest.TestCase):
    def test_explicit_font_wins(self):
        self.assertEqual(subtitle.resolve_font("Pretendard"), "Pretendard")

    def test_platform_default_when_fontconfig_is_absent(self):
        with unittest.mock.patch.object(subtitle.shutil, "which", return_value=None):
            with unittest.mock.patch.object(subtitle.sys, "platform", "win32"):
                self.assertEqual(subtitle.resolve_font(), "Malgun Gothic")
            with unittest.mock.patch.object(subtitle.sys, "platform", "darwin"):
                self.assertEqual(subtitle.resolve_font(), "Apple SD Gothic Neo")

    def test_resolved_font_reaches_the_ass_file(self):
        with tempfile.TemporaryDirectory() as td:
            body = subtitle.build_ass({"lines": []}, {"start": 0, "end": 5, "hook": ""},
                                      Path(td) / "c.ass", font="Malgun Gothic").read_text()
        self.assertIn("Style: Sub,Malgun Gothic,", body)


class TestUtil(unittest.TestCase):
    def test_hhmmss_drops_the_hour_when_zero(self):
        self.assertEqual(hhmmss(75), "01:15")
        self.assertEqual(hhmmss(3725), "1:02:05")

    def test_slugify_keeps_hangul_and_drops_punctuation(self):
        self.assertEqual(slugify("캐시: 진짜 이유!"), "캐시-진짜-이유")


if __name__ == "__main__":
    unittest.main(verbosity=2)
