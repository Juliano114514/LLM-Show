"""Kimi R28: two connected waist details, preserving existing pose adapters."""
from pathlib import Path
import hashlib
import json
import re
import xml.etree.ElementTree as ET

B = Path('workplace/LLM-show-fashion/ai-workspace/workspace/kimi/r06-standard')
O = Path('workplace/LLM-show-fashion/results/R28/kimi')


def p(d, fill, stroke='none', width=.18):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def line(d, color, width):
    return p(d, 'none', color, width)


OLD_WAIST = 'M58.2 78.3Q68.6 82.1 80.9 78.4Q78.5 86.8 80 94.8L81.9 100.9Q70.1 104.3 57.6 101.2Q60 91 58.2 78.3Z'
NEW_WAIST = 'M58.2 78.3Q68.6 82.1 80.9 78.4Q78.5 86.8 80 94.8L81.9 100.9L69.5 105.2L57.6 101.2Q60 91 58.2 78.3Z'
OLD_DARK = 'M60 99.1Q69.2 102.2 80.7 99.5'
OLD_LIGHT = 'M60.4 98.8Q69.2 101.4 80 99.1'
NEW_DARK = 'M58.2 101.4L69.5 105.5L81.3 101.2'
NEW_LIGHT = 'M59 100.8L69.5 104.5L80.8 100.5'
point = '<g data-component="kimi-r28-short-waist-point-facing">'
point += p('M61.8 101.2L69.5 104.6L76.9 101.2L71.2 102.3L67.3 102.3Z', '#3a3852')
point += p('M58.3 101L61.6 101.5L69.5 104.8L69.5 105.2L57.6 101.2Z', '#222b42')
point += '</g>'


def top(s):
    assert s.count(OLD_WAIST) in [2,3], 'waist shape/masks changed before authoring'
    s = s.replace(OLD_WAIST, NEW_WAIST)
    root = s.index('<g data-component="kimi-navy-busk"')
    end = s.index('/>', s.index('<path', root)) + 2
    s = s[:end] + point + s[end:]
    def lower_edge(match):
        return re.sub(r'stroke-width="[^"]+"', 'stroke-width="0.24"', match.group().replace(OLD_DARK,NEW_DARK))
    s, n = re.subn(r'<path\b[^>]*d="' + re.escape(OLD_DARK) + r'"[^>]*/>', lower_edge, s)
    assert n == 1
    assert s.count(OLD_LIGHT) == 1
    return s.replace(OLD_LIGHT, NEW_LIGHT)


OLD_CLEF = 'M58 103Q55.1 107.4 53.2 111.9Q51.8 114.3 50.8 112.6Q49.7 110.7 51.9 109.7Q54 109 54.9 111.7Q55.7 115.5 53.4 118.8'
clef = '<g data-component="kimi-r28-independent-clef-blue-link-lower-moon">'
# The original 58,103 waist root remains. This thin suspension is distinct
# from the existing large crescent's 60.9,98.1 -> 48.6,113.1 chain.
clef += '<g data-component="kimi-r28-clef-suspension">'
clef += line('M58 103Q55.8 104.9 54.5 108.5', '#bfb4ab', .25)
clef += '</g><g data-component="kimi-r28-treble-clef-body">'
# The standard portrait crop, rather than a generic glyph, governs its long
# axis and visible central ring. Two fixed-width strokes form those surfaces;
# short highlights never retrace a complete ring or invent a back clasp.
clef += line('M54.6 107.5Q54 108.4 53.9 109.5L53.3 116.8Q53.1 118.1 54 117.7', '#d9d1c3', .4)
clef += line('M54.4 111.8C53.3 111.2 51.7 111.9 51.6 113.4C51.4 115.4 54.2 115.8 55 114.1C55.6 112.7 54.1 111.6 53.1 112.3', '#d9d1c3', .4)
clef += line('M54.3 108.1L54.1 109M51.8 113Q51.5 114 52.2 114.7M53.6 117.8L54 117.7', '#faf0df', .16)
clef += '</g><g data-component="kimi-r28-short-blue-connector">'
clef += line('M54 118L54.1 118.9', '#b8afb0', .22)
clef += p('M54.1 118.8L54.7 119.5L54.2 120.4L53.6 119.6Z', '#6b94b5', '#a8a9b8', .14)
clef += p('M54.1 119L54.3 119.6L53.9 119.9L53.8 119.6Z', '#b2cadf')
clef += '<ellipse cx="54.05" cy="120.92" rx=".3" ry=".43" fill="none" stroke="#c9c0b7" stroke-width=".2"/>'
clef += '</g><g data-component="kimi-r28-lower-small-crescent">'
clef += p('M54.4 121.4C53.1 121.4 52.4 122.3 52.8 123.2C53.2 124 54.2 123.4 54.8 122.7C54.4 124.2 53.2 125 52.2 124.3C51.1 123.4 52 121.3 54.4 121.4Z', '#c9beb0', '#7d7385', .16)
clef += p('M52.2 123.3Q52.6 124.3 53.8 124.1Q52.9 124.9 52.2 124.3Q51.7 123.8 51.8 123.1Z', '#96909f')
clef += line('M52.2 122.2Q51.7 123.4 52.3 123.9', '#f8edda', .16)
clef += '</g></g>'


