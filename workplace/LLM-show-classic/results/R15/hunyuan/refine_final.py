from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
import json,hashlib
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[4]
BASE=HERE.parent.parent/'R14/hunyuan/src';OUT=HERE/'src';EV=HERE/'evidence'
names=['hair-back','top-body','top-arms'];old={n:Image.open(BASE/f'{n}.png').convert('RGBA') for n in names};new={n:i.copy() for n,i in old.items()}
def canvas():
 i=Image.new('RGBA',(140,226));return i,ImageDraw.Draw(i)
def poly(d,p,c):d.polygon(p,fill=c)
def line(d,p,c):d.line(p,fill=c,width=1)
def apply(n,p,pred):
 for y in range(226):
  for x in range(140):
   c=old[n].getpixel((x,y));v=p.getpixel((x,y))
   if c[3] and v[3] and pred(x,y,c):new[n].putpixel((x,y),v[:3]+(c[3],))

# Rear locks only: dark valleys and neighbouring cool turn planes have
# different lengths. Existing crown and R14 front/skin-edge are untouched.
p,d=canvas()
poly(d,[(45,88),(47,98),(43,112),(38,126),(30,141),(21,151),(24,144),(32,129),(39,112),(42,97)],'#2a3d56')
poly(d,[(94,84),(96,96),(102,110),(108,124),(112,138),(113,148),(110,145),(108,132),(102,118),(98,109),(94,97)],'#2d405b')
poly(d,[(46,84),(45,96),(42,108),(37,119),(32,132),(28,139),(32,136),(39,125),(45,111),(49,95)],'#1a283f')
poly(d,[(43,91),(42,103),(38,114),(32,128),(27,138),(21,146),(24,144),(31,136),(37,124),(43,110),(46,96)],'#354c66')
poly(d,[(42,99),(39,110),(34,120),(30,131),(25,139),(29,135),(34,127),(39,117),(43,105)],'#405b75')
line(d,[(40,104),(38,111),(35,117)],'#4c6883')
line(d,[(31,128),(28,135),(24,142)],'#65849e')
poly(d,[(38,111),(35,120),(31,130),(24,142),(20,148),(25,144),(32,133),(37,122),(40,114)],'#202f47')
line(d,[(35,123),(32,131),(28,138)],'#3e5973')
poly(d,[(43,113),(40,123),(38,131),(34,140),(30,146),(32,145),(37,138),(42,128),(46,118)],'#304660')
line(d,[(41,121),(40,127),(37,134)],'#4c6984')
line(d,[(36,137),(33,142),(30,146)],'#7392ac')
line(d,[(29,147),(27,151),(24,153)],'#9ab4c9')
line(d,[(24,145),(21,148),(18,150)],'#809fb8')
poly(d,[(91,79),(93,91),(96,103),(101,115),(106,127),(110,140),(109,145),(112,141),(111,130),(107,118),(101,104),(96,91)],'#1b2941')
poly(d,[(95,89),(97,101),(102,113),(107,124),(111,136),(112,143),(114,147),(114,141),(112,131),(108,118),(103,108),(99,97)],'#3a526e')
poly(d,[(99,100),(101,109),(106,119),(110,130),(112,139),(113,141),(112,132),(109,120),(104,108)],'#486580')
line(d,[(100,101),(102,107),(104,112)],'#55748f')
line(d,[(109,124),(111,130),(112,135)],'#7897af')
poly(d,[(99,115),(103,126),(105,134),(105,143),(102,150),(105,147),(108,141),(108,133),(105,124),(102,117)],'#273b54')
line(d,[(102,122),(104,128),(106,134)],'#4a6884')
line(d,[(106,138),(105,144),(103,148)],'#7b9bb4')
poly(d,[(107,116),(111,125),(115,135),(119,141),(121,145),(118,143),(114,139),(111,132),(108,124)],'#30465f')
line(d,[(111,125),(114,132),(117,137)],'#54758f')
line(d,[(119,140),(121,143),(123,145)],'#8fabc1')
line(d,[(113,147),(111,151),(108,154)],'#95b1c8')
apply('hair-back',p,lambda x,y,c:78<=y<=156)

# Pale blue torso: shoulder pull into bust turn, then short compression
# folds at the waist. The narrow front placket is separate from cloth light.
p,d=canvas()
poly(d,[(53,99),(59,102),(66,105),(72,110),(76,118),(75,124),(67,126),(57,124),(54,113)],'#c5e0eb')
poly(d,[(54,101),(58,105),(64,107),(69,111),(71,114),(65,113),(59,110),(56,106)],'#f1f9f8')
poly(d,[(54,104),(57,111),(61,115),(66,117),(72,116),(74,113),(75,116),(72,120),(66,120),(59,116),(55,110)],'#98bdcf')
poly(d,[(57,107),(61,111),(65,113),(70,113),(68,115),(64,115),(59,111)],'#b6d6e3')
line(d,[(56,105),(58,108),(61,110)],'#dceff3')
poly(d,[(56,114),(60,117),(64,118),(68,118),(66,120),(60,120),(56,118)],'#d8eaf0')
poly(d,[(57,121),(61,120),(65,121),(69,120),(73,119),(72,122),(66,124),(60,124)],'#9bbfd0')
line(d,[(59,121),(63,122),(67,122)],'#f2f8f7')
line(d,[(68,121),(72,120)],'#e8f4f5')
line(d,[(61,124),(66,125),(71,123)],'#7fa9bf')
# Visible inner-facing lip stops at the side fold instead of equal stripes.
line(d,[(58,124),(61,125),(65,125)],'#e2f0f3')
line(d,[(66,125),(70,124),(73,122)],'#b2d1df')
# Original front seam, aligned to chest and running into the waistband.
line(d,[(69,106),(68,110),(66,114),(65,119),(64,122)],'#88afc5')
line(d,[(70,106),(69,110),(67,114),(66,119),(65,122)],'#e8f5f6')
def blue(x,y,c):return 52<=x<=77 and 99<=y<=126 and c[2]>c[0] and c[1]>c[0] and c[0]>=100 and c[1]>145
apply('top-body',p,blue)

