from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
import json,hashlib
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[4]
BASE=HERE.parent.parent/'R10'/'hunyuan'/'src';OUT=HERE/'src';EV=HERE/'evidence'
old={n:Image.open(BASE/f'{n}.png').convert('RGBA') for n in ['hair-front','hair-back']}
new={n:im.copy() for n,im in old.items()}
P={'base':'#283650','deep':'#1b263c','dark':'#202e46','turn':'#344b69',
 'blue':'#45617e','cool':'#5b7897','ice':'#759bb9','peak':'#a0bfd5'}
def canvas():
    im=Image.new('RGBA',(140,226));d=ImageDraw.Draw(im);d.rectangle((0,0,139,225),fill=P['base']);return im,d
def poly(d,p,c):d.polygon(p,fill=P.get(c,c))
def line(d,p,c):d.line(p,fill=P.get(c,c),width=1)

# Front crown and fringe: main facing locks are broad enough to describe
# volume, but their dark roots/valleys and short crests have distinct paths.
front,d=canvas()
poly(d,[(67,40),(59,42),(53,46),(48,52),(45,61),(45,69),(48,67),(51,58),(55,50),(62,45)],'turn')
poly(d,[(65,42),(60,45),(55,50),(52,56),(50,63),(49,68),(51,65),(54,56),(59,49)],'deep')
poly(d,[(60,44),(55,47),(51,51),(48,58),(47,63),(49,60),(52,54),(57,48)],'blue')
line(d,[(60,45),(57,47),(54,51),(53,54)],'cool')
line(d,[(50,54),(48,59),(48,61)],'blue')
line(d,[(63,42),(59,44),(56,46)],'dark')
line(d,[(62,45),(59,48),(57,52)],'turn')
# The central fringe rolls forward from the existing crown, not a round cap.
poly(d,[(68,42),(64,46),(61,53),(61,58),(63,63),(67,67),(69,68),(71,64),(72,58),(71,51)],'turn')
poly(d,[(67,45),(65,50),(65,56),(67,61),(70,65),(69,67),(66,64),(63,59),(63,54)],'dark')
poly(d,[(68,44),(67,48),(68,52),(70,56),(71,61),(70,64),(69,61),(68,57),(66,53),(66,49)],'blue')
line(d,[(67,47),(66,50),(67,53)],'cool')
line(d,[(68,56),(70,60),(70,62)],'cool')
line(d,[(64,58),(65,61),(67,64)],'deep')
line(d,[(69,42),(71,45),(73,49),(74,53)],'deep')
poly(d,[(72,43),(77,46),(80,51),(81,57),(79,62),(76,65),(78,59),(77,53),(75,48)],'turn')
line(d,[(75,46),(77,50),(78,54)],'blue')
line(d,[(79,57),(78,60)],'cool')
line(d,[(75,54),(76,58),(75,62),(73,65)],'deep')
# Right crown lock wraps to the temple; two subordinate locks end earlier.
poly(d,[(72,41),(79,43),(85,47),(89,52),(92,59),(92,67),(89,72),(89,64),(86,57),(81,51),(77,46)],'turn')
poly(d,[(75,43),(81,47),(85,52),(88,58),(89,64),(88,68),(87,62),(84,56),(80,50)],'dark')
poly(d,[(79,45),(83,47),(87,51),(89,55),(89,58),(87,55),(84,51),(81,49)],'blue')
line(d,[(81,47),(84,49),(86,52)],'cool')
line(d,[(88,57),(90,62),(90,65)],'blue')
line(d,[(82,45),(86,48),(89,52)],'dark')
line(d,[(72,41),(75,42),(78,44)],'blue')
line(d,[(68,40),(65,40),(63,41)],'deep')
# Face-side locks: shade switches at each turn. Peaks stop across the
# sheltered concavity and become colder/narrower near the hanging end.
poly(d,[(47,71),(49,73),(49,80),(52,86),(55,93),(56,99),(54,105),(52,111),(52,115),(54,119),(51,117),(49,112),(50,105),(52,99),(51,93),(48,87),(46,81)],'turn')
poly(d,[(48,76),(48,81),(51,87),(53,92),(54,97),(53,101),(51,104),(51,100),(52,96),(50,89),(47,84)],'blue')
line(d,[(48,78),(49,83),(51,86)],'cool')
line(d,[(53,93),(54,97),(53,100)],'dark')
line(d,[(52,104),(51,109),(51,112)],'ice')
line(d,[(52,115),(53,117)],'cool')
line(d,[(50,107),(49,112),(50,115)],'deep')
poly(d,[(88,73),(87,78),(87,85),(90,92),(92,98),(92,104),(90,110),(90,116),(93,122),(90,121),(88,117),(87,112),(89,104),(90,99),(88,93),(85,86),(85,80)],'turn')
line(d,[(87,77),(86,82),(87,87)],'blue')
line(d,[(88,89),(90,94),(91,98)],'cool')
line(d,[(91,100),(90,104),(89,107)],'deep')
line(d,[(89,110),(89,114),(90,118)],'ice')
line(d,[(91,119),(92,121)],'cool')
line(d,[(92,106),(91,111),(91,115)],'blue')

