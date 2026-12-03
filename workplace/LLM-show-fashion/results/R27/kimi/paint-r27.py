"""Kimi R27 original skirt: diagonal ivory edge, separate navy/lilac sheets.

Run at repository root. Only the existing Kimi standard and matching skirt
overrides are written. Every plane is authored here, without native geometry.
"""
from pathlib import Path
import hashlib
import json
import xml.etree.ElementTree as ET

B = Path('workplace/LLM-show-fashion/ai-workspace/workspace/kimi/r06-standard')
O = Path('workplace/LLM-show-fashion/results/R27/kimi')


def p(d, color, edge='none', width=.18):
    return f'<path d="{d}" fill="{color}" stroke="{edge}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def line(d, color, width=.16):
    return p(d, 'none', color, width)


def panel(name, d, color, paint='', edge='#72647f'):
    return (f'<g data-component="kimi-r27-{name}"><clipPath id="ki27-{name}">'
            + p(d, '#fff') + '</clipPath>' + p(d, color, edge, .22)
            + f'<g clip-path="url(#ki27-{name})">' + paint + '</g></g>')


def star(x, y, size, color='#cebed4'):
    return f'<g transform="translate({x} {y}) scale({size})">' + p('M0 -1.6L.3 -.3L1.1 0L.3 .3L0 1.6L-.3 .3L-1.1 0L-.3 -.3Z', color) + '</g>'


# Far hanging sheets are split around the existing leg opening. No broad rear
# polygon is painted across the knees as a substitute for a garment layer.
left_rear = 'M60.5 99C50 110 42 133 34.2 155.3L24 183Q20 193 22.8 198Q26 200 29 199.6Q30 203 32.4 203.7Q35.5 202 38.7 202.6Q41 206 44.6 206.1Q47.3 204.5 49.4 204.7L53.4 208.2Q56 207 55.3 205.2Q51.2 193 51.8 183L55 166L54.3 149L61.9 120L64.6 100Z'
rearpaint = p('M54 117L47 143L37 168L28 191L29 198L33 200L32 192L42 165L49 138Z', '#292c46')
rearpaint += p('M50 145L43 171L38 187L39 199L44 205L47 204L44 194L45 181L52 158Z', '#45425f')
rearpaint += p('M53 163L48 183L48 196L53 206L54 204L51 194L53 177Z', '#51455f')
rearpaint += p('M23 196Q27 198 29 197.8L33 201L38 200.5L44 204L49 203.2L53 207L53 208L48 205L44 206L38 203L32 204L29 200L23 198Z', '#8e7b9d')
rearpaint += line('M25 196L28 197M34 201L38 200M44 203L47 203M50 205L52 207', '#b8a5c5', .18)
left_back = panel('left-hanging-night-underlayer', left_rear, '#34364f', rearpaint)

right_rear = 'M78 99.4Q88 105 95 125L104 148L114.2 173.8L111 182.4L115 187.6L109.8 193.4L103.8 191.9L101.6 196L95.7 190.5L91.8 191.4L87.5 183.2Q84.2 171 85.7 158L81.3 134L77.3 112Z'
rrpaint = p('M88 116L92 140L99 160L105 178L102 190L106 193L109 184L108 174L100 153L96 133Z', '#3b3551')
rrpaint += p('M87 142L89 165L88 176L92 188L96 191L94 181L94 171L90 154Z', '#61506f')
rrpaint += p('M100 164L108 173L112 176L109 182L111 187L106 191L102 188L99 189L96 184L91 184L92 190L96 192L100 191L103 196L106 192L111 193L115 187L111 181L114 175L107 168Z', '#9e8ab3')
rrpaint += line('M92 186L95 189M102 192L104 194M109 190L112 187M110 180L112 177', '#d0bddc', .17)
right_back = panel('right-rear-lilac-drop', right_rear, '#827095', rrpaint)

