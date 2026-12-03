"""Kimi R29 local authored cuff planes and pressure folds; preserve adapters."""
from pathlib import Path
import re,json,hashlib
B=Path('ai-workspace/workspace/kimi/r06-standard')
O=Path('results/R29/kimi')
def p(d,f,s='none',w=.18):
 return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
def group_spans(s,component):
 spans=[]
 for m in re.finditer(r'<g\b[^>]*data-component="'+re.escape(component)+r'"[^>]*>',s):
  depth=1
  for t in re.finditer(r'<g\b[^>]*>|</g>',s[m.end():]):
   depth+= -1 if t.group()=='</g>' else 1
   if depth==0: spans.append((m.start(),m.end(),m.end()+t.start(),m.end()+t.end())); break
 return spans
def replace_groups(s,component,fn):
 spans=group_spans(s,component)
 assert spans,component
 for a,b,c,d in reversed(spans): s=s[:a]+fn(s[a:b],s[b:c])+s[d:]
 return s
def paths(s): return re.findall(r'<path\b[^>]*(?:/>|>.*?</path>)',s,re.S)
# Short inner compression, pale broad outer field. No long knife-shaped highlight.
leftpaint=p('M47.4 84.7Q48.6 87 51.7 87.7L50 88.4Q48.1 88 47.4 86.6Z','#cbbbd7')+p('M46.7 91.6Q48.1 93.4 50.8 94.3L49 94.5Q47.3 93.9 46.7 91.6Z','#d1c3db')+p('M46.5 101.9Q47.1 106 49.3 109.5L48.8 111Q46.9 108.6 46.4 106Z','#cab8d6')+p('M53 103.4Q53.3 108 51.4 111.3L50.6 111.8Q51.8 108.6 52 105.1Z','#c3b0d0')+p('M51.4 91.3Q53.5 96.3 51.1 102Q52.4 96.5 50.7 93Z','#f5eff8')+p('M48.1 85.5Q49.1 86.6 50.5 87M47.8 103.8Q48.2 106.6 49 107.7','none','#fff9fd',.16)
rightpaint=p('M86.2 85.9Q88.5 88.3 91.9 88.8L90.8 89.9Q88.6 89.9 86.6 88.2Z','#c8b7d3')+p('M86.2 92.8Q87.7 95.2 90.5 95.8L89.3 96.3Q87.2 95.8 86.2 92.8Z','#d4c6de')+p('M86.1 103Q86.5 107.4 88.3 110.9L87.3 111.5Q85.8 108.9 86.1 103Z','#c3afd0')+p('M92.8 101.3Q93 106.6 90.8 110.5L89.9 111.2Q91.2 107.6 91.6 104.1Z','#cbb9d6')+p('M89.8 91Q92 97.4 89.8 103.7Q90.7 97.2 89 94Z','#f7f2f9')+p('M87.3 86.9Q88.9 88 90.4 88.4M91.5 104Q91 107.2 90.3 108.8','none','#fff9fd',.16)
def sleeve(s,comp,paint):
 def rep(start,inner):
  base=paths(inner)[0].replace('#e8e0ed','#eee7f3')
  clip=re.search(r'<g[^>]*data-component="kimi-r21-sleeve-turns-[^>]+>',inner).group()
  return start+base+clip.replace('kimi-r21-sleeve-turns','kimi-r29-local-pressure-turns')+paint+'</g></g>'
 return replace_groups(s,comp,rep)
