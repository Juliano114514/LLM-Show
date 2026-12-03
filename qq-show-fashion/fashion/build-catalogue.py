"""Audit the local Fashion library and regenerate its offline category indexes."""

import hashlib
import html
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image


FASHION = Path(__file__).resolve().parent
ROOT = FASHION.parent
CATEGORIES = {
    "body": "素体与手臂",
    "top": "上装",
    "bottom": "下装",
    "outfit": "套装与内置姿势",
    "shoes": "鞋履",
    "front-hair": "前发",
    "back-hair": "后发",
    "head-set": "发型与脸部组合",
    "face": "脸型与耳朵",
    "makeup": "五官与妆容",
    "headwear": "头饰",
    "glasses": "眼镜",
    "earrings": "耳饰",
    "neckwear": "项链与围巾",
    "other-accessories": "道具与其他配饰",
    "companion": "宠物与伙伴",
    "backgrounds": "背景",
    "background-decor": "背景装饰",
    "frame": "边框",
    "sparkle": "光效",
    "text": "文字装饰",
    "wings": "翅膀",
    "unclassified": "待识别部件",
    "empty": "空图层",
    "thumbnail-only": "仅商城缩略图",
}
LAYER_CATEGORIES = {
    "53": "backgrounds",
    "402": "back-hair",
    "406": "body",
    "415": "shoes",
    "418": "shoes",
    "421": "bottom",
    "424": "shoes",
    "427": "shoes",
    "430": "bottom",
    "436": "body",
    "442": "top",
    "448": "top",
    "450": "face",
    "451": "face",
    "461": "makeup",
    "465": "makeup",
    "469": "makeup",
    "473": "makeup",
    "476": "earrings",
    "479": "glasses",
    "482": "front-hair",
    "483": "glasses",
    "485": "headwear",
    "488": "headwear",
    "491": "other-accessories",
}
# Several shop thumbnails show a top while its recovered SWF draws the lower
# body. For layers that contain something other than their usual content, use
# what is actually drawn on the exported stage.
VISUAL_OVERRIDES = {
    "1017365-448": "outfit",
    "1017386-448": "outfit",
    "1017387-448": "outfit",
    "1017281-448": "outfit",
    "1023350-421": "outfit",
    "1023351-421": "outfit",
    "1023352-421": "outfit",
    "1028915-421": "other-accessories",
    "1043120-421": "unclassified",
    "1043298-421": "top",
    "1043299-421": "top",
    "1043303-421": "top",
    "1043303-430": "top",
}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def validate_svg(path):
    data = path.read_bytes()
    if b"<!DOCTYPE" in data.upper() or b"<!ENTITY" in data.upper():
        raise ValueError(f"Unexpected XML declaration in {path}")
    root = ElementTree.fromstring(data)
    if root.tag != "{http://www.w3.org/2000/svg}svg":
        raise ValueError(f"Invalid SVG root in {path}")
    for node in root.iter():
        if node.tag.rsplit("}", 1)[-1] in {"script", "foreignObject"}:
            raise ValueError(f"Executable SVG element in {path}")
        for key, value in node.attrib.items():
            name = key.rsplit("}", 1)[-1].lower()
            if name.startswith("on") or (name == "href" and not value.startswith("#")):
                raise ValueError(f"Unexpected SVG reference in {path}")


