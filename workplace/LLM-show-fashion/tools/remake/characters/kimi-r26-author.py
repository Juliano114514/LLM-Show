"""Kimi R26: original flat cloth planes over the retained R24 skirt silhouettes."""
from pathlib import Path
import hashlib
import json
import xml.etree.ElementTree as ET

BASE = Path('workplace/LLM-show-fashion/ai-workspace/workspace/kimi/r06-standard')
OUT = Path('workplace/LLM-show-fashion/results/R26/kimi')
NS = 'http://www.w3.org/2000/svg'


def plane(points, color):
    return f'<path d="M{points}Z" fill="{color}"/>'


def lines(points, color='#a995bc'):
    return f'<path d="M{points}" fill="none" stroke="{color}" stroke-width=".2" stroke-linejoin="round" stroke-linecap="round"/>'


def replace_paint(source, component, paint, base=None):
    start = source.index('<g data-component="' + component + '"')
    end = source.index('</g></g>', start)
    cut = source.index('<g clip-path=', start)
    body = source.index('>', cut) + 1
    if base:
        old = source[start:cut]
        # Only the visible base, not the clipping silhouette, changes color.
        old = old.replace('fill="url(#ki24-ivory)"', f'fill="{base}"')
        source = source[:start] + old + source[cut:]
        body = source.index('>', source.index('<g clip-path=', start)) + 1
        end = source.index('</g></g>', start)
    return source[:body] + paint + source[end:]


s = (OUT / 'before-bottom.svg').read_text()
# A different light value and independent short valleys belong to each skirt
# sheet. Long planes begin at the original waist; no new leg-covering silhouette.
low = plane('52 156L57 159L60 165L64 164L68 169L72 168L76 173L81 172L85 176L90 175L95 180L99 174L99 184L48 184L48 158', '#b7a3c9')
low += plane('55 158L58 159L60 163L61 166L57 163', '#eee4f2')
low += plane('65 164L68 164L71 169L73 172L69 170', '#f1e8f5')
low += plane('78 170L81 171L84 175L84 177L81 175', '#e8dced')
low += plane('90 173L93 174L96 178L95 180L93 177', '#d6c3e2')
low += lines('52 160L55 162M65 166L68 168M77 172L79 174M89 176L91 177', '#f8f0f8')
s = replace_paint(s, 'kimi-r24-low-ivory-slip', '<g data-component="kimi-r26-low-slip-turns">' + low + '</g>')

middle = plane('56 106L54 129L50 146L50 151L54 155L57 155L54 150L57 132L58 111', '#d2bfdc')
middle += plane('66 105L63 126L62 147L63 155L67 160L70 160L66 152L66 131L68 111', '#e9dfef')
middle += plane('73 105L72 126L74 145L78 160L82 166L86 169L84 162L79 146L77 126L77 110', '#e3d5eb')
middle += plane('82 123L83 141L88 156L94 169L96 171L96 166L91 154L87 137', '#c1abd1')
middle += plane('49 150L54 152L58 156L61 156L64 159L68 160L72 163L76 164L80 167L84 168L87 169L90 168L94 171L97 167L98 176L47 176', '#bba4cd')
middle += plane('52 151L56 152L59 156L59 158L56 156', '#f6eef8')
middle += plane('65 158L68 158L73 163L75 166L72 165L69 162', '#f3eaf6')
middle += plane('79 164L82 165L85 168L85 171L82 169', '#eadced')
middle += plane('89 168L92 168L95 171L95 174L92 171', '#e9d9ed')
middle += lines('49 152L51 154M60 157L62 158M74 164L76 166M86 169L88 170', '#f7eef8')
s = replace_paint(s, 'kimi-r24-middle-ivory-flounce', '<g data-component="kimi-r26-middle-draped-sheet">' + middle + '</g>', '#e1d5e9')

