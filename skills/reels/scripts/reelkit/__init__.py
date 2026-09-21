"""reelkit — YouTube long-form video to vertical Reels pipeline.

Stages: fetch -> transcript -> select -> cut
Each stage reads and writes plain JSON in a work directory, so any stage can be
run, inspected and re-run on its own — by a human or by an agent.
"""

__version__ = "0.1.0"
