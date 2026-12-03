from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
import hashlib,json
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[4]
BASE=HERE.parent.parent/'R11'/'hunyuan'/'src';OUT=HERE/'src';EV=HERE/'evidence'
names=['top-body','top-arms','back']
old={n:Image.open(BASE/f'{n}.png').convert('RGBA') for n in names};new={n:im.copy() for n,im in old.items()}
def sheet(color):
 im=Image.new('RGBA',(140,226),color);return im,ImageDraw.Draw(im)
def poly(d,p,c):d.polygon(p,fill=c)
def line(d,p,c):d.line(p,fill=c,width=1)
def apply(name,paint,pred):
 for y in range(226):
  for x in range(140):
   c=old[name].getpixel((x,y))
   if c[3] and pred(x,y,c):new[name].putpixel((x,y),paint.getpixel((x,y))[:3]+(c[3],))

# Woven red scarf: one wrap crease and broad dull turns, with short lights
# on the convex folds. The original upper neck/skin interface is excluded.
im,d=sheet('#b04446')
poly(d,[(55,90),(47,94),(39,96),(28,96),(21,99),(15,104),(10,113),(8,115),(9,108),(14,101),(22,97),(34,94),(47,92)],'#ca6059')
poly(d,[(51,94),(43,98),(32,99),(25,100),(18,105),(13,114),(10,116),(12,108),(18,102),(27,98),(39,97)],'#88353e')
line(d,[(44,94),(37,96),(31,96),(27,97)],'#df7b6c')
line(d,[(22,99),(18,103),(16,106)],'#dc7468')
line(d,[(12,109),(10,113)],'#c85e58')
line(d,[(40,98),(35,99),(31,99)],'#6e2c37')
line(d,[(24,100),(20,103),(18,105)],'#a04347')
poly(d,[(58,89),(63,92),(69,93),(75,90),(80,87),(83,90),(83,94),(79,97),(72,100),(65,99),(60,96),(57,93)],'#b94a4a')
poly(d,[(59,90),(63,93),(68,95),(73,95),(80,91),(82,90),(81,94),(75,98),(69,99),(63,97),(59,94)],'#80313b')
poly(d,[(59,89),(63,91),(68,92),(73,92),(78,89),(81,88),(81,90),(76,94),(70,96),(65,95),(61,93)],'#d56b60')
poly(d,[(60,94),(65,96),(70,98),(75,97),(79,95),(78,98),(72,100),(66,99)],'#c05652')
line(d,[(61,91),(64,92),(66,92)],'#e18472')
line(d,[(71,94),(74,93),(77,91)],'#e07969')
line(d,[(65,97),(69,98),(72,98)],'#a54345')
poly(d,[(77,88),(80,87),(82,89),(82,91),(79,93),(78,92)],'#762c38')
# The hanging end turns around its left valley; it is not a flat gloss bar.
poly(d,[(74,99),(78,101),(81,107),(83,116),(84,121),(79,122),(76,118),(76,110)],'#ad4146')
poly(d,[(75,100),(77,105),(78,113),(78,120),(76,120),(74,111)],'#77303b')
poly(d,[(77,101),(80,106),(81,113),(83,120),(80,119),(79,114),(78,107)],'#c96057')
line(d,[(79,104),(80,108),(80,110)],'#df7a69')
line(d,[(80,113),(81,116),(82,118)],'#d87162')
line(d,[(77,118),(77,121)],'#702c37')
line(d,[(79,119),(80,121)],'#83343e')
line(d,[(82,120),(83,121)],'#84353e')
def red(x,y,c):return c[0]>c[1]+25 and c[0]>c[2]+25 and abs(c[1]-c[2])<35 and not (64<=x<=75 and y<=90)
apply('top-body',im,red)
# Distant flying tip is locally redrawn to hard pixel steps; never harden
# the neck wrap/face interface or recolour the R10 pale blue bodice.
for y in range(91,118):
 for x in range(0,55):
  c=old['top-body'].getpixel((x,y))
  if red(x,y,c):new['top-body'].putpixel((x,y),new['top-body'].getpixel((x,y))[:3]+(255,) if c[3]>127 else (0,0,0,0))