# Black sleeves: secondary short planes originate at shoulder/elbow or
# sleeve opening, not random bright marks across the whole black surface.
p,d=canvas()
poly(d,[(52,97),(52,103),(49,109),(47,114),(48,110),(49,104)],'#202938')
poly(d,[(51,101),(52,103),(50,108),(48,112),(48,110),(49,105)],'#465064')
line(d,[(51,102),(50,105),(49,107)],'#596174')
poly(d,[(47,112),(50,110),(52,110),(51,112),(48,115),(47,116)],'#1a2230')
line(d,[(49,112),(51,111),(52,112)],'#465267')
poly(d,[(85,100),(87,105),(88,111),(90,116),(90,119),(88,116),(86,110)],'#202a39')
poly(d,[(87,104),(89,109),(91,115),(91,120),(90,117),(89,112)],'#414d60')
line(d,[(88,106),(89,109),(90,112)],'#515d70')
poly(d,[(88,115),(90,117),(93,119),(93,121),(91,120),(89,119)],'#151e2b')
line(d,[(90,117),(92,119),(93,119)],'#515b6e')
poly(d,[(91,123),(94,127),(97,129),(97,131),(94,130),(92,128)],'#202a3a')
line(d,[(93,125),(95,127),(97,128)],'#4d596c')
poly(d,[(94,131),(97,133),(100,133),(100,135),(97,135),(94,134)],'#1a2332')
line(d,[(95,132),(98,133),(100,133)],'#4a576c')
apply('top-arms',p,lambda x,y,c:94<=y<=136 and c[0]<100 and c[1]<110 and c[2]<130)

def svg(im,n):
 groups=defaultdict(list)
 for y in range(226):
  x=0
  while x<140:
   c=im.getpixel((x,y));s=x
   while x<140 and im.getpixel((x,y))==c:x+=1
   if c[3]:groups[c].append(f'M{s} {y}h{x-s}v1h-{x-s}Z')
 paths=[]
 for c,runs in groups.items():
  a='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
  paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{a} d="{"".join(runs)}"/>')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>Hunyuan R15 '+n+' native resolution planes</title>'+''.join(paths)+'</svg>\n'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
v={'round':'R15','scope':names,'receiptSha256':sha(HERE/'author-review-receipt.json'),'layers':{}}
for n in names:
 new[n].save(OUT/f'{n}.png');(OUT/f'{n}.svg').write_text(svg(new[n],n),encoding='utf-8')
 pts=[(x,y) for y in range(226) for x in range(140) if old[n].getpixel((x,y))!=new[n].getpixel((x,y))]
 v['layers'][n]={'pixels':len(pts),'bounds':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts),max(y for x,y in pts)],'alphaByteIdentical':old[n].getchannel('A').tobytes()==new[n].getchannel('A').tobytes(),'pngSha256':sha(OUT/f'{n}.png'),'svgSha256':sha(OUT/f'{n}.svg')}
 a=Image.new('RGBA',(280,226),'#767f89');a.alpha_composite(old[n]);a.alpha_composite(new[n],(140,0));a.convert('RGB').save(EV/f'{n}-before-after-1x.png')
 box=(15,78,125,159) if n=='hair-back' else (40,94,105,141)
 w,h=box[2]-box[0],box[3]-box[1];a=Image.new('RGBA',(w*2,h),'#767f89')
 for i,im in enumerate([old[n],new[n]]):a.alpha_composite(im.crop(box),(w*i,0))
 a.resize((w*8,h*4),Image.Resampling.NEAREST).convert('RGB').save(EV/f'{n}-before-after-4x.png')
v['protectedSha256']={n:sha(BASE/n) for n in ['face.png','hair-front.png','bottom.png','back.png','dressed-underlay.png','legs.png','body.png','prop.png']}
v['neckBoxByteIdentical']=old['top-body'].crop((64,84,76,91)).tobytes()==new['top-body'].crop((64,84,76,91)).tobytes()
v['sleeveWarmSkinByteIdentical']=all(old['top-arms'].getpixel((x,y))==new['top-arms'].getpixel((x,y)) for y in range(226) for x in range(140) if old['top-arms'].getpixel((x,y))[0]>130)
refs=['front-hair/黑色齐刘海麻花辫.gif','front-hair/红棕公主卷发.gif','front-hair/金色长直发.gif','back-hair/金色长直发.gif','top/斜肩玫瑰长袖.gif','top/工装夹克叠穿.gif']
v['nativeSourceSha256']={n:sha(ROOT/'qq-show-classic'/n) for n in refs}
(HERE/'verification.json').write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(v,ensure_ascii=False))
