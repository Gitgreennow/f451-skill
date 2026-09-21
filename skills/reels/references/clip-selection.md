# What Makes a Clip Work

Reference for the selection step. The bar, and the failure modes that get past
a first read.

## The four tests

A clip ships only if it passes all four.

**1. Hook.** The first sentence has to work for someone who knows nothing about
the video and is half a second from scrolling past. What works: a number, a
named mistake, a contradiction of something the viewer believes, a question they
already have. What does not: "so anyway", "the next thing is", "as I mentioned".

**2. Self-contained.** Read only the clip's text. Every "this", "that", "the
problem" must have an antecedent inside the clip. If the meaning depends on a
diagram from six minutes earlier, it fails here no matter how good the line is.

**3. Payoff.** A point is *made*, not started. A clip that raises a question and
ends before answering it is a trailer for a video the viewer will not go watch.

**4. Clean edges.** Starts at the beginning of a thought and ends at the end of
one. The index-range mechanism enforces this — segment boundaries are sentence
boundaries — which is exactly why selection is by index and not by seconds.

## Always cut

Intros and channel branding. Sponsor reads. "Like and subscribe". Sign-offs.
Tangents, however charming. Anything whose meaning lives on screen and not in
the words — "as you can see here" with no description of what is there.

## Failure modes

**The quotable line with no clip around it.** One great sentence, then two
minutes of setup. The line is the hook, not the clip; if nothing near it
resolves, drop it.

**The clip that is really the whole video.** If you find yourself extending to
90 seconds to make it make sense, it was never a clip.

**Six clips that are one clip.** Consecutive picks from one stretch of the video
are usually one argument sliced up. Take the strongest and move on — the
overlap filter catches literal overlap, not this.

**Padding to hit a number.** `--max-clips` is a ceiling, not a quota. Returning
two clips and saying why is a better answer than six with four weak ones.

## Scoring

The `score` field decides which clip survives an overlap, so it has to mean
something.

| Score | Meaning |
|---|---|
| 9-10 | Would post this alone. Hook lands cold, resolves fully. |
| 7-8 | Solid. Maybe a soft first line, but the payoff carries it. |
| 5-6 | Works only for people who already follow the topic. |
| 1-4 | Do not return it. |

## Hooks

The `hook` becomes yellow text on screen for the first 2.5 seconds, so under 40
characters, in the language spoken in the video. It should contradict, promise,
or name a specific thing.

Weak → strong:

- "캐시에 대해 이야기합니다" → "캐시 탓이 아니었다"
- "Let's talk about indexes" → "The index made it 10x slower"
- "성능 개선 방법" → "한 줄 고치고 40배"
