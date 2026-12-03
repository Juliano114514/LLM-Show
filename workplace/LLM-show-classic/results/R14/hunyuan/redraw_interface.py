from pathlib import Path
from collections import defaultdict
from PIL import Image
import hashlib,json
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[4]
BASE=HERE.parent.parent/'R13'/'hunyuan'/'src'
OUT,EV=HERE/'src',HERE/'evidence'
for p in [OUT,EV]:p.mkdir(exist_ok=True)
def rgba(h):return tuple(bytes.fromhex(h.lstrip('#')))+(255,)
def svg(im,name):
 groups=defaultdict(list)
 for y in range(226):
  x=0
  while x<140:
   c=im.getpixel((x,y));start=x
   while x<140 and im.getpixel((x,y))==c:x+=1
   if c[3]:groups[c].append(f'M{start} {y}h{x-start}v1h-{x-start}Z')
 paths=[]
 for c,runs in groups.items():
  opacity='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
  paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{opacity} d="{"".join(runs)}"/>')
 (OUT/f'{name}.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>Hunyuan R14 local face and hair-skin pixel interfaces</title>'+''.join(paths)+'</svg>\n',encoding='utf-8')

face0=Image.open(BASE/'face.png').convert('RGBA');face=face0.copy()
# Forehead rows retain the former solid head anchors, removing only the
# old transparent halo and making the warm contour/skin turn explicit.
forehead={50:None,51:(63,75),52:(61,77),53:(60,78),54:(59,79),55:(58,80),56:(57,81),57:(57,81),58:(56,82),59:(56,82),60:(55,83),61:(55,83),62:(55,83),63:(55,83),64:(55,83)}
for y,b in forehead.items():
 for x in range(50,89):
  if b is None or x<b[0] or x>b[1]:face.putpixel((x,y),(0,0,0,0))
  else:
   c=face0.getpixel((x,y));face.putpixel((x,y),c[:3]+(255,))
   if x in b:face.putpixel((x,y),rgba('#d79258'))
# The R09 pupil/glint positions and eyebrow silhouette remain untouched.
# Short warm lid turns and cool lower iris facets keep the quiet dark gaze.
changes={
 (59,70):'#b18769',(63,70):'#cfaa83',(75,70):'#cfaa83',(79,70):'#b18769',
 (58,72):'#302d37',(80,72):'#302d37',
 (60,76):'#7a909c',(61,76):'#7a909c',(62,76):'#526b7c',
 (75,76):'#7a909c',(76,76):'#7a909c',(77,76):'#526b7c',
 (60,78):'#eebcac',(61,78):'#f0c4af',(62,79):'#f5cdb6',
 (77,78):'#eebcac',(78,78):'#f0c4af',(76,79):'#f5cdb6',
 (60,79):'#f9dac0',(63,79):'#f9dac0',(75,79):'#f9dac0',(78,79):'#f9dac0',
 (68,80):'#b47a6c',(69,80):'#986358',(70,80):'#b47a6c',(71,79):'#b47a6c',
 (69,81):'#f4d1b3',(70,81):'#f4d1b3'}
for xy,c in changes.items():face.putpixel(xy,rgba(c))
face.save(OUT/'face.png');svg(face,'face')

hair0=Image.open(BASE/'hair-front.png').convert('RGBA');hair=hair0.copy()
# Hand-set local inner contours only. Main crown, wide back locks, outer
# long silhouette and every pixel below y87 remain the R11 source.
rows={59:[(52,86)],60:[(52,86)],61:[(52,86)],62:[(52,80),(83,86)],63:[(52,58),(60,79),(83,86)],64:[(52,58),(61,78),(84,86)],65:[(52,57),(61,77),(84,86)],66:[(52,57),(62,72),(84,86)],67:[(52,56),(63,71),(85,86)],68:[(52,55),(65,69),(85,86)],69:[(52,54),(66,67),(85,86)],70:[(52,54),(85,86)],71:[(52,53),(85,86)],72:[(52,53),(84,86)],73:[(52,52),(84,86)],74:[(52,52),(84,86)],75:[(52,52),(84,86)],76:[(52,52),(83,86)],77:[(52,52),(83,86)],78:[(52,52),(83,86)],79:[(52,52),(83,86)],80:[(52,52),(82,86)],81:[(52,52),(82,86)],82:[(52,53),(82,86)],83:[(52,53),(82,86)],84:[(52,53),(82,86)],85:[(52,54),(82,86)],86:[(52,54),(83,86)],87:[(52,55),(83,86)]}
palette=[rgba(h) for h in ['#1d2a40','#293951','#344962','#405971']]
for y,segs in rows.items():
 for x in range(52,87):
  c=hair0.getpixel((x,y));inside=any(a<=x<=b for a,b in segs)
  if not inside:hair.putpixel((x,y),(0,0,0,0))
  elif c[3]<255:
   color=min(palette,key=lambda p:sum((p[i]-c[i])**2 for i in range(3)))
   hair.putpixel((x,y),color)
 # Dark rim follows the face opening; avoid a dark box around patch sides.
 if y>=62:
  for a,b in segs:
   if a>52:hair.putpixel((a,y),rgba('#233249'))
   if b<86:hair.putpixel((b,y),rgba('#233249'))
