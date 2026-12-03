"""Recover QQ Show fashion SWFs from public Wayback captures; never run ActionScript."""
from __future__ import annotations

import argparse
import base64
import concurrent.futures
import hashlib
import json
import pathlib
import re
import struct
import time
import urllib.parse
import urllib.request
import zlib
from collections import Counter

PROJECT = pathlib.Path(__file__).resolve().parents[2]
ROOT = PROJECT.parent.parent / 'qq-show-fashion'
RESEARCH = PROJECT / 'ai-workspace/native-recovery/research'
MIXED = RESEARCH / "mixed"
MAX_BYTES = 24 * 1024 * 1024
HOSTS = {"qqshow2-item.qq.com", "flash2-item.qq.com"}


class ArchiveRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed = urllib.parse.urlsplit(newurl)
        if parsed.scheme != "https" or parsed.hostname != "web.archive.org" or parsed.port not in (None, 443) or parsed.username:
            raise ValueError("Refusing a redirect outside Wayback")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url):
    opener = urllib.request.build_opener(ArchiveRedirects())
    request = urllib.request.Request(url, headers={"User-Agent": "QQShowFashionArchive/0.1 (historical asset preservation)"})
    with opener.open(request, timeout=35) as response:
        data = response.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Response exceeds size limit")
    return data


def write_json(path, data):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def filename(url):
    parsed = urllib.parse.urlsplit(url)
    if parsed.hostname not in HOSTS or parsed.scheme not in ("http", "https") or parsed.port not in (None, 80, 443) or parsed.username or parsed.query:
        raise ValueError("Not an anonymous QQ Show asset URL")
    if not re.fullmatch(r"/[0-9A-Za-z/_.-]+", parsed.path) or ".." in parsed.path:
        raise ValueError("Unexpected asset path")
    name = parsed.path.strip("/").replace("/", "_")
    return name if name.endswith(".swf") else name + ".swf"


def identify(url):
    path = urllib.parse.urlsplit(url).path
    match = re.fullmatch(r"/\d+/(\d+)-(\d+)\.swf", path)
    if not match:
        match = re.fullmatch(r"/(\d+)/(\d+)/02/(?:index\.swf)?", path)
    return {"item_id": match[1], "variant_code": match[2]} if match else {}


