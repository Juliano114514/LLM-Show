from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
from hashlib import sha256
import json

HERE=Path(__file__).resolve().parent
SOURCE=HERE.parents[1]/'R10'/'minimax'/'src'
OUT=HERE/'src';OUT.mkdir(exist_ok=True)
def load(n):return Image.open(SOURCE/(n+'.png')).convert('RGBA')
def decoration(x,y):return 53<=x<60 and y>=80 or 82<=x<89 and y>=75
def paint(im,paths,front=False):
    original=im.copy();p=Image.new('RGBA',im.size);d=ImageDraw.Draw(p)
    for kind,points,c in paths:
        if kind=='poly':d.polygon(points,fill=c)
        else:d.line(points,fill=c,width=1)
    for y in range(42,98):
        for x in range(40,102):
            if original.getpixel((x,y))[3]>=128 and p.getpixel((x,y))[3] and not(front and decoration(x,y)):
                im.putpixel((x,y),p.getpixel((x,y)))
def edge(im,front=False):
    old=im.copy()
    for y in range(42,98):
        for x in range(40,102):
            if front and decoration(x,y):continue
            r,g,b,a=old.getpixel((x,y))
            if 0<a<128:im.putpixel((x,y),(0,0,0,0))
            elif 128<=a<255:im.putpixel((x,y),(r,g,b,255))

# Repaint the old wide yellow peaks as smaller warm turning planes. The
# authored paths below carry actual strand direction; there is no full-image
# sharpening, downsampling, equal-spacing hatch or random sparkle pass.
front=load('hair-front');orig=front.copy()
for y in range(42,82):
    for x in range(42,99):
        r,g,b,a=orig.getpixel((x,y))
        if a>=128 and not decoration(x,y) and r>220 and g>150:
            front.putpixel((x,y),(235,153,106,255))
paint(front,[
 ('poly',[(70,46),(61,48),(55,52),(51,59),(49,66),(50,72),(54,67),(56,60),(60,55),(66,52),(72,49)],'#ec9b6b'),
 ('poly',[(74,47),(70,49),(66,53),(63,57),(59,61),(58,64),(63,62),(68,58),(71,54),(76,49)],'#e58b5f'),
 ('poly',[(78,47),(77,51),(75,55),(72,59),(69,62),(70,65),(74,62),(77,57),(80,51),(81,48)],'#d97a53'),
 ('poly',[(82,48),(86,50),(89,54),(90,58),(93,61),(97,63),(94,65),(89,62),(86,57),(84,53),(81,50)],'#e99969'),
 ('poly',[(84,61),(85,66),(88,70),(91,73),(91,76),(88,79),(86,82),(88,80),(93,76),(93,72),(89,67),(87,62)],'#d57959'),
 ('poly',[(50,65),(49,70),(50,74),(52,78),(56,79),(57,82),(54,80),(51,79),(48,75),(47,71)],'#db7e5c'),
 ('line',[(70,48),(66,50),(61,54),(58,59),(55,63),(52,66)],'#b26349'),
 ('line',[(67,48),(62,50),(58,53),(55,57),(53,61)],'#ffd7a2'),
 ('line',[(63,50),(59,54),(57,58)],'#f5b782'),
 ('line',[(59,55),(57,59),(54,63)],'#d27751'),
 ('line',[(70,49),(67,52),(64,56),(60,60)],'#a95846'),
 ('line',[(73,49),(71,52),(68,55),(65,59)],'#ffcf94'),
 ('line',[(70,53),(68,56),(66,58)],'#efad79'),
 ('line',[(64,59),(62,62),(60,63)],'#bc6549'),
 ('line',[(78,49),(77,53),(75,57),(72,61),(70,64)],'#a75a45'),
 ('line',[(79,49),(78,52),(76,56),(74,59)],'#ffcf94'),
 ('line',[(76,54),(74,58),(72,61)],'#ea9a65'),
 ('line',[(83,51),(84,55),(85,59),(88,63),(92,66)],'#a95846'),
 ('line',[(85,51),(87,54),(88,57)],'#ffd7a2'),
 ('line',[(88,58),(89,60),(92,62)],'#f6b67f'),
 ('line',[(85,64),(86,68),(89,72),(90,74),(89,77),(87,79)],'#a64e48'),
 ('line',[(87,63),(88,66),(91,70),(92,73),(91,75)],'#f4b37b'),
 ('line',[(89,68),(91,71),(92,73)],'#ffcf94'),
 ('line',[(91,76),(89,79)],'#e89a69'),
 ('line',[(49,68),(48,72),(50,76),(53,78)],'#9c5047'),
 ('line',[(51,66),(50,70),(51,73),(53,75)],'#f5b982'),
 ('line',[(51,70),(52,73)],'#ffd8a6'),
 ('line',[(44,72),(46,73),(48,73)],'#a65348'),
],True)
edge(front,True)

