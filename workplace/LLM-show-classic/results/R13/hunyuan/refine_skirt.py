from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
import json,hashlib
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[4]
BASE=HERE.parent.parent/'R12'/'hunyuan'/'src';OUT=HERE/'src';EV=HERE/'evidence'
old=Image.open(BASE/'bottom.png').convert('RGBA');new=old.copy()
paint=Image.new('RGBA',(140,226));d=ImageDraw.Draw(paint)
def poly(p,c):d.polygon(p,fill=c)
def line(p,c):d.line(p,fill=c,width=1)

# Front broad panel: the narrow pressure valleys branch from existing
# long pleats, relax before the floor and finish at unequal heights.
poly([(67,139),(70,141),(70,152),(68,166),(68,179),(71,188),(76,195),(80,198),(74,199),(68,195),(65,188),(64,180),(65,165),(66,151)],'#e6e8f1')
poly([(69,142),(69,151),(67,161),(66,171),(66,179),(68,184),(67,183),(65,177),(65,169),(67,155)],'#cdd4e4')
poly([(68,145),(68,153),(66,165),(66,173),(67,178),(67,173),(67,163),(69,151)],'#f8f8fb')
poly([(74,147),(75,158),(76,170),(79,181),(83,188),(85,191),(82,190),(78,184),(75,176),(73,162)],'#e8ecf4')
poly([(77,168),(77,175),(78,181),(81,186),(83,189),(80,187),(77,182),(75,174)],'#c0cada')
line([(77,171),(78,178),(80,183)],'#f4f5f9')
# Lower compression follows the existing skirt's forward turn; no hand
# pulling or new stance is introduced to justify decorative horizontal cuts.
poly([(61,185),(62,190),(66,195),(70,198),(66,197),(62,194),(60,190)],'#c6cede')
poly([(63,186),(65,191),(69,194),(72,195),(68,194),(64,190)],'#ffffff')
poly([(82,183),(86,188),(89,193),(90,196),(87,193),(84,188)],'#cbd2e1')
line([(85,186),(88,190),(90,193)],'#f6f7fb')

# Outer skirt ends above a finer underlayer. The two lines follow a curved
# hanging edge, with different visible thickness at left/front/right.
poly([(48,197),(54,198),(62,200),(71,201),(80,200),(87,198),(91,195),(94,197),(90,201),(81,204),(71,205),(60,204),(51,201)],'#d0d6e5')
line([(50,198),(57,200),(64,201),(71,202),(79,201),(86,199),(91,196)],'#a9b6ce')
line([(51,197),(57,199),(64,200),(71,201),(79,200),(86,198),(90,196)],'#fcfcfd')
# A pale under-skirt face and its recessed upper seam remain distinct from
# the thin outer lip. No bottom alpha or native-foot coverage is changed.
poly([(48,201),(55,203),(63,204),(71,205),(81,204),(91,201),(96,199),(94,202),(84,205),(73,207),(61,206),(52,204)],'#eeedf4')
line([(51,202),(58,204),(65,205),(72,206)],'#c4ccdf')
line([(75,205),(82,204),(89,202)],'#f9f7fa')
line([(81,205),(88,204),(93,202)],'#a9b7d0')
line([(53,202),(56,203),(59,203)],'#ffffff')
line([(67,204),(70,204),(73,204)],'#f8f7fa')
line([(88,201),(92,199)],'#f7f8fc')
# Short folds on the underlayer have separate endpoints and do not repeat
# the main skirt's full-height channels.
line([(59,201),(60,203),(62,204)],'#b5c1d7')
line([(79,201),(78,203),(76,204)],'#b6c1d6')
line([(85,200),(84,202)],'#c1cbde')

for y in range(226):
 for x in range(140):
  c=old.getpixel((x,y));p=paint.getpixel((x,y))
  if c[3] and p[3]:new.putpixel((x,y),p[:3]+(c[3],))
new.save(OUT/'bottom.png')
groups=defaultdict(list)
for y in range(226):
 x=0
 while x<140:
  c=new.getpixel((x,y));start=x
  while x<140 and new.getpixel((x,y))==c:x+=1
  if c[3]:groups[c].append(f'M{start} {y}h{x-start}v1h-{x-start}Z')
paths=[]
for c,runs in groups.items():
 a='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
 paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{a} d="{"".join(runs)}"/>')
(OUT/'bottom.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>Hunyuan R13 short secondary skirt folds and fine lining</title>'+''.join(paths)+'</svg>\n',encoding='utf-8')
p=Image.new('RGBA',(280,226),'#747c86');p.alpha_composite(old);p.alpha_composite(new,(140,0));p.save(EV/'bottom-before-after-1x.png')
p=Image.new('RGBA',(624,720),'#747c86')
for i,im in enumerate([old,new]):p.alpha_composite(im.crop((45,121,97,211)).resize((312,540),Image.Resampling.NEAREST),(312*i,0))
p.save(EV/'bottom-central-before-after-6x.png')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
pts=[(x,y) for y in range(226) for x in range(140) if old.getpixel((x,y))!=new.getpixel((x,y))]
report={'round':'R13','scope':'bottom only','differentPixels':len(pts),'bounds':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts),max(y for x,y in pts)],'alphaByteIdentical':old.getchannel('A').tobytes()==new.getchannel('A').tobytes(),'waistAboveY139ByteIdentical':old.crop((0,0,140,139)).tobytes()==new.crop((0,0,140,139)).tobytes(),'receiptSha256':sha(HERE/'author-review-receipt.json'),'deliverySha256':{p.name:sha(p) for p in OUT.iterdir()},'protectedSha256':{n:sha(BASE/n) for n in ['hair-front.png','hair-back.png','face.png','top-body.png','top-arms.png','back.png','dressed-underlay.png','legs.png','prop.png']},'nativeSourcesSha256':{n:sha(ROOT/'qq-show-classic'/n) for n in ['bottom/落日蛋糕短裙.gif','top/工装夹克叠穿.gif','top/斜肩玫瑰长袖.gif']}}
(HERE/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2))
