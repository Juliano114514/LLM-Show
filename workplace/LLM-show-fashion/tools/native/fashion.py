"""Recover known fashion item IDs and export their artwork locally with FFDec."""
from __future__ import annotations

import argparse
import concurrent.futures
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter

from collect import PROJECT, RESEARCH, ROOT, MAX_BYTES, inspect_swf, write_json

FASHION = ROOT / "fashion"


class CDNRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        url = urllib.parse.urlsplit(newurl)
        if url.scheme != "https" or url.hostname != "qqshow2-item.qq.com" or url.port not in (None, 443) or url.username:
            raise ValueError("Redirect outside the QQ Show asset CDN")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def targets():
    catalogue = json.loads((ROOT / "catalogue.json").read_text(encoding="utf-8"))
    jobs = []
    model = (RESEARCH / "avatar-model.js").read_bytes().decode("gb18030")
    for sex in ("F", "M"):
        match = re.search(r'_arrDefShow\["' + sex + r'_1_0"\]\s*=\s*(\[.*?\]);', model)
        if not match:
            raise ValueError("Missing official fashion base configuration")
        for layer, item in json.loads(match[1]):
            jobs.append({"item_id": str(item), "variant_code": str(layer), "category": "ai-workspace/resources/base", "sex": sex})
    for category, definition in catalogue.items():
        if not isinstance(definition, dict):
            continue
        for item in definition["items"]:
            for layer in definition["layers"]:
                if not isinstance(item, int) or not 1000000 < item < 2000000 or not isinstance(layer, int) or not 1 <= layer <= 1000:
                    raise ValueError("Invalid bounded catalogue entry")
                jobs.append({"item_id": str(item), "variant_code": str(layer), "category": category})
    return jobs


def recover(job):
    item, layer = int(job["item_id"]), int(job["variant_code"])
    url = f"https://qqshow2-item.qq.com/{item % 10}/{item}-{layer}.swf"
    path = FASHION / "raw" / f"{item}-{layer}.swf"
    record = {**job, "source_url": url}
    try:
        if path.exists():
            data = path.read_bytes()
        else:
            request = urllib.request.Request(url, headers={"User-Agent": "QQShowFashionArchive/0.1 (historical asset preservation)"})
            with urllib.request.build_opener(CDNRedirects()).open(request, timeout=12) as response:
                data = response.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise ValueError("Asset too large")
        details = inspect_swf(data)
        if not (details["shape_count"] or details["bitmap_count"]):
            return {**record, "status": "empty"}
        if not path.exists():
            path.write_bytes(data)
        return {**record, "status": "parsed", "file": path.relative_to(ROOT).as_posix(), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(), "swf": details}
    except urllib.error.HTTPError as error:
        return {**record, "status": "unavailable", "http_status": error.code}
    except Exception as error:
        return {**record, "status": "failed", "error": str(error)}


def collect():
    jobs = targets()
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        for index, result in enumerate(executor.map(recover, jobs), 1):
            results.append(result)
            if index % 50 == 0 or index == len(jobs):
                print(f"{index}/{len(jobs)} {dict(Counter(x['status'] for x in results))}", flush=True)
                write_json(FASHION / "recovery-log.json", results)
                write_json(FASHION / "manifest.json", {"items": [x for x in results if x["status"] == "parsed"]})


def export():
    manifest = json.loads((FASHION / "manifest.json").read_text(encoding="utf-8"))
    java = shutil.which("java")
    jar = PROJECT / "ai-workspace/native-recovery/toolchain/ffdec/ffdec.jar"
    if not java or not jar.exists():
        raise SystemExit("Java and the official FFDec portable tool in tools/ffdec are required")
    logs = FASHION / "logs"
    logs.mkdir(exist_ok=True)
    commands = [
        ("svg", ["-select", "1", "-format", "frame:svg,shape:svg,image:png", "-export", "frame,shape,image", str(FASHION / "extracted")]),
        ("png", ["-select", "1", "-format", "frame:png", "-export", "frame", str(FASHION / "ai-workspace/previews")]),
    ]
    for name, arguments in commands:
        command = [java, "-Djava.awt.headless=true", "-Xmx1024m", "-jar", str(jar), "-onerror", "abort", "-ignorebackground", *arguments, str(FASHION / "raw")]
        with (logs / (name + ".log")).open("w", encoding="utf-8") as output:
            result = subprocess.run(command, stdout=output, stderr=subprocess.STDOUT, timeout=300, check=False)
        print(name, "exit", result.returncode, flush=True)
        if result.returncode:
            raise SystemExit(f"FFDec export failed; see fashion/logs/{name}.log")
    for item in manifest["items"]:
        stem = pathlib.Path(item["file"]).name
        item["svg"] = (FASHION / "extracted" / stem / "frames/1.svg").relative_to(ROOT).as_posix()
        # Multi-type exports use frames/, single-type exports put frames directly in the per-SWF folder.
        item["preview"] = (FASHION / "ai-workspace/previews" / stem / "1.png").relative_to(ROOT).as_posix()
        item["export_status"] = "exported" if (ROOT / item["svg"]).is_file() and (ROOT / item["preview"]).is_file() else "missing_output"
    write_json(FASHION / "manifest.json", manifest)
    print(dict(Counter(x["export_status"] for x in manifest["items"])), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("collect", "export"))
    args = parser.parse_args()
    (FASHION / "raw").mkdir(parents=True, exist_ok=True)
    collect() if args.command == "collect" else export()


if __name__ == "__main__":
    main()