# Back hair: root-to-side flow and distinct three-part returning tails.
back,d=canvas()
poly(d,[(65,42),(57,47),(51,56),(48,70),(45,89),(40,106),(34,119),(31,129),(30,138),(27,147),(22,152),(18,154),(24,153),(31,149),(35,139),(38,126),(44,112),(49,96),(52,76),(57,56)],'turn')
poly(d,[(59,48),(54,58),(51,74),(48,91),(44,105),(39,116),(36,126),(34,136),(33,143),(30,150),(27,154),(30,153),(35,147),(37,136),(41,122),(46,110),(50,96),(54,76)],'dark')
line(d,[(52,70),(50,81),(47,92)],'blue')
line(d,[(45,101),(42,109),(40,113)],'blue')
# Outer left lobe: narrower crest on its convex side, dark return inside.
poly(d,[(35,119),(32,129),(30,138),(29,145),(25,151),(20,153),(25,152),(30,148),(33,141),(35,132),(38,122)],'blue')
line(d,[(33,129),(32,135),(30,141),(28,146)],'ice')
line(d,[(27,148),(24,151),(22,152)],'peak')
line(d,[(31,139),(32,143),(30,148),(28,150)],'dark')
line(d,[(25,153),(23,154),(21,154)],'cool')
# Middle and inner left lobes fan at unequal angles and terminate apart.
poly(d,[(44,116),(40,127),(37,137),(36,145),(33,151),(29,155),(32,154),(37,149),(39,140),(41,132),(46,121)],'turn')
line(d,[(41,125),(39,131),(38,137)],'blue')
line(d,[(37,141),(36,146),(34,150)],'ice')
line(d,[(33,152),(31,154)],'peak')
line(d,[(40,136),(40,142),(38,147)],'deep')
poly(d,[(48,121),(44,131),(42,139),(42,145),(44,151),(41,149),(40,145),(40,139),(43,130)],'blue')
line(d,[(44,132),(42,138),(42,142)],'ice')
line(d,[(42,146),(43,149)],'cool')
# The rear centre is sheltered. Narrow planes lead to the side locks and
# are mostly hidden by the existing head/neck/coat rather than painted over.
poly(d,[(65,45),(59,57),(57,76),(54,94),(50,109),(47,119),(50,112),(57,102),(60,87),(62,66)],'dark')
poly(d,[(73,43),(82,49),(88,61),(91,79),(94,97),(100,112),(108,124),(113,135),(114,145),(111,153),(107,158),(110,154),(111,146),(108,137),(103,128),(97,118),(91,104),(87,87),(84,67),(79,52)],'turn')
line(d,[(85,61),(88,72),(89,81)],'blue')
line(d,[(91,91),(94,101),(98,108)],'blue')
line(d,[(99,111),(103,117),(106,121)],'cool')
poly(d,[(91,81),(94,93),(99,106),(105,117),(112,127),(116,137),(119,146),(124,150),(127,151),(123,151),(118,148),(114,141),(111,132),(105,124),(99,115),(94,104)],'dark')
# Outer right sweep, its highlight narrows sharply before the little flick.
poly(d,[(98,103),(103,110),(108,118),(114,126),(117,136),(119,145),(123,150),(120,149),(116,143),(113,134),(109,127),(104,120),(100,112)],'blue')
line(d,[(103,111),(106,116),(108,119)],'cool')
line(d,[(113,129),(115,134),(116,139)],'ice')
line(d,[(118,144),(120,148),(123,150)],'peak')
line(d,[(114,139),(116,145),(118,148)],'dark')
# Returning right middle tail has a short upper crest, a sheltered break,
# then a separate light at the final bend, rather than one long bright plate.
poly(d,[(104,122),(109,128),(112,135),(113,141),(112,149),(109,155),(105,159),(108,154),(110,148),(109,141),(106,134),(102,128)],'blue')
line(d,[(107,128),(109,132),(110,136)],'ice')
line(d,[(111,139),(111,143)],'cool')
line(d,[(111,148),(110,152),(108,155)],'peak')
line(d,[(112,132),(114,139),(114,143)],'deep')
line(d,[(112,146),(113,149),(111,153)],'dark')
# Small inner right tail: dark support, one turning plane and fine tips.
poly(d,[(93,121),(97,129),(102,138),(105,145),(105,150),(101,155),(98,157),(100,152),(100,146),(97,139),(93,132)],'turn')
line(d,[(97,132),(100,137),(102,142)],'blue')
line(d,[(102,144),(103,148),(101,152)],'ice')
line(d,[(100,154),(98,156)],'cool')
line(d,[(101,140),(100,144),(101,149)],'dark')