def inspect_swf(data):
    if len(data) < 12 or data[:3] not in (b"CWS", b"FWS"):
        raise ValueError("Not a supported SWF (FWS/CWS)")
    declared = struct.unpack_from("<I", data, 4)[0]
    if declared > MAX_BYTES:
        raise ValueError("Inflated SWF exceeds size limit")
    if data[:3] == b"CWS":
        decoder = zlib.decompressobj()
        body = decoder.decompress(data[8:], MAX_BYTES + 1)
        if not decoder.eof or decoder.unconsumed_tail or len(body) > MAX_BYTES:
            raise ValueError("Truncated or oversized SWF zlib stream")
    else:
        body = data[8:]
    if len(body) + 8 != declared:
        raise ValueError("SWF declared length does not match content")
    nbits = body[0] >> 3
    bitpos = 5
    coordinates = []
    for _ in range(4):
        value = 0
        for _ in range(nbits):
            value = (value << 1) | ((body[bitpos // 8] >> (7 - bitpos % 8)) & 1)
            bitpos += 1
        if value & (1 << (nbits - 1)):
            value -= 1 << nbits
        coordinates.append(value)
    offset = (bitpos + 7) // 8
    rate, frames = struct.unpack_from("<HH", body, offset)
    tags = Counter()
    sprite_frames = []

    def scan(start, stop, depth=0):
        if depth > 64:
            raise ValueError("Excessive sprite nesting")
        pos = start
        ended = False
        while pos + 2 <= stop:
            value = struct.unpack_from("<H", body, pos)[0]
            pos += 2
            code, length = value >> 6, value & 63
            if length == 63:
                length = struct.unpack_from("<I", body, pos)[0]
                pos += 4
            if pos + length > stop:
                raise ValueError("Truncated SWF tag")
            tags[code] += 1
            if code == 39:
                if length < 4:
                    raise ValueError("Truncated sprite header")
                sprite_frames.append(struct.unpack_from("<H", body, pos + 2)[0])
                scan(pos + 4, pos + length, depth + 1)
            pos += length
            if code == 0:
                ended = True
                break
        if not ended:
            raise ValueError("SWF timeline has no End tag")

    scan(offset + 4, len(body))
    return {
        "version": data[3], "compression": data[:3].decode(), "uncompressed_bytes": declared,
        "stage_width": (coordinates[1] - coordinates[0]) / 20,
        "stage_height": (coordinates[3] - coordinates[2]) / 20,
        "fps": rate / 256, "frames": frames, "max_sprite_frames": max(sprite_frames, default=0),
        "shape_count": sum(tags[x] for x in (2, 22, 32, 83)),
        "bitmap_count": sum(tags[x] for x in (6, 20, 21, 35, 36, 90)),
        "sprite_count": tags[39], "action_blocks": sum(tags[x] for x in (12, 59, 82)),
        "tags": dict(sorted(tags.items())),
    }


def discover(host):
    query = urllib.parse.urlencode({"url": host + "/", "matchType": "prefix", "output": "json", "filter": "statuscode:200", "collapse": "urlkey", "fl": "timestamp,original,mimetype,digest,length", "limit": 10000})
    data = fetch("https://web.archive.org/cdx/search/cdx?" + query)
    index = json.loads(data)
    write_json(RESEARCH / ("fashion-cdx.json" if host == "qqshow2-item.qq.com" else "flash2-cdx.json"), index)
    print(f"{host}: {max(0, len(index) - 1)} captures", flush=True)


def candidates():
    rows = []
    for name in ("fashion-cdx.json", "flash2-cdx.json"):
        path = RESEARCH / name
        if path.exists():
            table = json.loads(path.read_text(encoding="utf-8"))
            if table:
                rows.extend(dict(zip(table[0], row)) for row in table[1:])
    grouped = {}
    for row in rows:
        if "shockwave-flash" not in row["mimetype"]:
            continue
        try:
            filename(row["original"])
        except ValueError:
            continue
        grouped.setdefault(row["digest"], []).append(row)
    return list(grouped.values())


def recover(group):
    row = group[0]
    result = {**identify(row["original"]), "source_url": row["original"], "capture": row["timestamp"], "cdx_digest": row["digest"], "captures": group}
    path = MIXED / "raw" / filename(row["original"])
    replay = "https://web.archive.org/web/" + row["timestamp"] + "id_/" + row["original"]
    result["replay_url"] = replay
    try:
        if path.exists():
            data = path.read_bytes()
        else:
            last_error = None
            for attempt in range(2):
                try:
                    data = fetch(replay)
                    break
                except Exception as error:
                    last_error = error
                    if attempt == 0:
                        time.sleep(1.5)
            else:
                raise last_error
        details = inspect_swf(data)
        digest = base64.b32encode(hashlib.sha1(data).digest()).decode().rstrip("=")
        if digest != row["digest"]:
            raise ValueError("Payload does not match the archived CDX SHA-1")
        if not path.exists():
            path.write_bytes(data)
        result.update({"status": "parsed", "file": path.relative_to(ROOT).as_posix(), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(), "swf": details})
        result["kind"] = "player" if result.get("item_id") == "1000000" else ("graphic" if details["shape_count"] or details["bitmap_count"] else "empty_or_script")
    except Exception as error:
        result.update({"status": "failed", "error": str(error)})
    return result


def download(workers):
    groups = candidates()
    # Recover real drawings first; then retain small placeholders and player metadata separately.
    groups.sort(key=lambda g: (identify(g[0]["original"]).get("item_id") == "1000000", -int(g[0]["length"])))
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as executor:
        futures = [executor.submit(recover, group) for group in groups]
        for future in concurrent.futures.as_completed(futures):
            result = future.result()
            results.append(result)
            write_json(MIXED / "manifest.json", {"source": "Internet Archive Wayback Machine", "items": sorted(results, key=lambda r: r.get("file", r["source_url"]))})
            print(f"{len(results)}/{len(groups)} {result['status']} {result.get('file', result.get('error', ''))}", flush=True)
    print(json.dumps({"status": dict(Counter(r["status"] for r in results)), "kind": dict(Counter(r.get("kind", "failed") for r in results))}), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("discover", "download"))
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()
    if not 1 <= args.workers <= 4:
        parser.error("Use 1 to 4 workers to keep archive traffic bounded")
    (RESEARCH).mkdir(exist_ok=True)
    (MIXED / "raw").mkdir(parents=True, exist_ok=True)
    if args.command == "discover":
        for host in sorted(HOSTS):
            try:
                discover(host)
            except Exception as error:
                print(f"{host}: {error}", flush=True)
    else:
        download(args.workers)


if __name__ == "__main__":
    main()