def collect_rows(items, thumbnails):
    rows = []
    expected_files = {"raw": set(), "extracted": set(), "previews": set()}
    for item in sorted(items, key=lambda row: (int(row["item_id"]), int(row["variant_code"]))):
        item_id = item["item_id"]
        layer = item["variant_code"]
        key = f"{item_id}-{layer}"
        if not re.fullmatch(r"\d{7}-\d{2,3}", key):
            raise ValueError(f"Invalid Fashion asset ID {key}")
        name = f"{key}.swf"
        if name in expected_files["raw"]:
            raise ValueError(f"Duplicate part {key}")
        for expected in expected_files.values():
            expected.add(name)
        raw = FASHION / "raw" / name
        extract = FASHION / "extracted" / name
        png = FASHION / "previews" / name / "1.png"
        svg = extract / "frames/1.svg"
        for field, path in (("file", raw), ("svg", svg), ("preview", png)):
            if item[field] != path.relative_to(ROOT).as_posix():
                raise ValueError(f"Incorrect {field} path for {key}")
        if raw.stat().st_size != item["bytes"] or hashlib.sha256(raw.read_bytes()).hexdigest() != item["sha256"]:
            raise ValueError(f"Original SWF does not match manifest: {key}")
        with Image.open(png) as image:
            bounds = image.convert("RGBA").getchannel("A").getbbox()
            stage_size = (item["swf"]["stage_width"], item["swf"]["stage_height"])
            if image.size != stage_size or (list(bounds) if bounds else None) != item["visible_bounds"]:
                raise ValueError(f"Preview does not match manifest: {key}")
        frames = sorted((extract / "frames").glob("*.svg"))
        shapes = sorted((extract / "shapes").glob("*.svg"))
        sprites = sorted((extract / "sprites").glob("*/*.svg"), key=lambda path: (path.parent.name, int(path.stem)))
        if len(frames) != item["swf"]["frames"] or len(shapes) != item["swf"]["shape_count"]:
            raise ValueError(f"Stage frame or shape export is incomplete: {key}")
        if item["swf"]["max_sprite_frames"] > 1:
            counts = Counter(path.parent.name for path in sprites)
            if len(counts) != item["swf"]["sprite_count"] or max(counts.values(), default=0) != item["swf"]["max_sprite_frames"]:
                raise ValueError(f"Sprite export is incomplete: {key}")
        for path in [*frames, *shapes, *sprites]:
            validate_svg(path)
        category = VISUAL_OVERRIDES.get(key, LAYER_CATEGORIES.get(layer, "unclassified"))
        if layer == "448" and item["category"] == "base":
            category = "body"
        rows.append({
            "id": key,
            "item_id": item_id,
            "category": category if bounds else "empty",
            "part_category": category,
            "label": item.get("name", ""),
            "sex": item.get("sex", ""),
            "base": item["category"] == "base",
            "source": item.get("asset_source", "original-recovery"),
            "swf": raw.relative_to(FASHION).as_posix(),
            "svg": svg.relative_to(FASHION).as_posix(),
            "preview": png.relative_to(FASHION).as_posix(),
            "thumbnail": thumbnails.get(item_id, ""),
            "shape_count": len(shapes),
            "stage_frame_count": len(frames),
            "sprite_frames": [path.relative_to(FASHION).as_posix() for path in sprites],
        })
    for directory, expected in expected_files.items():
        if expected != {path.name for path in (FASHION / directory).glob("*.swf")}:
            raise ValueError(f"Files in {directory} differ from the manifest")
    return rows


def render_card(row):
    escape = html.escape
    group = row["category"]
    state = "thumbnail" if not row.get("swf") else "empty" if group == "empty" else "visible"
    label = escape(row["label"] or row["id"])
    preview, thumbnail = row.get("preview"), row["thumbnail"]
    thumb = f'<img class="shop" src="{escape(thumbnail)}" alt="商城缩略图" loading="lazy">' if thumbnail else ""
    stage = f'<img class="stage" src="{escape(preview)}" alt="部件首帧" loading="lazy">' if state == "visible" else ""
    if state == "empty":
        stage = '<span class="empty">首帧透明</span>'
    original = ""
    if row.get("swf"):
        original = " ".join(
            f'<a href="{escape(row[field])}">{name}</a>'
            for field, name in (("swf", "SWF"), ("svg", "SVG"), ("preview", "PNG"))
        )
    timeline = ""
    by_sprite = defaultdict(list)
    for src in row.get("sprite_frames", []):
        path = Path(src)
        by_sprite[path.parent.name].append(f'<a href="{escape(src)}">{path.stem}</a>')
    if by_sprite:
        frames = "".join(
            f'<p>{name.replace("DefineSprite_", "Sprite ")} {" ".join(links)}</p>'
            for name, links in by_sprite.items()
        )
        timeline = f'<details><summary>子时间轴 · {len(row["sprite_frames"])} 帧</summary>{frames}</details>'
    if not original and thumbnail:
        original = f'<a href="{escape(thumbnail)}">GIF</a>'
    text = escape(" ".join((row["id"], row["label"], CATEGORIES[row["part_category"]])))
    status = " · 仅商城图" if state == "thumbnail" else ""
    id_label = f'{escape(row["id"])} · ' if row["label"] else ""
    info = f'<div class="meta">{id_label}{CATEGORIES[row["part_category"]]}{status}</div>'
    return (
        f'<article data-category="{group}" data-state="{state}" data-search="{text}">'
        f'<div class="art">{stage}{thumb}</div><h2>{label}</h2>{info}'
        f'<div class="files">{original}</div>{timeline}</article>'
    )


def write_indexes(grouped):
    out = FASHION / "classified"
    contents = ["# Fashion 部件分类", "", "[打开离线图鉴](../index.html) · [机器可读目录](catalogue.json)", ""]
    for category, rows in grouped.items():
        if not rows:
            continue
        label = CATEGORIES[category]
        contents.append(f"- [{label}]({category}/README.md)（{len(rows)}）")
        dest = out / category
        dest.mkdir(parents=True, exist_ok=True)
        href = "../../index.html?state=thumbnail" if category == "thumbnail-only" else f"../../index.html#{category}"
        lines = [f"# {label}", "", f"[返回目录](../README.md) · [打开本类图鉴]({href})", "",
                 "| 编号 | 名称或部件 | 文件 |", "| --- | --- | --- |"]
        for row in rows:
            name = (row["label"] or CATEGORIES[row["part_category"]]).replace("|", "\\|")
            fields = (("svg", "SVG"), ("preview", "PNG"), ("swf", "SWF"), ("thumbnail", "商城图"))
            links = " · ".join(f"[{label}](../../{row[field]})" for field, label in fields if row.get(field))
            lines.append(f'| `{row["id"]}` | {name} | {links} |')
        (dest / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out / "README.md").write_text("\n".join(contents) + "\n", encoding="utf-8")