# Icy end planes remain readable as small turning surfaces, not just white
# wires. Each occupies a different side of its lobe and ends at a different
# height; deep gaps remain between these two/three-pixel surfaces.
poly(d,[(32,132),(31,139),(29,144),(26,149),(23,152),(26,150),(30,146),(32,140),(34,133)],'cool')
line(d,[(31,136),(30,141),(28,146)],'ice')
line(d,[(27,148),(24,151)],'peak')
poly(d,[(39,134),(38,140),(37,146),(34,151),(32,153),(36,151),(39,146),(40,140)],'cool')
line(d,[(38,141),(37,146),(35,150)],'ice')
poly(d,[(43,137),(42,142),(42,146),(44,150),(42,148),(41,143)],'cool')
line(d,[(42,141),(42,145)],'ice')
poly(d,[(114,134),(116,140),(118,146),(122,150),(124,151),(121,150),(117,146),(115,141)],'cool')
line(d,[(117,142),(119,147),(122,150)],'ice')
poly(d,[(110,135),(111,141),(111,147),(109,153),(107,156),(110,154),(113,149),(113,143),(112,138)],'cool')
line(d,[(112,139),(112,143)],'ice')
line(d,[(111,149),(110,153),(108,155)],'peak')
poly(d,[(100,139),(102,144),(102,148),(100,153),(98,155),(101,154),(104,150),(104,146)],'cool')
line(d,[(102,145),(103,148),(101,152)],'ice')
line(d,[(100,154),(98,156)],'peak')

for name,painting in [('hair-front',front),('hair-back',back)]:
    for y in range(226):
        for x in range(140):
            c=old[name].getpixel((x,y))
            if not c[3]:continue
            # Preserve the existing forehead/fringe-to-face coverage band.
            protect_face=name=='hair-front' and 54<=x<=85 and 58<=y<=87
            if protect_face:
                if c[3]>127:new[name].putpixel((x,y),painting.getpixel((x,y))[:3]+(c[3],))
                continue
            if c[3]<=127:new[name].putpixel((x,y),(0,0,0,0))
            else:new[name].putpixel((x,y),painting.getpixel((x,y)))

# Two tiny open taper gaps, within the old lower silhouette. Their roots
# are left intact; these are strand splits rather than detached decorations.
cut=ImageDraw.Draw(new['hair-back'])
cut.line([(27,154),(28,152),(29,150)],fill=(0,0,0,0),width=1)
cut.line([(109,157),(110,155),(111,152)],fill=(0,0,0,0),width=1)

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
        opacity='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
        paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{opacity} d="{"".join(runs)}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>{title}</title>{"".join(paths)}</svg>\n'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report={'round':'R11','scope':'hair-front and hair-back only','receiptSha256':sha(HERE/'author-review-receipt.json'),'layers':{}}
for name in new:
    new[name].save(OUT/f'{name}.png');(OUT/f'{name}.svg').write_text(svg(new[name],f'Hunyuan R11 {name} root to tip pixel locks'),encoding='utf-8')
    pts=[(x,y) for y in range(226) for x in range(140) if old[name].getpixel((x,y))!=new[name].getpixel((x,y))]
    report['layers'][name]={'differentPixels':len(pts),'bounds':[min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts),max(y for x,y in pts)],'pngSha256':sha(OUT/f'{name}.png'),'svgSha256':sha(OUT/f'{name}.svg')}
    p=Image.new('RGBA',(280,226),'#747c86');p.alpha_composite(old[name]);p.alpha_composite(new[name],(140,0));p.save(EV/f'{name}-before-after-1x.png')
    p=Image.new('RGBA',(1120,520),'#747c86')
    for i,im in enumerate([old[name],new[name]]):p.alpha_composite(im.crop((0,34,140,164)).resize((560,520),Image.Resampling.NEAREST),(560*i,0))
    p.save(EV/f'{name}-before-after-4x.png')
report['protectedFringeFaceAlpha']=old['hair-front'].crop((54,58,86,88)).getchannel('A').tobytes()==new['hair-front'].crop((54,58,86,88)).getchannel('A').tobytes()
report['protectedAssetsSha256']={n:sha(BASE/n) for n in ['face.png','top-body.png','top-arms.png','bottom.png','dressed-underlay.png','legs.png']}
refs=[]
for n in ['黑色齐刘海麻花辫','红棕公主卷发','金色长直发','棕橙长编发']:
    for side in ['front-hair','back-hair']:
        p=ROOT/'qq-show-classic'/side/(n+'.gif')
        if p.exists():refs.append(p)
report['nativeSourcesSha256']={str(p.relative_to(ROOT)):sha(p) for p in refs}
(HERE/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
