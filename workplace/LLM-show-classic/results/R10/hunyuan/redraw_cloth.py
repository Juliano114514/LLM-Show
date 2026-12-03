from pathlib import Path
from PIL import Image,ImageDraw
from collections import defaultdict
import hashlib,json
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[4]
BASE=HERE.parent.parent/'R09'/'hunyuan'/'src'
OUT,EV=HERE/'src',HERE/'evidence'
names=['top-body','top-arms','bottom']
old={n:Image.open(BASE/f'{n}.png').convert('RGBA') for n in names}
new={n:im.copy() for n,im in old.items()}

def drawing():
    im=Image.new('RGBA',(140,226));return im,ImageDraw.Draw(im)
def poly(d,points,c):d.polygon(points,fill=c)
def paste_where(name,painting,predicate):
    for y in range(226):
        for x in range(140):
            if painting.getpixel((x,y))[3] and predicate(x,y,old[name].getpixel((x,y))):
                new[name].putpixel((x,y),painting.getpixel((x,y))[:3]+(old[name].getpixel((x,y))[3],))

# Pale-blue fitted cloth: shoulder compression, chest turn and waist belt.
im,d=drawing();d.rectangle((55,100,81,128),fill='#bdd8e5')
poly(d,[(56,100),(60,103),(61,109),(63,114),(63,121),(60,123),(59,116),(58,109)],'#8bafc6')
poly(d,[(57,100),(59,103),(59,109),(61,114),(61,119),(60,120),(59,114),(57,108)],'#7298b3')
poly(d,[(60,102),(64,105),(70,107),(72,110),(69,113),(65,111),(62,108)],'#e2f0f3')
poly(d,[(61,107),(64,110),(68,111),(70,110),(71,112),(68,114),(63,112),(61,110)],'#9dbfd2')
poly(d,[(62,109),(64,111),(67,112),(65,113),(62,111)],'#7eA5bf')
poly(d,[(64,114),(68,115),(71,113),(73,113),(72,117),(68,118),(65,117)],'#d5eaf0')
poly(d,[(61,115),(64,117),(68,118),(71,117),(69,120),(65,121),(62,119)],'#a8c8d9')
poly(d,[(62,117),(65,119),(68,120),(65,120),(62,118)],'#789db7')
poly(d,[(65,119),(69,119),(72,117),(73,120),(69,122),(64,122)],'#dbeef2')
d.line([(69,105),(70,109),(70,112)],fill='#eff7f7',width=1)
d.line([(70,114),(70,118),(69,121)],fill='#e7f2f5',width=1)
# Belt has a turned upper edge and a shortened narrow reflection, not two
# parallel full-width bright stripes.
poly(d,[(58,123),(63,122),(73,122),(79,123),(80,125),(77,127),(68,128),(61,126)],'#98bcd3')
d.line([(59,123),(63,123),(68,124),(75,123),(79,124)],fill='#6d8da7',width=1)
d.line([(61,124),(66,125),(71,125)],fill='#d8edf3',width=1)
d.line([(74,124),(77,124)],fill='#c5e0eb',width=1)
d.line([(63,127),(68,127),(72,127),(76,126)],fill='#7899b5',width=1)
paste_where('top-body',im,lambda x,y,c:100<=y<=128 and c[3]>200 and c[2]>c[0]+3 and c[1]>c[0]+3)

# Black sleeves: broad dull turn, narrow interrupted sheen and short elbow
# compression folds. Exact source hands and all alpha coverage are retained.
im,d=drawing();d.rectangle((40,92,108,144),fill='#262938')
poly(d,[(53,94),(56,94),(56,99),(53,105),(51,111),(49,117),(46,119),(48,111),(50,102)],'#343a50')
poly(d,[(54,96),(55,97),(53,102),(51,105),(51,102)],'#485269')
poly(d,[(53,107),(52,110),(49,114),(48,114),(50,110)],'#414b62')
poly(d,[(54,103),(55,105),(52,111),(52,115),(50,117),(50,113)],'#1b2131')
d.line([(49,116),(51,114),(53,114)],fill='#4b5369',width=1)
poly(d,[(84,95),(87,98),(90,108),(92,120),(95,132),(97,136),(94,138),(92,131),(90,120),(87,108),(84,102)],'#353b50')
poly(d,[(85,99),(87,103),(88,107),(87,106)],'#4b536a')
d.line([(89,112),(90,117),(91,120)],fill='#424b62',width=1)
poly(d,[(93,124),(95,130),(96,133),(94,132),(92,127)],'#454d64')
d.line([(92,133),(95,132),(97,134)],fill='#191e2c',width=1)
d.line([(92,135),(95,134),(98,136)],fill='#51586c',width=1)
paste_where('top-arms',im,lambda x,y,c:c[3]>200 and c[0]<100 and c[1]<105 and c[2]<125)

