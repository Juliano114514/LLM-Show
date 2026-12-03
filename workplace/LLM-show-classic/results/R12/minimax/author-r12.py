from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
from hashlib import sha256
import json

HERE=Path(__file__).resolve().parent
SOURCE=HERE.parents[1]/'R11'/'minimax'/'src'
OUT=HERE/'src';OUT.mkdir(exist_ok=True)
def load(n):return Image.open(SOURCE/(n+'.png')).convert('RGBA')
def clipped(im,paths,box):
    original=im.copy();p=Image.new('RGBA',im.size);d=ImageDraw.Draw(p)
    for kind,pts,c in paths:
        if kind=='poly':d.polygon(pts,fill=c)
        else:d.line(pts,fill=c,width=1)
    for y in range(box[1],box[3]):
        for x in range(box[0],box[2]):
            if original.getpixel((x,y))[3]==255 and p.getpixel((x,y))[3]:im.putpixel((x,y),p.getpixel((x,y)))

# Matte ivory shirt: a shallow pressure plane falls from the lapel, then
# returns at the chest/waist. Short branches replace the old broad pale patch.
top=load('top-body')
clipped(top,[
 ('poly',[(64,102),(65,104),(68,105),(70,106),(67,107),(65,106),(64,104)],'#d6bdb2'),
 ('line',[(66,102),(68,103),(70,103)],'#fff3e5'),
 ('line',[(75,102),(73,104),(72,106)],'#c5a7a2'),
 ('line',[(74,103),(73,105),(71,107)],'#f5e4d2'),
 ('line',[(65,109),(68,110),(71,109)],'#e7d2c5'),
 ('line',[(65,108),(67,109),(70,108)],'#bfa09d'),
 ('line',[(68,107),(70,107),(72,106)],'#f6e4d2'),
 # Short sleeve-to-body seams and the neighboring turn, not a moved shoulder.
 ('line',[(56,95),(56,98),(58,101)],'#ab898c'),
 ('line',[(57,96),(57,98),(59,100)],'#e7d2c5'),
 ('line',[(83,97),(82,100),(82,103),(83,105)],'#a1808d'),
 ('line',[(81,98),(81,101),(82,102)],'#fdf0df'),
 # Right pink inner flap: darker folded side, narrow reflected ridge, and a
 # short underfold. It is distinct from the wider matte shirt light above.
 ('poly',[(91,145),(93,149),(95,158),(95,165),(93,160),(92,155),(90,150)],'#955b73'),
 ('line',[(92,146),(94,153),(96,161)],'#e9b7b2'),
 ('line',[(93,151),(94,157),(95,164)],'#74495f'),
 ('line',[(94,151),(95,156)],'#f5d3c8'),
 ('line',[(95,162),(96,166)],'#bb7d91'),
],(55,95,98,168))

# Existing sleeve silhouettes are unchanged. These are the cloth pixels around
# the openings, not new skin or a dark band across a biological wrist.
arms=load('top-arms')
clipped(arms,[
 ('line',[(31,83),(31,85),(32,87)],'#6e475c'),
 ('line',[(35,82),(36,83),(36,85),(35,87),(34,88)],'#9d576f'),
 ('line',[(34,82),(35,83),(35,85),(34,87)],'#ffe4ce'),
 ('line',[(33,88),(34,89)],'#eac0b7'),
],(30,81,38,91))
clipped(arms,[
 ('line',[(104,99),(105,99),(106,100)],'#805467'),
 ('line',[(104,98),(105,98),(106,99)],'#b9939b'),
 ('line',[(104,101),(106,101)],'#ffe4ce'),
 ('line',[(105,102),(106,103)],'#eac0b7'),
 ('line',[(106,103),(107,104)],'#9f6479'),
],(103,98,109,105))

def save(n,im):
    im.save(OUT/(n+'.png'));groups=defaultdict(list)
    for y in range(226):
        x=0
        while x<140:
            c=im.getpixel((x,y));end=x+1
            while end<140 and im.getpixel((end,y))==c:end+=1
            if c[3]:groups[c].append(f'M{x} {y}h{end-x}v1h{x-end}Z')
            x=end
    paths=[]
    for c,runs in groups.items():
        op='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
        paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{op} d="{"".join(runs)}"/>')
    (OUT/(n+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>MiniMax R12 '+n+'</title>'+''.join(paths)+'</svg>',encoding='utf8')
checks={}
for n,im in [('top-body',top),('top-arms',arms)]:
    save(n,im);a=load(n);pts=[];alpha=0
    for y in range(226):
        for x in range(140):
            if a.getpixel((x,y))!=im.getpixel((x,y)):pts.append((x,y))
            if a.getpixel((x,y))[3]!=im.getpixel((x,y))[3]:alpha+=1
    checks[n]={'changedPixels':len(pts),'bbox':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts)+1,max(y for x,y in pts)+1],
        'alphaChangedPixels':alpha,'sourceSha256':sha256((SOURCE/(n+'.png')).read_bytes()).hexdigest(),'sha256':sha256((OUT/(n+'.png')).read_bytes()).hexdigest()}
(HERE/'layer-checks.json').write_text(json.dumps(checks,indent=2),encoding='utf8');print(json.dumps(checks,indent=2))
