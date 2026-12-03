// Lower-body weight and trailing hair for the authored pose variants.
// Full body proportions are unchanged. 1023350/421 and 1023351/421 provide
// the modest hip offset/crossed-foot vocabulary; 1023352/421 provides a narrow
// weight-bearing stance. Skin follows the planes/rim of 1000017/448.
const p=(d,f,s='none',w=.4)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const g=(name,s,tf='')=>`<g data-component="${name}"${tf?` transform="${tf}"`:''}>${s}</g>`;
function splitDefs(s){
  const defs=[];let draw='',depth=0,start=0,cursor=0;
  // Recovered hair libraries contain nested definitions. Lift complete outer
  // blocks; stopping at the first closing tag would break the SVG tree.
  for(const match of s.matchAll(/<\/?defs\b[^>]*>/g)){
    const tag=match[0],end=match.index+tag.length;
    if(tag.startsWith('</')){
      if(--depth<0)throw new Error('Unbalanced SVG definitions');
      if(depth===0){draw+=s.slice(cursor,start);defs.push(s.slice(start,end));cursor=end;}
    }else if(tag.endsWith('/>')){
      if(depth===0){draw+=s.slice(cursor,match.index);defs.push(tag);cursor=end;}
    }else{if(depth===0)start=match.index;depth++;}
  }
  if(depth)throw new Error('Unclosed SVG definitions');
  return {draw:draw+s.slice(cursor),defs:defs.join('')};
}
const clip=(id,s,d)=>`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
function band(id,s,y0,y1){return clip(id,s,`M-100 ${y0}H240V${y1}H-100Z`);}

// A continuous small shear: zero displacement at the waist/neck anchor.
// Both clipped halves share the same boundary, and source definitions are
// emitted only once so no gradient or source-shape IDs are duplicated.
function trail(id,s,anchorY,shiftAt218,name){
  if(!s||!shiftAt218)return s;
  const {defs,draw}=splitDefs(s),k=shiftAt218/(218-anchorY);
  return defs+band(`${id}-${name}-fixed`,draw,-100,anchorY)+
    g(`${name}-direction`,band(`${id}-${name}-flow`,draw,anchorY,326),`matrix(1 0 ${k} 1 ${-k*anchorY} 0)`);
}

const footMoves={
  gpt:{left:[38,-2,-2],right:[-4,-6,1]},
  deepseek:{left:[34,-4,-3],right:[-2,-1,1]},
  claude:{left:[35,-2,-2],right:[-1,-7,2]},
  grok:{left:[23,-5,-3],right:[7,-1,-2]},
  qwen:{left:[29,-2,1],right:[-8,-9,-3]},
};

function movedShoes(id,s){
  const {defs,draw}=splitDefs(s),m=footMoves[id];
  const one=(side,region,cx)=>{
    const [dx,dy,a]=m[side];
    const reflect=id==='grok'&&side==='right'?' translate(154 0) scale(-1 1)':'';
    return g(`${side}-weighted-foot`,clip(`${id}-flow-${side}-shoe`,draw,region),`translate(${dx} ${dy}) rotate(${a} ${cx} 209)${reflect}`);
  };
  // Source left shoe is centred at x30; source right shoe at x85.
  // Their high-light/sole/strap paths are retained intact.
  return defs+one('right','M58 175H140V240H58Z',80)+one('left','M0 175H58V240H0Z',31);
}

function skinDefs(id){
  const c=id==='grok'?['#483447','#947789','#7b6075','#3e2d41']:['#ffc9a7','#ffedd8','#ffe5cb','#ffba97'];
  return `<defs><linearGradient id="flow-${id}-skin" x1="0" x2="1"><stop stop-color="${c[0]}"/><stop offset=".27" stop-color="${c[1]}"/><stop offset=".7" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient></defs>`;
}
const skin=(id,d)=>p(d,`url(#flow-${id}-skin)`,id==='grok'?'#392c40':'#f5a17d',.48);
const skinLight=d=>p(d,'#fff1df');
const skinShade=d=>p(d,'#ffc2a0');

function concealedShins(id,body){
  const m=footMoves[id],x=32+m.left[0],rx=77+m.right[0],y=199+m.left[1],ry=203+m.right[1];
  const source=splitDefs(body);
  const shinLight=d=>p(d,id==='grok'?'#a18698':'#fff1df');
  const shinShade=d=>p(d,id==='grok'?'#554055':'#ffc2a0');
  const left=g('near-shin-beneath-gown',skin(id,`M${x-3} 176Q${x-2} 186 ${x-4} ${y}Q${x} ${y+3} ${x+3} ${y}L${x+5} 177Z`)+shinLight(`M${x-1} 179L${x+1} 179L${x} ${y-1}L${x-2} ${y}Z`)+shinShade(`M${x+3} 179L${x+4} 181L${x+2} ${y}L${x} ${y}Z`));
  const right=g('far-shin-beneath-gown',skin(id,`M${rx-5} 177L${rx+4} 177L${rx+3} ${ry}Q${rx} ${ry+2} ${rx-3} ${ry}Z`)+shinLight(`M${rx-1} 180L${rx+1} 180L${rx+1} ${ry-1}L${rx-1} ${ry}Z`));
  return source.defs+skinDefs(id)+band(`${id}-flow-original-body-above-hem`,source.draw,-100,180)+right+left;
}

function gptLegs(body){
  const old=splitDefs(body);
  return old.defs+skinDefs('gpt')+band('gpt-flow-body-above-hips',old.draw,-100,115)+
    g('far-leg-under-pearl-gown',skin('gpt','M74 112L83 114Q85 140 78 162L73 196L69 198L68 193L73 160Q75 139 71 118Z')+skinShade('M80 119Q84 138 76 163L71 195L73 194L79 163Q85 139 82 121Z'))+
    g('exposed-weight-bearing-leg',skin('gpt','M62 112L74 114Q75 141 71 162Q72 182 73 197Q70 201 66 198L63 180Q61 169 62 160Q61 137 62 112Z')+skinLight('M64 119L67 117Q65 140 65 160Q64 173 68 196L66.7 196.8Q62.5 173 63.5 160Z')+skinShade('M72 119L73 122Q75 142 69 162L71.5 196L70 197L67.7 162Q72 139 72 119Z')+p('M63.2 161Q65.7 163 69.2 161.5','none','#dfa58a',.22));
}

function grokLegs(body){
  // One continuous stocking from each concealed hip to its boot opening.
  // Replacing the whole lower leg avoids a clipped old calf meeting a square
  // overlay at y180; the visible near knee and shin are a single closed curve.
  const old=splitDefs(body);
  const defs='<defs><linearGradient id="grok-flow-stocking" x1="0" x2="1"><stop stop-color="#302537"/><stop offset=".3" stop-color="#735b70"/><stop offset=".57" stop-color="#5d475f"/><stop offset="1" stop-color="#34283c"/></linearGradient></defs>';
  const rear=g('grok-rear-stocking-leg',
    p('M63 112L75 115Q72.0 141 65.0 162Q60.4 179 59.2 192L52.3 194Q51.7 180 57.4 162Q62.4 138 59.8 120Z','url(#grok-flow-stocking)','#392c40',.43)+
    p('M65 119Q66.0 140 60.5 163Q55.6 179 54.6 191L56.5 191Q57.3 178 62.7 163Q68 139 67 120Z','#8c7288','none',0)+
    p('M72 118Q69 142 63.8 163L58.2 191L59.1 190Q61.7 178 66.3 163Q73 140 73.6 120Z','#2b2434','none',0));
  const near=g('grok-visible-curved-stocking-leg',
    p('M77 112L87 115Q90.6 136.5 86.1 155.4Q82.7 161.9 84.0 168.5Q87.7 183.9 86.9 197.5L81.3 199Q80.2 184.6 77.8 172.3Q75.5 165.5 78.0 157.6Q81.6 141.5 74.2 120Z','url(#grok-flow-stocking)','#392c40',.43)+
    p('M80.5 121Q85.4 142 81.6 156.8Q78.5 165 80.5 173.0Q83.4 185.0 83.6 197L85.0 196.5Q84.6 182.7 82.2 172.5Q80.7 165.1 83.3 157.4Q88.3 141.5 83.7 122Z','#93798e','none',0)+
    p('M86.0 122Q90 141 85.0 157Q82.0 164 83.4 170Q87.4 184.1 86.0 196.3L84.9 197Q85.3 183 81.3 171.3Q79.8 164.1 82.4 157Q87.8 140 83.9 122Z','#382b40','none',0)+
    p('M79.0 161.2Q81.9 163.1 85.0 160.8','none','#aa8f9d',.22)+
    p('M76.5 130Q81.5 132.5 88.2 130.2L88.5 135.0Q82.4 137.8 77.2 135.1Z','#2c2333','#3a2c40',.3)+
    p('M77.2 131.4Q82.4 133.5 87.7 131.8','none','#b49c79',.34)+
    p('M82.9 133.2l1.2 1.5-1.2 1.7-1.1-1.6Z','#c8ad86','#5b4553',.25));
  return old.defs+defs+band('grok-flow-body-above-hips',old.draw,-100,115)+rear+near;
}

function gptGown(s){
  const slit='M63 116Q59.5 141 59.2 159Q61.0 181 63.2 205L76.5 210Q71.0 180 72.4 160Q73.0 138 68.0 117Z';
  // Remove the old closed skirt inside the slit before drawing the lining and
  // new suspended panels; no old hem crosses the exposed knee or ankle.
  const mask=`<defs><clipPath id="gpt-flow-open-slit"><path d="M-100-100H240V326H-100Z${slit}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath><linearGradient id="gpt-flow-panel" x1="0" x2="1"><stop stop-color="#cdc2df"/><stop offset=".35" stop-color="#fffdfc"/><stop offset=".65" stop-color="#f5f0fc"/><stop offset="1" stop-color="#c5b7d8"/></linearGradient></defs>`;
  const lining=g('slit-recessed-lining',
    p('M62.6 116Q57.0 143 57.8 162L61.0 205L64.2 207Q61.2 183 60.5 161Q60.2 140 65.1 117Z','#aa9abb','#8a7a9e',.34)+
    p('M68 116Q74.8 141 73.4 162Q73.0 184 78.1 207L75.5 209Q71.2 184 71.3 161Q72.1 139 66.7 118Z','#c0b0d3','#8a7a9e',.34));
  const panel=g('left-suspended-pearl-panel',p('M59.5 114L65.2 117Q60.7 142 57.1 162Q54.9 182 59.5 201Q51.6 200 44.8 193C50.5 180 49.9 169 52.4 153Q55.3 130 59.5 114Z','url(#gpt-flow-panel)','#92819f',.42)+p('M60.4 119Q56.7 142 55.1 159Q51.4 180 49.8 191Q52.2 195 56.0 197Q52.9 178 55.0 161Q58.9 136 60.4 119Z','#e2d8ee')+p('M62.8 120Q58.8 142 57.3 162Q54.6 182 58.2 198','none','#fffdfc',.6));
  const farPanel=g('right-falling-pearl-panel',p('M69.1 115L75.0 116Q78.9 139 82.6 162Q83.7 185 96.2 201Q87.3 204 79.6 199Q77.5 181 73.0 160Q73.0 138 69.1 115Z','url(#gpt-flow-panel)','#92819f',.42)+p('M73.0 120Q77.2 142 78.6 162Q79.6 183 86.8 198L81.1 196Q79.7 180 75.5 160Q76.1 142 73.0 120Z','#ddd2ea')+p('M75.0 121Q79.8 148 81.0 167Q82.5 186 91.3 200','none','#fffdfc',.55));
  const knot=(x,y,scale)=>g('silver-thread-knot',Array.from({length:6},(_,i)=>g('embroidered-loop',p('M0-1.4C1.35-2.1 2.45-.65 1.45.4L.4 1.3','none','#b7aac7',.17)+p('M.05-1.35Q1.2-1.9 1.8-.8','none','#fffdfc',.19),`rotate(${i*60})`)).join(''),`translate(${x} ${y}) scale(${scale})`);
  const surface=g('pearl-panel-curved-folds-and-embroidery',
    p('M58.2 124Q54.8 143 52.7 163Q51.5 178 47.2 190L49.5 193Q54.1 176 55.3 161Q56.2 142 60.2 126Z','#d7cae3')+
    p('M59.6 124Q56.4 143 54.7 162Q53.9 174 51.7 183Q54.8 173 55.8 162Q56.7 143 60.5 126Z','#fffdfd')+
    p('M45.2 192.5Q51.3 198.7 59.2 200.4L58.7 201.1Q50.3 199.7 44.8 193.2Z','#b9abc9')+
    p('M75.1 127Q79.4 146 80.1 163Q81.1 181 89.3 197.5L92.5 199.8Q84.1 180.5 82.8 163Q80.6 141 75.1 127Z','#d8cce4')+
    p('M77.8 140Q81.6 151 82.4 164Q83.8 182 91.8 197.7L90.4 196.3Q82.2 178 81.3 164Q80.3 151 77.8 140Z','#fdfbff')+
    p('M80.2 198.9Q88.5 203.5 96 201L95.5 202Q88.1 204.7 79.8 200Z','#b6a7c6')+
    knot(52.1,183,1.05)+knot(87.5,194,1.1)+knot(54.4,162,.55)+
    p('M50.8 186Q49.6 189 47.9 190.7M52.5 186Q53.1 189 55.4 191M85.1 196Q84.3 197.8 83 198.6M90.1 195Q91.3 197.4 93.5 198.7','none','#b5a8c5',.16));
  return mask+`<g clip-path="url(#gpt-flow-open-slit)">${s}</g>`+lining+panel+farPanel+surface;
}

export const poseFlowNotes={
  gpt:'Collar/palm pose balanced by a narrow pearl-gown slit and a near support foot; far shoe is higher.',
  deepseek:'Close feet beneath the apron, leftward trailing hair follows the lifted left skirt.',
  claude:'Close fore/aft shoes; subtle rightward hem/hair shift balances the left chest-height book.',
  grok:'Visible right support shoe and concealed rear left shoe; skirt and ponytails drift toward the lifted right hem.',
  qwen:'Crossed close shoes; hem and loose hair follow the right bag/shawl side.',
  gemini:'Only loose back hair changes. Authored crossed/lifted legs and footwear remain untouched.',
  glm:'Only loose back hair changes. Authored cradling body and overlapped boots remain untouched.'
};

export function applyPoseFlow(id,pieces,standing=pieces){
  const out={...pieces};
  const hairShift={gpt:2,deepseek:-3,claude:2,grok:3,qwen:3,gemini:3,glm:1.5}[id];
  if(hairShift===undefined)return out;
  out['back-hair']=trail(id,pieces['back-hair'],52,hairShift,'back-hair');
  if(id==='gemini'||id==='glm')return out;
  out.shoes=movedShoes(id,standing.shoes);
  out.body=id==='gpt'?gptLegs(pieces.body):id==='grok'?grokLegs(pieces.body):concealedShins(id,pieces.body);
  const hemShift={gpt:4,deepseek:0,claude:3,grok:5,qwen:3}[id];
  out.bottom=trail(id,pieces.bottom,96,hemShift,'skirt');
  if(id==='gpt')out.bottom=gptGown(out.bottom);
  return out;
}