# One-pixel warm-facing blue transition just inside the short bang tips.
for x,y in [(77,64),(76,65),(71,66),(70,67),(68,68),(56,66),(55,67),(84,65),(85,67),(83,75),(82,79)]:
 if hair.getpixel((x,y))[3]:hair.putpixel((x,y),rgba('#34465e'))
hair.save(OUT/'hair-front.png');svg(hair,'hair-front')

def pair(n,a,b):
 p=Image.new('RGBA',(280,226),'#767f89');p.alpha_composite(a);p.alpha_composite(b,(140,0));p.convert('RGB').save(EV/f'{n}-before-after-1x.png')
 p=Image.new('RGBA',(100,54),'#767f89')
 for i,im in enumerate([a,b]):p.alpha_composite(im.crop((45,40,95,94)),(50*i,0))
 p.resize((1000,540),Image.Resampling.NEAREST).convert('RGB').save(EV/f'{n}-before-after-10x.png')
pair('face',face0,face);pair('hair-front',hair0,hair)
native=ROOT/'qq-show-classic/makeup'
refs=[Image.open(native/n).convert('RGBA') for n in ['魔法绿.gif','蓝瞳腮红侧眼.gif','天蓝眨眼.gif']]
p=Image.new('RGBA',(700,226),'#767f89')
for i,im in enumerate(refs+[face0,face]):p.alpha_composite(im,(140*i,0))
p.convert('RGB').save(EV/'native-faces-before-after-1x.png')
p=Image.new('RGBA',(250,54),'#767f89')
for i,im in enumerate(refs+[face0,face]):p.alpha_composite(im.crop((45,40,95,94)),(50*i,0))
p.resize((2000,432),Image.Resampling.NEAREST).convert('RGB').save(EV/'native-faces-before-after-8x.png')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
v={'round':'R14','scope':'face and local hair-front skin overlap only','changes':{}}
for n,a,b in [('face',face0,face),('hair-front',hair0,hair)]:
 d=[(x,y) for y in range(226) for x in range(140) if a.getpixel((x,y))!=b.getpixel((x,y))]
 v['changes'][n]={'pixels':len(d),'bounds':[min(x for x,y in d),min(y for x,y in d),max(x for x,y in d),max(y for x,y in d)],'alphaChanges':sum(a.getpixel(x)[3]!=b.getpixel(x)[3] for x in d)}
v['chinRows82to89ByteIdentical']=face0.crop((0,82,140,90)).tobytes()==face.crop((0,82,140,90)).tobytes()
v['hairOutsideWorkBoxByteIdentical']=all(hair0.getpixel((x,y))==hair.getpixel((x,y)) for y in range(226) for x in range(140) if not (52<=x<=86 and 59<=y<=87))
v['deliverySha256']={p.name:sha(p) for p in OUT.iterdir()}
v['nativeSourcesSha256']={str((native/n).relative_to(ROOT)):sha(native/n) for n in ['魔法绿.gif','蓝瞳腮红侧眼.gif','天蓝眨眼.gif']}
v['protectedSha256']={n:sha(BASE/n) for n in ['hair-back.png','bottom.png','top-body.png','top-arms.png','back.png','dressed-underlay.png','legs.png','body.png','prop.png']}
v['receiptSha256']=sha(HERE/'author-review-receipt.json')
(HERE/'verification.json').write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps(v,ensure_ascii=False))
