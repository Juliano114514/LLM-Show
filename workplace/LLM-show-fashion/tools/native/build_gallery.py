"""Inspect exported artwork and build a file://-friendly local asset catalogue."""
from __future__ import annotations

import hashlib
import html
import json
import pathlib
import xml.etree.ElementTree as ET
from collections import Counter

from PIL import Image, ImageDraw

from collect import PROJECT, RESEARCH, ROOT, write_json
from fashion import FASHION

LABELS = {"ai-workspace/resources/base": "基础部件", "tops": "上衣与套装", "bottoms": "裤装与裙装", "hair-and-faces": "发型与脸部", "shoes": "鞋履", "glasses": "眼镜", "earrings": "耳饰", "headwear": "帽子与头饰"}


def main():
    manifest = json.loads((FASHION / "manifest.json").read_text(encoding="utf-8"))
    items = manifest["items"]
    for item in items:
        path = ROOT / item["file"]
        if hashlib.sha256(path.read_bytes()).hexdigest() != item["sha256"]:
            raise ValueError(f"SWF hash changed: {path.name}")
        preview = ROOT / item["preview"]
        svg = ROOT / item["svg"]
        with Image.open(preview) as image:
            image.load()
            rgba = image.convert("RGBA")
            bbox = rgba.getchannel("A").getbbox()
            item["preview_size"] = list(image.size)
            item["visible_bounds"] = list(bbox) if bbox else None
        xml = svg.read_bytes()
        if b"<!DOCTYPE" in xml.upper() or b"<!ENTITY" in xml.upper():
            raise ValueError("Unexpected XML declaration")
        node = ET.fromstring(xml)
        if node.tag.split("}")[-1] != "svg":
            raise ValueError("Invalid SVG root")
        for child in node.iter():
            if child.tag.split("}")[-1] in ("script", "foreignObject"):
                raise ValueError("Executable SVG output")
            for key, value in child.attrib.items():
                if key.split("}")[-1].startswith("on"):
                    raise ValueError("SVG event handler")
                if key.split("}")[-1] == "href" and not value.startswith(("#", "data:image/")):
                    raise ValueError("External SVG dependency")
        item["svg_path_count"] = sum(x.tag.split("}")[-1] == "path" for x in node.iter())
        item["svg_image_count"] = sum(x.tag.split("}")[-1] == "image" for x in node.iter())
        item["artwork_type"] = "vector" if item["swf"]["bitmap_count"] == 0 else "mixed_or_bitmap"
        item["visual_status"] = "visible_first_frame" if bbox else "empty_first_frame_shapes_available"
    write_json(FASHION / "manifest.json", manifest)

    thumbs = json.loads((FASHION / "thumbnails.json").read_text(encoding="utf-8"))
    thumbs = [x for x in thumbs if x["status"] == "parsed"]
    thumbnail_map = {x["item_id"]: x for x in thumbs}
    summary = {
        "fashion_swf_files": len(items), "fashion_products": len({x["item_id"] for x in items}),
        "vector_swf_files": sum(x["artwork_type"] == "vector" for x in items),
        "visible_png_previews": sum(bool(x["visible_bounds"]) for x in items),
        "frame_svg_files": len(items),
        "shape_svg_files": len(list((FASHION / "extracted").glob("**/shapes/*.svg"))),
        "shop_thumbnails": len(thumbs), "categories": dict(Counter(x["category"] for x in items)),
        "animated_timelines": sum(x["swf"]["frames"] > 1 or x["swf"]["max_sprite_frames"] > 1 for x in items),
        "note": "A sprite with multiple frames may represent poses rather than time animation. Exports show frame 1; original SWFs preserve the remaining data."
    }
    write_json(ROOT / "manifest.json", {"summary": summary, "assets_manifest": "fashion/manifest.json", "thumbnails_manifest": "fashion/thumbnails.json"})

    cards = []
    for item in items:
        category = item["category"]
        thumbnail = thumbnail_map.get(item["item_id"])
        tiny = f'<img class="thumb" src="{html.escape(thumbnail["file"], quote=True)}" alt="商城缩略图" loading="lazy">' if thumbnail else ""
        links = " · ".join(f'<a href="{html.escape(item[key], quote=True)}">{label}</a>' for key, label in (("svg", "SVG"), ("file", "SWF"), ("preview", "PNG")))
        cards.append(f'<article class="card" data-category="{html.escape(category)}" data-search="{item["item_id"]} {item["variant_code"]}"><div class="art"><img src="{html.escape(item["preview"], quote=True)}" alt="解析后的部件" loading="lazy">{tiny}</div><strong>{item["item_id"]} / {item["variant_code"]}</strong><small>{LABELS[category]} · {item["artwork_type"]}</small><p>{links}</p></article>')
    thumb_cards = []
    for item in thumbs:
        recovered = any(x["item_id"] == item["item_id"] for x in items)
        thumb_cards.append(f'<article class="thumbcard"><a href="{html.escape(item["file"], quote=True)}"><img src="{html.escape(item["file"], quote=True)}" loading="lazy" alt="商品 {item["item_id"]}"></a><small>{item["item_id"]}<br>{"已取回部分矢量部件" if recovered else "商城缩略图"}</small></article>')
    options = '<option value="all">全部部件</option>' + "".join(f'<option value="{k}">{v}</option>' for k, v in LABELS.items())
    template = '''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; object-src 'none'"><title>QQ Show Fashion · 本地素材档案</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f5f2ed;color:#26262c;font:15px/1.7 system-ui,sans-serif}main{max-width:1380px;margin:auto;padding:36px 28px}header{border-bottom:2px solid #26262c;padding-bottom:22px;margin-bottom:26px}.eyebrow{letter-spacing:.18em;color:#8c4f66;font-size:12px}h1{font-size:40px;line-height:1.2;margin:12px 0}p{margin:8px 0}a{color:#864a63}small{display:block;color:#67636b}nav{display:flex;gap:12px;margin:24px 0;position:sticky;top:0;background:#f5f2edee;padding:12px 0;z-index:2}select,input{font:inherit;padding:8px 12px;background:white;border:1px solid #cbc2ca;border-radius:6px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}.card{background:white;border:1px solid #e1dbe1;padding:12px;border-radius:9px}.art{height:236px;position:relative;display:flex;align-items:center;justify-content:center;background:repeating-conic-gradient(#f8f6f8 0% 25%,#eeebef 0% 50%) 50%/16px 16px;border-radius:5px;margin-bottom:10px}.art>img:first-child{width:140px;height:226px;object-fit:contain}.art .thumb{position:absolute;right:4px;bottom:4px;max-width:62px;max-height:72px;border:2px solid white;box-shadow:0 1px 6px #0002}.card strong{font-size:13px}.card p{font-size:13px}.thumbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:14px}.thumbcard img{width:84px;height:110px;object-fit:contain;background:white}.thumbcard{text-align:center}.thumbcard small{font-size:11px}details{margin:32px 0}summary{cursor:pointer;font-size:21px;font-weight:650}.note{max-width:960px;color:#67636b}footer{margin-top:40px;border-top:1px solid #cbc2ca;padding-top:16px;font-size:12px;color:#67636b}[hidden]{display:none!important}</style>
<main><header><div class="eyebrow">LOCAL ARCHIVE / QQ SHOW FASHION</div><h1>QQ 秀 · 时尚形象素材</h1><p>__COUNT__ 个可解析 SWF 部件 · __VECTOR__ 个纯矢量 SWF · __THUMBS__ 张商城缩略图</p><p class="note">原件取自互联网档案馆索引与腾讯旧 CDN。这里展示实际本地导出的第一帧；完整 SWF 与独立 Shape SVG 均保留。商品图、单个图层和完整装扮分别计数。仅有缩略图的商品不代表已恢复矢量原件。</p><p><a href="fashion/manifest.json">部件清单</a> · <a href="fashion/thumbnails.json">商品来源</a> · <a href="README.md">说明</a></p></header><nav><select id="category">__OPTIONS__</select><input id="search" placeholder="输入商品编号或层编号" aria-label="搜索编号"><span id="count"></span></nav><section class="grid">__CARDS__</section><details><summary>查看全部 __THUMBS__ 张商品缩略图</summary><p class="note">原商城的低分辨率商品预览，独立保存，不冒充矢量图。</p><div class="thumbgrid">__THUMB_CARDS__</div></details><footer>参考 kayzeng777/qq-show 的档案恢复思路。原始美术权利归各权利人；本地技术解析不改变素材授权范围。</footer></main>
<script>const category=document.getElementById('category'),search=document.getElementById('search'),cards=[...document.querySelectorAll('.card')],count=document.getElementById('count');function filter(){let visible=0;for(const card of cards){card.hidden=(category.value!=='all'&&card.dataset.category!==category.value)||!card.dataset.search.includes(search.value.trim());if(!card.hidden)visible++;}count.textContent=visible+' 个部件';}category.addEventListener('change',filter);search.addEventListener('input',filter);filter();</script></html>'''
    replacements = {"__COUNT__": str(len(items)), "__VECTOR__": str(summary["vector_swf_files"]), "__THUMBS__": str(len(thumbs)), "__OPTIONS__": options, "__CARDS__": "\n".join(cards), "__THUMB_CARDS__": "\n".join(thumb_cards)}
    for key, value in replacements.items():
        template = template.replace(key, value)
    (PROJECT.parent / 'frontend/fashion/native/index.html').write_text(template.replace('href="fashion/', 'href="../../../../qq-show-fashion/fashion/').replace('src="fashion/', 'src="../../../../qq-show-fashion/fashion/').replace('href="README.md"','href="../../../../qq-show-fashion/README.md"'), encoding='utf-8')

    visible = [x for x in items if x["visible_bounds"] and x["category"] != "ai-workspace/resources/base"]
    # A bounded contact sheet is useful without opening the HTML gallery.
    grouped = {}
    seen = set()
    for item in visible:
        if item["item_id"] not in seen:
            seen.add(item["item_id"])
            grouped.setdefault(item["category"], []).append(item)
    chosen = []
    while any(grouped.values()) and len(chosen) < 60:
        for group in grouped.values():
            if group and len(chosen) < 60:
                chosen.append(group.pop(0))
    width, height, columns = 150, 255, 10
    sheet = Image.new("RGB", (columns * width, ((len(chosen) + columns - 1) // columns) * height), "#f1edf2")
    draw = ImageDraw.Draw(sheet)
    for i, item in enumerate(chosen):
        image = Image.open(ROOT / item["preview"]).convert("RGBA")
        image.thumbnail((140, 226))
        x, y = (i % columns) * width, (i // columns) * height
        sheet.paste(image, (x + (width - image.width) // 2, y + 22), image)
        draw.text((x + 6, y + 4), item["item_id"] + "/" + item["variant_code"], fill="#26262c")
    sheet.save(FASHION / "contact-sheet.jpg", quality=92)
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