def main():
    manifest = read_json(FASHION / "manifest.json")
    items = manifest["items"]
    thumb_log = read_json(FASHION / "thumbnails.json")
    thumbnails = {}
    for item in thumb_log:
        if item["status"] != "parsed":
            continue
        filename = item["file"]
        path = ROOT / filename
        with Image.open(path) as image:
            if image.format != "GIF" or image.size != (item["width"], item["height"]):
                raise ValueError(f"Invalid shop thumbnail: {filename}")
        if hashlib.sha256(path.read_bytes()).hexdigest() != item["sha256"]:
            raise ValueError(f"Thumbnail hash changed: {filename}")
        thumbnails[item["item_id"]] = path.relative_to(FASHION).as_posix()
    rows = collect_rows(items, thumbnails)
    known_ids = {row["item_id"] for row in rows}
    product_ids = {row["item_id"] for row in rows if not row["base"]}
    thumb_only = sorted(thumbnails.keys() - known_ids, key=int)
    thumb_categories = {}
    for category, ids in read_json(FASHION / "thumbnail-categories.json").items():
        if category not in CATEGORIES or category in {"empty", "thumbnail-only"}:
            raise ValueError(f"Invalid thumbnail category {category}")
        for item_id in map(str, ids):
            if item_id in thumb_categories:
                raise ValueError(f"Duplicate classification for thumbnail {item_id}")
            thumb_categories[item_id] = category
    if set(thumb_only) != thumb_categories.keys():
        raise ValueError("Classify each thumbnail-only item in thumbnail-categories.json")
    thumbnail_rows = [
        dict(id=item_id, item_id=item_id, category=thumb_categories[item_id],
             part_category=thumb_categories[item_id], label="", thumbnail=thumbnails[item_id])
        for item_id in thumb_only
    ]
    grouped = {category: [] for category in CATEGORIES}
    for row in rows + thumbnail_rows:
        grouped[row["category"]].append(row)
    summary = {
        "fashion_swf_files": len(rows),
        "fashion_products": len(known_ids),
        "non_base_products": len(product_ids),
        "base_item_ids": len(known_ids - product_ids),
        "vector_swf_files": sum(item["artwork_type"] == "vector" for item in items),
        "visible_png_previews": len(rows) - len(grouped["empty"]),
        "empty_first_frames": len(grouped["empty"]),
        "frame_svg_files": sum(r["stage_frame_count"] for r in rows),
        "shape_svg_files": sum(r["shape_count"] for r in rows),
        "shop_thumbnails": len(thumbnails),
        "thumbnail_only_products": len(thumb_only),
        "categories": dict(Counter(item["category"] for item in items)),
        "animated_timelines": sum(bool(r["sprite_frames"]) for r in rows),
        "multiframe_swf_files": sum(bool(r["sprite_frames"]) for r in rows),
        "sprite_frame_svg_files": sum(len(r["sprite_frames"]) for r in rows),
        "recovery_log_status_counts": dict(Counter(item["status"] for item in read_json(FASHION / "recovery-log.json"))),
        "thumbnail_failures": [item["item_id"] for item in thumb_log if item["status"] != "parsed"],
        "note": "Sprite timelines can contain animation or pose variants. The gallery links their exported frames.",
    }
    write_indexes({**grouped, "thumbnail-only": thumbnail_rows})
    write_json(FASHION / "classified/catalogue.json", {
        "summary": summary,
        "categories": [
            {"id": key, "name": label, "count": len(grouped[key])}
            for key, label in CATEGORIES.items() if grouped[key]
        ],
        "path_base": "../",
        "items": rows + thumbnail_rows,
    })
    write_json(ROOT / "manifest.json", {
        "summary": summary,
        "assets_manifest": "fashion/manifest.json",
        "thumbnails_manifest": "fashion/thumbnails.json",
        "classified_catalogue": "fashion/classified/catalogue.json",
        "pose_bindings": "fashion/pose-bindings.json",
    })
    options = "".join(
        f'<option value="{key}">{label}（{len(grouped[key])}）</option>'
        for key, label in CATEGORIES.items() if grouped[key]
    )
    template = (FASHION / "catalogue-template.html").read_text(encoding="utf-8")
    metrics = (
        f'{len(rows)} 份 SWF · {summary["visible_png_previews"]} 份首帧可见'
        f' · {summary["empty_first_frames"]} 个空图层 · {len(thumb_only)} 件仅有商城图'
    )
    cards = "\n".join(render_card(row) for group in grouped.values() for row in group)
    page = template.replace("__METRICS__", metrics).replace("__OPTIONS__", options).replace("__CARDS__", cards)
    (FASHION / "index.html").write_text(page, encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
