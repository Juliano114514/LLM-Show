from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
from hashlib import sha256
import json,math

HERE=Path(__file__).resolve().parent
SOURCE=HERE.parents[1]/'R09'/'minimax'/'src'
OUT=HERE/'src';OUT.mkdir(exist_ok=True)
def load(n):return Image.open(SOURCE/(n+'.png')).convert('RGBA')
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
    (OUT/(n+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>MiniMax R10 '+n+'</title>'+''.join(paths)+'</svg>',encoding='utf8')
def paint_clipped(im,paths,box):
    old=im.copy();patch=Image.new('RGBA',im.size);d=ImageDraw.Draw(patch)
    for kind,pts,c in paths:
        if kind=='poly':d.polygon(pts,fill=c)
        else:d.line(pts,fill=c,width=1)
    l,t,r,b=box
    for y in range(t,b):
        for x in range(l,r):
            if patch.getpixel((x,y))[3] and old.getpixel((x,y))[3]>=128:im.putpixel((x,y),patch.getpixel((x,y)))
def sharpen_edge(im,box):
    l,t,r,b=box;old=im.copy()
    for y in range(t,b):
        for x in range(l,r):
            c=old.getpixel((x,y))
            if 0<c[3]<128:im.putpixel((x,y),(0,0,0,0))
            elif 128<=c[3]<255:im.putpixel((x,y),c[:3]+(255,))

# Shirt front, lapel seams, and coat-tail planes are drawn at their original
# coordinates. The black neckband/collar attachment and body skin stay fixed.
top=load('top-body')
paint_clipped(top,[
 ('line',[(56,96),(59,97),(62,99),(64,99)],'#ab898c'),
 ('line',[(57,95),(60,96),(63,98)],'#fff0df'),
 ('line',[(65,94),(66,96),(68,97)],'#bea0a0'),
 ('line',[(75,94),(74,96),(72,98)],'#ab898c'),
 ('line',[(75,95),(74,97),(73,98)],'#fff0df'),
 ('poly',[(63,101),(65,104),(69,106),(73,105),(75,103),(74,107),(70,109),(65,108)],'#e7d2c5'),
 ('line',[(63,108),(66,109),(70,109),(73,108),(75,106)],'#cfb5ad'),
 ('line',[(66,104),(69,105),(72,104)],'#fff0df'),
 ('line',[(79,99),(78,104),(77,109),(78,115),(79,120)],'#9d576f'),
 ('line',[(78,100),(77,104),(76,108)],'#ecc4bc'),
 ('poly',[(73,112),(72,116),(70,120),(70,123),(67,124),(68,119)],'#bea0a0'),
 ('line',[(74,113),(73,117),(71,120)],'#fff0df'),
 ('line',[(64,116),(65,120),(68,123)],'#cfb5ad'),
 ('line',[(61,123),(64,121),(65,120)],'#ab898c'),
 ('line',[(75,123),(74,120),(73,119)],'#ab898c'),
 ('line',[(56,133),(53,139),(49,146),(46,154),(43,160)],'#9d576f'),
 ('line',[(55,137),(52,145),(49,151)],'#fdf0df'),
 ('line',[(53,141),(50,148),(47,155)],'#e7d2c5'),
 ('line',[(88,139),(91,146),(93,154),(94,163)],'#9d576f'),
 ('line',[(89,140),(92,148),(94,156)],'#e7d2c5'),
 ('line',[(91,145),(94,153),(95,162)],'#fdf0df'),
],(40,93,101,171))
sharpen_edge(top,(40,94,101,171))
save('top-body',top)

# The pointing sleeve already repaired in R08 is left pixel-identical. This
# pass gives the conch-side sleeve a short inner elbow valley and return face.
arms=load('top-arms')
paint_clipped(arms,[
 ('line',[(88,103),(89,106),(91,110),(94,113)],'#987583'),
 ('line',[(89,103),(90,106),(92,109)],'#fdf0df'),
 ('poly',[(92,111),(94,114),(97,115),(100,113),(102,110),(100,114),(97,117),(94,116)],'#a1808d'),
 ('line',[(93,112),(95,114),(98,114),(100,112)],'#e7d2c5'),
 ('line',[(94,113),(96,115),(98,115)],'#fff0df'),
 ('line',[(102,107),(101,110),(99,113),(97,114)],'#9e7c88'),
 ('line',[(101,108),(100,110),(99,111)],'#ebcfc2'),
],(86,103,104,119))
sharpen_edge(arms,(85,104,105,120))
save('top-arms',arms)

# Reconstruct the brown woven panel. Belt buckle, side film perforations and
# pink lining remain their own inherited pixels, not part of this paint mask.
bottom=load('bottom');old=bottom.copy();m=Image.new('L',bottom.size);md=ImageDraw.Draw(m)
md.polygon([(54,135),(81,135),(86,142),(86,160),(83,169),(75,173),(56,172),(49,167)],fill=255)
mask=set()
for y in range(135,174):
    for x in range(49,87):
        r,g,b,a=old.getpixel((x,y))
        if m.getpixel((x,y)) and a>=128 and g>b*1.03 and r>g*1.07:mask.add((x,y))
def axis(points,y):
    for (x0,y0),(x1,y1) in zip(points,points[1:]):
        if y0<=y<=y1:return x0+(x1-x0)*(y-y0)/(y1-y0)
    return points[-1][0]
main=[(76,135),(73,141),(68,147),(66,153),(65,160),(65,173)]
side=[(82,135),(79,146),(78,157),(80,173)]
for y in range(135,174):
    xs=[x for x in range(49,87) if (x,y) in mask]
    if not xs:continue
    left=min(xs);a1=axis(main,y);a2=axis(side,y)
    for x in xs:
        c=(187,150,121)
        if x-left<=1:c=(121,86,77)
        elif x-left<=3:c=(148,105,92)
        elif x<a1-4:c=(175,133,103)
        if -4<=x-a1<=-2 and (140<=y<=155 or 160<=y<=169):c=(210,176,142)
        if abs(x-a1)<.8:c=(148,105,92)
        elif .8<=x-a1<2.2:c=(165,121,101)
        if a1+3<x<a2-1:c=(194,160,124)
        if abs(x-a2)<.9:c=(145,102,83)
        elif x>a2+1:c=(165,121,101)
        bottom.putpixel((x,y),c+(255,))

# Warp and weft are separate curved trajectories. Line spacing and brightness
# vary with the visible fold rather than becoming a flat repeated checker.
warp=[[(57,135),(57,142),(56,149),(56,157),(55,164),(56,170)],
      [(63,135),(62,143),(62,150),(63,158),(62,166),(63,172)],
      [(69,135),(68,142),(67,149),(69,156),(70,164),(70,173)],
      [(76,135),(75,142),(74,149),(75,156),(77,164),(77,171)],
      [(82,136),(81,143),(80,150),(81,157),(83,164),(82,170)]]
weft=[[(55,139),(61,140),(68,141),(75,140),(84,138)],
      [(53,145),(60,147),(67,148),(75,147),(85,145)],
      [(52,153),(59,155),(67,156),(76,155),(85,152)],
      [(51,161),(59,163),(68,164),(77,162),(85,159)],
      [(52,167),(60,169),(68,170),(77,168),(84,165)]]
lines=Image.new('L',bottom.size);ld=ImageDraw.Draw(lines)
for pts in warp+weft:ld.line(pts,fill=255,width=1)
fine=Image.new('L',bottom.size);fd=ImageDraw.Draw(fine)
for pts in warp:fd.line([(x+1,y) for x,y in pts],fill=255,width=1)
for x,y in mask:
    c=bottom.getpixel((x,y))
    if lines.getpixel((x,y)):bottom.putpixel((x,y),tuple(round(v*.84) for v in c[:3])+(255,))
    elif fine.getpixel((x,y)) and (y<142 or 149<=y<=154 or 163<=y<=166):bottom.putpixel((x,y),tuple(min(255,v+13) for v in c[:3])+(255,))
hem=Image.new('RGBA',bottom.size);hd=ImageDraw.Draw(hem)
hd.line([(53,167),(57,170),(64,171),(72,171),(80,169),(83,166)],fill='#79564d',width=1)
hd.line([(54,166),(58,169),(64,170),(72,170),(79,168),(82,165)],fill='#d2b08e',width=1)
for x,y in mask:
    if hem.getpixel((x,y))[3]:bottom.putpixel((x,y),hem.getpixel((x,y)))
sharpen_edge(bottom,(49,135,87,174))
save('bottom',bottom)

checks={}
for n in ['top-body','top-arms','bottom']:
    a=load(n);b=Image.open(OUT/(n+'.png')).convert('RGBA');pts=[];alpha=0
    for y in range(226):
        for x in range(140):
            if a.getpixel((x,y))!=b.getpixel((x,y)):pts.append((x,y))
            if a.getpixel((x,y))[3]!=b.getpixel((x,y))[3]:alpha+=1
    checks[n]={'changedPixels':len(pts),'bbox':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts)+1,max(y for x,y in pts)+1],'alphaChangedPixels':alpha,
        'sourceSha256':sha256((SOURCE/(n+'.png')).read_bytes()).hexdigest(),'sha256':sha256((OUT/(n+'.png')).read_bytes()).hexdigest()}
(HERE/'layer-checks.json').write_text(json.dumps(checks,indent=2),encoding='utf8');print(json.dumps(checks,indent=2))
