from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[3]
BASE=ROOT/'R16/gpt/src'
OUT=Path(__file__).resolve().parents[1]/'src'
im=Image.open(BASE/'top-body.png').convert('RGBA');out=im.copy();d=ImageDraw.Draw(out)
# Only the hanging cloth below the unchanged shoulder/upper-arm attachment.
for y in range(112,152):
 for x in list(range(34,56))+list(range(82,110)):
  r,g,b,a=im.getpixel((x,y))
  if not(a and r>g+5 and g>b+5):out.putpixel((x,y),(0,0,0,0))
d=ImageDraw.Draw(out)
edge=(138,131,159,255);shadow=(162,147,182,255);inner=(197,182,213,255);turn=(225,215,234,255);cloth=(246,241,248,255);glint=(255,249,253,255)
# Left: the broad face falls from the stable upper arm behind the bent forearm.
left=[(49,111),(47,116),(43,121),(40,127),(38,132),(36,137),(40,136),(41,139),(39,145),(41,149),(45,148),(48,143),(47,138),(49,133),(48,128),(50,122),(51,116)]
d.polygon(left,fill=turn);d.line(left+[left[0]],fill=edge,width=1)
d.polygon([(49,113),(47,118),(44,123),(42,128),(40,133),(40,135),(43,134),(45,128),(47,123),(49,119)],fill=cloth)
d.polygon([(40,135),(43,133),(46,132),(45,136),(42,140),(40,143),(41,146),(43,145),(45,142),(46,139),(47,138),(47,143),(44,147),(41,148),(40,146),(40,143),(42,138)],fill=inner)
d.line([(40,135),(43,135),(45,133)],fill=shadow,width=1)
d.line([(42,137),(43,139),(41,143),(41,145)],fill=shadow,width=1)
d.line([(42,146),(44,145),(46,142)],fill=cloth,width=1)
d.line([(43,122),(41,127),(39,132)],fill=glint,width=1)
d.line([(46,123),(44,128),(43,131)],fill=turn,width=1)
# Right: an outward fan opens into two irregular folded returns and a broad lining.
right=[(85,111),(87,116),(91,120),(95,124),(95,129),(99,132),(102,136),(100,138),(102,142),(106,146),(103,150),(97,149),(94,145),(92,140),(88,137),(86,132),(84,126),(83,120),(83,115)]
d.polygon(right,fill=turn);d.line(right+[right[0]],fill=edge,width=1)
d.polygon([(85,113),(87,118),(90,121),(93,125),(93,129),(96,133),(99,135),(97,136),(94,134),(91,131),(89,126),(87,123),(86,119)],fill=cloth)
d.polygon([(94,128),(95,130),(98,133),(101,136),(98,139),(98,142),(102,147),(99,147),(96,144),(94,140),(90,137),(88,134),(90,133),(94,136),(96,137),(97,136),(95,134),(93,132)],fill=inner)
d.line([(94,130),(96,133),(99,136),(97,138)],fill=shadow,width=1)
d.line([(96,139),(97,143),(100,146),(103,148)],fill=shadow,width=1)
d.polygon([(89,133),(91,135),(95,138),(94,140),(91,138)],fill=shadow)
d.line([(86,116),(88,120),(91,124),(92,127)],fill=glint,width=1)
d.line([(92,131),(95,134),(97,135)],fill=cloth,width=1)
d.line([(95,142),(97,146),(100,148)],fill=cloth,width=1)
# Original visible skin is immutable. No shoulder, torso, gesture or wrist pixels.
for y in range(226):
 for x in range(140):
  r,g,b,a=im.getpixel((x,y))
  if a and r>g+5 and g>b+5:out.putpixel((x,y),im.getpixel((x,y)))
out.save(OUT/'top-body.png')
