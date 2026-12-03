import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {replaceGptWings,gptTailCylinder} from './gpt-appendage-volume.mjs';

export const gptTailRoot=[77,108];
const complete='M74.25 107.33C81.15 105.55 87.55 108.75 91.17 115.89C95.49 124.52 94.9 132.03 93.06 139.18C92.11 143.78 91.93 147.08 94.61 148.38C103.72 150.62 113.73 155.73 117.73 165.31C121.34 174.17 119.17 183.49 114.73 191.42C109.53 200.68 99.11 208.89 89.72 213.04C84.13 215.52 78.76 215.38 75.38 212.27C73.57 210.61 73.68 207.99 75.21 206.23C76.02 207.91 77.53 208.69 79.77 208.88C87.8 209.26 97.38 202.07 102.31 193.81C107.15 185.71 108.2 178.56 104.88 173.53C101.6 168.55 96.54 166.48 90.33 166.32C84.84 166.16 81.31 163.64 81.51 158.47C81.89 149.04 85.95 140.59 86.32 132.9C86.85 124.12 84.24 116.81 78.51 115.22C76.93 114.78 75.34 114.79 73.99 114.48Z';
function extract(svg){
 const tag=/<g\b[^>]*\bid="[^"]*-scaled-tail"[^>]*>/.exec(svg);
 if(!tag)throw new Error('GPT complete tail requires the original whole scaled-tail group');
 const start=tag.index,open=start+tag[0].length;let depth=1;
 for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return {start,open,end:open+m.index+m[0].length,tag:tag[0],inner:svg.slice(open,open+m.index)};
 }
 throw new Error('GPT scaled-tail source group is unclosed');
}
export function completeGptBack(svg){
 svg=replaceGptWings(svg);
 if(svg.includes('data-component="gpt-complete-pelvic-dragon-tail"'))return svg;
 const old=extract(svg),first=/<path\b[^>]*\/>/.exec(old.inner);
 if(!first)throw new Error('GPT source tail has no filled exterior');
 const fill=/\bfill="([^"]+)"/.exec(first[0])?.[1];
 if(!fill)throw new Error('GPT source tail has no pearl paint');
 const rows=[
  {x:84.34,y:114.35,r:2.32,angle:-34},
  {x:87.35,y:118.75,r:2.66,angle:-25},
  {x:89.17,y:123.93,r:2.51,angle:-12},
  {x:90.42,y:129.3,r:2.45,angle:1},
  {x:90.19,y:134.71,r:2.33,angle:9},
  {x:88.95,y:139.82,r:2.39,angle:13},
  {x:88.27,y:145.07,r:2.51,angle:4},
  {x:89.8,y:150.19,r:2.58,angle:-28},
 ];
 const scales=rows.map(({x,y,r,angle},row)=>[-1,0,1].map(col=>{
  const offset=(col*1.48+(row%2?.26:0))*r;
  const scale=`M0 ${-r}Q${r*.71} ${-r*.72} ${r*.94} 0Q${r*.56} ${r*.72} 0 ${r*1.12}Q${-r*.7} ${r*.68} ${-r*.94} 0Q${-r*.67} ${-r*.72} 0 ${-r}Z`;
  return g('gpt-r51-overlapping-root-scale',
   p(scale,col<0?'#cbbad8':col?'#e1d5ea':'#f5f0f8','#aa96b8',.13)+
   l(`M${-r*.58} ${r*.37}Q${-r*.08} ${r*.82} ${r*.5} ${r*.45}`,'#f9f3fd',.16),
   'translate('+x+' '+y+') rotate('+angle+') translate('+offset+' 0)');
 }).join('')).join('');
 const rootPaint=p('M74.71 107.46C79.26 105.9 84.17 108 88.67 113.43C93.25 120.19 93.85 125.98 92.39 135.62C91.45 141.7 89.79 144.26 91.25 148.05C88.49 143.41 88.87 138.49 89.64 133.14C90.5 124.43 88.54 116.88 83.97 113.23C81.34 110.49 77.72 110.55 74.71 111.1Z','#c6b1d8')+
  p('M79.08 108.71C85.21 110.12 88.84 115.27 90.53 121.1C87.52 116.57 84.32 112.79 79.82 111.64Z','#faf5fd')+scales+
  l('M79.28 108.6C86.4 109.69 91.95 117.39 92.68 125.59M90.9 135.54C90.27 139.51 89.62 143.38 90.42 146.51','#faf4fd',.32);
 const remaining=old.inner.slice(0,first.index)+old.inner.slice(first.index+first[0].length);
 const lowerPaint=clip('gpt-r51-retained-tail-scales','M79 148H122V207.5H79Z',remaining);
 const replacement=old.tag+g('gpt-complete-pelvic-dragon-tail',
  p(complete,fill,'#8f7ca5',.45)+clip('gpt-complete-tail-outer',complete,rootPaint+lowerPaint+gptTailCylinder()))+'</g>';
 return svg.slice(0,old.start)+replacement+svg.slice(old.end);
}