# The back layer is a dark supporting crown and multiple independently
# turning short curls. Most crown pixels are hidden in actual assembly;
# visible temple/neck curls receive their own valleys and broken narrow peaks.
back=load('hair-back')
paint(back,[
 ('poly',[(66,44),(57,48),(50,55),(47,64),(47,73),(52,80),(55,86),(52,92),(48,94),(56,94),(61,88),(61,79),(57,71),(56,60),(61,51),(69,47)],'#cf7158'),
 ('poly',[(73,45),(83,48),(89,54),(92,63),(92,71),(96,76),(98,78),(96,81),(91,80),(88,76),(87,67),(85,58),(80,51)],'#de805b'),
 ('line',[(66,45),(59,50),(54,57),(51,65),(51,72)],'#a95746'),
 ('line',[(62,48),(57,53),(54,59),(53,65)],'#e99c6b'),
 ('line',[(78,47),(84,52),(88,60),(89,67)],'#bc654c'),
 ('line',[(83,52),(86,57),(87,63)],'#edaa75'),
 ('line',[(46,67),(45,72),(47,77),(50,80),(50,83),(47,86),(43,87)],'#8b424d'),
 ('line',[(48,68),(48,74),(52,79),(52,83),(49,87),(45,88)],'#edaa75'),
 ('line',[(50,78),(52,80)],'#ffd29b'),
 ('line',[(43,83),(42,85),(44,87),(47,88)],'#d4805c'),
 ('line',[(55,79),(58,84),(59,88),(57,92),(53,95)],'#9e4f47'),
 ('line',[(56,81),(58,85),(58,88),(56,91)],'#f3b17c'),
 ('line',[(57,88),(55,92),(52,94)],'#ef9e6d'),
 ('line',[(62,83),(65,88),(66,91),(64,95)],'#a65346'),
 ('line',[(64,84),(67,89),(68,92),(66,94)],'#f5b47c'),
 ('line',[(69,86),(72,89),(72,93),(70,96)],'#9b4b47'),
 ('line',[(70,86),(73,90),(74,92)],'#eaa16d'),
 ('line',[(88,69),(89,73),(93,77),(97,77),(99,75)],'#a95748'),
 ('line',[(90,72),(92,75),(96,76)],'#f3b17b'),
 ('line',[(92,79),(96,81),(99,80)],'#a45148'),
 ('line',[(93,80),(96,82),(98,81)],'#f2ae79'),
 ('line',[(84,77),(86,83),(88,87),(89,91),(93,94)],'#9b4a47'),
 ('line',[(86,81),(88,85),(89,89),(92,92)],'#f3b17c'),
 ('line',[(89,88),(90,91),(93,93)],'#e69665'),
 ('line',[(80,84),(82,90),(81,94),(78,95)],'#9e4e47'),
 ('line',[(82,84),(84,89),(84,92),(82,94)],'#edaa75'),
 ('line',[(76,88),(78,91),(77,94),(75,96)],'#ad5948'),
],False)
edge(back)

# Only the reported left arc and lower brim are tightened. The beret crown
# and side-knot design remain the same; this is not a global contrast filter.
hat=load('headwear');oldhat=hat.copy()
for y in range(35,54):
    for x in range(49,94):
        if y<43 and x>=68:continue
        r,g,b,a=oldhat.getpixel((x,y))
        if 0<a<128:hat.putpixel((x,y),(0,0,0,0))
        elif 128<=a<255:hat.putpixel((x,y),(r,g,b,255))
patch=Image.new('RGBA',hat.size);d=ImageDraw.Draw(patch)
d.line([(51,50),(56,48),(63,45),(72,44),(80,44),(87,46),(91,48)],fill='#9f686a',width=1)
d.line([(54,49),(60,47),(67,45),(76,45),(84,46),(89,48)],fill='#e6b7ac',width=1)
for y in range(43,54):
    for x in range(49,94):
        if oldhat.getpixel((x,y))[3]>=128 and patch.getpixel((x,y))[3]:hat.putpixel((x,y),patch.getpixel((x,y)))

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
    (OUT/(n+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>MiniMax R11 '+n+'</title>'+''.join(paths)+'</svg>',encoding='utf8')
checks={}
for n,im in [('hair-front',front),('hair-back',back),('headwear',hat)]:
    save(n,im);a=load(n);pts=[];alpha=0
    for y in range(226):
        for x in range(140):
            if a.getpixel((x,y))!=im.getpixel((x,y)):pts.append((x,y))
            if a.getpixel((x,y))[3]!=im.getpixel((x,y))[3]:alpha+=1
    checks[n]={'changedPixels':len(pts),'bbox':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts)+1,max(y for x,y in pts)+1],
        'alphaChangedPixels':alpha,'sourceSha256':sha256((SOURCE/(n+'.png')).read_bytes()).hexdigest(),'sha256':sha256((OUT/(n+'.png')).read_bytes()).hexdigest()}
(HERE/'layer-checks.json').write_text(json.dumps(checks,indent=2),encoding='utf8');print(json.dumps(checks,indent=2))
