"""토끼굴 시세: python3 quotes.py 005930.KS AAPL KRW=X → 한 줄에 'quote<탭>JSON'"""
import datetime
import json
import re
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

URL = "https://query1.finance.yahoo.com/v8/finance/chart/"


def quote(sym):
    page = URL + urllib.parse.quote(sym) + "?range=5d&interval=1d"
    req = urllib.request.Request(page, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=15) as r:
        res = json.load(r)["chart"]["result"][0]
    m = res["meta"]
    tz = datetime.timezone(datetime.timedelta(seconds=m.get("gmtoffset", 0)))
    at = datetime.datetime.fromtimestamp(m["regularMarketTime"], tz)
    day = lambda t: datetime.datetime.fromtimestamp(t, tz).date()
    closes = res["indicators"]["quote"][0].get("close") or []
    prev = [c for t, c in zip(res.get("timestamp") or [], closes) if c and day(t) < at.date()]
    return {
        "sym": sym, "price": m["regularMarketPrice"], "prev": round(prev[-1], 6) if prev else 0,
        "cur": m["currency"], "asOf": at.astimezone(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
        "src": "https://finance.yahoo.com/quote/" + urllib.parse.quote(sym),
    }


def safe(sym):
    try:
        return sym, quote(sym), None
    except Exception as e:
        return sym, None, e


syms = [s for s in dict.fromkeys(sys.argv[1:]) if re.fullmatch(r"[\w.=^-]{1,24}", s)]
bad = 0
with ThreadPoolExecutor(4) as pool:
    for sym, q, err in pool.map(safe, syms):
        if q:
            print("quote\t" + json.dumps(q, ensure_ascii=False))
        else:
            bad += 1
            print(f"{sym}: {type(err).__name__}", file=sys.stderr)
sys.exit(1 if bad or not syms else 0)