front = plane('61 101L58 113L56 126L56 136L52 146L54 148L59 139L61 130L60 119L63 107', '#cfbbdb')
front += plane('64 103L62 117L63 128L62 141L60 149L63 152L66 144L67 132L66 120L67 105', '#fbf5fb')
front += plane('69 103L68 118L69 130L68 143L68 152L70 155L72 146L73 132L71 117L71 104', '#d5c2df')
front += plane('73 104L74 117L73 129L75 143L78 153L82 159L85 161L82 151L79 139L78 125L77 109', '#f7eff8')
front += plane('79 105L81 117L80 129L83 143L88 157L91 163L94 164L90 152L87 140L86 124L83 110', '#cdb6db')
# Broad turnbacks vary in width and length; highlights stop at fold roots.
front += plane('47 142L51 143L55 146L58 147L61 150L64 150L69 153L73 154L77 156L81 157L85 160L89 160L93 163L97 163L97 170L46 170', '#c0a8cf')
front += plane('48 143L51 144L53 146L52 148L49 146', '#f7edf7')
front += plane('56 146L59 146L62 150L61 152L58 150', '#faf2fa')
front += plane('64 149L67 150L71 154L70 156L67 154', '#f5eaf6')
front += plane('73 153L76 153L80 157L79 160L76 157', '#f8eef9')
front += plane('82 157L85 158L88 162L87 164L84 162', '#eee0f2')
front += plane('90 160L93 161L96 165L96 167L93 165', '#e4d1ec')
front += lines('50 144L52 145M58 147L60 148M66 151L68 152M76 154L78 156M85 159L86 161M94 163L95 165', '#fff8fc')
# Preserve the existing visible staff placement; no added random decoration.
old = ET.fromstring((OUT / 'before-bottom.svg').read_text())
for group in old.iter():
    if group.get('data-component') == 'kimi-r24-front-ivory-turned-flounce':
        for p in list(group)[2]:
            if p.get('opacity') == '.56':
                front += ET.tostring(p, encoding='unicode').replace('ns0:', '').replace(':ns0', '')
s = replace_paint(s, 'kimi-r24-front-ivory-turned-flounce', '<g data-component="kimi-r26-front-waist-fan-and-wide-turnbacks">' + front + '</g>', '#eee5f2')

# Local cloth reverses at the existing navy stepped opening. These are closed
# polygon planes, not thicker outlines or a copied native garment.
for component, extra in [
    ('kimi-r24-left-stepped-night-panel',
     plane('54 143L56 148L53 152L51 155L52 159L49 157L49 153', '#625070') +
     plane('50 164L49 168L49 171L52 175L50 177L46 174L46 170', '#665675') +
     plane('48 180L47 186L48 192L50 198L48 200L45 195L44 188', '#554961')),
    ('kimi-r24-right-stepped-night-panel',
     plane('82 138L84 143L86 147L86 151L84 155L87 157L89 153L88 148', '#70607e') +
     plane('88 163L87 168L88 173L92 178L95 180L92 174L91 168', '#71607b') +
     plane('101 180L105 180L108 181L112 179L110 183L107 184L104 182', '#87708f')),
]:
    start = s.index('<g data-component="' + component + '"')
    end = s.index('</g></g>', start)
    s = s[:end] + '<g data-component="kimi-r26-short-cloth-reverses">' + extra + '</g>' + s[end:]

ET.fromstring(s)
(BASE / 'parts/bottom.svg').write_text(s)
m = json.loads((BASE / 'compatibility/manifest.json').read_text())
changed = []
for name, pose in m['poses'].items():
    if 'bottom' in pose['layers']:
        target = BASE / 'compatibility' / pose['layers']['bottom']
        if hashlib.sha256(target.read_bytes()).hexdigest() != hashlib.sha256((OUT / 'before-bottom.svg').read_bytes()).hexdigest():
            raise ValueError('An existing bottom adapter differs: ' + name)
        target.write_text(s)
        pose['hashes']['layers.bottom'] = hashlib.sha256(target.read_bytes()).hexdigest()
        changed.append(name)
(BASE / 'compatibility/manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
print('Updated standard bottom and existing matching bottom layers:', ', '.join(changed))
