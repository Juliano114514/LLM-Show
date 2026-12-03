// Newly authored anatomy. The source mannequin supplies proportions only.
// No source path, <use>, source mask or archived torso is returned here.
const p=(d,f,s='none',w=.3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const l=(d,c,w=.17)=>p(d,'none',c,w);
const g=(id,part,s)=>`<g data-component="${id}-authored-${part}">${s}</g>`;
const rim='#eda17f',light='#fff0dc',shade='#ffc6a7';
const proportions={
  gpt:{neck:[66.3,74.7],waist:[61,79.6],hips:[55.8,83.2],feet:[66.5,79.5]},
  deepseek:{neck:[66.5,74.8],waist:[60.4,80.1],hips:[55.1,84.2],feet:[64.1,77.8]},
  claude:{neck:[66.1,74.2],waist:[60.8,79.2],hips:[55.9,83.5],feet:[64,80.4]},
  grok:{neck:[66,74.6],waist:[60.1,80.3],hips:[54.8,84.5],feet:[63,85]},
};

function trunk(id,c,skin){
  const [a,b]=c.neck,[wl,wr]=c.waist,[hl,hr]=c.hips;
  return g(id,'neck-and-trunk',
    p(`M${a} 48.5C${a+.8} 51.8 ${a+1.2} 54.6 ${a-1.9} 56.2C60.9 58.2 55.1 58.9 53.1 62.3C51.2 65.4 52.8 71.7 55.8 76.2C59 81.4 ${wl-1} 87.8 ${wl} 93.6C${wl+.6} 99 ${hl+1.6} 102.2 ${hl} 108.6C${hl-1} 112.6 59.5 116.9 66.9 117.8C72.1 118.7 ${hr-1.7} 117.2 ${hr} 111.2C${hr+1.5} 106.8 ${wr-.5} 100 ${wr} 95.1C${wr+.8} 87.2 81.3 81.8 84.2 75.8C87.2 69.7 88.3 64.6 85.6 61.7C83.2 59.1 78.6 58.2 ${b+.8} 56.6C${b-1.7} 54.9 ${b-1.2} 51.8 ${b} 48.8Z`,skin,rim,.31)+
    p(`M${b-1.5} 49.1C${b-2.4} 52.1 ${b-2.1} 55.8 ${b+.2} 57.4C76.4 58.8 78.6 60 79.7 61.7C75.9 60.9 73.2 59.3 71.4 57.4C70.9 54.5 71.4 51.6 71.5 49.3Z`,shade)+
    p(`M${a+.9} 50C${a+1.7} 53.5 ${a+1.7} 55.6 ${a-1.3} 57.8C61.6 59.9 57.2 59.8 55.5 63.2C58.5 60.7 63.3 61.3 67.3 59.3C69.2 56.3 68.4 53.3 68 50.1Z`,light)+
    p('M58.2 70.6C58.4 75.8 63.7 80 64 85.8C64.4 88.2 63.8 90.7 63.3 92.4C61.8 87.1 61.1 82.9 59 79.8C57.3 77.2 56.6 73.7 58.2 70.6Z',light)+
    p('M79.7 73C82.1 79.6 78.1 85 77.7 90.7C77.1 96.7 80.6 101 80.8 105.7C78.1 102.1 75.9 97.3 76.2 92C76.6 85.9 80.1 80.9 79.7 73Z',shade)+
    l('M61 60.8C64.3 60.1 67 59.8 69.7 61.2M72 61.1C75.4 59.8 78.4 60.8 81 62M69.7 64C69.2 66.6 69.3 68.2 69.8 70.2','#dba080',.15)+
    l('M66.6 98.1C68.7 99.1 71.3 99.2 73.4 98.2','#dfa487',.13));
}

function leg(id,side,standing,c,skin){
  const right=side==='right';
  const end=standing?(right?82:35.6):c.feet[right?1:0];
  const hip=right?76.2:62.3,knee=standing?(right?74.8:52.9):(right?76.1:id==='grok'?56.1:65.6);
  const ankleY=id==='grok'&&!standing?206:201;
  const dark=id==='grok'&&!standing;
  const fill=dark?'#4b3c50':skin,edge=dark?'#322a38':rim;
  const d=`M${hip-5.8} 106.2C${hip-8.4} 120.4 ${knee-6.1} 141.3 ${knee-4.5} 155.9C${knee-3.6} 162.2 ${end-5.1} 185.5 ${end-3.1} ${ankleY}C${end-1.9} ${ankleY+1.6} ${end+1.7} ${ankleY+1.9} ${end+3.1} ${ankleY}C${end+2.6} 186.3 ${knee+5.4} 166.8 ${knee+4.7} 157.6C${knee+6.6} 141.7 ${hip+7.6} 122.1 ${hip+6.4} 107.8C${hip+3.1} 105.6 ${hip-2.3} 104.6 ${hip-5.8} 106.2Z`;
  return g(id,`${side}-thigh-knee-calf`,p(d,fill,edge,.29)+
    p(`M${hip-3.4} 112.2C${hip-4.9} 128.2 ${knee-3.7} 147 ${knee-2.5} 157.5C${knee-1.8} 167.1 ${end-3.4} 186.8 ${end-1.8} ${ankleY-.8}L${end-.7} ${ankleY-.4}C${end-2} 185.3 ${knee-.6} 169.6 ${knee-.9} 158.1C${knee-2.2} 143.8 ${hip-1.9} 128.1 ${hip-1.7} 112.4Z`,dark?'#766179':light)+
    p(`M${hip+3.2} 112.6C${hip+4.9} 127.4 ${knee+4.1} 144.4 ${knee+2.8} 157.4C${knee+2.5} 167.5 ${end+1.5} 185.2 ${end+1.9} ${ankleY-1}L${end+2.7} ${ankleY-.7}C${end+2.3} 184.9 ${knee+4.2} 167.6 ${knee+3.7} 157.4C${knee+5.4} 142.2 ${hip+6.4} 124.4 ${hip+5.1} 112.6Z`,dark?'#302936':shade)+
    l(`M${knee-2.7} 157.3C${knee-1.6} 159.1 ${knee+.4} 159.3 ${knee+1.9} 157.7`,dark?'#968198':'#dda385',.15));
}

function arm(id,d,skin,plane,crease){return g(id,'continuous-arm',p(d,skin,rim,.3)+p(plane,light)+l(crease,'#dfa083',.16));}

function standingArms(id,skin){return arm(id,
  'M54.8 60.4C50.3 59.6 49.1 64.3 47.9 70.3C46.2 78.8 41.9 89 42.4 96.2C42.8 103.3 49.1 111.9 55.8 117.4L61 115.3C56.7 109.8 50 102.8 49.6 97.2C49.3 90.2 55.4 79.9 58.2 71.9C60 66.7 59.1 62.3 54.8 60.4Z',skin,
  'M51.8 64.5C50.1 74.9 45.4 87.7 45.1 95.7C45.1 102.4 51.2 110.5 56.8 115.5L57.8 115.1C53 108.2 47.8 101.8 47.5 96C47.7 88.7 52.3 76.7 54.6 65.2Z',
  'M45.2 96.6C46 98.4 47.3 98.9 48.8 98.3')+
  arm(id,'M81.6 61.3C86.6 59.8 88.6 65.3 90.6 72.4C93.6 81.2 95.5 88.4 96.2 93.6C97.4 87.9 96.3 80.4 94.7 73.8L100 71.8C103.7 83.7 105.3 97.1 99 102.5C95.8 105.3 92.7 102.7 90.7 97.5C87.4 88.6 82.2 78.9 79.9 71.1C78.8 67.2 78.1 62.6 81.6 61.3Z',skin,
  'M82.8 64.1C84.6 68.4 87.1 78.7 90.1 87.4C92.1 93.3 93.4 99 96.1 100.1C93.1 100.4 91.8 95.2 89.9 90.7C86.1 80.7 81.9 71.7 82.8 64.1Z',
  'M94.4 96.2C95.5 97.6 97.2 97.6 98.3 96.3');}

function standardArms(id,skin){
  if(id==='claude')return arm(id,'M54.5 60.7C50.4 59.7 48.5 64.9 46.7 72.6C43.8 82.1 39.2 92.8 40.5 99.7C42 106 47.5 107.5 51.4 102.1L57 94.9L52.5 90.7L46.6 98.4C46.1 94.2 51.9 82 55.9 72.8C58 67.7 58.8 62 54.5 60.7Z',skin,'M51.6 64.6C50.1 76 45.3 86.1 43.4 95C42.3 99.8 43.5 102.7 45.7 103.3C43.8 100.4 45.3 95.4 46.6 91.5C49.7 82.4 53 72.4 53.7 65.6Z','M43.3 99.7Q45.7 101.8 47.7 100.8')+
    arm(id,'M82.9 61.1C87.4 60.5 89.7 66.8 91.6 74.8C93.1 82.3 93 90.9 95.6 97.1C99.5 104.6 101.5 115.5 103.4 125.7L98.4 127.7C95.3 117.8 94.5 107 90.6 101C86.5 93.7 86 84.5 82.9 76.1C80.1 68.9 79 63.2 82.9 61.1Z',skin,'M84.5 64.6C87.5 73.7 88.4 85.9 90.6 93.5C91.8 98.1 95.6 101.9 96.5 107.5C93.6 102.2 89.6 98.1 88.5 92.8C86.5 84.1 83.4 73.2 84.5 64.6Z','M90.2 96.2C91.6 97.8 93 98.3 94.7 97.9');
  return arm(id,'M55.6 58.2C51 58.8 49 63 46.9 69.8C44.7 76.4 41.9 83.4 38.6 89.7L33 88.6L32.1 94.2C37.6 97 41.1 98.4 44.5 93.8C49.4 87.1 53.6 75.6 58.6 66.5C60.2 62.7 59.8 59.2 55.6 58.2Z',skin,'M53.4 61.6C50.4 67.3 48.6 76.5 44.8 83.5L43 88.1C47.8 80.8 51.8 69.9 55.5 63Z','M39.8 91.3Q41.5 92.4 43 91.8')+
    arm(id,'M81.2 59.1C85.3 58.8 87.5 63.6 90.1 71C93.2 79.8 96 87.7 101.2 93.3L113.8 105.1L110.1 109.2C103 104.6 96.4 99.1 92.1 92.5C87.5 85.7 84.1 77 80.5 69.4C78.9 65.6 77.7 60.3 81.2 59.1Z',skin,'M82.9 62.3C86.1 68.6 88.7 79.7 92.6 86.9L96.2 92C92.3 84.8 87.7 70.8 85.1 64Z','M95.3 91.5Q96.7 93.3 98.4 93.9');
}

export function authoredBody(id,variant,{arms='',frontLeg='',extraDefs=''}={}){
  const c=proportions[id];
  if(!c)throw new Error(`No authored body proportions: ${id}`);
  const key=`${id}-new-body-skin`,skin=`url(#${key})`,standing=variant==='ai-workspace/drafts/standing';
  const defs=`<defs><linearGradient id="${key}" x1="0" x2="1" y2=".18"><stop stop-color="#ffd0b1"/><stop offset=".32" stop-color="#ffecd6"/><stop offset=".73" stop-color="#ffe7ce"/><stop offset="1" stop-color="#ffc5a5"/></linearGradient></defs>`;
  return defs+extraDefs+g(id,'complete-new-anatomy',leg(id,'right',standing,c,skin)+(frontLeg||leg(id,'left',standing,c,skin))+trunk(id,c,skin)+(arms||(standing?standingArms(id,skin):standardArms(id,skin))));
}