# Standard world cuffs. Each actual wrist root is kept, different directional exits.
standardcuffs='<g data-component="kimi-r29-screen-left-short-hanging-cuff">'
standardcuffs+=p('M43.5 110.1Q46.3 111.7 49.2 110.4L49.6 111.9Q47 113.1 43.1 111.9Z','#b6a1c6','#9884aa',.18)
standardcuffs+=p('M43.4 110.4Q46.2 112.1 49.2 110.8L50.3 113.2L48.5 113.6L47.8 115Q46.5 114.7 45.8 113.7L44.5 114.7L43.4 114L41.5 114.9L42.1 112.5Z','#f4edf8','#a28caf',.18)
standardcuffs+=p('M43.4 110.4Q44.3 112 44.5 114.7L43.4 114L41.5 114.9L42.1 112.5Z','#d5c6df')+p('M46.9 111.9Q47.6 113 47.8 115L48.5 113.6L50.3 113.2L49.2 110.8Z','#e5d9ed')+p('M42.7 113.3L41.8 114.4M45.8 111.9Q45.7 112.8 45.8 113.7M48.4 111.6L48.7 112.9','none','#b19abd',.18)+'</g>'
standardcuffs+='<g data-component="kimi-r29-screen-right-broad-turned-cuff">'
standardcuffs+=p('M85.6 111.3Q88.8 112.4 92.2 110.5L93 112.2Q89.6 114 85.4 112.8Z','#b7a4c9','#9986ac',.18)
standardcuffs+=p('M85.7 111.7Q89.1 113 92.1 110.9Q93.5 112.2 95.6 113.5L94.2 115.3L92.1 115.2L91 117Q88.9 117.2 87.5 115.6L85.3 116L84.2 114.5Z','#f7f1fa','#a08aad',.18)
standardcuffs+=p('M92.1 110.9Q92.1 113.1 91 117L92.1 115.2L94.2 115.3L95.6 113.5Z','#e0d2e9')+p('M85.7 111.7L84.2 114.5L85.3 116L87.5 115.6Q86.4 113.6 85.7 111.7Z','#d2c1df')+p('M85.5 113.4Q86.5 114.5 87.5 115.6M89 113Q89.8 114.3 89.7 115.7M92.8 113.2L94.2 113.8','none','#b8a2c4',.18)+'</g>'
# Same root coordinates in the native local wrist frames. No pose transform edits.
leftcuff=p('M-4.44 -1.62Q-.3 -.9 4.14 -2.03L5.5 .5L3.9 1.6L3 3.2Q1.2 3.8 .1 2.4L-1.4 3.5L-3 2.7L-6 4.2L-5.4 1.2Z','#f4edf8','#9b86aa',.23)+p('M-4.44 -1.62Q-3.3 .1 -3 2.7L-6 4.2L-5.4 1.2Z','#d5c5df')+p('M2.1 -1.6Q3 .4 3 3.2L3.9 1.6L5.5 .5L4.14 -2.03Z','#e2d5eb')+p('M-4.44 -1.62Q-.3 -.9 4.14 -2.03L4.35 -1.1Q-.4 .1 -4.8 -.6Z','#bba7c9')+p('M-2.4 -.2L-1.4 2.8M.8 -.1L1.5 2.2M3.6 -.7L4.1 .6','none','#b39bc0',.18)
rightcuff=p('M-4.44 -1.62Q-.3 -.9 4.14 -2.03Q5.1 -.1 7 1.3L5.6 3.5L3.8 3.3L2.4 5Q.2 5.3 -1.5 3.6L-4.4 4.1L-6.2 2.2Z','#f7f1fa','#9b86aa',.23)+p('M4.14 -2.03Q3.8 .7 2.4 5L3.8 3.3L5.6 3.5L7 1.3Z','#e1d3e9')+p('M-4.44 -1.62L-6.2 2.2L-4.4 4.1L-1.5 3.6Q-3 .6 -4.44 -1.62Z','#d2c0df')+p('M-4.44 -1.62Q-.3 -.9 4.14 -2.03L4.55 -1.03Q-.4 .5 -4.8 -.5Z','#bba8cb')+p('M-3.7 .3L-2 2.8M.1 .2Q1 1.8 .8 3.4M4.7 .8L5.7 1.5','none','#b39bc0',.18)
def chest(s):
 def rep(start,inner):
  pp=paths(inner)
  # Upper yoke preserves the U border; recesses vary and leave broad white.
  for i in [1,2,3,4,5,6]:
   pp[i]=re.sub(r'fill="#[a-fA-F0-9]+"','fill="'+(['#d8cbe2','#e3d8e9','#cfbfdc','#d4c3de','#e4d9ea','#ddd0e5'][i-1])+'"',pp[i])
  # Six lower pull troughs become short local folds at their attachment roots.
  pp[16]=p('M57.7 69.7Q58.3 71.5 59.3 72.1Q57.8 73.9 57.9 75.7L57.2 76.3Q56.9 73.5 57.7 69.7Z','#d0bfdc')
  pp[17]=p('M62.1 71.7Q63 72.2 62.6 73.6L62 76.4Q61.4 74.6 62.1 71.7Z','#ded0e6')
  pp[18]=p('M64.7 72.7Q65.3 74.2 65.4 76.3L64.7 75.8L64 73.8Z','#f5eff8')
  pp[19]=p('M73 72.4Q74.1 74.5 73.1 77L72.5 77.4Q73 75 72.1 73.5Z','#d9c9e2')
  pp[20]=p('M76.8 71.2Q78.4 73.2 77.7 75.5L76.8 76.4Q77.4 74.4 76.6 73.4Z','#cdbbd9')
  pp[21]=p('M79.9 69.1Q81.6 70.7 81.6 73.7L80.6 74.8Q80.9 72.5 79 70.9Z','#e4d9eb')
  return start+''.join(pp)+'</g>'
 return replace_groups(s,'kimi-r23-pleated-yoke-and-turned-frill',rep)