# The actual white front is one broad diagonal sheet, not several circular
# horizontal rings. It fans from the same waist registration as the old skirt.
ivory = 'M60.5 98.6Q69 99 80 99.4L83 113L83.8 132L88.8 151L95.7 169.8L91.6 174L87.7 171.1L84.2 172L79.9 167.9L76.4 168.6L71.5 163.7L67.4 163.4L62.9 158.6L58.4 158L53.9 153.6L48.5 151.7L45.8 147.8L50 132L56.2 112Z'
whitepaint = p('M61 103L57.9 116L55 131L51.8 143L49.3 149L53 152L57 143L59 130L60 115L63 104Z', '#d3c4de')
whitepaint += p('M65 104L62.4 119L62 132L59.8 145L59 155L62.9 158.6L64.9 147L65.4 134L64.8 121L67 104Z', '#fbf7fc')
whitepaint += p('M68.7 104L68 118L69.6 133L68.7 149L70.5 160L73.4 165L74.6 166L73.1 153L73 140L72 125L71.4 105Z', '#d9cce2')
whitepaint += p('M75 105L76.2 121L76.1 135L79 149L82.9 162L85.5 170L88 171L85.5 158L82.9 144L81.8 129L78.4 109Z', '#f7f0f9')
whitepaint += p('M80 110L82 130L85 145L90 160L93 171L95 170L91 156L87 140L85 123Z', '#c9b5d6')
whitepaint += line('M60 108L58 119M65 136L64 145M73 128L73.5 137M81 146L83 154', '#e6d9ed', .16)
front_white = panel('diagonal-white-inner-dress', ivory, '#eee5f2', whitepaint, '#ae99be')

# Broad, thin hem: individually drawn folds of unequal exposure. Their upper
# edges stay under the main sheet rather than outlining all hidden seams.
hem = 'M46.2 145.8L51.2 148.8L54.8 150.2L58.9 154.1L63.5 155.4L68.1 159.5L72.2 160.2L76.9 164L81.5 165L85.2 169L90 169.8L94.7 168L98 175L95.7 178L91.5 174.7L87.6 176.3L82.6 172L78.9 172.3L74.7 168.3L69.7 167L66.3 162.9L62.1 162.7L57.6 158L52.5 157L48.6 153.2L44.2 151Z'
hemshade = p('M44 148L49 151L54 152L58 156L63 157L67 161L72 163L77 166L82 168L87 172L92 172L97 174L98 180L44 180Z', '#cbb7d8')
for d in [
    'M48 148L51 149L53 152L52 156L49 153Z',
    'M57 152L60 154L62 157L61 162L58 158Z',
    'M65 156L68 159L70 162L69 167L66 163Z',
    'M75 162L78 164L80 168L79 172L76 169Z',
    'M84 166L87 168L89 171L88 176L85 173Z',
    'M92 170L94 169L96 173L96 177L94 175Z']:
    hemshade += p(d, '#faf2fa')
hemshade += line('M49 152L50 155M58 157L59 160M67 162L68 165M77 168L78 170M86 171L87 174', '#b49bc4', .17)
front_hem = panel('white-diagonal-hem-turns', hem, '#e9deef', hemshade, '#ac94bd')

# Diagonal continuous ivory root runs under the left navy opening from the
# waist to the low left corner. It is not a symmetric centre-opening curtain.
left_frill = 'M63.1 101.5L61 113L57.9 126L52 140L44.2 155.1L35.7 169.5L26 185.1L22.7 190.3Q26.2 190 28.5 187L32.5 184Q33 182 31.9 181.1Q36 180 39.9 174.2L39.1 172.2Q43.3 171 46.4 165Q46.5 163.6 44.7 162.8Q49.8 160 52.2 155.5L50.9 152.8Q54.8 151 56.5 145.6L54.9 142.7Q58.6 140.5 60.4 132Q60.4 130.2 58.9 129.5Q61.6 126.3 62.2 121.2L61.5 118.3Q64 114 64.2 108.7L65.2 102Z'
lfpaint = p('M62 108L61.9 117L59 126L55 139L49 151L40 166L30 183L26 188Q29 187 32.5 184L31.9 181.1Q36 180 39.9 174.2L39.1 172.2Q43.3 171 46.4 165L44.7 162.8Q49.8 160 52.2 155.5L50.9 152.8Q54.8 151 56.5 145.6L54.9 142.7Q58.6 140.5 60.4 132L58.9 129.5Q61.6 126.3 62.2 121.2L61.5 118.3Q64 114 64.2 108.7Z', '#d0bcde')
for d in [
    'M61.5 112Q63 113 63.1 115.4L62 119.2L60.7 118Z',
    'M58.1 126Q59.5 126.6 59.8 130L59.1 133.5L57.3 131.4Z',
    'M53 139Q55.5 140 55.9 143.7L54.9 146.7L52.9 144.3Z',
    'M47 152Q49.8 152.5 50.9 155L49.9 158.7L47.2 157.5Z',
    'M40 165Q43 164.5 44.4 166.9L42 170.5L39.6 170.2Z',
    'M32 177Q34.4 177.1 36 178.3L34.1 180.7L31 182.5Z']:
    lfpaint += p(d, '#fff8fc')
