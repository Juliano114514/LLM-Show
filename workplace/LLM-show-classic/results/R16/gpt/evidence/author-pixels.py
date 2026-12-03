from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[3]
BASE=ROOT/'R15/gpt/src'
OUT=Path(__file__).resolve().parents[1]/'src'
def paint(name,op,protect=None):
    im=Image.open(BASE/name).convert('RGBA');draft=im.copy();d=ImageDraw.Draw(draft);op(d)
    for y in range(226):
        for x in range(140):
            if im.getpixel((x,y))[3]==0 or (protect and protect(x,y)):
                draft.putpixel((x,y),im.getpixel((x,y)))
    draft.save(OUT/name)
D=(130,114,146,255); M=(179,161,196,255); V=(155,134,174,255); H=(243,237,248,255); R=(216,201,229,255)
def hair(d):
    # Separate the collar-side returning lock from the long inner valley.
    d.line([(90,93),(91,96),(91,99),(90,102),(90,104),(91,106)],fill=V,width=2)
    d.line([(90,94),(90,97),(89,100),(89,103),(90,105)],fill=D,width=1)
    d.line([(92,94),(93,97),(93,100),(92,103)],fill=H,width=1)
    d.line([(91,104),(92,106),(92,109),(91,111)],fill=R,width=1)
    d.line([(89,106),(89,109),(90,111),(92,113)],fill=M,width=1)
    # Staggered nested S returns below the stable arm and palm anchors.
    d.line([(94,113),(96,116),(96,119),(94,122),(94,124),(96,126)],fill=D,width=1)
    d.line([(95,113),(97,117),(97,119),(95,122)],fill=R,width=1)
    d.line([(96,114),(98,117),(98,119)],fill=H,width=1)
    d.line([(95,125),(97,127),(99,128),(100,130)],fill=M,width=1)
    d.line([(96,126),(98,128),(99,130),(98,132)],fill=H,width=1)
    # Left-side secondary lock: varying peak lengths and dark return joints.
    d.line([(43,103),(42,107),(42,110),(43,113),(43,116),(41,119)],fill=D,width=1)
    d.line([(44,104),(43,108),(43,110)],fill=H,width=1)
    d.line([(44,112),(45,115),(44,118),(42,121)],fill=R,width=1)
    d.line([(42,120),(40,123),(39,127),(39,130),(40,132)],fill=V,width=1)
    d.line([(43,121),(41,124),(40,127),(40,129)],fill=H,width=1)
    d.line([(41,131),(42,133),(42,136),(40,139)],fill=D,width=1)
    d.line([(43,132),(44,135),(43,138),(41,140)],fill=R,width=1)
    d.line([(42,141),(40,143),(38,144)],fill=H,width=1)
paint('hair-back.png',hair)
P=(162,147,182,255);L=(197,182,213,255);B=(225,215,234,255);W=(246,241,248,255);E=(188,174,205,255)
def bottom(d):
    # Main panel continues vertically; short return panels cross its face.
    d.polygon([(73,147),(75,153),(79,158),(77,163),(75,165),(76,160),(74,155)],fill=B)
    d.line([(74,151),(76,155),(79,158),(78,161),(75,165)],fill=P,width=1)
    d.line([(75,152),(77,156),(80,158),(79,161)],fill=W,width=1)
    d.polygon([(77,164),(80,168),(83,172),(81,176),(78,179),(80,174),(80,171)],fill=L)
    d.line([(78,166),(81,169),(83,172),(81,175),(78,179)],fill=P,width=1)
    d.line([(79,166),(82,169),(84,172),(82,176)],fill=W,width=1)
    d.polygon([(81,179),(84,182),(87,185),(86,188),(84,190),(84,186),(82,183)],fill=B)
    d.line([(82,180),(85,183),(87,185),(86,188),(84,190)],fill=P,width=1)
    d.line([(83,180),(86,183),(88,185)],fill=W,width=1)
    # Slit-side hanging panel: three directional folds with visible underside.
    d.polygon([(49,149),(50,153),(48,157),(46,160),(46,156)],fill=L)
    d.line([(49,150),(49,153),(47,157),(45,160)],fill=P,width=1)
    d.line([(50,150),(50,153),(48,157)],fill=W,width=1)
    d.polygon([(45,165),(46,169),(44,173),(42,176),(42,172)],fill=B)
    d.line([(45,166),(45,169),(43,173),(41,176)],fill=P,width=1)
    d.line([(46,166),(46,169),(44,173)],fill=W,width=1)
    d.polygon([(41,181),(42,185),(40,189),(38,192),(38,188)],fill=L)
    d.line([(41,182),(41,185),(39,189),(37,192)],fill=P,width=1)
    d.line([(42,182),(42,185),(40,189)],fill=W,width=1)
    # Thin reflected turn beside the stable central pendant and slit edge.
    d.line([(72,145),(73,148),(73,151)],fill=E,width=1)
    d.line([(69,153),(70,158),(70,162)],fill=B,width=1)
paint('bottom.png',bottom,lambda x,y:y<=144 or (75<=x<=83 and 184<=y<=196) or (88<=x<=105 and 198<=y<=213))
