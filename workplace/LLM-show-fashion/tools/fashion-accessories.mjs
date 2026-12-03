// Fashion standing-F_1_0 accessories. All coordinates use the original 140×226 stage.
// These are editable curves; the original body and hands are supplied by the caller.
export function accessories(id, t) {
  const prefix = `fa-${id}`;
  const ink = t.ink || '#302d43';
  const dark = t.dark || '#45405f';
  const mid = t.mid || '#a9a3c8';
  const light = t.light || '#e2ddef';
  const white = t.white || '#faf8ff';
  const metal = t.metal || '#bba483';
  const p = (d, fill = 'none', stroke = ink, width = .55, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const group = (inner, transform = '') => `<g${transform ? ` transform="${transform}"` : ''}>${inner}</g>`;
  const gradient = (name, a, b, c = a) => `<linearGradient id="${prefix}-${name}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const fill = name => `url(#${prefix}-${name})`;
  const coolMetal = id === 'gpt' || id === 'glm';
  const defs = `<defs>${gradient('pearl', white, light, mid)}${gradient('metal', coolMetal ? '#fffefe' : '#fff2cd', metal, coolMetal ? '#858097' : '#7d624f')}${gradient('dark', mid, dark, ink)}${gradient('rainbow', '#8ee7ef', '#a99aee', '#edb4f3')}${gradient('blue', '#a9e0f8', '#6389d5', '#3f477d')}${gradient('leather', '#5d3f34', '#392624', '#241d22')}${gradient('silver', '#fcfdff', '#9b9eaf', '#e5e6ef')}<linearGradient id="${prefix}-cloud" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="#ffffff"/><stop offset=".38" stop-color="#e8f6ff"/><stop offset=".7" stop-color="#b3d5fb"/><stop offset="1" stop-color="#729bd7"/></linearGradient><linearGradient id="${prefix}-membrane" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#faf8ff"/><stop offset=".45" stop-color="#d7cfe6"/><stop offset=".75" stop-color="#e9e4f1"/><stop offset="1" stop-color="#b8aacd"/></linearGradient><linearGradient id="${prefix}-blade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#785735"/><stop offset=".22" stop-color="#d2b68a"/><stop offset=".35" stop-color="#fce6bd"/><stop offset=".52" stop-color="#b28a5d"/><stop offset=".82" stop-color="#dfc49b"/><stop offset="1" stop-color="#74563f"/></linearGradient><radialGradient id="${prefix}-bell" cx=".3" cy=".25" r=".8"><stop stop-color="#fff"/><stop offset=".27" stop-color="#e8e9f1"/><stop offset=".6" stop-color="#8c8c9f"/><stop offset=".8" stop-color="#dedde7"/><stop offset="1" stop-color="#59586b"/></radialGradient></defs>`;
  const star = (x, y, r = 3, color = fill('rainbow')) => {
    const shape=`M${x},${y-r}Q${x+.5},${y-.5} ${x+r},${y}Q${x+.5},${y+.5} ${x},${y+r}Q${x-.5},${y+.5} ${x-r},${y}Q${x-.5},${y-.5} ${x},${y-r}Z`;
    // Four adjoining curved facets retain the exact outer silhouette.
    const facets = color === fill('rainbow') ? p(`M${x},${y}L${x},${y-r}Q${x+.5},${y-.5} ${x+r},${y}Z`, '#dbabed','none',0)
      + p(`M${x},${y}L${x+r},${y}Q${x+.5},${y+.5} ${x},${y+r}Z`,'#827bd1','none',0)
      + p(`M${x},${y}L${x},${y+r}Q${x-.5},${y+.5} ${x-r},${y}Z`,'#8dd9e6','none',0)
      + p(`M${x},${y}L${x-r},${y}Q${x-.5},${y-.5} ${x},${y-r}Z`,'#fff1cf','none',0)
      + p(`M${x},${y-r*.73}L${x},${y} ${x+r*.72},${y}`,'none','#faf6ff',.16) : '';
    return p(shape,color,'none',0) + facets + p(shape,'none',metal,r>2?.33:.22);
  };
  const qwenCrest = (x,y,r=3) => group(p(`M0,${-r-1}Q${r*.35},${-r*.9} ${r*.65},${-r*.65}L${r+1},0 ${r*.65},${r*.65}Q${r*.35},${r*.9} 0,${r+1}Q${-r*.35},${r*.9} ${-r*.65},${r*.65}L${-r-1},0 ${-r*.65},${-r*.65}Q${-r*.35},${-r*.9} 0,${-r-1}Z`,fill('metal'),'#776452',.25)
    + p(`M0,${-r*.94}Q${r*.9},${-r*.75} ${r*.94},0Q${r*.85},${r*.8} 0,${r*.96}Q${-r*.85},${r*.8} ${-r*.94},0Q${-r*.9},${-r*.75} 0,${-r*.94}Z`,'#6564b2','#4b4785',.21)
    + p(`M${-r*.71},${-r*.25}Q${-r*.54},${-r*.87} 0,${-r*.83}`,'none','#b3b1e4',.2)
    + Array.from({length:3},(_,i)=>group(p('M-.3,-.3L-1.3,-1.5Q-1.7,-2 -.8,-2L.4,-1.9Q.9,-1.8 .8,-1.3L.4,-.1Q.3,.25 .75,.55L-.15,.65Q-.65,.4 -.3,-.3Z','#fffdf8','none',0),`rotate(${i*120}) scale(${r/3})`)).join(''),`translate(${x} ${y})`);
  // Broad satin folds, a dark turned-under edge and short directional highlights
  // describe ribbon thickness without covering the native-size silhouette in lines.
  const bow = (x, y, color = dark, size = 1) => group(p('M-.4,-.1C-2.6,-3.5 -6.4,-4.6 -6.5,-2.3L-5.9,3.2C-3.9,3.8 -1.9,1.3 -.4,-.1Z', color, ink, .38) + p('M.4,-.1C2.7,-3.7 6.7,-4.5 6.4,-2.2L5.8,3.2C3.9,3.8 1.8,1.2 .4,-.1Z', color, ink, .38) + p('M-2,1C-1.5,3.4 -3.1,5.2 -4.8,7.1L-2.8,6.7 -1.1,7.4Q.3,4.8 0,2M2,1C1.5,3.4 3.1,5.2 4.8,7.1L2.8,6.7 1.1,7.4Q-.3,4.8 0,2', color, ink, .34) + p('M-6.3,-2.5Q-4.1,-2.8 -1.4,-.4L-5.6,1.5ZM6.2,-2.4Q4.2,-2.9 1.3,-.4L5.5,1.4Z', light, 'none', 0, 'opacity=".16"') + p('M-5.9,2.5Q-3.7,2.6 -1,.2M5.8,2.5Q3.7,2.6 1,.2', 'none', '#1f1b29', .3) + p('M-5.7,-2.6Q-3.4,-2.8 -1,-.5M5.6,-2.6Q3.4,-2.8 1,-.5M-1.4,2.6Q-1.8,4.7 -3,6M1.4,2.6Q1.8,4.7 3,6', 'none', mid, .2) + p('M-1,-1Q0,-1.6 1,-1L1.1,1.2Q0,1.9 -1.1,1.2Z', fill('metal'), ink, .3) + p('M-.6,-.85L-.5,1', 'none', coolMetal ? white : '#fff2d8', .23), `translate(${x} ${y}) scale(${size})`);
  const tassel = (x, y, length, color = mid) => group(p(`M0,0L0,${length-4}`, 'none', metal, .35) + star(0, 2, 1.2, fill('blue')) + p(`M0,${length-5}C-2,${length-3} -1.5,${length-1} -2,${length}Q0,${length+1} 2,${length}C1.5,${length-1} 2,${length-3} 0,${length-5}Z`, color, ink, .32) + [-1,-.5,0,.5,1].map(dx=>p(`M${dx*.4},${length-4}Q${dx*1.2},${length-2} ${dx*1.5},${length}`, 'none', dx<0?light:dark, .16)).join('') + p(`M-.65,${length-4.3}L.65,${length-4.3}M-.9,${length-3.8}L.9,${length-3.8}`, 'none', metal, .3), `translate(${x} ${y})`);
  const corner = (x,y,sx,sy,color=metal) => group(p('M0,4L0,0 4,0M.8,3.5Q.8,.8 3.5,.8M1,2.7Q3,3.6 2.7,1M0,0L-.6,-.6', 'none', color, .24) + `<circle cx="1.1" cy="1.1" r=".24" fill="${color}"/>`, `translate(${x} ${y}) scale(${sx} ${sy})`);
  const pageLines = (x, y, height) => Array.from({length:7},(_,n)=>p(`M${x+n*.22},${y+n*.35}L${x+n*.22+.4},${y+height-n*.25}`, 'none', n%2?'#b8aa9a':'#f5ede1', .16)).join('');
  const result = {back: '', headwear: '', prop: '', effect: ''};

  if (id === 'gpt') {
    // The pearl surfaces use narrow filled facets like SWF 1017705-488;
    // highlights follow the ribs, rather than outlining every membrane twice.
    const wing = p('M54,70C39,74 20,92 15,123C21,110 29,108 36,114C34,101 43,96 50,103C48,90 53,83 59,82Z', fill('membrane'), '#8c809f', .42)
      + p('M53,73C36,85 24,102 16,121C25,99 38,86 50,79Q39,95 36,112C39,97 45,86 51,79Q47,92 50,101C48,89 53,84 57,82Z', '#b6a9cc', 'none', 0)
      + p('M52,76C40,88 36,98 36,109Q37,96 46,86ZM48,84Q43,99 39,107Q37,97 48,84ZM50,84Q49,96 50,100Q47,92 50,84Z', '#eae4f2', 'none', 0)
      + p('M54,71C36,80 22,101 15.8,121.8M52,76C40,89 34,104 36,113.7M53,77C47,88 47,95 50,102M54,78L58.4,81.6', 'none', '#9c8fb1', .42)
      + p('M51,74C36,85 24,102 18,116M49.5,80C40,92 37,103 36.4,108M52,81Q48.5,89 49.2,97', 'none', '#fffdfd', .34)
      + p('M16,122Q20,112 26,111Q31,110 35.8,114M36,113Q35,105 40,101Q44,98 49.8,103', 'none', '#c6bbd6', .22)
      + p('M53,71Q51,67 54,67Q55.4,69 54,73', fill('pearl'), '#9183a6', .3);
    const tailShape = 'M82,148C103,144 119,159 119,177C119,194 104,212 89,215C83,216 77,213 78,208C86,213 100,203 105,190C110,177 101,167 90,168L82,165Z';
    const curve = u => {const v=1-u;return {x:v*v*v*88+3*v*v*u*123+3*v*u*u*121+u*u*u*80,y:v*v*v*156+3*v*v*u*153+3*v*u*u*200+u*u*u*212,dx:3*v*v*35+6*v*u*(-2)+3*u*u*(-41),dy:3*v*v*(-3)+6*v*u*47+3*u*u*12};};
    const scales = Array.from({length:13},(_,row)=>{const u=.025+row*.075,c=curve(u),a=Math.atan2(c.dy,c.dx)*180/Math.PI-90;const r=3.5*(1-u)+.8;return [-1,0,1].map(col=>{
      const tone=col<0?'#e6dfee':col===0?'#f7f3fa':'#cec1dd';
      return group(p(`M0,${-r}Q${r*.7},${-r*.6} ${r},0L${r*.52},${r*.8} 0,${r*1.25} ${-r*.52},${r*.8} ${-r},0Q${-r*.7},${-r*.6} 0,${-r}Z`,tone,'#ab9dbb',.14)
        +p(`M${r*.23},${-r*.72}Q${r*.83},${-r*.27} ${r*.84},${r*.05}L${r*.45},${r*.65} 0,${r*1.05} ${r*.2},${r*.6}Q${r*.42},0 ${r*.23},${-r*.72}Z`,'#b3a4c6','none',0,'opacity=".26"')
        +p(`M0,${-r*.8}Q${-r*.55},${-r*.35} ${-r*.72},${r*.12}L${-r*.42},${r*.47}Q${-r*.5},${r*.08} ${-r*.24},${-r*.26}Z`,'#fffdfd','none',0)
        +p(`M${-r*.58},${r*.6}Q0,${r*.85} ${r*.45},${r*.57}`,'none','#e9e1f1',.16),`translate(${c.x} ${c.y}) rotate(${a}) translate(${(col*1.65+(row%2?.4:0))*r} 0)`);
    }).join('');}).join('');
    result.back = defs + `<defs><clipPath id="${prefix}-tailclip"><path d="${tailShape}"/></clipPath></defs><g id="${prefix}-membrane-wings">` + wing + group(wing, 'translate(140 0) scale(-1 1)') + '</g>'
      + `<g id="${prefix}-scaled-tail" transform="translate(82 0) scale(1.08 1) translate(-82 0)">` + p(tailShape, fill('pearl'), '#9385a6', .42) + `<g clip-path="url(#${prefix}-tailclip)">${scales}${p('M88,151C110,150 118,168 115,184C113,198 99,211 88,213C105,204 111,190 111,180C112,165 103,157 88,154Z','#9d91b5','none',0,'opacity=".22"')}</g>`
      + p('M86,149C106,148 119,163 117.8,178M116.8,185C111,201 99,211 88,213', 'none', '#fffaff', .35)
      + p('M111,159Q113.6,159.4 115.6,163.8Q112.5,164.1 111.5,161.9M115.8,166.8Q118.1,169.4 118.3,173Q115.7,171.6 115.2,169.3M118.5,176Q119,179 117.9,182.3Q115.8,180.8 116,178.6M116.9,185.2Q116.2,188.5 114.2,190.9Q112.9,188.4 114.2,186.4M112.2,194.2Q110.7,197.3 108.1,199.4Q107.8,196.7 109.6,194.9', 'none', '#ada0be', .2) + '</g>';
    const horn = p('M55,26C50,25 50,21 51,17Q52,12 51,8C56,12 55,17 59,20Q61,23 59,26Z', fill('pearl'), '#8e809e', .4)
      + p('M51.8,10.5L53.7,13 53,16.5 55,18.3 54.7,21.3 57.2,23.5 58.5,25.5 55,25.3Q50.3,23.5 51.9,17.8Q53,14 51.8,10.5Z', '#f8f5fc', 'none',0)
      + p('M54,13.5L53,16.5 55,18.3 54.7,21.3 57.2,23.5 58.5,25.5 59.5,23.2 58.8,20.5 56.2,18.7 55,16Z', '#c4b9d3', 'none',0)
      + p('M52,12.5L53.7,13 54,14M51.8,16.7L53,16.5 55,18.3 56.2,18.7M50.9,20.3L54.7,21.3 57.4,20.3M51.6,23.5L55.5,23.4 57.2,23.5 59.7,22.9', 'none', '#a89bb8', .22)
      + p('M51.8 16.7Q53.6 18.4 55.5 18.5L56.2 19.7Q53.7 19.6 51.4 18.2ZM51 20.4Q53.5 22.1 56.1 21.9L57.3 23.4Q54.1 23.7 51.5 21.9Z','#d9d0e4','none',0)
      + p('M51.6 16.8Q53.1 18.1 54.9 18.2M51.1 20.3Q53.3 21.8 55.6 21.6M52.5 23.5Q54.2 24.4 56.2 24.2','none','#fffdfc',.2);
    const knot = Array.from({length:6},(_,n)=>group(p('M0,-2.7C2.5,-3.8 4.4,-1.3 2.6,.5L.8,2.3', 'none', '#7b708c', 1.13) + p('M0,-2.7C2.5,-3.8 4.4,-1.3 2.6,.5L.8,2.3', 'none', '#f7f3fb', .68) + p('M.2,-2.8Q2,-3.5 3,-2.1', 'none', '#fff', .23),`rotate(${n*60})`)).join('');
    result.headwear = defs + `<g id="${prefix}-faceted-horns">` + horn + group(horn, 'translate(140 0) scale(-1 1)') + '</g>'
      + group(knot + `<circle r=".5" fill="#d4cbdf"/>`, 'translate(87 31) scale(.85)')
      + p('M87.5,35L88.6,36.5 87.4,38 88.7,39.6 87.9,41', 'none', '#a49bb5', .32) + tassel(88, 40, 9, '#e6e0ee');
    const cloudShape='M-7,2C-11,1 -10,-5 -6,-6C-6,-10 0,-10 2,-7C7,-9 11,-4 8,0C10,5 4,8 1,6C-3,9 -8,6 -7,2Z';
    result.effect = defs + `<g id="${prefix}-blue-white-cloud" transform="translate(111 48) scale(.8)">`
      + p(cloudShape, fill('cloud'), '#7c91b8', .48)
      + p('M-8,-2Q-9,-5 -5,-5Q-4,-9 .1,-7.2M3,-6Q7,-7 8,-3', 'none', '#fff', .67)
      + p('M-6,5Q-3,7 .6,4.9Q4.5,7 7,3Q5,5 1.3,3.8Q-2.5,6 -6,4.2Z', '#8db3e7', 'none',0)
      + `<ellipse cx="-3" cy="-1" rx="1.25" ry="1.8" fill="#4472bf"/><ellipse cx="3" cy="-1" rx="1.25" ry="1.8" fill="#4472bf"/><ellipse cx="-3.35" cy="-1.65" rx=".38" ry=".59" fill="#fff"/><ellipse cx="2.65" cy="-1.65" rx=".38" ry=".59" fill="#fff"/>` + '</g>'
      + star(101, 43, 1.1, '#eef7ff') + star(119, 60, 1.2, '#dde9fb');
  } else if (id === 'deepseek') {
    result.back = defs + p('M85,156C96,155 102,148 105,140C99,138 94,132 96,125C100,129 103,133 106,136C105,129 109,125 114,121C113,133 111,140 108,144C104,159 96,167 84,168Z', fill('dark'), ink, .48)
      + p('M85,162C98,160 104,151 107,141C110,136 111,131 112,126C110,134 107,138 105,139C100,135 98,131 97,128C97,135 102,139 104,141C101,152 94,159 85,161Z', '#6c7eb1', 'none', 0)
      + p('M85,164C97,162 104,154 107,144M107,140Q110,133 112,125M105,140Q99,136 97,129', 'none', '#a2b7dc', .34)
      + p('M100,151Q104,147 106,142M101,157Q107,151 109,145', 'none', '#343c69', .3);
    const fin = p('M56,34C50,38 47,41 42,42C45,47 51,48 58,43Z', fill('dark'), ink, .45)
      + p('M43,42Q49,45 55,41L55,44Q48,48 43,42Z', fill('pearl'), mid, .3)
      + p('M46,42Q50,41 54,38M49,44Q53,43 56,41', 'none', '#7b91c3', .3)
      + p('M44,43L46,43.8 47,43.2 48,44.5 49.3,44 50.8,45 52,44.2 53.5,44.7 55,43.6', 'none', white, .28);
    const frill = p('M53.1,25.5C51.7,23.9 51.8,21.4 53.6,21.3C52.6,19.6 54,17.9 55.8,18.2C55.5,16.4 57.6,15.1 59.2,16C59.8,14.2 61.9,13.8 63.2,15.1C64.4,13.5 66.3,13.5 67.8,14.8C69.1,13.5 71.5,13.7 72.5,15.4C74.1,14.3 76.3,15.2 76.7,17C78.7,16.4 80.2,17.5 80.5,19.3C82.4,19 84.1,20.3 83.7,22C85.8,22.1 86.5,24.2 85.4,25.8L83.8,26Q70,16.7 55,26.6Z', '#f8f9fc', '#a4acc5', .23)
      + [[53.7,22.1,1.8],[56.4,19.2,2.2],[60.2,16.9,2.1],[64.1,16.2,2.1],[68.3,15.9,2.2],[72.5,16.6,2],[76.6,18.2,2],[80,20.1,1.9],[83.5,23,1.5]].map(([x,y,w],n)=>p(`M${x},${y}Q${x-.5},${y+2.1} ${x+w},${y+3.8}L${x+w+.65},${y+3.1}Q${x+w*.25},${y+1.3} ${x+.55},${y-.3}Z`, n%3===0?'#c3c7da':'#d6d8e7','none',0)
        + p(`M${x+.6},${y-.2}Q${x+.5},${y+1.2} ${x+w+.1},${y+2.8}`,'none','#fff',.3)).join('')
      + p('M54,25.8Q69,14.6 85.2,25.3L84.7,27.1Q69.7,17.1 54.8,27.2Z', '#d4ddec', '#a5aec8', .22)
      + p('M55,25.8Q69.7,16 84.8,25.5', 'none', '#fff', .38);
    result.headwear = defs + fin + group(fin, 'translate(141 0) scale(-1 1)') + `<g id="${prefix}-gathered-headband">${frill}</g>` + bow(88, 31, '#78a9d2', .65);
    // The bowl meets the raised original hand; no additional hand is drawn.
    result.prop = defs + p('M82,59Q93,56 104,59L101,65Q93,71 85,65Z', fill('pearl'), '#5b6082', .48)
      + p('M85,61Q88,68 96,67L99,66Q91,66 86,60Z', '#fbfbff', 'none', 0)
      + p('M89,67L88.7,68Q93,69 97,68L96.7,67', fill('pearl'), '#84849b', .3)
      + `<ellipse cx="93" cy="59" rx="11" ry="3.1" fill="#e2dbe5" stroke="#5b6082" stroke-width=".45"/>`
      + p('M83,58Q83,55 86,55Q87,52 89,54Q91,51 94,54Q98,51 100,55Q103,54 103,58Q95,61 83,58Z', '#fffdf5', '#d8d3cf', .3)
      + [[85,56],[87,55],[89,57],[91,54.4],[92.2,57.5],[94,55],[96,57],[98,55],[100,57],[87,58]].map(([x,y],n)=>group(p('M-.7,0Q-.4,-.7 .5,-.4Q1,.1 .3,.5Q-.5,.6 -.7,0Z', n%3?'#fffef8':'#eee7dc', '#e1d7ca', .12),`translate(${x} ${y}) rotate(${n*25})`)).join('')
      + p('M86,63Q93,66 101,62.5M86.8,64Q93,66.7 99.7,63.6', 'none', '#6d83b6', .23)
      + p('M92,63.1q1.1,-.8 2.2,0q-1.1,1.5 -2.2,0', 'none', '#6d83b6', .23);
    result.effect = p('M89,49Q87,47 89,45M97,49Q99,46 97,44', 'none', '#d5e4ef', .55);
  } else if (id === 'claude') {
    const copperDaisy = (x,y,r) => group(Array.from({length:14},(_,n)=>group(p(`M0,.35C${-r*.22},${-r*.24} ${-r*.22},${-r*.77} 0,${-r}C${r*.25},${-r*.76} ${r*.24},${-r*.25} 0,.35Z`, n%2?'#cf8b50':'#bd713c','#744833',.2)
      + p(`M0,${-r*.89}Q${-r*.11},${-r*.45} 0,${-r*.07}Q${r*.11},${-r*.47} 0,${-r*.89}Z`,'#edbc7d','none',0),`rotate(${n*360/14})`)).join('')
      + `<ellipse rx="${r*.24}" ry="${r*.31}" fill="#b6713b" stroke="#73472e" stroke-width=".22"/>`
      + p(`M${-r*.12},${r*.1}Q${-r*.13},${-r*.23} ${r*.07},${-r*.2}`,'none','#f4cd92',.3),`translate(${x} ${y})`);
    result.headwear = defs + bow(85, 30, '#29242b', .9) + `<g id="${prefix}-copper-daisy">${copperDaisy(85,26,4.8)}</g>` + tassel(89, 33, 12, '#d6b8a0');
    result.prop = defs + group(p('M-7.6,-14.5L7,-15.2 8.6,-13.8 8.9,14.2 -7.4,15.2Z', fill('leather'), '#231d20', .45)
      + p('M7,-15L10,-12 10,14 8,14Z', '#dac6ab', '#513a30', .35) + pageLines(8.1,-11,24)
      + p('M-6.3,-13.1L5.8,-13.7 6.8,12.8 -6.2,13.5Z', 'none', '#b98955', .36)
      + p('M-5.3,-12L4.8,-12.5 5.8,11.8 -5.2,12.3Z', 'none', '#76523d', .2)
      + corner(-6.1,-12.8,1,1,'#d9b175') + corner(5.5,-13.2,-1,1,'#d9b175') + corner(-5.9,13,1,-1,'#d9b175') + corner(6.4,12.5,-1,-1,'#d9b175')
      + p('M-7,-12.5L-7,13.4M-7.5,-8L-6.4,-8M-7.5,-6.7L-6.4,-6.7M-7.5,7.5L-6.4,7.5M-7.5,8.7L-6.4,8.7', 'none', '#ac805a', .28)
      + p('M-3,-5Q0,-7 3,-5Q5,-2 3,1Q0,3 -3,1Q-5,-2 -3,-5Z', 'none', '#a8784f', .22)
      + Array.from({length:12},(_,n)=>group(p('M0,0Q-.7,-.9 0,-2.6Q.7,-.9 0,0Z','#c48b58','none',0),`translate(0 -2) rotate(${n*30})`)).join('')
      + p('M-2,5Q0,4 2,5M-1.5,6L1.5,6M-.8,7L.8,7', 'none', '#bd9563', .18)
      + p('M-7.5,-14L6.8,-14.6M-7.4,14.5L7.9,13.8', 'none', '#dfba81', .25), 'translate(51 124) rotate(-7)');
  } else if (id === 'grok') {
    // Like the source's small metal ear-rings (1001634-476), a dark edge,
    // warm face and one thin pale facet read as metal at 140 px.
    result.headwear = defs + `<g id="${prefix}-curved-crown">`
      + p('M60,20L59.5,13.2 64.3,15.5 67.8,10.6 71.7,15.3 77.5,12.8 78.8,20.3Q70,17.8 60,20Z', '#2f2632', '#99744b', .4)
      + p('M60.1,14.2L61.1,18.5Q69.3,16.4 77.8,18.7L77.3,14.1 71.4,16.7 67.8,12.4 64.6,16.7Z', '#503e3c', 'none',0)
      + p('M59.8,13.4L60.5,19.2Q69.1,16.8 78.1,19.5L77.5,13.1M60.7,19.7Q69.5,17.4 78.3,20', 'none', '#e3bf81', .36)
      + p('M61.4,18.4Q69.3,16.4 77.7,18.9', 'none', '#76614d', .28)
      + group(p('M0,-2.5C-2.8,-2.4 -3.6,.1 -2.1,2Q.3,4.3 2.5,1.7C4.1,-.3 2.9,-2.6 0,-2.5Z', '#342832', '#d6af73', .46) + p('M-2.9,3.4L3.5,-3.6', 'none', '#e7c38b', .68) + p('M-2.6,3.4L3.7,-3.4', 'none', '#fff0cb', .19), 'translate(68.8 15)')
      + [[59.6,13],[67.8,10.6],[77.5,12.8]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".58" fill="#d2ad77" stroke="#75533d" stroke-width=".18"/><circle cx="${x-.13}" cy="${y-.18}" r=".18" fill="#ffedc7"/>`).join('') + '</g>'
      + bow(53, 28, '#27212b', .8) + bow(88, 27, '#27212b', .8)
      + p('M88.5,31.5Q94.1,32 98,28.8C97,33.7 99,36.1 102,41C98.3,38.6 96,39.3 94.3,40.7C94,36.4 91.5,36.4 89,37.2Z', '#332332', '#312430', .35)
      + p('M90.2,33Q94,33.9 96.9,31M92.4,34.8Q96.7,35.8 100.2,39.8', 'none', '#6c4357', .23);
    // The weapon keeps the standard's tall twin crescent blades and open X
    // frame. Its straight shaft crosses the original grip at (59,124).
    const leftBlade='M-18,-29C-32,-10 -28,16 -18,29C-17,18 -11,13 -5,11L-2,5 -9,0 -3,-7C-12,-8 -20,-14 -18,-29Z';
    const crescent = p(leftBlade, '#362b31', '#392b2b', .42)
      + p('M-18,-29C-32,-10 -28,16 -18,29C-20,15 -22,6 -22,-2Q-23,-18 -18,-29Z', fill('blade'), '#8d6b49', .3)
      + p('M-18,-26C-28,-9 -26,12 -19,25M-23,-16Q-27,4 -21,16', 'none', '#f6dfb4', .32)
      + p('M-18,-21Q-20,-10 -11,-7L-6,-5M-6,10Q-15,13 -18,22', 'none', '#c6a26e', .26)
      + p('M-21.6,-9Q-23,3 -19.6,13L-17,11.7Q-19.4,4 -18.9,-5.8Z', '#9f7e53', 'none',0);
    const head = `<g id="${prefix}-double-crescent-head">` + crescent + group(crescent, 'scale(-1 1)')
      + p('M-13.9,-12L-8.5,-12.4 0,-2.8 8.5,-12.4 13.9,-12 3.7,.6 14.2,13.2 8.5,13 0,3.9 -8.5,13 -14.2,13.2 -3.7,.6Z', fill('blade'), '#33252c', .4)
      + p('M-12.4,-11L0,1.7 12.1,-11M-12.3,12L0,-.5 12.1,12', 'none', '#f0cf98', .31)
      + p('M-9.2,-10.5L0,-.4 9.2,-10.5M-9.3,11.4L0,1.7 9.3,11.4', 'none', '#7f5b40', .33)
      + p('M-2.2,-29L0,-35 2.2,-29 1.2,-26 2.4,-23 1.6,-19 -1.6,-19 -2.4,-23 -1.2,-26Z', fill('blade'), '#36242c', .32)
      + p('M0,-33L.2,-27M-.9,-24L.8,-24M-1.2,-20L1.2,-20', 'none', '#e8c793', .27)
      + p('M-2.1,15L2.1,15 2.8,18 1.3,21 2.1,24 -2.1,24 -1.3,21 -2.8,18Z', fill('blade'), '#33262b', .32)
      + p('M0,15L0,23M-2.2,18L1.9,18', 'none', '#e7c58c', .27)
      + p('M0,-3L2,0 0,3.3 -2,0Z', '#d9b47d', '#614334', .27)
      + p('M0,-2.4L-.9,0 0,2.3Z', '#fff0c8', 'none',0) + '</g>';
    const haft = `<g id="${prefix}-long-haft">` + p('M-1.1,-19L1.1,-19 1.2,137 -1.2,137Z', '#2d2530', '#201a24', .34)
      + p('M-.9,-18L-.45,-18 -.45,136 -.9,136Z', '#92744e', 'none',0)
      + p('M.55,-18L.82,-18 .82,136 .55,136Z', '#ceb58d', 'none',0)
      + [24,28,109,113,134].map(y=>p(`M-1.7,${y}Q0,${y-.65} 1.7,${y}L1.6,${y+1.4}Q0,${y+2} -1.6,${y+1.4}Z`, fill('blade'),'#43302f',.24)+p(`M-1.2,${y+.2}Q0,${y-.2} 1.3,${y+.2}`,'none','#f0d4a6',.2)).join('')
      + Array.from({length:11},(_,n)=>p(`M-1.1,${39+n*1.7}L1.1,${39.9+n*1.7}`, 'none', n%2?'#6c5c54':'#211c27', .4)).join('')
      + p('M-1.8,137L1.8,137 2.4,140 0,147 -2.4,140Z', fill('blade'), '#443039', .32)
      + p('M0,138L0,144M-1.8,140L0,139 1.8,140', 'none', '#f1d6aa', .24) + '</g>';
    result.prop = defs + group(haft + head, 'translate(46 75) rotate(-15)');
  } else if (id === 'qwen') {
    result.headwear = defs + group(p('M-11,3Q-11,-5 0,-8Q9,-8 11,1L7,5Q0,3 -11,3Z', fill('dark'), ink, .45)
      + p('M-8,1Q-7,-5 1,-7Q7,-7 9,-2Q3,-5 -1,-3Q-5,-1 -8,1Z', '#53628f', 'none',0)
      + p('M-11,3Q0,0 10,1L8,5Q-2,3 -11,6Z', fill('pearl'), metal, .38)
      + p('M-10,4Q-1,1 9,2M-10,5Q-1,2 8,3.3', 'none', '#eae4e9', .35)
      + p('M-9,2Q-4,-4 1,-7M-8.5,2.3Q-3.5,-3.8 1.5,-6.8', 'none', metal, .22)
      + Array.from({length:6},(_,n)=>p(`M${-7+n*1.3},${.1-n*.85}l.5,-.6`, 'none', '#e7d2b3', .19)).join('')
      + p('M-10,4Q-12,7 -10,8Q-7,7 -6,5M-9,6L-11,12 -7,10 -5,5', fill('pearl'), mid, .3)
      + qwenCrest(-7, 3, 2.9) + tassel(-9, 6, 15, '#657fca'), 'translate(57 18) rotate(-26)');
    const fanShape='M93,66L87,44Q100,38 112,48L93,66Z';
    const ribPoints=[[87,44],[89.6,42.9],[92.5,42],[95.7,41.7],[99,42],[102.5,42.7],[106,44.1],[109,45.8],[112,48]];
    const fan = `<defs><clipPath id="${prefix}-fanclip"><path d="${fanShape}"/></clipPath></defs>`
      + p(fanShape, fill('blue'), metal, .45)
      + ribPoints.slice(0,-1).map(([x,y],n)=>p(`M93,66L${x},${y} ${ribPoints[n+1][0]},${ribPoints[n+1][1]}Z`, n%2?'#aebfe5':'#697eba', 'none',0,`opacity=".25"`)).join('')
      + `<g id="${prefix}-fan-ivory-inner-folds" clip-path="url(#${prefix}-fanclip)">`
      + ribPoints.slice(0,-1).map(([x,y],n)=>{
        const next=ribPoints[n+1],f=.58+(n%2)*.025;
        return p(`M93,66L${93+(x-93)*f},${66+(y-66)*f}Q${93+((x+next[0])*.5-93)*(f+.025)},${66+((y+next[1])*.5-66)*(f+.025)} ${93+(next[0]-93)*f},${66+(next[1]-66)*f}Z`, n%2?'#f5f2f6':'#d7d9e9','none',0);
      }).join('') + '</g>'
      + `<g clip-path="url(#${prefix}-fanclip)">${p('M87,46Q99,40 111,49M88,47Q100,42 110,50M90,52Q99,48 106,54', 'none', '#ded3bc', .2)}${p('M99,51Q103,47 110,48M103,49L101,46M106,48L107,45M100,50L98,48', 'none', '#e7dfca', .22)}${[[101,46],[107,45.5],[110,48],[98.5,48]].map(([x,y])=>group(Array.from({length:5},(_,i)=>group(p('M0,0Q-.8,-1.3 0,-1.6Q.8,-1.3 0,0Z','#ece5d6','none',0),`rotate(${i*72})`)).join(''),`translate(${x} ${y}) scale(.75)`)).join('')}</g>`
      + ribPoints.map(([x,y])=>p(`M93,66L${x},${y}`, 'none', '#c4b18f', .28)).join('')
      + p('M93,66L87,44M93,66L112,48', 'none', '#ebe0c5', .6)
      + p('M93,65L92,73', 'none', '#8d7158', .8) + p('M93.1,65L92.2,72.6','none','#f8e7c6',.23)
      + `<circle cx="93" cy="65.7" r=".62" fill="#eccea2" stroke="#7c6452" stroke-width=".2"/>` + tassel(92, 72, 13, '#718fda');
    const bag = p('M58,124Q52,130 54,134M63,125Q69,129 66,134', 'none', metal, .5)
      + p('M58.4,124.5Q53,130 54.4,133M62.5,125.5Q68.5,129 65.6,133','none','#f8e5bb',.18)
      + p('M54,134Q60,129 66,134L69,147Q61,151 51,147Z', fill('pearl'), ink, .45)
      + p('M54,136L52,146M66,136L68,146M53,146Q60,149 67,146', 'none', metal, .35)
      + p('M55,135Q60,131 65,135M53.5,146Q60,148 67,146','none','#e3ceae',.2)
      + [[55,141],[64.5,142],[54.5,145],[65.2,145]].map(([x,y])=>p(`M${x},${y}q-1,-1 .2,-1.6q1,-.7 1.5,.3q.6,1 -1,1.3m-.2,0q-.8,.5 -.4,1.1`,'none','#b7b9d5',.2)).join('')
      + qwenCrest(60, 138, 2.65) + bow(60, 146, '#55679e', .45) + tassel(60, 148, 9, '#819ce2');
    result.prop = defs + fan + bag;
  } else if (id === 'gemini') {
    result.back = defs + p('M84,142C98,146 108,157 111,170L109.8,169.2 111.5,175 110.1,174 110.8,179.3 109.6,178.4 108.5,184.6 107.6,183.7C104,191 97,195 90,192L91.2,190.9 86.4,191 87.5,189.8Q83.8,189.5 82,186C86,189 98,187 100,180C104,165 91,162 85,163Z', fill('rainbow'), ink, .48)
      + p('M85,146C102,150 113,175 105,184Q101,190 92,191Q104,186 104,179C107,165 92,156 85,154Z', '#93aee1', 'none',0)
      + p('M86,148C96,152 107,166 107,177', 'none', '#d4cff5', .6)
      + p('M87,148Q95,151 98,157M89,152Q97,156 101,165M93,158Q101,164 103,171M98,165Q104,172 103,178M106,176Q106,182 102,185M104,182Q101,187 97,188M98,187Q93,190 88,188', 'none', '#bbade9', .23)
      + p('M88,150Q96,156 97,160M92,156Q98,162 99,166M106,180Q104,185 100,187M98,189L94,191', 'none', '#ece0fa', .2);
    result.headwear = defs + p('M54,29L52.5,25 53,24 51.5,20 52.3,20 51,13Q58,15 64,23Z', fill('rainbow'), ink, .45)
      + p('M56,25L53.6,16.6Q58,18 61.8,23Z', '#e6bacd', '#ac91c0', .3)
      + p('M55,24L56,22.8 55.8,20.7 57.3,21.6 57.5,19.7 59,21.9 59.8,21.7 60.7,23.6', fill('pearl'), 'none',0)
      + p('M78,22Q82,15 88,11L88.5,16.4 87.8,16.2 88.8,22.2 88,21.8 88.4,29Z', fill('rainbow'), ink, .45)
      + p('M81,23Q83,19 86.5,15L86.6,26Z', '#e6bacd', '#ac91c0', .3)
      + p('M82.2,23L83.1,21.3 83.2,22.3 84.6,19.4 84.7,21.2 86.2,19.1 85.9,22 86.8,23.7 85.6,24', fill('pearl'), 'none',0)
      + p('M53.4,15Q58,17 60.4,20.5M87.4,13.5Q83.6,16.7 82.2,20', 'none', '#d0c9f7', .25)
      + star(86, 28, 4.4) + p('M86,24.5L86,28 89.5,28M82.5,28L86,28 86,31.5', 'none', '#f6ebcf', .25) + star(87, 36, 1.7);
    result.effect = defs + star(111, 60, 4) + star(32, 81, 3) + star(113, 145, 2) + star(25, 164, 1.6);
  } else if (id === 'glm') {
    result.back = defs + p('M84,131C100,133 113,146 117,161L115.4,159.5 118.6,168.3 116.8,166.9 119.5,174.2 117.9,173 119.3,181 117.7,179.5 118.5,187 116.7,185.2Q113,200 101,204L102.6,202.4 98,205 98.5,203.5Q93,205 89,202C105,199 109,190 107,181C94,171 84,160 84,145Z', fill('dark'), ink, .48)
      + p('M86,137C106,147 119,173 113,188Q107,199 97,202C109,194 111,186 107,180C98,170 89,159 87,151Z', '#37384b', 'none',0)
      + p('M110,176L112.5,181 113,178.5 115,184 115.4,181 117,185.6Q114,197 101,204L102.6,202.4 98,205 98.5,203.5Q93,205 89,202C102,196 106,189 106,180L108.1,182.3 108.1,179.4Z', fill('pearl'), '#a7a1b8', .32)
      + p('M91,143Q102,151 107,163M88,145Q96,153 100,160M96,147Q106,157 110,167M92,155Q102,166 106,172M96,162Q103,171 107,175M111,163Q116,175 114,182M114,184Q114,191 107,197M110,185Q109,193 102,198M105,191Q102,198 96,200', 'none', '#707184', .23)
      + p('M90,142Q98,148 103,156M93,151Q100,157 103,164M113,185Q111,195 104,199M107,190Q104,197 99,199', 'none', '#b4acbf', .18);
    const ear = p('M56,28Q44,26 36,20L41,20 39,18 44,19 42,17Q52,18 62,22Z', '#272a35', ink, .45)
      + p('M42,21L48,21.5 46,22.4 51,23 48.7,24 53.8,24 52.6,25 56.5,25.4 54,27Q47,25.6 42,21Z', fill('pearl'), '#a1a0b2', .25)
      + p('M44,19.7Q51,20.3 56,22.5M44,21Q49,22.2 52,23M46,23Q50,24 53,24.8', 'none', '#737484', .2);
    const lace = Array.from({length:15},(_,n)=>{const x=55+n*2.05;const y=22-5.6*Math.sin(n/14*Math.PI);return p(`M${x},${y}q-.6,-2.2 .7,-2.4q1.6,-.5 1.7,1.6l-.1,1`,fill('pearl'),'#aca8ba',.22)+p(`M${x+.3},${y-.8}q.5,-1.1 1.3,-.1`,'none',white,.18);}).join('');
    const bell = (x,y) => group(p('M-1.1,-2.3L-1.1,-3.1Q0,-4 1.1,-3.1L1.1,-2.3', 'none', '#b2b2c3', .33)
      + `<circle r="2.45" fill="${fill('bell')}" stroke="#535267" stroke-width=".33"/>`
      + p('M-2.2,.6Q0,-.3 2.2,.6M0,.3L0,2.1', 'none', '#4c4a5d', .35)
      + p('M-1.6,-1.1Q-.8,-2 0,-1.9', 'none', '#fff', .65)
      + `<ellipse cx="-.75" cy="-1.3" rx=".4" ry=".7" fill="#fff"/><circle cy=".55" r=".42" fill="#353345"/>`, `translate(${x} ${y})`);
    result.headwear = defs + ear + group(ear,'translate(140 0) scale(-1 1)')
      + p('M55,22Q69,11 86,22L85,27Q78,27 71,24Q64,27 56,26Z', fill('pearl'), mid, .35) + lace
      + p('M57,22Q63,17 69,20Q75,17 83,22Q83,27 79,27Q75,27 70,24Q64,28 59,26Z', '#292933', ink, .4)
      + p('M58,22.2Q63,18.6 68.7,21Q75,18.4 82,22.4M59,25.4Q64,27 69,23.3Q76,26.8 80.7,26', 'none', '#686778', .25)
      + p('M59,23Q62,25 65,23M75,23Q78,25 81,23M60,24l-.5,1M61.7,24.2l-.1,1.1M63,24l.3,1M76,24l-.4,1M77.6,24.3l.1,1M79,24l.5,1', 'none', '#dedde8', .32)
      + Array.from({length:9},(_,n)=>p(`M${57.7+n*3},${25.5+(n%2)*.4}q.8,1.4 1.5,.1`,'none',white,.3)).join('')
      + bow(87, 31, '#1f2230', .65)
      + group(p('M-2.6,-2.5L2.5,-2.2 2.2,2.7 -2.7,2.3Z', '#20232d', '#aeb5c9', .3)
        + p('M-2.15,-2.05L1.9,-1.85 1.7,2.14 -2.22,1.85Z', 'none', '#545e74', .18)
        + p('M-1.35,-1.2L1.2,-1.1 -1.25,1.25 1.15,1.35', 'none', '#f2f1f6', .59)
        + p('M-2.6,-2.5L2.5,-2.2', 'none', '#eef0f9', .17), 'translate(88.5 32) rotate(-12)')
      + tassel(87, 34, 14, white)
      + p('M87.8,34L89,39M90,35L93,40', 'none', '#c5c6d2', .3) + bell(89,42) + bell(93,43);
    result.prop = defs + group(p('M-8,-15L7,-14 8,15 -8,14Z', '#232631', ink, .45)
      + p('M7,-14L9,-11 10,13 8,15Z', fill('pearl'), ink, .32) + pageLines(8.1,-10.5,23)
      + p('M-6.5,-13L5.4,-12 6.5,12.8 -6.4,11.8Z', 'none', '#8f92a6', .32)
      + p('M-5.7,-12L4.7,-11.1 5.6,11.8 -5.6,10.8Z', 'none', '#4c5064', .19)
      + corner(-6.3,-12.5,1,1,'#c3c3d0') + corner(5.2,-11.6,-1,1,'#c3c3d0') + corner(-6.2,11.4,1,-1,'#c3c3d0') + corner(6.2,12.3,-1,-1,'#c3c3d0')
      + p('M-4.2,-6Q-4.2,-7 -3.2,-7L3.5,-6.6Q4.4,-6.6 4.4,-5.7L4.6,4.2Q4.6,5.1 3.7,5.1L-3.3,4.7Q-4.2,4.7 -4.2,3.8Z', 'none', '#a9adbf', .27)
      + p('M-2.9,-4.7L3,-4.3 -2.7,3.1 3.5,3.4', 'none', white, 1.15)
      + p('M-2.5,7L2.8,7.3M-1.7,8.2L2,8.4M-7.5,-12L-7.4,11M-7.7,-8L-6.8,-8M-7.7,7L-6.8,7', 'none', '#9da1b7', .18), 'translate(51 125) rotate(-7)');
  }
  // Local material planes, rather than a uniform outline or a repeated
  // gradient stripe: see the leather creases of SWF 1016979/421 and the narrow
  // adjacent light/dark metal shapes of 1001634/476.
  if(id==='claude'||id==='glm'){
    const warm=id==='claude',y=warm?124:125;
    const binding=warm?'#9c785a':'#6f7488',edge=warm?'#d7b487':'#c3c7d6';
    result.prop+=group(
      p('M-7 -12.5Q-6 -8 -6.2 -2L-6.4 10.8L-5.5 11Q-5.1 4 -5.3 -3Q-5.7 -10 -5.1 -12.2Z',binding,'none',0,'opacity=".28"')
      +p('M-6.9 -12Q-6.6 -5 -6.8 1L-7 10.6','none',edge,.19)
      +p('M-5.1 -11.8Q-4.2 -12.6 -2 -12.3M2.8 10.9Q4.9 11.7 5.8 10.8','none',edge,.15)
      +[[-6.2,-9],[-6.4,-4.5],[-6.1,.5],[-6.2,6.5],[4.8,-10],[5.4,8.7]].map(([x,yy],i)=>p(`M${x} ${yy}q${i%2?.55:.4} .1 .35 .8q-.5 .3-.4 .8`,'none',i%2?edge:binding,.12,'opacity=".5"')).join(''),`translate(51 ${y}) rotate(-7)`);
  }
  // Each slot can be exported alone or composed with the others without duplicate IDs.
  for (const slot of Object.keys(result)) {
    result[slot] = result[slot].replaceAll(prefix, `${prefix}-${slot}`);
  }
  return result;
}