# Black sleeves: asymmetric subdued planes and elbow compression pockets.
im,d=sheet('#262c3b')
poly(d,[(53,94),(56,96),(54,103),(51,111),(49,116),(46,119),(48,110),(50,102)],'#394355')
poly(d,[(55,100),(54,106),(51,111),(51,115),(49,117),(49,111),(52,104)],'#19212f')
poly(d,[(50,108),(52,107),(51,110),(48,114),(47,117),(46,116)],'#485164')
poly(d,[(48,114),(52,111),(55,113),(53,115),(50,115),(48,117)],'#1a2230')
line(d,[(49,115),(52,113),(54,114)],'#51596a')
line(d,[(48,117),(51,116)],'#384253')
poly(d,[(84,95),(87,99),(89,106),(91,116),(94,128),(98,136),(95,139),(92,131),(90,123),(88,112),(86,105)],'#374152')
poly(d,[(84,99),(86,105),(88,114),(89,121),(91,126),(90,126),(87,119),(85,109)],'#1a2230')
poly(d,[(89,109),(90,113),(91,119),(91,123),(90,119),(88,113)],'#464f62')
poly(d,[(92,123),(94,129),(97,133),(99,135),(96,137),(94,134),(92,130)],'#414b5d')
poly(d,[(92,130),(95,132),(98,132),(97,134),(94,134),(92,133)],'#1a2230')
line(d,[(92,133),(95,134),(98,133)],'#515a6b')
line(d,[(94,136),(97,135),(99,137)],'#384355')
apply('top-arms',im,lambda x,y,c:92<=y<=139 and c[0]<100 and c[1]<110 and c[2]<130)

# Long robe (back slot, visible only in F1 for this plan): the inner lining
# is darker than the outward cloth, and the white binding changes exposure
# around the flare and hem. These are new colour planes, same alpha support.
im,d=sheet('#242a39')
poly(d,[(50,97),(46,117),(41,139),(34,163),(25,184),(14,197),(23,204),(33,188),(41,165),(47,139),(51,117)],'#343c4e')
poly(d,[(50,118),(47,140),(42,161),(34,183),(30,199),(38,208),(43,191),(48,164),(53,138)],'#171f2d')
poly(d,[(42,146),(37,162),(31,178),(25,191),(21,197),(24,199),(29,190),(34,177),(40,159)],'#424a5c')
poly(d,[(38,166),(34,177),(28,189),(25,197),(27,197),(31,190),(36,179)],'#2b3445')
poly(d,[(88,97),(92,118),(98,142),(104,162),(114,182),(125,197),(118,203),(110,187),(103,169),(97,146),(92,124)],'#353d50')
poly(d,[(90,120),(95,144),(101,165),(109,186),(113,199),(105,208),(99,190),(94,169),(89,145)],'#171f2e')
poly(d,[(102,151),(107,168),(115,185),(121,195),(123,198),(120,199),(115,191),(108,178),(104,166)],'#434b60')
line(d,[(34,177),(30,187),(27,193)],'#4b5264')
line(d,[(110,176),(115,186),(119,192)],'#4b5265')
def interp(points,y):
 for (ya,xa),(yb,xb) in zip(points,points[1:]):
  if ya<=y<=yb:return round(xa+(xb-xa)*(y-ya)/(yb-ya))
 return points[-1][1]
left=[(104,52),(118,50),(136,46),(152,43),(168,38),(184,31),(195,25),(200,31),(204,36)]
right=[(104,87),(118,91),(136,95),(152,98),(168,104),(184,111),(194,117),(200,110),(204,106)]
for y in range(104,205):
 w=1 if y<112 or 132<=y<=145 else 3 if 166<=y<=185 or y>=196 else 2
 lx,rx=interp(left,y),interp(right,y)
 for x in range(lx,lx+w):d.point((x,y),fill='#c8d1df' if x>lx else '#edf1f4')
 d.point((lx+w,y),fill='#8d9bb3');d.point((lx+w+1,y),fill='#313b4e')
 for x in range(rx-w+1,rx+1):d.point((x,y),fill='#c7d0df' if x<rx else '#edf1f4')
 d.point((rx-w,y),fill='#8d9bb3');d.point((rx-w-1,y),fill='#313b4e')
