"""Recover fashion shop thumbnails using item IDs present in the saved CDX index."""
import concurrent.futures
import hashlib
import json
import re
import urllib.request

from PIL import Image

from collect import PROJECT, RESEARCH, ROOT, MAX_BYTES, write_json
from fashion import CDNRedirects, FASHION


def main():
    table = json.loads((RESEARCH / "fashion-cdx.json").read_text(encoding="utf-8"))
    ids = {}
    for values in table[1:]:
        row = dict(zip(table[0], values))
        if row["mimetype"] != "image/gif":
            continue
        match = re.search(r"(?:/(1\d{6})/|/\d+/(1\d{6})-0\.gif)", row["original"])
        if match:
            ids.setdefault(match[1] or match[2], []).append(row)
    target = FASHION / "thumbnails"
    target.mkdir(parents=True, exist_ok=True)

    def recover(item):
        path = target / f"{item}.gif"
        url = f"https://qqshow2-item.qq.com/{int(item) % 10}/{item}-0.gif"
        record = {"item_id": item, "source_url": url, "captures": ids[item]}
        try:
            if not path.exists():
                with urllib.request.build_opener(CDNRedirects()).open(url, timeout=12) as response:
                    data = response.read(MAX_BYTES + 1)
                if len(data) > MAX_BYTES or data[:3] != b"GIF":
                    raise ValueError("Invalid GIF response")
                path.write_bytes(data)
            with Image.open(path) as image:
                width, height = image.size
                image.verify()
            return {**record, "status": "parsed", "file": path.relative_to(ROOT).as_posix(), "width": width, "height": height, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
        except Exception as error:
            return {**record, "status": "failed", "error": str(error)}

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        records = list(executor.map(recover, sorted(ids)))
    write_json(FASHION / "thumbnails.json", records)
    print(f"Decoded {sum(r['status'] == 'parsed' for r in records)}/{len(records)} thumbnails")


if __name__ == "__main__":
    main()