s=(O/'before-top.svg').read_text()
s=sleeve(s,'r19-right-character-blouse-sleeve',leftpaint)
s=sleeve(s,'r19-left-character-blouse-sleeve',rightpaint)
s=replace_groups(s,'r21-right-wrist-elliptic-frill-contact',lambda start,inner:standardcuffs)
s=chest(s)
(B/'parts/top.svg').write_text(s)
for n in range(1,13):
 name=f'native-body-{n}'
 s=(O/'before-compatible'/name/'top.svg').read_text()
 for side,cuff in [('left',leftcuff),('right',rightcuff)]:
  s=replace_groups(s,f'kimi-native-{side}-forearm-frill',lambda start,inner,c=cuff:start.replace('forearm-frill','r29-forearm-frill')+c+'</g>')
 for i in [0,1]:
  def local(start,inner):
   pp=paths(inner)[:8]
   pp=[re.sub(r'fill="#[a-fA-F0-9]+"','fill="#c9b9d6"',a).replace('opacity=".76"','opacity=".54"') if j%2==0 else a.replace('#fbf5fd','#f3ebf7') for j,a in enumerate(pp)]
   return start+''.join(pp)+'</g>'
  s=replace_groups(s,f'r20-sleeve-{i}',local)
 # Preserve native curved arm-following long planes but soften their contrast.
 s=s.replace('fill="#c8b9cf"','fill="#ded1e6"')
 s=re.sub(r'(<path[^>]*fill="url\(#[^"]*kimi-sleeve-fold\)"[^>]*)(/>)',r'\1 opacity=".58"\2',s)
 s=chest(s)
 (B/'compatibility'/name/'parts/top.svg').write_text(s)
# Local contour trim in original world coordinates, used identically in independent arm and body.
# All old matrices and source path coordinates remain inside the mask unchanged.
def elbow(s,prefix):
 a=s.index('>')+1; b=s.rindex('</svg>')
 mask=prefix+'-r29-elbow-local'
 defs=f'<defs><mask id="{mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226"><rect width="140" height="226" fill="white"/>'
 defs+=p('M52.98 87.85Q53 88.6 52.25 90.1Q51.4 91.2 51.05 92.15L54.16 92.15L54.16 87.85Z','black')
 defs+=p('M47.2 85.95Q47.05 87 45.8 88.1Q44.2 89.4 43.95 90.7Q43.65 91.6 43.6 92.5L42.9 92.5L42.9 85.95Z','black')+'</mask></defs>'
 edge='<g data-component="kimi-r29-same-axis-elbow-contour">'+p('M52.83 87.95Q52.8 88.8 52.1 90.1Q51.2 91.3 50.93 92.1','none','#ffac77',.32)+p('M47.15 86.05Q46.95 87.1 45.75 88.2Q44.3 89.4 44.06 90.75Q43.76 91.7 43.74 92.45','none','#ffac77',.32)+'</g>'
 content=s[a:b]
 if prefix=='ki29-body':
  start=content.index('<g data-anatomy="left-arm">')
  opening=content.index('>',start)+1
  depth=1
  for token in re.finditer(r'<g\b[^>]*>|</g>',content[opening:]):
   depth+= -1 if token.group()=='</g>' else 1
   if depth==0:
    end=opening+token.end();break
  content=content[:start]+f'<g data-component="kimi-r29-preserved-body-geometry" mask="url(#{mask})">'+content[start:end]+'</g>'+edge+content[end:]
 else:
  content=f'<g data-component="kimi-r29-preserved-body-geometry" mask="url(#{mask})">'+content+'</g>'+edge
 return s[:a]+defs+content+s[b:]
for old,target,pre in [('before-body.svg','parts/body.svg','ki29-body'),('before-left-arm.svg','anatomy-parts/left-arm.svg','ki29-arm')]:
 (B/target).write_text(elbow((O/old).read_text(),pre))
m=json.loads((O/'before-manifest.json').read_text())
for name,pose in m['poses'].items(): pose['hashes']['layers.top']=hashlib.sha256((B/'compatibility'/pose['layers']['top']).read_bytes()).hexdigest()
(B/'compatibility/manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('Authored standard cuffs, local cloth pressure, same-axis elbow and 12 existing top adapters; manifest top hashes synchronized.')