# Folded pale cuffs. The blue inner plane is visibly inside a white lip,
# with a dark undersurface along the hand-facing opening.
im,d=drawing()
poly(d,[(43,118),(52,116),(58,121),(57,125),(51,130),(44,127)],'#aed0e1')
poly(d,[(44,121),(48,119),(53,119),(56,121),(53,122),(48,121),(45,124)],'#edf5f6')
poly(d,[(44,124),(47,122),(52,122),(54,124),(51,127),(48,129),(45,127)],'#8fb6cc')
d.line([(45,125),(47,127),(50,128),(53,125)],fill='#648da9',width=1)
d.line([(46,122),(49,121),(52,121)],fill='#d9edf2',width=1)
poly(d,[(89,139),(93,135),(100,134),(105,137),(108,141),(106,145),(102,141),(97,139),(92,142)],'#aacbdc')
poly(d,[(91,138),(95,135),(99,135),(103,136),(106,139),(103,139),(99,137),(95,137),(92,140)],'#edf5f6')
poly(d,[(91,140),(95,137),(99,138),(103,140),(106,143),(104,144),(100,141),(96,140),(93,142)],'#86afc7')
d.line([(92,141),(95,139),(98,139)],fill='#6087a4',width=1)
d.line([(101,140),(104,142),(105,144)],fill='#648da9',width=1)
paste_where('top-arms',im,lambda x,y,c:c[3]>200 and c[2]>c[0]+5 and c[1]>c[0]+4 and c[2]>140)

# White skirt: draw the whole panel at native resolution. All top-waist
# alpha and colour rows through y127 are left byte-identical for interfaces.
im,d=drawing();d.rectangle((30,128,108,208),fill='#e4e6ef')
# Left-facing outer panel and dominant fan from the waist gathering point.
poly(d,[(61,128),(58,142),(53,155),(48,170),(41,190),(35,199),(38,202),(45,196),(52,180),(57,161),(63,144),(66,128)],'#c4cadb')
poly(d,[(58,140),(54,151),(49,166),(43,182),(38,195),(35,199),(39,199),(45,186),(51,171),(56,153)],'#b0b9cf')
poly(d,[(64,129),(62,144),(58,160),(54,176),(49,190),(44,200),(48,200),(54,189),(58,173),(62,156),(66,140),(68,128)],'#f8f8fb')
poly(d,[(64,131),(63,143),(59,160),(56,174),(52,185),(49,195),(47,199),(49,198),(55,187),(59,172),(62,155),(65,141)],'#9faac3')
# Front plane is softly broad, but changes direction at knee/hem instead of
# running as one full-height uniformly bright stripe.
poly(d,[(67,129),(72,129),(72,146),(73,166),(77,183),(82,194),(87,199),(77,202),(65,199),(59,194),(61,177),(63,154)],'#f6f5fa')
poly(d,[(66,132),(65,147),(63,166),(62,181),(64,191),(69,196),(64,194),(60,188),(61,172),(63,150)],'#d2d6e4')
poly(d,[(65,145),(64,162),(63,176),(65,187),(68,192),(66,191),(63,185),(62,177),(63,159)],'#bac3d7')
d.line([(65,154),(64,168),(64,176)],fill='#fffdfa',width=1)
d.line([(65,183),(67,188),(70,191)],fill='#ffffff',width=1)
# Right main valley follows the counter-turn and opens into its hem fold.
poly(d,[(74,128),(77,145),(78,163),(81,180),(87,193),(94,200),(91,202),(84,198),(79,185),(75,167),(73,146)],'#c0c7da')
poly(d,[(76,132),(77,147),(77,164),(80,180),(84,190),(89,197),(87,196),(81,187),(77,174),(75,155)],'#a6b0ca')
poly(d,[(78,136),(80,151),(81,165),(85,181),(91,194),(99,200),(95,201),(89,195),(83,183),(79,168),(78,152)],'#f8f9fc')
poly(d,[(82,143),(87,158),(90,173),(94,186),(101,198),(104,201),(100,202),(94,195),(89,182),(86,167)],'#d0d6e4')
poly(d,[(86,159),(89,172),(91,186),(97,198),(95,198),(90,190),(87,178)],'#bbc4d8')
# Short secondary folds under the waist, following the same tension fan.
poly(d,[(68,128),(67,136),(66,144),(67,139),(70,131)],'#aeb9d0')
d.line([(69,130),(68,136),(68,140)],fill='#fffdfa',width=1)
poly(d,[(73,130),(74,138),(75,142),(74,134)],'#eef0f7')
# The turned hem has a dark interior, compressed fold backs and thin local
# white lips; it is not a single constant-width outline.
poly(d,[(34,199),(42,201),(53,201),(63,203),(76,204),(91,202),(101,200),(104,202),(93,205),(77,207),(62,206),(48,204),(37,203)],'#abb5cb')
poly(d,[(41,200),(48,199),(54,200),(59,202),(53,202),(47,201),(43,202)],'#f3f3f8')
poly(d,[(59,199),(65,201),(75,202),(84,201),(79,203),(68,203),(62,202)],'#d5dbea')
d.line([(63,201),(69,202),(75,202)],fill='#fffdfa',width=1)
d.line([(86,201),(90,202),(95,201)],fill='#f9f9fc',width=1)
d.line([(38,201),(41,202),(44,202)],fill='#8796b0',width=1)
d.line([(53,203),(58,204),(61,204)],fill='#8b9bb6',width=1)
d.line([(78,205),(84,204),(88,203)],fill='#8d9bb6',width=1)

