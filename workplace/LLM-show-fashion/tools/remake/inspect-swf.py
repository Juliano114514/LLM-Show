"""Read original fashion SWFs and their existing FFDec vector exports; never execute Flash."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
REPO = ROOT.parent
ARCHIVE = REPO / 'qq-show-fashion'
sys.path.insert(0, str(ROOT / 'tools/native'))
from collect import inspect_swf

OUT = ROOT / 'ai-workspace/workspace' / 'research'
OUT.mkdir(parents=True, exist_ok=True)
records = []
for raw in sorted((ARCHIVE / 'fashion' / 'raw').glob('*.swf')):
    source = raw.read_bytes()
    svg = ARCHIVE / 'fashion' / 'extracted' / raw.name / 'frames' / '1.svg'
    tree = ET.fromstring(svg.read_text(encoding='utf-8'))
    paths = list(tree.iter('{http://www.w3.org/2000/svg}path'))
    strokes, widths, fills, commands = Counter(), Counter(), Counter(), Counter()
    original_widths, small_strokes = Counter(), Counter()
    groups = []
    for element in paths:
        attrs = element.attrib
        fills[attrs.get('fill', '(inherited)')] += 1
        if attrs.get('stroke', 'none') != 'none':
            strokes[attrs['stroke']] += 1
            widths[attrs.get('stroke-width', '(inherited)')] += 1
            original = attrs.get('{https://www.free-decompiler.com/flash}original-stroke-width')
            if original is not None:
                original_widths[original] += 1
            small = attrs.get('{https://www.free-decompiler.com/flash}has-small-stroke')
            if small is not None:
                small_strokes[small] += 1
        commands.update(re.findall(r'[MmLlHhVvQqCcSsTtAaZz]', attrs.get('d', '')))
    for group in tree.iter('{http://www.w3.org/2000/svg}g'):
        if 'id' in group.attrib:
            content = list(group.iter('{http://www.w3.org/2000/svg}path'))
            if content:
                groups.append({'id': group.attrib['id'], 'paths': len(content)})
    info = inspect_swf(source)
    records.append({
        'id': raw.stem, 'source': raw.relative_to(REPO).as_posix(),
        'sha256': hashlib.sha256(source).hexdigest(), 'bytes': len(source),
        'swf': info, 'svg': svg.relative_to(REPO).as_posix(),
        'vector': {'pathsInDefinitions': len(paths),
                   'shapeGroups': groups,
                   'gradientCount': sum(1 for e in tree.iter() if e.tag.rsplit('}', 1)[-1] in ('linearGradient', 'radialGradient')),
                   'placedUses': sum(1 for e in tree.iter() if e.tag.rsplit('}', 1)[-1] == 'use'),
                   'transforms': dict(Counter(e.attrib['transform'] for e in tree.iter() if 'transform' in e.attrib)),
                   'strokeColors': dict(strokes), 'strokeWidthsBeforeTransform': dict(widths),
                   'ffdecOriginalStrokeWidths': dict(original_widths), 'ffdecSmallStrokeFlags': dict(small_strokes),
                   'topFills': fills.most_common(15), 'pathCommands': dict(commands)}
    })

summary = {'rawCount': len(records),
           'stageDimensions': dict(Counter(f"{r['swf']['stage_width']}x{r['swf']['stage_height']}" for r in records)),
           'shapeDefinitions': sum(r['swf']['shape_count'] for r in records),
           'bitmapDefinitions': sum(r['swf']['bitmap_count'] for r in records),
           'interpretation': 'Raw SWF headers/tags are parsed again. SVG style counts describe exported definitions, not independent garments or visible brushstrokes. Line widths require placement-transform context. Art scores require actual visual review.'}
(OUT / 'swf-vector-analysis.json').write_text(json.dumps({'summary': summary, 'items': records}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
selected = ['1000016-436', '1000018-406', '1000017-448', '1001072-442', '1023350-421', '1023351-421', '1023352-421', '1016674-421', '1014731-482', '1026879-482', '1016979-421', '1017617-421', '1017839-421', '1012663-421', '1005959-415', '1017705-488']
(OUT / 'selected-swf-analysis.json').write_text(json.dumps([r for r in records if r['id'] in selected], ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(summary, ensure_ascii=False))
for r in records:
    if r['id'] in selected:
        print(json.dumps({'id': r['id'], 'shapes': r['swf']['shape_count'], 'paths': r['vector']['pathsInDefinitions'], 'strokes': r['vector']['strokeColors'], 'widths': r['vector']['strokeWidthsBeforeTransform']}, ensure_ascii=False))