def prop(s):
    assert s.count(OLD_CLEF) == 1
    s, n = re.subn(r'<path\b[^>]*d="' + re.escape(OLD_CLEF) + r'"[^>]*/>', clef, s)
    assert n == 1
    s, n = re.subn(r'<ellipse\b(?=[^>]*cx="52\.4")(?=[^>]*cy="111\.9")[^>]*/>', '', s)
    assert n == 1, 'old simplified ring must be removed once'
    return s


def arm_occlusion(pose):
    """Use the existing pose silhouette only as an invisible binding mask.

    Definition masks/clip paths retain their original paint semantics. Only
    the visible arm/hand paint becomes black for the outer luminance mask.
    No anatomy coordinate, length, axis or hand position is changed.
    """
    ET.register_namespace('', 'http://www.w3.org/2000/svg')
    ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')
    inner = ''
    for name in ['left-arm', 'hands']:
        root = ET.fromstring((B/'compatibility'/pose/'anatomy'/(name+'.svg')).read_text())
        def blacken(element, definition=False):
            tag=element.tag.split('}')[-1]
            definition = definition or tag in ['defs','mask','clipPath']
            if not definition and tag in ['path','rect','circle','ellipse','polygon','polyline']:
                if element.get('fill','black') != 'none':
                    element.set('fill','#000')
                if element.get('stroke','none') != 'none':
                    element.set('stroke','#000')
            for child in element:
                blacken(child,definition)
        blacken(root)
        source=''.join(ET.tostring(child,encoding='unicode') for child in root)
        for identity in sorted(set(re.findall(r'\bid="([^"]+)"',source)),key=len,reverse=True):
            new='ki28-'+pose+'-'+name+'-'+identity
            source=source.replace('id="'+identity+'"','id="'+new+'"').replace('url(#'+identity+')','url(#'+new+')').replace('href="#'+identity+'"','href="#'+new+'"')
        inner += source
    identity='kimi-r28-'+pose+'-clef-occlusion'
    mask='<defs><mask id="'+identity+'" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><path d="M0 0H140V226H0Z" fill="#fff"/>'+inner+'</mask></defs>'
    return '<g data-adapter="kimi-r28-existing-arm-hand-occlusion">'+mask+clef.replace('<g data-component="kimi-r28-independent-clef-blue-link-lower-moon">','<g data-component="kimi-r28-independent-clef-blue-link-lower-moon" mask="url(#'+identity+')">',1)+'</g>'


manifest = json.loads((O/'before-manifest.json').read_text())
for name, fn in [('top',top), ('prop',prop)]:
    before = (O/('before-'+name+'.svg')).read_text()
    after = fn(before)
    ET.fromstring(after)
    (B/'parts'/(name+'.svg')).write_text(after)
    if name == 'prop':
        (O/'clef-chain-only.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226">'+clef+'</svg>')
    for pose, spec in manifest['poses'].items():
        old = (O/'before-compatible'/pose/(name+'.svg')).read_text()
        result = fn(old)
        if name == 'prop':
            assert result.count(clef) == 1
            result=result.replace(clef,arm_occlusion(pose),1)
        ET.fromstring(result)
        target = B/'compatibility'/spec['layers'][name]
        target.write_text(result)
        spec['hashes']['layers.'+name] = hashlib.sha256(target.read_bytes()).hexdigest()
(B/'compatibility/manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Kimi R28: standard and all 12 existing top/prop adapters updated locally.')