lfpaint += line('M61.5 116L62.7 117.3M58.7 130.5L59.7 131.8M54.4 143L55.6 144.6M48.8 156L50.1 157.3M41 168L43 168.5M32 181L34 180.3', '#b19ac2', .17)
slant_frill = panel('continuous-left-diagonal-ivory-frill', left_frill, '#ece0f2', lfpaint, '#b5a0c5')

# The navy front covers the frill ROOT, leaving the slanted white turnbacks
# outside its opening edge. The cloth is attached at the existing left waist.
navy = 'M60.7 99.8L64 101.1Q60.5 120 54.8 135.5Q48.3 153.8 37.2 171.9L24.1 191.2L21.7 194.1Q23 184.4 27 174L34.1 153.3L42.1 130.9Q48.4 110 53.5 104Z'
nvpaint = p('M56.8 104L50.5 119L44 138L35.5 159L27.3 181L24 191L28.5 187L33 177L41.8 153L48.8 133L54 115Z', '#292c47')
nvpaint += p('M51.5 114L46 134L38.4 154L32.1 171L30.2 179L34.1 173L42.7 153L49 132L54.3 113Z', '#41445f')
nvpaint += p('M51.7 134L47.2 148L41.7 157L36.4 167L36 171L42 165L46.7 156L51.1 144Z', '#4b4563')
nvpaint += p('M41.9 159L37 171L28.1 185L24.1 191.2L25.8 185.4L34.8 172.2L39.4 162Z', '#3d3b58')
# The familiar staff follows the visible diagonal cloth; five lines stay on
# this front surface and are clipped before the root/turnback.
for offset in [0,.66,1.32,1.98,2.64]:
    nvpaint += line(f'M27 {183+offset}Q38 {170+offset} 44 {153+offset}Q49 {141+offset} 52.4 {129+offset}', '#ae9bb7', .11)
nvpaint += p('M43 151L43.8 146.7L46.3 149.8L47.1 146L46.6 153.4L44.2 151.5L44.1 154.1Q42.2 156 41.6 154.7Q41.4 153.4 43 152.9Z', '#d6c5dc')
nvpaint += line('M43.6 146.8L46 149.4', '#d6c5dc', .18)
nvpaint += p('M35.2 169L36.3 163.7L37.2 164.5L36.7 170.1Q34.2 172.1 33.8 171Q33.3 170 35.2 169Z', '#c7b2d2')
for x,y,size in [(51,121,.46),(46,136,.72),(42,145,.4),(34,162,.63),(30,173,.44),(27,184,.36)]:
    nvpaint += star(x,y,size)
navy_front = panel('left-diagonal-night-overdress', navy, '#343950', nvpaint, '#272b42')

# Right-facing wide lilac fold and its stepped reverse are separate from the
# left front, with a deliberately narrower opening edge and longer back folds.
purple = 'M78.3 100L82.4 102Q88.5 113.5 91 127L93.8 137Q99.2 145 100.6 151.7L99.6 155.6Q104.2 160.5 106.8 167.2Q106 170.5 102.6 172.2L97.2 170.9L92.5 173.2Q88.6 170.5 86.1 166L83 154.2L81 139L79.7 122Z'
pu = p('M81.3 105L83.6 122L85.5 139L90.1 154L97.7 172L101 184L104.1 193.1L107 191L105.1 180L100.4 166L93.8 149L88.8 132L87.2 117Z', '#b3a0c8')
pu += p('M83 117L83.1 133L86 149L88 162L90 171L92 173L90.1 158L88.4 143L87 127Z', '#c8b6db')
pu += p('M89.6 128L92.4 143L98.2 156L104.4 168L104.9 172L107.7 165L101.2 150L96 139Z', '#8f7aa9')
pu += p('M86 164L91 166L96.5 169Q102 171 105.7 168L104.3 171L101 173L96.8 171.8L92.4 173.3L88.5 170Z', '#c6b1d7')
pu += line('M89 168L92 170M99 171L102 171M104 168L105 167', '#e0cce9', .18)
# A few mapped stars and a low staff remain surface marks, not ornaments.
for x,y,size in [(87,137,.62),(92,153,.42),(98,162,.85),(103,170,.35)]:
    pu += star(x,y,size,'#ded0e8')
for offset in [0,.64,1.28,1.92,2.56]:
    pu += line(f'M87.8 {151+offset}Q95.2 {157+offset} 103.8 {160.5+offset}', '#d4c2e0', .1)
