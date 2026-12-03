"""Export the current Classic and Fashion artwork as a self-contained gallery."""

import argparse
from collections import defaultdict
from hashlib import sha256
from html import escape
from math import cos, pi
from pathlib import Path
import json
import re
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image, ImageDraw, ImageOps, GifImagePlugin

from classic_motion import (
    COUNT, ORDER, SIZE, empty, make_tracks, material_track, stack, stage_lights,
)

LATEST = Path(__file__).resolve().parents[1]
REPO = LATEST.parent
PREVIOUS = LATEST / "previous"
WORK = REPO / "workplace"
IDS = "gpt deepseek claude grok qwen gemini glm hunyuan kimi llama minimax mistral seed".split()
NAMES = dict(zip(IDS, [
    "GPT", "DeepSeek", "Claude", "Grok", "Qwen", "Gemini", "GLM",
    "混元", "Kimi", "Llama", "MiniMax", "Mistral", "Seed",
]))
DATE = "2026-12-03"
DELAY = 120
FASHION_SIZE = (420, 678)
NEAREST = Image.Resampling.NEAREST
LANCZOS = Image.Resampling.LANCZOS
SVG = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG)
ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")
ET.register_namespace("ffdec", "https://www.free-decompiler.com/flash")

# In these two R29 character SVGs the author saved bare, unwrapped layers.
# The indices refer to the exact final dressed root order, including top-level defs.
FASHION_UNWRAPPED = {
    "glm": {
        "back": [0], "back-hair": [1], "body": [2, 3, 4, 6, 7, 8, 9, 11, 12],
        "shoes": [14, 15], "bottom": [17, 19, 20], "top": list(range(22, 33)),
        "face": [33], "features": [34], "front-hair": [35], "headwear": [36, 37, 38, 39, 40],
        "hands": [42, 43], "prop": [44, 47], "fingers": [48, 50, 51], "back-foreground": [52],
    },
    "minimax": {
        "back-hair": [1, 2, 3, 4], "body": [6, 7, 8, 9, 10], "shoes": [11], "bottom": [12],
        "top": [13], "face": [14], "features": [15], "front-hair": [17, 18, 19, 20],
        "headwear": [21], "hands": [22, 23, 24], "prop": [25, 26, 27, 28, 29, 30, 31],
        "fingers": [32, 33, 34, 35, 36], "effect": [37],
    },
}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def relative(path):
    return path.relative_to(REPO).as_posix()


def open_image(path):
    with Image.open(path) as source:
        return source.convert("RGBA")


def pixel_scale(image):
    canvas = empty()
    canvas.paste(image.resize((119, 192), NEAREST), (10, 32))
    return canvas