# Visible face of the hem fold is wider and its underside remains separate.
line(d,[(14,197),(20,201),(28,203),(34,204)],'#a5b1c6')
line(d,[(15,196),(21,200),(28,201)],'#e8edf2')
line(d,[(124,197),(118,201),(111,203),(106,204)],'#a2aec4')
line(d,[(123,196),(118,199),(113,201)],'#edf1f5')
# Small angular weave marks on original-visible robe panels, subordinate to
# the folds. No hidden-side insignia or new identity motif is invented.
line(d,[(26,180),(29,180),(29,183),(27,183),(27,186)],'#4c5365')
line(d,[(116,181),(113,181),(113,184),(115,184),(115,187)],'#4d5467')
apply('back',im,lambda x,y,c:True)

def svg(im,title):
 groups=defaultdict(list)
 for y in range(226):
  x=0
  while x<140:
   c=im.getpixel((x,y));start=x
   while x<140 and im.getpixel((x,y))==c:x+=1
   if c[3]:groups[c].append(f'M{start} {y}h{x-start}v1h-{x-start}Z')
 paths=[]
 for c,runs in groups.items():
  a='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
  paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{a} d="{"".join(runs)}"/>')
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>{title}</title>{"".join(paths)}</svg>\n'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report={'round':'R12','scope':names,'receiptSha256':sha(HERE/'author-review-receipt.json'),'layers':{}}
for n in names:
 new[n].save(OUT/f'{n}.png');(OUT/f'{n}.svg').write_text(svg(new[n],f'Hunyuan R12 {n} fold planes'),encoding='utf-8')
 pts=[(x,y) for y in range(226) for x in range(140) if old[n].getpixel((x,y))!=new[n].getpixel((x,y))]
 report['layers'][n]={'differentPixels':len(pts),'bounds':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts),max(y for x,y in pts)],'pngSha256':sha(OUT/f'{n}.png'),'svgSha256':sha(OUT/f'{n}.svg')}
 p=Image.new('RGBA',(280,226),'#747c86');p.alpha_composite(old[n]);p.alpha_composite(new[n],(140,0));p.save(EV/f'{n}-before-after-1x.png')
 crop=(0,83,110,151) if n!='back' else (0,88,140,212);w,h=crop[2]-crop[0],crop[3]-crop[1];p=Image.new('RGBA',(w*8,h*4),'#747c86')
 for i,im in enumerate([old[n],new[n]]):p.alpha_composite(im.crop(crop).resize((w*4,h*4),Image.Resampling.NEAREST),(w*4*i,0))
 p.save(EV/f'{n}-before-after-4x.png')
report['preserved']={'sleeveAlpha':old['top-arms'].getchannel('A').tobytes()==new['top-arms'].getchannel('A').tobytes(),'backAlpha':old['back'].getchannel('A').tobytes()==new['back'].getchannel('A').tobytes(),'topNeckBox':old['top-body'].crop((64,84,76,91)).tobytes()==new['top-body'].crop((64,84,76,91)).tobytes()}
report['protectedAssetsSha256']={n:sha(BASE/n) for n in ['face.png','hair-front.png','hair-back.png','bottom.png','dressed-underlay.png','legs.png','prop.png']}
refs=[ROOT/'qq-show-classic/top/斜肩玫瑰长袖.gif',ROOT/'qq-show-classic/top/工装夹克叠穿.gif',ROOT/'qq-show-classic/bottom/落日蛋糕短裙.gif']
report['nativeSourcesSha256']={str(p.relative_to(ROOT)):sha(p) for p in refs}
p=Image.new('RGBA',(420,226),'#747c86')
for i,f in enumerate(refs):p.alpha_composite(Image.open(f).convert('RGBA'),(140*i,0))
p.save(EV/'native-materials-1x.png');p.resize((1260,678),Image.Resampling.NEAREST).save(EV/'native-materials-3x.png')
(HERE/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2))