# Narrow prismatic binding belongs only to this exposed front edge.
for i,color in enumerate(['#cf8f98','#d8be76','#94b49f','#86a9c7','#aa96c3']):
    x=81.05+i*.21
    pu += p(f'M{x} 121.4L{x+.28} 121.5L{x+6.9} 166.8L{x+6.5} 167Z',color)
right_face = panel('wide-right-lilac-return-and-prism-edge', purple, '#a18cb8', pu, '#7c638e')

right_shell = 'M81 101L85.4 106Q93 116 96.8 129L99.3 138.4Q105.8 145.6 108.6 151.5L105.6 157.7Q111.4 162 113.3 169.5L109 176.4Q113 180.6 114.1 185.9L109.5 192.4L104.4 190.4L100 194L94.6 188.9L90 190L86.6 183.1L87.7 175.4L85.3 163.9L83 147L80.8 125Z'
rs = p('M89 118L95 134L97 141L104 151L102 158L107 166L108 172L105 177L109 185L105 190L101 186L96 185L92 178L91 164L88 149Z', '#303149')
rs += p('M96 133Q102 138 106 148L108.6 151.5L105.6 157.7L102.4 154L104 150L99 141Z', '#7e6b92')
rs += p('M104 158Q110 162 112 167L113.3 169.5L109 176.4L105 173L108 169L107 165Z', '#a38cb9')
rs += p('M105 175L109 179L113 183L114.1 185.9L109.5 192.4L106 189L109 185L106 181Z', '#ad97c1')
rs += p('M86.4 165Q91 169 97.3 171L104.2 171Q108.3 174 111 178L108 182Q102.5 179 98.2 179Q94 176 90.5 177L88.1 175Z', '#9882ac')
rs += p('M88 166Q92.2 170 98 173Q104 176 108.2 177L110 179L108 180Q104 178 101 178L96 177L91 174L88 172Z', '#b6a0cb')
rs += p('M87.2 173Q93 173 99 177L105 178L108 181Q103 181 99 181L95 179L90 178L88 177Z', '#55445f')
rs += p('M89.1 177.4Q94.8 179.3 99 182.2Q103 184.4 107.3 183.1L110 187Q106 189.5 102.1 188.4L97.4 187.1Q94.6 189 91.5 185.8L88.8 182Z', '#9e86b4')
rs += p('M91.2 179.2Q95.2 181 97.3 184.6L99.1 186.6L102 187.6Q99 188.3 97 186.6Q94 187.2 92 184.7Z', '#c2abd6')
rs += p('M99.3 184.7Q103 187.4 107.2 185.9L109.1 187.2Q106 189.7 102.7 188.7L100.4 187.7Z', '#7c668f')
rs += line('M104 153L105 155M109 169L110 171M110 185L111 187M93 181Q95 182 96 184M102 178L105 179', '#d9c4e3', .18)
right_outer = panel('right-stepped-night-outside-and-lilac-turns', right_shell, '#49405d', rs, '#5f4e70')

# The white skirt is visible in the gap, with a quiet staff along its diagonal
# hem. These marks belong to the main sheet and are hidden by right/front layers.
white_staff = ''
for offset in [0,.56,1.12,1.68,2.24]:
    white_staff += line(f'M50.8 {143.4+offset}Q67.8 {151+offset} 87.2 {163.3+offset}', '#cbbbd5', .1)
white_staff = f'<g clip-path="url(#ki27-diagonal-white-inner-dress)" data-component="kimi-r27-white-staff">{white_staff}</g>'

inner = left_back + right_back + front_hem + front_white + white_staff + slant_frill + navy_front + right_outer + right_face
svg = '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226"><g data-component="kimi-skirt-waist-registration" transform="translate(-1.6 0)">' + inner + '</g></svg>'
ET.fromstring(svg)
previous = (B / 'parts/bottom.svg').read_bytes()
(B / 'parts/bottom.svg').write_text(svg)
m = json.loads((B / 'compatibility/manifest.json').read_text())
changed=[]
before=(O/'before-bottom.svg').read_bytes()
for name, pose in m['poses'].items():
    if 'bottom' in pose['layers']:
        file=B/'compatibility'/pose['layers']['bottom']
        if file.read_bytes() not in [before, previous]:
            raise ValueError('Existing garment adapter differs: '+name)
        file.write_text(svg)
        pose['hashes']['layers.bottom']=hashlib.sha256(file.read_bytes()).hexdigest()
        changed.append(name)
(B/'compatibility/manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('Kimi R27 bottom authored; existing bottom overrides:', ','.join(changed))