# Existing skirt silhouette defines the seam; only its repainted lower edge
# is stepped into explicit integer pixels. No new skirt/leg fill is added.
for y in range(128,226):
    for x in range(140):
        c=old['bottom'].getpixel((x,y))
        if c[3]<=127:new['bottom'].putpixel((x,y),(0,0,0,0));continue
        color=im.getpixel((x,y))
        if not color[3]:color=c[:3]+(255,)
        # The valley relaxes between its waist tension and hem compression;
        # keep its geometry continuous while shortening the darkest spans.
        if color[:3]==(159,170,195) and 149<=y<=169:color=(181,190,211,255)
        if color[:3]==(159,170,195) and 134<=y<=143:color=(173,183,205,255)
        if color[:3]==(166,176,202) and 151<=y<=170:color=(184,193,214,255)
        if any(old['bottom'].getpixel((nx,ny))[3]<=127 for nx,ny in [(max(0,x-1),y),(min(139,x+1),y),(x,min(225,y+1))]):
            color=(137,150,176,255) if y<199 else (139,151,176,255)
        new['bottom'].putpixel((x,y),color)

def to_svg(im,title):
    groups=defaultdict(list)
    for y in range(226):
        x=0
        while x<140:
            c=im.getpixel((x,y));start=x
            while x<140 and im.getpixel((x,y))==c:x+=1
            if c[3]:groups[c].append(f'M{start} {y}h{x-start}v1h-{x-start}Z')
    paths=[]
    for c,runs in groups.items():
        alpha='' if c[3]==255 else f' fill-opacity="{c[3]/255:.8f}"'
        paths.append(f'<path fill="#{c[0]:02x}{c[1]:02x}{c[2]:02x}"{alpha} d="{"".join(runs)}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>{title}</title>{"".join(paths)}</svg>\n'

sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report={'round':'R10','scope':names,'receiptSha256':sha(HERE/'author-review-receipt.json'),'layers':{}}
for name in names:
    new[name].save(OUT/f'{name}.png');(OUT/f'{name}.svg').write_text(to_svg(new[name],f'Hunyuan R10 {name} cloth planes'),encoding='utf-8')
    points=[(x,y) for y in range(226) for x in range(140) if old[name].getpixel((x,y))!=new[name].getpixel((x,y))]
    report['layers'][name]={'changedPixels':len(points),'bounds':[min(x for x,y in points),min(y for x,y in points),max(x for x,y in points),max(y for x,y in points)],'pngSha256':sha(OUT/f'{name}.png'),'svgSha256':sha(OUT/f'{name}.svg')}
    p=Image.new('RGBA',(280,226),'#747c86');p.alpha_composite(old[name]);p.alpha_composite(new[name],(140,0));p.save(EV/f'{name}-before-after-1x.png')
    crop=(38,92,109,150) if name!='bottom' else (30,117,108,210)
    w,h=crop[2]-crop[0],crop[3]-crop[1];p=Image.new('RGBA',(w*8,h*4),'#747c86')
    for i,im in enumerate([old[name],new[name]]):p.alpha_composite(im.crop(crop).resize((w*4,h*4),Image.Resampling.NEAREST),(w*4*i,0))
    p.save(EV/f'{name}-before-after-4x.png')
report['preserved']={
 'redScarfPixels':all(old['top-body'].getpixel((x,y))==new['top-body'].getpixel((x,y)) for y in range(226) for x in range(140) if (lambda c:c[0]>c[2]+20 and c[0]>c[1]+20)(old['top-body'].getpixel((x,y)))),
 'topArmsSkinPixels':all(old['top-arms'].getpixel((x,y))==new['top-arms'].getpixel((x,y)) for y in range(226) for x in range(140) if (lambda c:c[0]>c[1]+15 and c[1]>c[2]+10 and c[0]>130)(old['top-arms'].getpixel((x,y)))),
 'topArmsAlpha':old['top-arms'].getchannel('A').tobytes()==new['top-arms'].getchannel('A').tobytes(),
 'skirtWaistY0_127':old['bottom'].crop((0,0,140,128)).tobytes()==new['bottom'].crop((0,0,140,128)).tobytes(),
 'faceSha256':sha(BASE/'face.png'),'underlaySha256':sha(BASE/'dressed-underlay.png'),'legsSha256':sha(BASE/'legs.png')}
refs=[ROOT/'qq-show-classic/top/工装夹克叠穿.gif',ROOT/'qq-show-classic/top/斜肩玫瑰长袖.gif',ROOT/'qq-show-classic/bottom/落日蛋糕短裙.gif']
report['nativeOriginalSha256']={str(p.relative_to(ROOT)):sha(p) for p in refs}
panel=Image.new('RGBA',(420,226),'#747c86')
for i,p in enumerate(refs):panel.alpha_composite(Image.open(p).convert('RGBA'),(140*i,0))
panel.save(EV/'actual-native-materials-1x.png');panel.resize((1680,904),Image.Resampling.NEAREST).save(EV/'actual-native-materials-4x.png')
(HERE/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
