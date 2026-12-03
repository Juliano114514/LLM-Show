"""Render discrete pixel cels and independent light tracks for the Classic export."""

from math import cos, pi
import numpy as np
from PIL import Image, ImageDraw

SIZE = 140, 226
COUNT = 64
ORDER = ("back", "hair-back", "legs", "bottom", "top-body", "face", "hair-front", "prop", "top-arms", "headwear")
# Native pixel rectangles and the height of the closed lid in each face image.
EYES = {
    "gpt": (70, 76, 73, (56, 66), (73, 83)),
    "deepseek": (68, 75, 72, (57, 67), (74, 84)),
    "claude": (69, 76, 73, (56, 67), (73, 84)),
    "grok": (68, 75, 72, (55, 67), (73, 85)),
    "qwen": (69, 76, 73, (56, 67), (73, 84)),
    "gemini": (68, 76, 73, (56, 67), (72, 84)),
    "glm": (70, 75, 73, (56, 67), (72, 83)),
    "hunyuan": (70, 77, 74, (56, 67), (73, 84)),
    "kimi": (69, 76, 73, (56, 66), (73, 84)),
    "llama": (70, 77, 73, (73, 85)),  # Her other eye already winks.
    "minimax": (69, 77, 73, (55, 67), (72, 84)),
    "mistral": (69, 78, 74, (56, 67), (73, 84)),
    "seed": (69, 77, 73, (55, 67), (72, 84)),
}
# These points select visible loose ends or fold highlights. Free contours are
# nudged only in the recorded region. Contact areas use internal cels instead.
# One row per character, in the order of POINT_LAYERS.
POINT_LAYERS = ("back", "hair-back", "hair-front", "legs", "bottom", "top-body", "top-arms", "headwear", "prop")
POINTS = {
    "gpt":      [(23, 119), (101, 145), (86, 93), (55, 204), (101, 190), (69, 103), (91, 128), (85, 46), (117, 92)],
    "deepseek": [(120, 130), (25, 135), (44, 88), (73, 207), (85, 178), (69, 103), (49, 124), (68, 42), (105, 102)],
    "claude":   [None, (94, 146), (47, 104), (64, 205), (94, 184), (74, 102), (88, 134), (85, 61), (56, 102)],
    "grok":     [(107, 193), (110, 137), (85, 94), (72, 205), (95, 188), (67, 106), (94, 127), (65, 34), (24, 49)],
    "qwen":     [None, (97, 140), (87, 123), (68, 208), (94, 185), (73, 104), (48, 116), (62, 46), (45, 88)],
    "gemini":   [(45, 192), (108, 162), (44, 101), (84, 203), (68, 151), (74, 106), (43, 119), (88, 44), (114, 93)],
    "glm":      [(112, 199), (90, 164), (86, 143), (58, 203), (84, 184), (68, 107), (83, 125), (37, 53), (69, 122)],
    "hunyuan":  [(102, 191), (112, 146), (52, 109), (49, 207), (80, 183), (66, 105), (96, 131), (90, 58), (68, 133)],
    "kimi":     [None, (99, 153), (88, 101), (72, 201), (94, 186), (69, 103), (93, 128), (96, 53), (84, 150)],
    "llama":    [(100, 150), (101, 121), (93, 101), (85, 208), (85, 179), (73, 103), (98, 128), (85, 34), None],
    "minimax":  [None, (92, 90), (91, 79), (43, 205), (77, 153), (69, 104), (99, 111), (74, 40), (124, 56)],
    "mistral":  [(16, 168), (26, 136), (84, 94), (70, 208), (102, 192), (65, 102), (99, 120), (37, 26), (116, 80)],
    "seed":     [(130, 65), (112, 90), (89, 74), (89, 198), (81, 139), (68, 102), (116, 102), (92, 45), (39, 107)],
}
TRACKS = {
    "back": ("翼尾或披挂末端", "contour", (11, 12), 31, 4),
    "hair-back": ("后发发梢", "contour", (7, 11), 32, 8),
    "hair-front": ("鬓角和额发局部", "contour", (5, 7), 26, 13),
    "legs": ("鞋面反光，鞋底固定", "finish", (5, 5), 32, 19),
    "bottom": ("裙褶与下摆受光，腰线固定", "fold", (12, 13), 32, 14),
    "top-body": ("胸前布面呼吸，领口和腰线固定", "fold", (11, 10), 32, 0),
    "top-arms": ("袖褶随呼吸延迟起伏，手与手腕固定", "fold", (7, 9), 32, 3),
    "headwear": ("头饰边珠高光", "finish", (5, 5), 29, 21),
    "prop": ("持物材质亮点，握点固定", "finish", (6, 5), 32, 25),
    "face": ("眼睑开、半闭、闭", "blink", (0, 0), 32, 0),
}
TINTS = {
    "gpt": "#d3c9ff", "deepseek": "#93cbfa", "claude": "#ffce86", "grok": "#ffc688",
    "qwen": "#c3dfff", "gemini": "#c2b7ff", "glm": "#c3d9dd", "hunyuan": "#ffc686",
    "kimi": "#c4d9ff", "llama": "#f4db9c", "minimax": "#ffbba5", "mistral": "#ffd091", "seed": "#83f0f3",
}
MOTIFS = {
    "gpt": "star", "deepseek": "bubble", "claude": "petal", "grok": "ember", "qwen": "rain",
    "gemini": "star", "glm": "leaf", "hunyuan": "coin", "kimi": "star", "llama": "thread",
    "minimax": "film", "mistral": "leaf", "seed": "chip",
}