def sheet(images, columns, tile=None, fill=(25, 31, 46, 255)):
    tile = tile or images[0].size
    out = Image.new("RGBA", (tile[0]*columns, tile[1]*((len(images)+columns-1)//columns)), fill)
    for index, image in enumerate(images):
        out.alpha_composite(image.resize(tile, NEAREST), (tile[0]*(index % columns), tile[1]*(index // columns)))
    return out


def alpha_gain(image, gain):
    out = image.copy()
    out.putalpha(image.getchannel("A").point(lambda a: round(a*gain)))
    return out


def palette_for(frames):
    sample = frames[::max(1, len(frames)//8)]
    w, h = frames[0].size
    thumb = (min(w, 420), min(h, 678))
    montage = Image.new("RGB", (thumb[0], thumb[1]*len(sample) + 2))
    for index, frame in enumerate(sample):
        im = frame.resize(thumb, NEAREST)
        alpha = im.getchannel("A").point(lambda value: 255 if value else 0)
        montage.paste(im.convert("RGB"), (0, index*thumb[1]), alpha)
    # Keep small, saturated effect colors available even in a large scene palette.
    draw = ImageDraw.Draw(montage)
    draw.rectangle((0, montage.height-2, thumb[0]-1, montage.height-1), fill="#fff6dc")
    base = montage.quantize(colors=255, method=Image.Quantize.MEDIANCUT)
    colors = (base.getpalette() + [0]*768)[:768]
    colors[765:768] = colors[:3]
    base.putpalette(colors)
    return base, bytes(colors)


def save_gif(path, frames, images=None, alpha_dither=False):
    """Write every time step, including held cels, with one stable palette."""
    if images is not None:
        frames = [frame.resize(images, NEAREST) for frame in frames]
    transparent = any(frame.getchannel("A").getextrema()[0] < 128 for frame in frames)
    base, colors = palette_for(frames)
    options = {"loop": 0, "background": 255 if transparent else 0, "duration": DELAY,
               "disposal": 2 if transparent else 1}
    if transparent:
        options["transparency"] = 255
    if alpha_dither:
        w, h = frames[0].size
        order = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
        threshold = np.tile(order*16 + 8, ((h+3)//4, (w+3)//4))[:h, :w]
    else:
        threshold = 96
    last_pixels = None
    opaque_expectations = []
    with path.open("wb") as out:
        for index, frame in enumerate(frames):
            rgb = frame.convert("RGB")
            pixels = np.array(rgb.quantize(palette=base, dither=Image.Dither.NONE))
            pixels[pixels == 255] = 0
            if transparent:
                pixels[np.asarray(frame.getchannel("A")) < threshold] = 255
            indexed = Image.frombytes("P", frame.size, pixels.tobytes())
            indexed.putpalette(colors)
            frame_options = options.copy()
            offset = (0, 0)
            if index == 0:
                header, _ = GifImagePlugin.getheader(indexed, palette=colors, info=options.copy())
                out.writelines(header)
            if not transparent:
                opaque_expectations.append(sha256(indexed.convert("RGBA").tobytes()).hexdigest())
                if last_pixels is not None:
                    changed = pixels != last_pixels
                    bounds = Image.fromarray(changed).getbbox() or (0, 0, 1, 1)
                    x0, y0, x1, y1 = bounds
                    delta = np.where(changed, pixels, 255)[y0:y1, x0:x1]
                    indexed = Image.frombytes("P", (x1-x0, y1-y0), delta.tobytes())
                    indexed.putpalette(colors)
                    frame_options["transparency"] = 255
                    offset = (x0, y0)
                last_pixels = pixels
            out.writelines(GifImagePlugin.getdata(indexed, offset=offset, **frame_options))
        out.write(b";")

    with Image.open(path) as decoded:
        digests, delays = set(), set()
        assert decoded.info.get("loop") == 0 and decoded.n_frames == len(frames)
        assert decoded.size == frames[0].size
        for index in range(decoded.n_frames):
            decoded.seek(index)
            delays.add(decoded.info["duration"])
            frame_digest = sha256(decoded.convert("RGBA").tobytes()).hexdigest()
            if opaque_expectations:
                assert frame_digest == opaque_expectations[index], (path, index, "GIF delta")
            digests.add(frame_digest)
        assert delays == {DELAY}
        return {
            "file": path.relative_to(LATEST).as_posix(), "size": list(decoded.size),
            "frames": decoded.n_frames, "delayMs": DELAY, "durationMs": decoded.n_frames*DELAY,
            "loop": 0, "differentFrames": len(digests), "transparent": transparent, "sha256": digest(path),
        }


def style_root(style):
    return WORK / ("LLM-show-" + style) / "results"


def latest_index(style):
    rows = read_json(style_root(style) / "versions.json")
    return next(row["version"] for row in rows if row["latest"])


def classic_input(role):
    root = style_root("classic")
    indexed = latest_index("classic")
    candidates = sorted(root.glob("R[0-9][0-9]"), reverse=True)
    for folder in candidates:
        role_dir = folder / role
        frozen_file = role_dir / "frozen.json"
        if not frozen_file.is_file():
            continue
        frozen = read_json(frozen_file)
        assert frozen["round"] == folder.name and frozen["role"] == role
        assert digest(role_dir / "src/character.png") == frozen["completeHash"]
        return role_dir / "src", folder.name, indexed
    raise FileNotFoundError(role)


def export_components_classic(role_dir, source):
    result, jobs = [], []
    for path in sorted(source.iterdir()):
        if path.name.endswith("-design.svg"):
            continue
        if path.name in {"character.png", "scene.png", "background.png", "background.svg"} or path.suffix not in (".png", ".svg"):
            continue
        if path.suffix == ".svg":
            if path.with_suffix(".png").exists() and path.name != "character.svg":
                continue
            shutil.copyfile(path, role_dir / "sources" / path.name)
            if path.name == "character.svg":
                continue
        target = (role_dir / "components" / path.name).with_suffix(".png")
        if path.suffix == ".png":
            image = open_image(path)
            if image.size != SIZE or not image.getbbox():
                continue
            pixel_scale(image).save(target)
            editable = path.with_suffix(".svg")
            if editable.is_file():
                shutil.copyfile(editable, role_dir / "sources" / editable.name)
        else:
            tmp_target = (role_dir / "components" / path.name).with_suffix(".png")
            jobs.append(svg_job(path, tmp_target, False))
        result.append({"file": target, "source": relative(path)})
    render_svg(jobs)
    for job in jobs:
        path = Path(job["target"])
        pixel_scale(open_image(path)).save(path)
    return result


def svg_job(source, target, fashion=True):
    job = {"source": str(source), "target": str(target), "width": SIZE[0], "height": SIZE[1], "density": 72}
    if fashion:
        job.update({"width": 357, "height": 576, "density": 216, "canvas": FASHION_SIZE, "offsetX": 31, "offsetY": 96})
    return job


def render_svg(jobs):
    if not jobs:
        return
    with tempfile.TemporaryDirectory(prefix="llm-show-svg-") as folder:
        queue = Path(folder) / "jobs.json"
        write_json(queue, jobs)
        subprocess.run(["node", str(LATEST / "tools/render-svg.mjs"), str(queue)], check=True)


def fashion_slot_exports(role, source, role_dir):
    root = ET.parse(source).getroot()
    children = list(root)
    slots = defaultdict(list)
    definitions = [node for node in children if node.tag == f"{{{SVG}}}defs"]
    unwrapped = FASHION_UNWRAPPED.get(role)
    if unwrapped:
        groups = {i for i, node in enumerate(children) if node.tag != f"{{{SVG}}}defs"}
        assert groups == {i for rows in unwrapped.values() for i in rows}, (role, len(children))
        slots.update({name: [children[index] for index in indexes] for name, indexes in unwrapped.items()})
    else:
        for node in children:
            slot = node.get("data-slot") or node.get("id", "").removeprefix("layer-")
            if slot:
                slots[slot].append(node)
        assert {"face", "body", "front-hair", "back-hair", "top", "bottom"} <= slots.keys(), role
    result = {}
    for name, nodes in slots.items():
        if name == "effect":
            continue
        selected = ET.Element(root.tag, root.attrib)
        selected.extend(definitions)
        selected.extend(nodes)
        target = role_dir / "sources" / f"{name}.svg"
        ET.ElementTree(selected).write(target, encoding="utf-8")
        result[name] = target
    return result


def fashion_compatibility(role_path):
    locations = [
        ("compatibility", r"native-body-(\d+)(?:-after)?"),
        (".", r"after-compat-native-body-(\d+)"),
        ("author", r"(?:after-)?native-body-(\d+)(?:-wear)?"),
    ]
    for directory, pattern in locations:
        for file in sorted((role_path / directory).glob("*.svg")):
            match = re.fullmatch(pattern, file.stem)
            if match:
                yield f"native-body-{int(match[1]):02d}", file


def export_components_fashion(role, role_dir, source):
    paths = fashion_slot_exports(role, source, role_dir)
    origin = {name: relative(source) + "#" + name for name in paths}
    for name, original in [("character", source), ("mannequin", source.with_name("mannequin.svg"))]:
        target = role_dir / "sources" / f"{name}.svg"
        shutil.copyfile(original, target)
        paths[name], origin[name] = target, relative(original)
    for name, file in fashion_compatibility(source.parent):
        target = role_dir / "sources" / f"{name}.svg"
        shutil.copyfile(file, target)
        paths[name], origin[name] = target, relative(file)
    result, jobs = [], []
    for name, svg in paths.items():
        target = role_dir / ("character.png" if name == "character" else f"components/{name}.png")
        jobs.append(svg_job(svg, target))
        if name != "character":
            result.append({"file": target, "source": origin[name]})
    render_svg(jobs)
    visible = []
    for row in result:
        path = row["file"]
        if open_image(path).getbbox():
            visible.append(row)
        else:
            path.unlink()
            paths[path.stem].unlink()
    return visible


def get_background(role_dir, style, role, configuration, size):
    generated = configuration.get((style, role))
    source = role_dir / "background-source.png"
    background = role_dir / "background.png"
    if generated is None:
        image = open_image(background)
        assert image.size == size
        meta = read_json(role_dir / "manifest.json")["background"]
        assert digest(source) == meta["sourceSha256"]
        return image, meta
    art = open_image(source)
    image = ImageOps.fit(art, size, LANCZOS)
    # A fixed scene palette keeps the Classic backdrop crisp at native size.
    if style == "classic":
        image = image.convert("RGB").quantize(colors=128, dither=Image.Dither.NONE).convert("RGBA")
    meta = {**generated, "mode": "ImageGen", "asset": source.name, "sourceSha256": digest(source)}
    image.save(background)
    return image, meta


def masks_and_cels(role_dir, base, tracks, actions):
    motion = role_dir / "motion"
    rows = []
    baseline = np.asarray(base)
    mask = np.zeros(SIZE[::-1], dtype=bool)
    for frame in actions:
        mask |= np.any(baseline != np.asarray(frame), axis=2)
    action_mask = Image.fromarray((mask*255).astype("uint8"))
    action_mask.save(motion / "action-mask.png")

    for part in ORDER:
        if part not in tracks:
            continue
        info = tracks[part]
        output = motion / "cels" / part
        output.mkdir(parents=True, exist_ok=True)
        cels = [pixel_scale(image) for image in info["cels"]]
        for index, image in enumerate(cels):
            image.save(output / f"{index:02}.png")
        changed = np.any(np.asarray(cels[0]) != np.asarray(cels[1]), axis=2)
        changed |= np.any(np.asarray(cels[0]) != np.asarray(cels[2]), axis=2)
        if not changed.any():
            raise ValueError(f"{role_dir.name}/{part} has no visible cel pixels")
        bounds = Image.fromarray((changed*255).astype("uint8")).getbbox()
        step_gif = motion / "parts" / f"{part}.gif"
        rows.append({
            "part": part, **{k: v for k, v in info.items() if k not in ("cels", "steps")},
            "localBounds": bounds, "differentPixels": int(changed.sum()), "steps": info["steps"],
            "path": step_gif.relative_to(role_dir).as_posix(),
            "decode": save_gif(step_gif, [cels[i] for i in info["steps"]]),
        })
    sheet(actions, 8).save(motion / "all-64-frames.png")
    return rows, mask


def classic_animation(role, index, role_dir, source, base, background):
    motion = role_dir / "motion"
    (motion / "parts").mkdir(parents=True, exist_ok=True)
    layers = {layer: open_image(source / (layer + ".png")) for layer in ORDER}
    tracks = make_tracks(layers, role, index)
    assembled = np.asarray(pixel_scale(stack(layers.values())))
    exact = np.asarray(base)
    actions, characters, sparkles, auras, foreground, cloth, backdrops, scenes = ([] for _ in range(8))
    aura = pixel_scale(open_image(source / "aura.png"))
    old_effect = pixel_scale(open_image(source / "effect.png"))
    char_mask = base.getchannel("A")
    for frame in range(COUNT):
        parts = [tracks[p]["cels"][tracks[p]["steps"][frame]] if p in tracks else layers[p] for p in ORDER]
        redrawn = np.asarray(pixel_scale(stack(parts)))
        affected = np.any(assembled != redrawn, axis=2)
        action = Image.fromarray(np.where(affected[:, :, None], redrawn, exact))
        sparkle = pixel_scale(material_track(tracks, role, index, frame))
        # Material glints register on opaque character pixels, never float over the edges.
        sparkle.putalpha(Image.fromarray(np.minimum(np.asarray(sparkle.getchannel("A")), np.asarray(action.getchannel("A")))))
        glow = alpha_gain(aura, (.08 + .10 * (1-cos(2*pi*frame/32))) if role == "gpt" else (.12 + .19 * (1-cos(2*pi*frame/32))))
        drift = stage_lights(SIZE, role, frame, COUNT, char_mask)
        own_fx = alpha_gain(old_effect, .13 + .18*(1-cos(2*pi*(frame + index*3)/32)))
        own_fx.putalpha(Image.fromarray(np.minimum(np.asarray(own_fx.getchannel("A")), 255 - np.asarray(char_mask))))
        particles = stack([own_fx, drift])
        sky = stage_lights(SIZE, role, frame, COUNT, char_mask, far=True)
        background_frame = stack([background, sky])
        accent = stack([action, sparkle])
        scene = stack([background_frame, glow, accent, particles])
        actions.append(action)
        characters.append(accent)
        sparkles.append(sparkle)
        auras.append(glow)
        cloth.append(parts[ORDER.index("top-body")])
        foreground.append(particles)
        backdrops.append(background_frame)
        scenes.append(scene)
    rows, action_mask = masks_and_cels(role_dir, base, tracks, actions)
    effect_mask = np.stack([np.asarray(im.getchannel("A")) for im in sparkles]).any(axis=0)
    Image.fromarray(((action_mask | effect_mask)*255).astype("uint8")).save(motion / "allowed-change-mask.png")
    auras[0].save(role_dir / "effects/aura.png")
    foreground[0].save(role_dir / "effects/scene-light.png")
    rig = {"canvas": SIZE, "character": role, "partTracks": rows,
           "missingParts": [part for part in ORDER if part not in tracks],
           "breathing": ["top-body", "top-arms", "bottom"], "frameCount": COUNT, "delayMs": DELAY,
           "anchor": "Neck, waist, planted feet and hand contacts stay at their native coordinates."}
    write_json(motion / "rig.json", rig)
    write_json(motion / "timeline.json", {"frameCount": COUNT, "delayMs": DELAY,
              "parts": {row["part"]: row["steps"] for row in rows}})
    decoded = [
        save_gif(motion / "actions-only.gif", actions),
        save_gif(motion / "character-on-plain.gif", [stack([Image.new("RGBA", SIZE, "#323b50"), c]) for c in characters]),
        save_gif(motion / "sparkles.gif", sparkles),
        save_gif(role_dir / "effects/breathing.gif", [pixel_scale(im) for im in cloth]),
        save_gif(role_dir / "effects/aura.gif", auras, alpha_dither=True),
        save_gif(role_dir / "effects/scene-light.gif", foreground, alpha_dither=True),
        save_gif(role_dir / "background.gif", backdrops),
        save_gif(role_dir / "character.gif", characters),
        save_gif(role_dir / "scene.gif", scenes),
    ]
    return scenes, actions, characters, decoded, rig


def export_role(style, role, index, configuration, output):
    role_dir = output / role
    for subdir in ("components", "sources"):
        (role_dir / subdir).mkdir(parents=True, exist_ok=True)
    if style == "classic":
        (role_dir / "effects").mkdir(exist_ok=True)
        source, version, indexed = classic_input(role)
        source_character = source / "character.png"
        base = pixel_scale(open_image(source_character))
        base.save(role_dir / "character.png")
        components = export_components_classic(role_dir, source)
    else:
        indexed = version = latest_index(style)
        source = style_root(style) / version / role
        source_character = source / "character.svg"
        components = export_components_fashion(role, role_dir, source_character)
        base = open_image(role_dir / "character.png")
    background, background_meta = get_background(role_dir, style, role, configuration, base.size)
    scene = stack([background, base], base.size)
    scene.save(role_dir / "scene.png")
    shutil.copyfile(role_dir / "scene.png", output / f"{role}.png")
    motion_summary, scenes, actions, characters = None, [], [], []
    if style == "classic":
        scenes, actions, characters, decoded, motion_summary = classic_animation(role, index, role_dir, source, base, background)
        scene.resize(FASHION_SIZE, NEAREST).save(output / f"{role}-3x.png")
        decoded.append(save_gif(output / f"{role}-3x.gif", scenes, FASHION_SIZE))
        shutil.copyfile(role_dir / "scene.gif", output / f"{role}.gif")
    components = [{
        "file": row["file"].relative_to(role_dir).as_posix(), "source": row["source"],
        "sha256": digest(row["file"]), "sourceFile": f"sources/{row['file'].stem}.svg"
        if (role_dir / "sources" / (row["file"].stem + ".svg")).exists() else None,
    } for row in components]
    manifest = {
        "style": style, "id": role, "name": NAMES[role], "title": background_meta["title"],
        "canvas": list(base.size), "characterScale": .85, "sourceVersion": version, "indexedVersion": indexed,
        "source": relative(source), "sourceCharacter": relative(source_character),
        "sourceCharacterSha256": digest(source_character), "background": background_meta,
        "componentCount": len(components), "components": components,
    }
    if motion_summary:
        manifest["gifDecode"] = decoded
        manifest["motion"] = "motion/rig.json"
        manifest["animatedParts"] = [row["part"] for row in motion_summary["partTracks"]]
    write_json(role_dir / "manifest.json", manifest)
    preview = f"{len(scenes)} frames" if scenes else "static PNG"
    print(f"{style:7} {role:8} {version} · {len(components)} components · {preview}", flush=True)
    return manifest, scene, scenes, actions, characters, motion_summary


def gallery_style():
    return (
        "body{margin:28px;background:#efedf3;color:#3e354e;font:15px system-ui}"
        "h1{margin-bottom:8px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:18px}"
        "article{background:white;border:1px solid #d7d1e0;border-radius:12px;padding:12px}"
        "img{width:100%;max-height:420px;object-fit:contain;vertical-align:middle}"
        "#classic img,.pixel img{image-rendering:pixelated}h3{font-size:14px}"
        "a{color:#5e4984;line-height:1.9}p{line-height:1.7}"
    )


def page(title, content, css=""):
    return ("<!doctype html>\n<html lang='zh-CN'><meta charset='utf-8'>"
            "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            f"<title>{title}</title><style>{gallery_style()}{css}</style><main>{content}</main></html>\n")


def image_card(manifest):
    style, role = manifest["style"], manifest["id"]
    path = f"{style}/{role}"
    if style == "classic":
        preview = f"{path}.gif"
        character = f"{path}/character.gif"
        controls = (
            f" · <a href='{path}.gif'>全套 GIF</a> · <a href='{path}-3x.gif'>3× GIF</a>"
            f" · <a href='classic/motion-review.html#{role}'>分部位动作</a>"
        )
        effects = f"<a href='{path}/effects/scene-light.gif'>特效</a> · "
    else:
        preview = f"{path}.png"
        character = f"{path}/character.png"
        controls = effects = ""
    return (
        f"<article><h3>{manifest['name']} · {escape(manifest['title'])}</h3>"
        f"<a href='{preview}'><img src='{preview}' alt='{manifest['name']} {style}' loading='lazy'></a>"
        f"<p>{manifest['sourceVersion']} · <a href='{path}.png'>全套 PNG</a>{controls}<br>"
        f"<a href='{character}'>透明人物</a> · <a href='{path}/background.png'>背景</a> · "
        f"{effects}<a href='{path}/manifest.json'>组件清单</a></p></article>"
    )


def motion_page(rows, path):
    roles = "".join(f"<a href='#{role}'>{NAMES[role]}</a>　" for role in IDS)
    sections = []
    for rig in rows:
        role = rig["character"]
        showcase = [
            (f"{role}/scene.gif", "完整场景"), (f"{role}/motion/character-on-plain.gif", "素底人物"),
            (f"{role}/motion/actions-only.gif", "无材质闪光动作"), (f"{role}/motion/sparkles.gif", "独立闪光"),
        ]
        tiles = "".join(f"<article><h3>{title}</h3><a href='{img}'><img src='{img}' alt='{title}' loading='lazy'></a></article>"
                        for img, title in showcase)
        tracks = "".join(
            f"<article><h3>{row['label']}</h3><a href='{role}/{row['path']}'>"
            f"<img src='{role}/{row['path']}' alt='{row['part']}' loading='lazy'></a>"
            f"<p>{' · '.join(f'<a href={chr(34)}{role}/motion/cels/{row["part"]}/{i:02}.png{chr(34)}>{label}</a>' for i, label in enumerate(('静态','局部帧一','局部帧二')))}</p></article>"
            for row in rig["partTracks"]
        )
        sections.append(
            f"<h2 id='{role}'>{NAMES[role]}</h2><section class='pixel'>{tiles}</section>"
            f"<p><a href='{role}/effects/breathing.gif'>呼吸</a> · <a href='{role}/effects/aura.gif'>光环</a> · "
            f"<a href='{role}/effects/scene-light.gif'>场景粒子</a> · <a href='{role}/motion/rig.json'>时间线和像素范围</a> · "
            f"<a href='{role}/motion/all-64-frames.png'>全部 64 帧</a></p><section class='pixel tracks'>{tracks}</section>"
        )
    intro = (
        "<p><a href='../index.html'>返回总览</a></p><h1>Classic 分部位动作</h1>"
        "<p>64 帧 · 7.68 秒 · 独立部位帧、布面呼吸、材质闪光和人物外粒子。</p>"
        "<p><a href='all-thirteen-animated.gif'>全员场景</a> · <a href='all-thirteen-characters.gif'>全员素底</a> · "
        "<a href='all-thirteen-actions.gif'>全员无闪光动作</a> · <a href='character-motion-report.json'>分部位核验记录</a></p>"
        f"<nav>{roles}</nav>"
    )
    path.write_text(page("Classic 分部位动作", intro + "".join(sections),
                         ".tracks{grid-template-columns:repeat(auto-fit,minmax(135px,1fr));margin-bottom:32px}"
                         ".tracks img{height:132px;background:#323b50}"), encoding="utf-8")


def gpt_contrast(style):
    role = LATEST / style / "gpt"
    base = np.asarray(open_image(role / "character.png"), dtype=np.float32)
    old = np.asarray(open_image(PREVIOUS / style / "gpt/background.png"), dtype=np.float32)
    new = np.asarray(open_image(role / "background.png"), dtype=np.float32)
    weights = np.array([.2126, .7152, .0722])
    char_luma = base[:, :, :3] @ weights
    yy, xx = np.indices(char_luma.shape)
    focus = (base[:, :, 3] >= 240) & (char_luma >= 150) & (yy < base.shape[0]*.92)
    per_pixel = lambda image: np.abs(char_luma - image[:, :, :3] @ weights)[focus]
    def metrics(image):
        gap = per_pixel(image)
        return {"median": round(float(np.median(gap)), 1), "p10": round(float(np.quantile(gap, .10)), 1),
                "samples": int(focus.sum())}
    return {"metric": "absolute eight-bit luma gap on the same current pale character pixels",
            "previous": metrics(old), "new": metrics(new)}


def overview(output, role_results, style):
    stills = [result[1] for result in role_results]
    paths = []
    tile = SIZE if style == "classic" else (210, 339)
    sheet(stills, 7, tile).save(output / "all-thirteen.png")
    if style == "classic":
        for title, result_index in [("animated", 2), ("actions", 3), ("characters", 4)]:
            frames = [sheet([result[result_index][frame] for result in role_results], 7, SIZE) for frame in range(COUNT)]
            paths.append(save_gif(output / f"all-thirteen-{title}.gif", frames))
    return paths


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", choices=("classic", "fashion"))
    args = parser.parse_args()
    configuration = {
        (row["style"], row["id"]): row for row in read_json(LATEST / "tools/backgrounds.json")
    }
    styles = [args.only] if args.only else ["classic", "fashion"]
    for style in styles:
        output = LATEST / style
        role_results = [export_role(style, role, index, configuration, output) for index, role in enumerate(IDS)]
        all_frames = overview(output, role_results, style)
        if style == "classic":
            rigs = [result[5] for result in role_results]
            motion_page(rigs, output / "motion-review.html")
            write_json(output / "character-motion-report.json", {
                "frameCount": COUNT, "delayMs": DELAY, "characters": rigs, "overviewDecode": all_frames,
            })
    write_gallery()


def write_gallery():
    complete = all((LATEST / style / "all-thirteen.png").is_file() for style in ("classic", "fashion"))
    complete &= (LATEST / "classic/character-motion-report.json").is_file()
    if not complete:
        return
    groups = {style: [read_json(LATEST / style / role / "manifest.json") for role in IDS]
              for style in ("classic", "fashion")}
    contrast = {style: gpt_contrast(style) for style in groups
                if (PREVIOUS / style / "gpt/background.png").is_file()}
    characters = [r for rows in groups.values() for r in rows]
    write_json(LATEST / "manifest.json", {"date": DATE, "characters": characters,
               "gptBackgroundContrast": contrast})
    images = [gif for character in groups["classic"] for gif in character["gifDecode"]]
    motion_report = read_json(LATEST / "classic/character-motion-report.json")
    write_json(LATEST / "export-check.json", {
        "characters": len(characters), "components": sum(c["componentCount"] for c in characters),
        "backgroundsGenerated": sum(c["background"]["mode"] == "ImageGen" for c in characters),
        "decodes": images + motion_report["overviewDecode"] +
        [r["decode"] for item in motion_report["characters"] for r in item["partTracks"]],
        "gptBackgroundContrast": contrast,
    })
    sections = []
    for style, rows in groups.items():
        links = f"<a href='{style}/all-thirteen.png'>全员 PNG</a>"
        if style == "classic":
            links += (" · <a href='classic/motion-review.html'>分部位动作预览</a> · "
                      "<a href='classic/all-thirteen-animated.gif'>全员场景 GIF</a>")
        sections.append(f"<h2>{style.title()}</h2><p>{links}</p><section id='{style}'>"
                        + "".join(map(image_card, rows)) + "</section>")
    intro = (
        f"<h1>LLM Show Latest</h1><p>{DATE} · 13 位角色，Classic / Fashion 各一套。</p>"
        "<p><a href='README.md'>导出说明</a> · <a href='manifest.json'>来源与背景提示词</a> · "
        "<a href='export-check.json'>核验记录</a> · <a href='previous/index.html'>上一版</a></p>"
    )
    (LATEST / "index.html").write_text(page("LLM Show Latest", intro + "".join(sections)), encoding="utf-8")


if __name__ == "__main__":
    main()
