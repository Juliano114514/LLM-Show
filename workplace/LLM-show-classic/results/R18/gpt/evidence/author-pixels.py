from pathlib import Path
from PIL import Image,ImageDraw
import math
ROOT=Path(__file__).resolve().parents[3];BASE=ROOT/'R17/gpt/src';OUT=Path(__file__).resolve().parents[1]/'src'
im=Image.open(BASE/'bottom.png').convert('RGBA');out=im.copy();d=ImageDraw.Draw(out)
satin=(246,241,248,255);satinTurn=(225,215,234,255);metal=(137,128,154,255);half=(184,175,199,255);silver=(249,246,251,255)
# Clear only the old broad chain/pendant carrier; retained waist folds outside it.
d.polygon([(59,131),(63,132),(67,134),(72,134),(78,134),(80,133),(80,139),(74,140),(68,139),(63,136)],fill=satin)
d.rectangle((68,138,71,145),fill=satin)
d.polygon([(82,134),(85,135),(87,141),(87,155),(82,155),(82,141)],fill=satinTurn)
# Fine suspended chain. Dark under-edge and interrupted silver top facets.
chain=[(58,130),(61,132),(65,134),(69,136),(73,137),(77,138),(80,137),(82,135)]
d.line([(x,y+1) for x,y in chain],fill=metal,width=1);d.line(chain,fill=half,width=1)
for pt in [(59,131),(62,132),(64,134),(67,135),(72,137),(75,138),(79,137),(81,136)]:d.point(pt,fill=silver)
def diamond(cx,cy,rx=2,ry=2):
 d.polygon([(cx,cy-ry),(cx+rx,cy),(cx,cy+ry),(cx-rx,cy)],fill=metal)
 d.line([(cx,cy-ry+1),(cx-rx+1,cy),(cx,cy+ry-1)],fill=silver,width=1)
 d.line([(cx,cy-ry+1),(cx+rx-1,cy),(cx,cy+ry-1)],fill=half,width=1)
 d.point((cx,cy),fill=satinTurn)
# Short settings on the draped chain, each with a small open centre.
diamond(69,136,2,2);diamond(77,138,1,1)
d.line([(69,139),(69,140)],fill=metal,width=1);d.polygon([(68,141),(70,141),(70,145),(68,145)],fill=half);d.line([(68,141),(68,144)],fill=silver,width=1);d.point((69,145),fill=metal)
# Original right knot supports three linked open diamonds and a terminal tassel.
d.line([(83,134),(83,135)],fill=metal,width=1)
for cy in [138,143,148]:
 diamond(83,cy,2,2)
 if cy<148:d.point((83,cy+3),fill=metal)
d.point((83,151),fill=metal);d.polygon([(82,152),(84,152),(85,157),(81,157)],fill=half);d.line([(82,153),(82,156)],fill=silver,width=1);d.line([(84,153),(84,156)],fill=metal,width=1)
# Existing interlaced knot sites only. At real size a loop has a dark opening,
# a silver crossing, and a middle facet; no circular dot is substituted.
def knot(cx,cy,r):
 # Preserve the existing lobed outline; sharpen its over-under negative spaces.
 for y in range(cy-r,cy+r+1):
  for x in range(cx-r,cx+r+1):out.putpixel((x,y),im.getpixel((x,y)))
 if r==5:
  holes=[(0,-3),(2,-2),(3,0),(1,2),(-2,2),(-3,0)]
  for dx,dy in holes:
   d.point((cx+dx,cy+dy),fill=metal)
  for pts in [[(-2,-3),(-1,-4),(0,-4)],[(3,-2),(4,-1),(4,0)],[(2,3),(1,4),(0,4)],[(-3,1),(-4,0),(-4,-1)]]:
   d.line([(cx+x,cy+y) for x,y in pts],fill=silver,width=1)
  d.line([(cx-1,cy-1),(cx,cy),(cx+1,cy)],fill=metal,width=1)
  d.line([(cx,cy-2),(cx+1,cy-1),(cx+1,cy)],fill=silver,width=1)
 else:
  for dx,dy in [(-1,-1),(1,0),(0,2)]:d.point((cx+dx,cy+dy),fill=metal)
  for dx,dy in [(0,-2),(2,-1),(1,1),(-1,1),(-2,0)]:d.point((cx+dx,cy+dy),fill=silver)
knot(83,129,5);knot(55,128,3);knot(97,204,5);knot(85,192,3)
# No changes to the garment silhouette or its openings.
for y in range(226):
 for x in range(140):
  if not im.getpixel((x,y))[3]:out.putpixel((x,y),im.getpixel((x,y)))
out.save(OUT/'bottom.png')
