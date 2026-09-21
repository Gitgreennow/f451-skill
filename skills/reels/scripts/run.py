#!/usr/bin/env python3
"""Entry point so the pipeline runs from anywhere: `python3 .../scripts/run.py --help`."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from reelkit.cli import main  # noqa: E402

if __name__ == "__main__":
    raise SystemExit(main())
