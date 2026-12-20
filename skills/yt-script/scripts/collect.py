"""Collect YouTube captions for a video, playlist, or channel into text files.

Usage:
  python collect.py <url> [--out DIR] [--limit N] [--workers N]

Writes <out>/<name>_<hash>/transcripts/*.txt plus channel.json and manifest.json.
Re-running resumes: files already saved are skipped. Stops sending new requests
as soon as YouTube signals a block (bot check / 429). Requires: pip install yt-dlp
"""
import argparse
import concurrent.futures
import hashlib
import json
import re
import sys
import threading
import time
from pathlib import Path
from urllib.parse import parse_qs, urlparse

HOSTS = ('youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be')
VIDEO_ID = re.compile(r'[A-Za-z0-9_-]{11}')
BLOCK_MARKERS = ('bot', '429', 'too many requests', 'rate limit', 'sign in to confirm')


def save(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(path.suffix + '.tmp')
    temp.write_text(value, encoding='utf-8')
    for attempt in range(8):
        try:
            temp.replace(path)
            return
        except PermissionError:
            if attempt == 7:
                raise
            time.sleep(0.05 * (attempt + 1))


def safe_title(title):
    return re.sub(r'[<>:"/\\|?*\x00-\x1f]', '_', title).strip(' .')[:60] or 'video'


def classify(url):
    """Return (kind, canonical_url, id) for a video, playlist, or channel URL."""
    p = urlparse(url.strip())
    if p.scheme not in ('http', 'https') or p.hostname not in HOSTS:
        raise ValueError('YouTube URL이 아닙니다: ' + url)
    query = parse_qs(p.query)
    parts = [x for x in p.path.split('/') if x]
    if p.hostname == 'youtu.be' and parts and VIDEO_ID.fullmatch(parts[0]):
        vid = parts[0]
    elif parts[:1] == ['watch'] or not parts:
        vid = query.get('v', [''])[0]
    elif parts[0] in ('shorts', 'live', 'embed') and len(parts) > 1:
        vid = parts[1]
    else:
        vid = ''
    if VIDEO_ID.fullmatch(vid):
        return 'video', 'https://www.youtube.com/watch?v=' + vid, vid
    if parts[:1] == ['playlist']:
        pid = query.get('list', [''])[0]
        if re.fullmatch(r'[A-Za-z0-9_-]+', pid):
            return 'playlist', 'https://www.youtube.com/playlist?list=' + pid, pid
    if parts and parts[0].startswith('@') and len(parts[0]) > 1:
        base = parts[0]
    elif parts and parts[0] in ('channel', 'c', 'user') and len(parts) > 1:
        base = '/'.join(parts[:2])
    else:
        raise ValueError('영상, 재생목록, 채널 URL 중 하나를 넣어 주세요: ' + url)
    return 'channel', 'https://www.youtube.com/' + base, base


def parse_captions(data):
    lines = []
    for event in data.get('events', []):
        text = re.sub(r'\s+', ' ', ''.join(s.get('utf8', '') for s in event.get('segs', []))).strip()
        if text:
            s = int(event.get('tStartMs', 0) / 1000)
            lines.append(f'[{s // 3600:02}:{s // 60 % 60:02}:{s % 60:02}] {text}')
    return '\n'.join(lines)


def choose_track(info):
    """Prefer the original language over machine translations; then ko, en, others; manual over auto."""
    candidates = []
    for generated, group in ((False, info.get('subtitles') or {}), (True, info.get('automatic_captions') or {})):
        for lang, formats in group.items():
            if lang == 'live_chat':
                continue
            for fmt in formats:
                if fmt.get('ext') == 'json3' and fmt.get('url'):
                    translated = 'tlang=' in fmt['url']
                    base = lang.split('-')[0]
                    priority = 0 if base == 'ko' else 1 if base == 'en' else 2
                    candidates.append(((translated, priority, generated, lang), lang, generated, fmt['url']))
    if not candidates:
        return None
    _, lang, generated, url = min(candidates)
    return lang, generated, url


def list_videos(yt_dlp, kind, url, title_hint):
    if kind == 'video':
        return {title_hint: {'id': title_hint, 'title': title_hint}}, []
    options = {'quiet': True, 'no_warnings': True, 'extract_flat': 'in_playlist', 'skip_download': True,
               'socket_timeout': 30, 'retries': 2}
    targets = [url] if kind == 'playlist' else [url + '/' + t for t in ('videos', 'shorts', 'streams')]
    videos, errors = {}, []
    for target in targets:
        try:
            with yt_dlp.YoutubeDL(options) as ydl:
                listing = ydl.extract_info(target, download=False) or {}
            for item in listing.get('entries') or []:
                if item and VIDEO_ID.fullmatch(item.get('id') or ''):
                    videos.setdefault(item['id'], {'id': item['id'], 'title': item.get('title') or item['id']})
        except Exception as exc:
            errors.append({'target': target, 'error': str(exc)})
            log(f'목록 실패 (탭이 없거나 접근 오류): {target}')
    return videos, errors


def log(message):
    print(message, flush=True)


def main():
    ap = argparse.ArgumentParser(description='YouTube 자막 수집기')
    ap.add_argument('url')
    ap.add_argument('--out', default='yt-scripts')
    ap.add_argument('--limit', type=int, default=0, help='채널/재생목록에서 최신순 N개만 (0 = 전부)')
    ap.add_argument('--workers', type=int, default=2)
    args = ap.parse_args()
    try:
        import yt_dlp
    except ImportError:
        sys.exit('yt-dlp가 없습니다. 먼저 실행: python -m pip install yt-dlp')

    kind, url, ident = classify(args.url)
    name = {'video': 'video_', 'playlist': 'playlist_', 'channel': ''}[kind] + safe_title(ident.split('/')[-1])[:32]
    folder = Path(args.out) / f'{name}_{hashlib.sha256(url.encode()).hexdigest()[:8]}'
    folder.mkdir(parents=True, exist_ok=True)

    log(f'{kind} 목록 확인 중: {url}')
    videos, tab_errors = list_videos(yt_dlp, kind, url, ident)
    if not videos:
        save(folder / 'listing_errors.json', json.dumps(tab_errors, ensure_ascii=False, indent=2))
        sys.exit('영상 목록을 가져오지 못했습니다. URL과 네트워크를 확인하세요.')
    items = list(videos.values())
    if args.limit > 0:
        items = items[:args.limit]
    save(folder / 'channel.json', json.dumps({'url': url, 'kind': kind, 'videos': items, 'tab_errors': tab_errors},
                                             ensure_ascii=False, indent=2))
    log(f'{len(items)}개 영상 자막 수집 시작')

    existing = {}
    for file in (folder / 'transcripts').glob('*.txt'):
        m = re.search(r'\[([A-Za-z0-9_-]{11})\]\.txt$', file.name)
        if m:
            existing[m[1]] = file
    no_captions = set()
    if (folder / 'manifest.json').exists():
        previous = json.loads((folder / 'manifest.json').read_text(encoding='utf-8'))
        no_captions = {r['id'] for r in previous if r.get('status') == 'no_captions'}
    blocked = threading.Event()

    def one(item):
        vid = item['id']
        row = {**item, 'url': 'https://www.youtube.com/watch?v=' + vid}
        if vid in existing and existing[vid].stat().st_size:
            return {**row, 'status': 'saved', 'file': str(existing[vid].relative_to(folder))}
        if vid in no_captions:
            return {**row, 'status': 'no_captions'}
        if blocked.is_set():
            return {**row, 'status': 'not_attempted', 'reason': 'YouTube 접근 제한'}
        try:
            with yt_dlp.YoutubeDL({'quiet': True, 'no_warnings': True, 'skip_download': True,
                                   'socket_timeout': 30, 'retries': 2,
                                   'extractor_args': {'youtube': {'skip': ['hls', 'dash', 'translated_subs']}}}) as ydl:
                info = ydl.extract_info(row['url'], download=False)
                title = info.get('title') or item['title']
                row['title'] = title
                track = choose_track(info)
                if not track:
                    return {**row, 'status': 'no_captions'}
                lang, generated, caption_url = track
                with ydl.urlopen(caption_url) as response:
                    body = parse_captions(json.loads(response.read()))
            if not body:
                raise ValueError('자막 응답에 텍스트가 없습니다.')
            path = folder / 'transcripts' / f'{safe_title(title)} [{vid}].txt'
            meta = [f'제목: {title}', f'링크: {row["url"]}', f'채널: {info.get("channel") or ""}',
                    f'업로드: {info.get("upload_date") or ""}', f'조회수: {info.get("view_count") or ""}',
                    f'언어: {lang}', f'자막: {"자동 생성" if generated else "수동"}']
            save(path, '\n'.join(meta) + '\n\n' + body + '\n')
            return {**row, 'status': 'saved', 'file': str(path.relative_to(folder)), 'language': lang,
                    'generated': generated}
        except Exception as exc:
            message = str(exc)
            is_blocked = any(m in message.lower() for m in BLOCK_MARKERS)
            if is_blocked:
                blocked.set()
            return {**row, 'status': 'error', 'error': message, 'blocked': is_blocked}

    rows = []
    pending = iter(items)
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        active = {pool.submit(one, it) for it in [next(pending, None) for _ in range(max(1, args.workers))] if it}
        while active:
            done, active = concurrent.futures.wait(active, return_when=concurrent.futures.FIRST_COMPLETED)
            for future in done:
                row = future.result()
                rows.append(row)
                save(folder / 'manifest.json', json.dumps(rows, ensure_ascii=False, indent=2))
                log(f'[{len(rows)}/{len(items)}] {row["status"]}: {row["title"]}')
                nxt = None if blocked.is_set() else next(pending, None)
                if nxt:
                    active.add(pool.submit(one, nxt))
    rows.extend({**it, 'url': 'https://www.youtube.com/watch?v=' + it['id'], 'status': 'not_attempted',
                 'reason': 'YouTube 접근 제한'} for it in pending)
    save(folder / 'manifest.json', json.dumps(rows, ensure_ascii=False, indent=2))
    if blocked.is_set():
        log('YouTube 접근 제한 감지. 새 요청을 멈췄습니다. 잠시 뒤 같은 명령을 다시 실행하면 이어서 받습니다.')
    count = {s: sum(r['status'] == s for r in rows) for s in ('saved', 'no_captions', 'error', 'not_attempted')}
    log('RESULT ' + json.dumps({'folder': str(folder), **count}, ensure_ascii=False))


if __name__ == '__main__':
    main()