def empty(size=SIZE):
    return Image.new("RGBA", size)


def stack(frames, size=SIZE):
    result = empty(size)
    for frame in frames:
        result.alpha_composite(frame)
    return result


def blink_cel(image, role, stage):
    top, bottom, lid, *eyes = EYES[role]
    original = np.asarray(image)
    result = original.copy()
    for x0, x1 in eyes:
        eye = original[top:bottom, x0:x1]
        dark = tuple(eye.reshape((-1, 4))[np.argmin(eye[:, :, :3].sum(axis=2))])
        fresh = original.copy()
        for y in range(top, bottom):
            for x in range(x0, x1):
                if original[y, x, 3] == 0:
                    continue
                # Pick intact cheek tones below the iris and keep the original alpha.
                cheek_y = bottom + (y - top) // 4
                cheek_x = max(56, min(82, x))
                if original[cheek_y, cheek_x, 3]:
                    fresh[y, x, :3] = original[cheek_y, cheek_x, :3]
        for x in range(x0, x1):
            arc = 1 if x < x0 + 2 or x >= x1 - 2 else 0
            if stage == 1:
                y = lid - 1 - arc
                result[top:y, x] = fresh[top:y, x]
            else:
                y = lid + arc
                result[top:bottom, x] = fresh[top:bottom, x]
            if original[y, x, 3]:
                blend = .65 if arc else .91
                result[y, x, :3] = (
                    fresh[y, x, :3] * (1 - blend) + np.array(dark[:3]) * blend
                ).round()
    return Image.fromarray(result)


def snap(point, mask):
    y, x = np.nonzero(mask)
    if not len(x):
        return None
    px, py = point
    at = np.argmin((x - px)**2 + (y - py)**2)
    return int(x[at]), int(y[at])


def local_cel(image, point, radius, kind, amount):
    original = np.asarray(image)
    y, x = np.indices(original.shape[:2])
    px, py = point
    rx, ry = radius
    dist = ((x - px) / rx)**2 + ((y - py) / ry)**2
    influence = np.clip(1 - dist, 0, 1)
    result = original.copy()
    if kind == "contour":
        shift = np.rint(amount * influence).astype(int)
        candidate = original[y, np.clip(x - shift, 0, SIZE[0] - 1)]
        result[shift != 0] = candidate[shift != 0]
    elif kind == "fold":
        shift = np.rint(amount * influence).astype(int)
        candidate = original[np.clip(y + shift, 0, SIZE[1] - 1), x]
        # Redraw the lit interior row. Keep every original coverage pixel.
        inside = (original[:, :, 3] == 255) & (candidate[:, :, 3] == 255) & (shift != 0)
        result[inside, :3] = candidate[inside, :3]
        lift = np.rint(9 * amount * influence)
        result[:, :, :3] = np.where(
            original[:, :, 3, None] > 0, np.clip(result[:, :, :3] + lift[:, :, None], 0, 255),
            result[:, :, :3],
        )
    else:
        strength = 27 * max(amount, 0) * influence
        result[:, :, :3] = np.where(
            original[:, :, 3, None] > 0, np.clip(result[:, :, :3] + strength[:, :, None], 0, 255),
            result[:, :, :3],
        )
    return Image.fromarray(result)


