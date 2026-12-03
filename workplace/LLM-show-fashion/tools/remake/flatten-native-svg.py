"""Flatten existing FFDec placement graphs without changing path data or paint."""
from pathlib import Path
import json
import re
import sys
import xml.etree.ElementTree as ET

SVG = 'http://www.w3.org/2000/svg'
XL = 'http://www.w3.org/1999/xlink'
ET.register_namespace('', SVG)
ET.register_namespace('xlink', XL)
ET.register_namespace('ffdec', 'https://www.free-decompiler.com/flash')
IDENTITY = [1, 0, 0, 1, 0, 0]

def control_bounds(d, matrix):
    """Control hull in stage space; used only for conservative semantic selection."""
    tokens = re.findall(r'[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?', d or '')
    sizes = {'M':2,'L':2,'T':2,'C':6,'Q':4,'S':4,'H':1,'V':1,'A':7}
    points=[]; x=y=sx=sy=0; i=0; command=None
    while i<len(tokens):
        if tokens[i].isalpha():
            command=tokens[i];i+=1
            if command.upper()=='Z':
                x,y=sx,sy;command=None;continue
        if command is None or command.upper() not in sizes:
            continue
        size=sizes[command.upper()]
        if i+size>len(tokens) or any(v.isalpha() for v in tokens[i:i+size]):
            continue
        values=[float(v) for v in tokens[i:i+size]];i+=size
        relative=command.islower(); kind=command.upper()
        if kind=='H':
            x=values[0]+(x if relative else 0);points.append((x,y))
        elif kind=='V':
            y=values[0]+(y if relative else 0);points.append((x,y))
        elif kind=='A':
            x=values[-2]+(x if relative else 0);y=values[-1]+(y if relative else 0);points.append((x,y))
        else:
            origin=(x,y)
            q=[(values[j]+(origin[0] if relative else 0),values[j+1]+(origin[1] if relative else 0)) for j in range(0,size,2)]
            points.extend(q);x,y=q[-1]
            if kind=='M':
                sx,sy=x,y;command='l' if relative else 'L'
    if not points:return None
    q=[(matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]) for x,y in points]
    return [min(p[0] for p in q),min(p[1] for p in q),max(p[0] for p in q),max(p[1] for p in q)]

def mul(a, b):
    return [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1],
            a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3],
            a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]]

def transform(value):
    result = IDENTITY
    for name, args in re.findall(r'(matrix|translate|scale|rotate)\s*\(([^)]*)\)', value or ''):
        q = [float(n) for n in re.findall(r'[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?', args)]
        if name == 'matrix':
            matrix = q
        elif name == 'translate':
            matrix = [1, 0, 0, 1, q[0], q[1] if len(q)>1 else 0]
        elif name == 'scale':
            matrix = [q[0], 0, 0, q[1] if len(q)>1 else q[0], 0, 0]
        else:
            import math
            angle = math.radians(q[0]); c, s = math.cos(angle), math.sin(angle)
            matrix = [c, s, -s, c, 0, 0]
            if len(q)>2:
                matrix = mul(mul([1,0,0,1,q[1],q[2]], matrix), [1,0,0,1,-q[1],-q[2]])
        result = mul(result, matrix)
    return result

def flatten(file):
    tree = ET.fromstring(file.read_text(encoding='utf-8'))
    ids = {node.attrib['id']: node for node in tree.iter() if 'id' in node.attrib}
    paints = [node for node in tree.iter() if node.tag.rsplit('}', 1)[-1] in ('linearGradient','radialGradient','clipPath','mask')]
    has_placed_clip = any('clip-path' in node.attrib for node in tree.iter() if node.tag.rsplit('}',1)[-1] in ('g','use'))
    gradients = {}
    for node in paints:
        if node.tag.endswith('Gradient'):
            gradients[node.attrib['id']] = [s.attrib.get('stop-color', '') for s in node if s.tag.endswith('stop')]
    paths = []
    def visit(node, matrix, stack=(), clips=()):
        name = node.tag.rsplit('}', 1)[-1]
        if name in ('defs','linearGradient','radialGradient','clipPath','mask'):
            return
        matrix = mul(matrix, transform(node.attrib.get('transform')))
        if 'clip-path' in node.attrib:
            clips=clips+({'matrix':matrix[:],'clipPath':node.attrib['clip-path']},)
        if name == 'use':
            ref = node.attrib.get('{'+XL+'}href', node.attrib.get('href','')).removeprefix('#')
            if not ref or ref not in ids or ref in stack or len(stack)>32:
                raise ValueError(f'Invalid placement graph in {file.name}: {ref}')
            matrix = mul(matrix, [1,0,0,1,float(node.attrib.get('x',0)),float(node.attrib.get('y',0))])
            visit(ids[ref], matrix, stack+(ref,), clips)
            return
        if name in ('path','polygon','polyline','circle','ellipse','rect','line'):
            attrs = dict(node.attrib)
            attrs.pop('transform', None)
            attrs.pop('id', None)
            copied = ET.Element(node.tag, attrs)
            markup = ET.tostring(copied, encoding='unicode')
            paths.append({'markup':markup, 'matrix':matrix, 'attrs':attrs, 'controlBounds':control_bounds(attrs.get('d'),matrix), 'definitionId':stack[-1] if stack else None, 'placedPathIndex':len(paths), 'clipWrappers':list(clips)})
            return
        for child in node:
            visit(child, matrix, stack, clips)
    visit(tree, IDENTITY)
    # A placed clipping graph can reference native shape definitions. Preserve its
    # original defs in that case, rather than leaving dangling internal <use>s.
    definitions=list(tree.find('{'+SVG+'}defs')) if has_placed_clip else paints
    return {'defs': ''.join(ET.tostring(node, encoding='unicode') for node in definitions), 'gradients':gradients, 'paths':paths}

request = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
repo = Path(request['repo'])
result = {}
for stem in request['ids']:
    if not re.fullmatch(r'\d{7}-\d{3}', stem):
        raise ValueError('Invalid controlled source ID')
    file = Path(request.get('sourceFiles',{}).get(stem, repo / 'qq-show-fashion' / 'fashion' / 'extracted' / (stem+'.swf') / 'frames' / '1.svg'))
    result[stem] = flatten(file)
Path(sys.argv[2]).write_text(json.dumps(result, ensure_ascii=False), encoding='utf-8')
print(json.dumps({'sources':len(result),'placedPaths':sum(len(r['paths']) for r in result.values())}))
