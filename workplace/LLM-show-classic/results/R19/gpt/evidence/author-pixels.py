from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[3];BASE=ROOT/'R18/gpt/src';OUT=Path(__file__).resolve().parents[1]/'src'
im=Image.open(BASE/'bottom.png').convert('RGBA');out=im.copy();d=ImageDraw.Draw(out)
cloth=(246,241,248,255);broad=(225,215,234,255);mid=(197,182,213,255);deep=(162,147,182,255);reflected=(235,227,242,255);peak=(255,249,253,255)
# Right main drape: replace several equal-white hooked lines with broad faces.
patch=[(69,158),(80,158),(84,164),(87,170),(90,176),(94,182),(97,187),(94,192),(88,190),(82,185),(77,180),(74,174),(72,168),(69,163)]
d.polygon(patch,fill=broad)
d.polygon([(70,158),(73,160),(76,167),(77,173),(80,180),(84,186),(86,189),(82,187),(78,182),(75,175),(73,168),(71,163)],fill=cloth)
d.polygon([(75,158),(78,159),(80,164),(82,170),(85,176),(89,181),(94,185),(94,189),(89,186),(84,182),(80,176),(78,169),(76,163)],fill=mid)
d.polygon([(79,159),(81,162),(83,169),(85,173),(89,179),(93,182),(94,185),(90,182),(86,178),(83,173),(81,167)],fill=reflected)
# Highlights stop at the change of plane instead of continuing as parallel bands.
d.line([(72,161),(73,164),(74,166)],fill=peak,width=1)
d.line([(77,174),(78,178),(80,181)],fill=reflected,width=1)
d.line([(82,167),(83,170),(85,173)],fill=cloth,width=1)
# One short auxiliary returned lip with a broad underside, tied to the main fold.
d.polygon([(82,174),(85,175),(88,177),(91,181),(88,183),(85,181),(82,179),(80,178)],fill=cloth)
d.polygon([(80,178),(83,179),(86,181),(88,182),(87,184),(84,182),(81,180)],fill=mid)
d.line([(81,179),(84,181),(87,183)],fill=deep,width=1)
d.line([(84,175),(87,177),(89,179)],fill=peak,width=1)
# A short pressure valley ends before the protected skirt knot.
d.line([(78,163),(79,167),(80,170)],fill=mid,width=1)
d.line([(89,185),(91,187),(92,188)],fill=mid,width=1)
# Left narrow panel: visibly offset inner edge and a returned lining face.
d.polygon([(44,164),(48,164),(46,173),(43,180),(42,188),(39,193),(37,193),(39,185),(40,178),(42,171)],fill=mid)
d.polygon([(45,165),(47,165),(45,172),(43,177),(42,181),(40,184),(41,179),(42,173)],fill=cloth)
d.polygon([(40,181),(42,179),(43,181),(42,185),(40,189),(38,191),(39,187)],fill=broad)
d.line([(42,177),(41,180),(40,183)],fill=deep,width=1)
d.line([(40,185),(39,188),(38,190)],fill=reflected,width=1)
d.line([(46,166),(45,169)],fill=peak,width=1)
# R18 chain/pendants, all existing knot sites, slit/silhouette and hem stay exact.
def protected(x,y):
 return y<=157 or y>=198 or (80<=x<=90 and 185<=y<=198) or (37<=x<=49 and 190<=y<=202)
for y in range(226):
 for x in range(140):
  if not im.getpixel((x,y))[3] or protected(x,y):out.putpixel((x,y),im.getpixel((x,y)))
out.save(OUT/'bottom.png')