def track_steps(part, role_index):
    _, kind, _, period, phase = TRACKS[part]
    if kind == "blink":
        steps = [0] * COUNT
        for start in (11 + role_index % 6, 43 + (role_index * 3) % 7):
            steps[start:start+3] = [1, 2, 1]
        return steps
    steps = []
    for frame in range(COUNT):
        offset = (frame - phase - role_index % 4) % period
        if kind == "fold":
            wave = (1 - cos(2*pi*offset/period)) / 2
            steps.append(2 if wave >= .72 else 1 if wave >= .27 else 0)
        elif kind == "contour":
            steps.append(1 if 6 <= offset <= 14 else 2 if 18 <= offset <= 23 else 0)
        else:
            steps.append(1 if offset in (11, 13) else 2 if offset == 12 else 0)
    steps[0] = steps[-1] = 0
    return steps


def make_tracks(layers, role, role_index):
    points = dict(zip(POINT_LAYERS, POINTS[role]))
    covered = np.zeros(SIZE[::-1], dtype=bool)
    tracks = {}
    for part in reversed(ORDER):
        source = layers[part]
        alpha = np.asarray(source)[:, :, 3]
        visible = (alpha > 0) & ~covered
        covered |= alpha == 255
        label, kind, radius, _, _ = TRACKS[part]
        if not source.getbbox():
            continue
        if part == "face":
            cels = [source, blink_cel(source, role, 1), blink_cel(source, role, 2)]
            point = None
        else:
            point = snap(points[part], visible) or snap(points[part], alpha > 0)
            amounts = (1, -1) if kind == "contour" else (.51, 1)
            cels = [source] + [local_cel(source, point, radius, kind, a) for a in amounts]
        tracks[part] = {
            "label": label, "method": kind, "center": point,
            "visibleSourcePixels": int(visible.sum()), "cels": cels, "steps": track_steps(part, role_index),
        }
    return tracks


def star(draw, x, y, color, arms):
    draw.point((x, y), fill="#fff6dc")
    for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        draw.line((x + dx, y + dy, x + dx * arms, y + dy * arms), fill=color)


def material_track(tracks, role, index, frame):
    overlay = empty()
    draw = ImageDraw.Draw(overlay)
    for k, layer in enumerate(("headwear", "prop", "bottom", "top-body", "legs")):
        if layer not in tracks:
            continue
        point = tracks[layer]["center"]
        moment = (frame + index*3 + k*9) % 32
        if not point or moment not in (21, 22, 23):
            continue
        x, y = point
        star(draw, x, y, TINTS[role], 2 if moment == 22 else 1)
    return overlay


def stage_lights(size, role, phase, count, character_mask, far=False):
    image = empty(size)
    draw = ImageDraw.Draw(image)
    scale = size[0] // 140
    motif = MOTIFS[role]
    tint = TINTS[role]
    # Perimeter trajectories are closed loops. No dust crosses the face or
    # the dark central backdrop reserved for GPT's pale silhouette.
    for i in range(9 if far else 6):
        t = phase/count
        band = (8 if far else 18) + 5*i % 17
        direction = -1 if i % 2 else 1
        x = round((band if direction == 1 else 139-band) + 3*cos(2*pi*(t+i/7)))
        y = round((24 + i*(18 if far else 23)) + (5 if far else 9)*cos(2*pi*(t+i/9)))
        pulse = (phase + i*9) % (count//2)
        if not far and pulse >= count//4:
            continue
        if character_mask.getpixel((x*scale, y*scale)) > 32:
            continue
        x, y = x*scale, y*scale
        bright = pulse < count//8
        color = tint if bright else (*tuple(int(tint[j:j+2], 16) for j in (1, 3, 5)), 140)
        if far or motif == "star":
            if bright and (i+phase//8) % 3 == 0:
                star(draw, x, y, color, scale)
            else:
                draw.rectangle((x, y, x+scale-1, y+scale-1), fill=color)
        elif motif in ("bubble", "coin"):
            draw.ellipse((x-scale, y-scale, x+scale, y+scale), outline=color, width=scale)
        elif motif in ("film", "chip"):
            draw.rectangle((x-scale, y, x+scale, y+scale), outline=color, width=scale)
        elif motif == "petal":
            draw.line((x, y, x+scale, y+scale), fill=color, width=scale)
            draw.point((x+scale, y), fill=color)
        else:
            dy = 3*scale if motif == "rain" else scale
            draw.line((x, y, x+scale, y-dy), fill=color, width=scale)
    return image
