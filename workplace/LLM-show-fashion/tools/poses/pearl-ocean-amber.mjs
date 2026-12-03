// Three authored fashion poses, keeping the archive's head, neck and legs.
// SWF references: 1023350-421's outward supporting palm and long upper arm;
// 1023351-421's bent, object-holding arm; 1000017-448's narrow warm skin rim.
// Every sleeve fold, hand and arm below is a semantic curve, not a tracing.
const p=(d,fill,stroke='none',w=.4,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const line=(d,c,w=.26,extra='')=>p(d,'none',c,w,extra);
const component=(name,inner,transform='')=>`<g data-component="${name}"${transform?` transform="${transform}"`:''}>${inner}</g>`;
const move=(inner,transform)=>`<g transform="${transform}">${inner}</g>`;
const rim='#f5a17d',crease='#d49175',ivory='#fff1dd',skinShadow='#ffc5a5';

function material(id,t){
  const key=`pose-${id}`;
  const gradient=(name,stops,x2='1',y2='.35')=>`<linearGradient id="${key}-${name}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([at,c])=>`<stop offset="${at}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return {key,skin:`url(#${key}-skin)`,silk:`url(#${key}-silk)`,dark:`url(#${key}-dark)`,
    defs:`<defs>${gradient('skin',[[0,'#ffcfb0'],[.32,'#ffecd5'],[.72,'#ffe8cf'],[1,'#ffc5a3']])}${gradient('silk',[[0,t.light],[.25,t.white],[.62,t.white],[.84,t.light],[1,t.mid]])}${gradient('dark',[[0,t.ink],[.2,t.dark],[.45,t.mid],[.61,t.dark],[.85,t.mid],[1,t.dark]])}</defs>`};
}

function clip(inner,name,d){
  return `<defs><clipPath id="${name}">${p(d,'white')}</clipPath></defs><g clip-path="url(#${name})">${inner}</g>`;
}

function torso(id,pieces,m){
  // The original collar, bodice, belt and their finishing remain intact.
  // The boundary follows the armholes, excluding both former hanging sleeves.
  const shape=id==='claude'
    ?'M64 49L77 50L82 58L84 73L81 84L85 103L55 103L60 82L57 67L59 57Z'
    :'M64 49L77 50L82 58L85 73L81 85L85 103L55 103L60 82L57 68L59 57Z';
  return clip(pieces.top,`${m.key}-bodice-clip`,shape);
}

function coreBody(base,m,arms){
  // Exclude 448 entirely: it contains the old two arms and old hand shapes.
  return m.defs+clip(base['406'],`${m.key}-legs-clip`,'M0 0H140V198H0Z')+base['436']+arms;
}

function pleat(d,highlight,t,opacity=.2){
  return p(d,t.ink,'none',0,`opacity="${opacity}"`)+line(highlight,t.white,.32);
}

function lace(points,t,r=1.15){
  return points.map(([x,y,a=0],n)=>component(`lace-fold-${n}`,p(`M${-r} 0Q${-r*.7} ${r*1.7} 0 ${r*1.5}Q${r*.8} ${r*1.7} ${r} 0L${r*.65} -.5Q0 .2 ${-r*.65} -.5Z`,t.white,t.mid,.19)+line(`M${-r*.5} .3Q0 ${r} ${r*.5} .3`,t.light,.17),`translate(${x} ${y}) rotate(${a})`)).join('');
}

function sleeveFinish(id,t){
  const plane=(d,c,o=1)=>p(d,c,'none',0,`opacity="${o}"`);
  let s='';
  if(id==='gpt'){
    s=plane('M39.5 88.8Q36.5 94.1 40.6 99.2Q42.7 101.6 42.3 107.9L41.2 118.8L42.1 126Q44.9 113.3 43.5 104.2Q43.1 99.9 41.8 97.7Q39 94.2 39.5 88.8Z','#a49ab7',.25)
      +plane('M40.4 97.7Q42.2 101 42.4 106.3L41.6 118.3L42.1 122.2Q44 110.4 43.4 106.2Q43.5 100.5 40.4 97.7Z','#fffdfd',.9)
      +plane('M43.8 91.2Q49 85.9 55.6 76.9Q52.7 84.5 48 90.4Q45 93.6 44 96.3L43.6 94.4Z','#c0b5cf',.7)
      +plane('M54.3 80.2Q50.1 89.6 45.3 94.7L46.1 96.4Q52.3 90.3 56.6 80.7Z','#fffdfd',.88)
      +line('M39.1 94.3Q40.8 96.2 43.1 95.7M39.6 97.4Q41.8 98.8 44.2 97.2M42.7 101.7Q44.4 103.1 45.8 102.2','#9a8daa',.2)
      +line('M40.7 101.4Q42.1 104.9 41.5 110.4M47.2 92Q50.9 87.9 53 83.7','#fff',.28)
      +plane('M91.3 78Q93.3 83.1 97.1 87.7Q99.8 89.8 104.2 85.7Q100.1 92.2 97.2 91.5Q94 89.1 91.3 78Z','#b5a8c6',.49)
      +plane('M99.6 90.8Q101.8 89.6 104.7 86.9Q103.2 90.9 100.7 93.1Q99.8 96.5 100.4 101.1L99 100Q97.9 94.1 99.6 90.8Z','#ada1be',.34)
      +plane('M101.1 97.5Q100.9 106.5 104.2 116.9L104.4 124.9L105.4 126.4Q107 116.3 104.8 109.3Q103.1 104.3 102.6 96.5Z','#b8acc9',.4)
      +plane('M103.2 99.7Q104 108.3 105.3 113.7L105.9 118.7Q106.7 111.8 104.7 105.9Z','#fffefe')
      +line('M96.1 89.8Q98.2 91.4 100.2 90.2M96.7 92.6Q98.4 94.2 100.9 91.9M100.9 105.6Q102 108 102.3 111.1','#a596b5',.2)
      +line('M98.4 94.9Q100.2 94.8 101.1 93.6M103.1 109.6Q104.3 115.1 104.3 119.6','#fff',.28)
      +plane('M111.8 75.3Q113.9 77.4 117.3 78.9L115.9 80Q113.2 78.5 111.8 75.3Z','#b9afc9',.38);
  }else if(id==='deepseek'){
    s=plane('M49.2 68.6Q46.1 78.5 41.5 87.1L39.1 93.3Q43.5 88.6 46.3 81.3Q48.9 75.7 51.1 70Z','#a5bbdf',.2)
      +plane('M54.4 73.8Q50.1 86.8 44.5 95.8L41.2 99.9Q44.2 93.1 45.3 88.2L50.7 76.6Z','#101a38',.65)
      +plane('M39.3 91.5Q40.4 94.8 43.9 94.3Q42.2 98.5 39.7 98.8L36.8 103.6Q37.2 97.6 39.3 91.5Z','#162341',.57)
      +plane('M39.5 95.7Q41 97.4 42.6 96Q40.8 100.1 37.9 105.8L36.8 106.9Q37.5 101.7 39.5 95.7Z','#9cb4d7',.25)
      +plane('M35.4 102.8Q32.5 108.9 31 114.7L32.4 115.6Q35.9 108.1 38.1 100.7Z','#adbedf',.16)
      +line('M39.6 91.6Q41.1 93.1 43.3 91.9M38.5 94.4Q40.4 96.2 42 94.7M37.6 98.6Q39 99.3 40.7 97.8','#acc3df',.2)
      +line('M47.9 75.2Q45.2 82.5 42.7 85.7M33.2 111L34.8 107.2','#d1dfed',.19)
      +plane('M87.3 70.8Q92.2 84.7 99.4 94.5Q101.7 97.4 105.5 93.7Q104.1 99 100.4 98.7Q94.8 94.6 90.6 84.5Z','#a3badd',.21)
      +plane('M96.6 93Q99 98.6 103.9 96.5Q108.2 94.4 113 87.8Q108.3 96.8 104 99.4Q99.5 102.6 96.6 93Z','#101b38',.67)
      +plane('M102 100.3Q107 99.2 112.4 91.8L117.5 84.6L118.6 85.2Q112.3 96.7 105.5 100.6Z','#8ca9d1',.22)
      +line('M97.5 95.4Q100.1 97.9 102.7 96.5M98.5 98Q101.2 100.1 104 97.9M102 101.3Q104 101.2 106 99.4','#adbfdf',.22)
      +plane('M116.6 79.5Q118.6 81 121.7 81.7L120.3 83.1Q117.7 82.5 116.6 79.5Z','#b7c1d7',.6)
      +plane('M27.8 116.6Q30 117.4 32.9 120L31.3 120.7Q29 119.8 27.8 116.6Z','#acb9d3',.55)
      +line('M28.7 116.2Q31.5 117 33.8 119.4M116.5 78.5Q118.5 81 122.1 81.7','#fff',.25);
  }else if(id==='claude'){
    s=plane('M49.9 65.8Q45.5 78.7 42.8 91.2Q41.1 96.6 40.9 99Q40.6 103.4 44 105.9Q39.3 104.5 39.6 99.3Q40.3 94.1 42.2 88L47.1 69.3Z','#b4a292',.44)
      +plane('M46.1 80.1Q44.8 88.1 42.9 95.2Q41.2 101 44.5 103.7L45.7 103.9Q43.4 100.6 44.5 96.4L48.2 82Z','#fffdf6',.93)
      +plane('M43.2 104Q47.3 107.4 51.5 102.3L54.3 97Q53.3 103.7 49.3 106.7Q45.4 109 42.5 106.5Z','#a59283',.25)
      +plane('M48.8 98.4Q51.4 96.7 53.1 93.4L55.7 95.4Q53 100.2 50.1 101.6Z','#d4c3ad',.58)
      +line('M40.5 98.4Q42.2 100.5 44.7 100M41 101.3Q43 103.1 45.7 102.2M44.3 106.6Q47.3 107.6 49.8 104.6','#9f8a7d',.2)
      +line('M42.8 99Q44.1 96.2 44.9 92.9M44 105.1Q47.3 106.4 49.1 103.8','#fff',.32)
      +plane('M85.2 65.9Q89.3 77.3 91.5 89.9L94.4 97.9Q97 100.5 99.8 113.4L101.7 121.8L102.4 122.8Q102.6 113.2 97.5 98.7Q94.4 93 92.7 84.9L88.3 69Z','#aa9788',.29)
      +plane('M85.4 70.7Q89.1 84 90.2 90.4Q91 94.9 94 97.7L95 100Q91.2 97.8 89.5 93.2Q87.6 83.7 84 73.9Z','#fffdf5',.88)
      +plane('M93.9 99.7Q97.1 107.1 97.6 111.8L100.2 121.8L98.9 123.3Q95 111.2 93.9 99.7Z','#c6b49e',.48)
      +line('M89.4 93.2Q91.3 95.7 94.2 95.9M90.8 96.2Q93.5 98.4 95.3 98.6M94.6 101.3Q96.4 102.2 97.1 104.1','#a28d7e',.21)
      +line('M93.6 98.1Q94.7 99.5 95.6 99.6M98.6 113.1L100.9 120.1','#fff',.3)
      +plane('M96.8 123.7Q99.2 123.9 103.1 125.2L101.2 127.3Q98.9 127 96.8 123.7Z','#cbb9a3',.5)
      +plane('M52.2 91Q53.3 92.9 57.8 93.6L55.8 95.1Q53.3 94.7 52.2 91Z','#c7b49e',.49)
      +line('M97.7 123.5Q100 124.8 103.1 125M52.3 90.6Q54.1 92.8 57.9 93.1','#fff',.26);
  }
  return component(`${id}-sleeve-curved-planes`,s);
}

function gptPose({pieces,base,t}){
  const m=material('gpt',t),s=m.skin;
  const arms=component('gpt-left-bent-shoulder-arm',
    p('M56 59.4Q51.8 58.8 50.2 64.6L40.2 87.9Q37.8 93.5 41.9 96.1Q45.1 98.3 48.1 94.4L56.5 80.2L52.1 76.5L44.1 89.8L56.7 66.3Z',s,rim,.46)
    +p('M51 65.3L41.9 88.6Q39.9 93.9 43.5 95.1Q41.9 92.7 43.9 88.3L53 65.2Z',ivory)
    +p('M55.8 65.7L46.1 88.4Q44.7 91.1 45.4 92.4L47 93.4L55.2 79.7L53.3 78.5L47.7 89.1L57 66.4Z',skinShadow)
    +line('M41.8 92.7Q43.6 94.1 45 92.6M51.7 79.1L49.8 82.4',crease,.23))
    +component('gpt-right-presenting-arm',
    p('M81.1 61.1Q85.1 59.7 88.5 65.9L99.3 82.9L113.7 72.4L117.2 77.2L101.5 92.3Q97.2 96.4 92.8 91L80.1 74.2Z',s,rim,.45)
    +p('M84.1 64Q86.4 64.6 88 68.3L98 84.5L96.8 87Q90.9 79.2 84.1 67.4Z',ivory)
    +p('M98.9 89.4L114.6 74.5L115.4 76.6L101 90.6Q97.4 94.1 94.5 90.2L92 85.3Q96 91.9 98.9 89.4Z',skinShadow)
    +line('M97 87.2Q98.1 89.2 100.2 87.6',crease,.25));

  const sleeves=m.defs+component('gpt-left-raised-pearl-sleeve',
    p('M51.6 71.8L56.9 74L49.3 87.9L55.6 73.3L60.2 75.4Q56.6 90.3 47.6 101.2L44.1 126.8L40.5 132.4Q40.4 113.4 37.3 96.7Q36.5 91.1 39.7 84.7Z',m.silk,t.ink,.42)
    +p('M38.8 96.1Q41.3 103.7 41.9 123.8L44 126L46.2 101Q42.2 103.8 38.8 96.1Z',t.light)
    +p('M43.1 92L55 75.5L58.1 77.9L47.7 95.2Q45.4 98 43.1 92Z',t.white,t.mid,.25)
    +pleat('M40 87Q36.7 93.6 40.8 99.6L42.2 111.5L43.1 103.6Q39.5 96.6 40 87Z','M40 96Q41 99.4 43.5 100.8M44 106L42.7 124',t,.24)
    +pleat('M54.9 77.3L42.7 92.3L44.1 95.1L57.3 79.2Z','M53.6 80L43.6 91.7',t,.17)
    +line('M39 96Q42 98.7 44.7 96.5M39.9 99Q42.1 101.4 45.3 99.8M43.5 111L41.3 129',t.mid,.24)
    +p('M55.4 72.6L60.4 74.6L58.8 80.2L53.8 77.4Z',m.silk,t.metal,.35)
    +line('M55.6 74L59.9 75.5M54.9 77L59 79.2',t.white,.3)
    +line('M52.3 72.4L56.4 74.3M52 74.4L55.6 76',t.metal,.32)
    +line('M54.8 75.4q1.1-1.3 2.2.1t2.1.1M55.2 77q1-.8 1.8.3t1.8.2',t.metal,.18)
    +line('M57.1 80.5L56.6 84.2',t.metal,.23)+p('M56.6 83.3L57.3 84.5L56.4 85.5L55.8 84.3Z',t.white,t.metal,.21)
    +p('M41.1 122.3L43.5 126.4L44.1 126L43.1 131.2L40.6 132.4Z',t.white,t.mid,.22)
    +line('M42.2 111.8q1-1.3 1.7-.1t1.4-.3M41.8 116.8q1.4-.9 1.9.4M41.6 121.4q.8-.5 1.2.6',t.metal,.19))
    +component('gpt-right-open-draped-sleeve',
    p('M86.4 70.8L91.2 76L97.7 85.1L112.1 74.1L116.8 78.9L103 94.1L107.6 116.2L105.2 130.4L100.1 124.2L94.1 96.7Q90.7 91.9 86.2 83Z',m.silk,t.ink,.42)
    +p('M99.2 94.7L103.9 88.7L101.8 103.4L105.5 125.8L104.5 124.2L100.5 113.8L97.7 97.6Z',t.light)
    +p('M103.8 92.7L112.8 78.2L114.6 79.5L104.1 94.1L106.8 113.4L106.1 121.6Z',t.white)
    +pleat('M91.2 78L97.8 86.3L96.9 91.1L94.8 88.7Z','M92.1 79.7L96.7 86.2',t,.23)
    +line('M96.1 92.8Q99.5 94 102.9 90.6M97.1 96.1L102 117M103 100.3L105.2 116.7',t.mid,.26)
    +p('M111 73.9L115.9 72.4L119.2 77.6L115.6 81.4Z',m.silk,t.metal,.34)
    +line('M113 74.9L117.3 78.4M114.7 73.7L118.1 77.8M87.2 72.3L91 76.4',t.metal,.29)
    +line('M114.2 75.4q1.4-.4 1.7 1.1m-.2-.4q1-.6 1.4.4M101.4 105.1q1.4-1.4 2.3.2m-1-.3q-.2-2.3 1-2.7M103.1 113.8q.7-1.2 1.6-.1',t.metal,.19)
    +p('M103.9 118.8L107 115.6L105.2 130.4L102.4 126.9Z',t.white,t.mid,.24)
    +line('M99.7 96.7L102.5 112.5M101.9 99.5L104.6 118.5M103.8 120.8L104.5 126.6',t.white,.28));

  const leftHand=component('gpt-left-fingers-pinching-a-lock',
    p('M59.8 61C57.9 67.4 60.8 70.1 60.8 75Q60.2 79.8 58.7 84.2C62.5 80.2 62.4 75.2 61.6 71.5Q60.2 67.3 62 62Z',t.light,'#b5a8c7',.2)
    +line('M60.8 63Q59.4 67.2 61.1 71.7L61.3 77.2',t.white,.27)
    +p('M55.8 75L59.2 76.3Q62 74.6 63.1 72.2L64.3 69Q64.9 67.7 64.2 67.2Q63.3 66.7 62.6 68L61.4 69.9L61.5 67.7Q61.5 66.5 60.8 66.3L58.8 65.9Q57.6 65.8 57.4 66.8L57 69.1L56 70.1Q54.8 72.1 55.8 75Z',s,rim,.35)
    +p('M56.9 74L58.6 74.9Q60.1 73.9 60.8 71.7L59.2 71.2L57.4 72Z',ivory)
    +p('M58.1 69.3L59.2 67.8Q60 67 60.8 67.8L61.5 69.4Q61.8 70.2 61.1 70.5Q60.5 70.8 60.1 70.1L59.7 69.5L59.1 70.1',s,rim,.26)
    +p('M57.7 70.4Q58.8 69.7 59.8 70.3L61.6 71.1Q62.4 71.6 61.8 72.2Q61.3 72.6 60.6 72.2L59.3 71.9L58.5 72.7',s,rim,.25)
    +line('M57.1 73Q58.5 73.8 59.2 73.2M58.3 66.6L60 66.8M63.7 67.8L63.3 68.9M60.9 71.4L61.5 71.7',crease,.17));
  const rightHand=component('gpt-right-palm-beneath-cloud',
    p('M114.2 73.9L117.1 78Q122 77.1 125.7 74.6L132.5 71.5Q133.8 71 133.4 70.2Q133 69.5 131.9 69.9L125.2 71.8L133.5 67.3Q134.6 66.5 134.1 65.7Q133.6 65.1 132.4 65.8L124.4 69.7L129.9 65.3Q131.1 64.4 130.4 63.7Q129.8 63.2 128.8 64L122.2 68.3L124.1 63.6Q124.5 62.3 123.5 62Q122.5 61.8 121.9 63.2L118.9 68.8Q116.9 70.6 114.2 73.9Z',s,rim,.4)
    +p('M116.2 74.2L117.4 76.2Q122 75.2 125.2 73L123.9 72Q120.1 74 116.2 74.2Z',ivory)
    +p('M120.1 70Q123.6 71.6 125.2 70.1L123.4 72.5Q120.6 73.6 118 73.1Z',skinShadow)
    +line('M120.2 69.6Q122.2 70.2 123.7 71.6M119.3 72Q121.6 72.5 122.8 73.5M128.8 65.2L127.5 66.4M132.1 66.6L130.5 67.4',crease,.18));
  const effect=move(pieces.effect,'translate(10 5)');
  return {poseName:'拈发托云',headAngle:-1,body:coreBody(base,m,arms),top:torso('gpt',pieces,m)+sleeves+sleeveFinish('gpt',t),hands:m.defs+leftHand+rightHand,prop:'',fingers:'',effect,
    metadata:{pose:'left hand pinches a chest-height hair lock; right arm presents the cloud',anchors:{leftElbow:[42,92],leftHand:[60,71],rightElbow:[98,89],rightPalm:[121,72],cloud:[121,53]}}};
}

function deepseekPose({pieces,base,t}){
  const m=material('deepseek',t),s=m.skin;
  const arms=component('deepseek-spread-upper-arms',
    p('M55.7 59Q51 59.6 48.4 67.5L38.5 91.3L29.5 115.7L35.1 120.1L46 95.2L59.1 70.4Z',s,rim,.45)
    +p('M81.8 61.2Q86 60.8 88.8 67.5L101 91L117.3 77.9L122.3 82.9L104.3 100Q99.3 103.8 95.2 97.9L80.7 74.8Z',s,rim,.45)
    +p('M51.1 65.3L41.1 91.7L32 115.3L33.4 116.7L43.1 92.3L53 66Z',ivory)
    +p('M85 65.6L98.9 91.5Q100.1 94.1 102.6 93L119.2 80.2L119.9 81.7L104 96.1Q100.5 99.4 97 95.4L82.9 68.1Z',skinShadow));
  const sleeves=m.defs+component('deepseek-left-skirt-lifting-sleeve',
    p('M53.3 64.6Q49.4 63.1 47.9 69.3L37.4 91L27.9 115L35.7 121.2L46.9 97.3L59.3 73.4Z',m.dark,t.ink,.45)
    +p('M47.6 73.8L39.6 93.1L31.2 115.6L33.2 117.2L43.2 95.6L52.1 74.3Z',t.mid,'none',0,'opacity=".4"')
    +p('M38.9 94.9L29.1 115.4L31 116.6L41.1 97.5L44.6 87.1Z',t.dark)
    +pleat('M43.2 88.3L38.5 93L36.2 101.7L40.1 97.3L43.4 96.3Z','M39.7 95.2L42.9 92.5',t,.35)
    +line('M39.1 91.8Q42 93.3 43.8 91.5M38 95.8Q40.8 97.3 42.1 95.4M33.1 108.2L30.9 114.9',t.light,.25)
    +p('M28 112.7L35.9 116.9L34.2 121.7L31.9 121.3L31.5 123L28.7 121.3L27 121.6L25.2 117.5Z',m.silk,t.mid,.3)
    +lace([[27.5,116.4,-45],[29.6,118,-45],[31.7,119,-45]],t,.9)
    +line('M31 111.5L36.5 114.6M32.1 109.6L37.2 112.5',t.metal,.3))
    +component('deepseek-right-supper-presenting-sleeve',
    p('M84 65.1Q87.3 65.8 89.7 72.1L101 91.6L116.1 77.4L122.2 82.5L105.6 101.3Q100.4 106.1 95.5 100.2L81.9 77.6Z',m.dark,t.ink,.45)
    +p('M87.3 72.9L99.7 95.1Q101.5 98.4 104.9 95.3L117.7 82.8L119.4 84L106.4 98.9Q100.5 104.3 96.8 97.9L84.2 76.2Z',t.dark)
    +p('M90.6 75.6L99.8 92.4L101.2 94.1L99 98L96.6 94L87.6 78.7Z',t.mid,'none',0,'opacity=".45"')
    +line('M98.3 97.2Q101 100.4 104.5 97.8M100.1 101Q102.7 102 105 99.6M107.1 93.6L117.7 82.5',t.light,.24)
    +p('M115.7 77.4L119.8 76.1L124 80.5L122.4 81.9L122.7 84L120.4 85L118 83.4L116.2 83.5L113.8 80.6Z',m.silk,t.mid,.3)
    +lace([[116,79.3,-40],[118,80.8,-40],[120,82.2,-40]],t,.95)
    +line('M113.8 82.6L119.5 87.4M112.2 84.1L118 88.9',t.metal,.29));
  const leftHand=component('deepseek-left-hand-pinching-skirt',
    p('M27.9 118.2L32.9 120.9Q35.4 119.5 37.2 120.7L39.5 123.1Q40.1 124 39.3 124.6Q38.5 125 37.9 124.2L36.1 122.7L35.1 123.4L37.1 126Q37.8 126.9 37 127.4Q36.4 127.7 35.7 127L33.7 125L35.2 127.7Q35.7 128.6 34.9 129Q34.2 129.3 33.6 128.4L31.7 125.8Q32.7 128.2 31.8 128.6Q30.8 129 30.1 127.1L28.1 123.6Z',s,rim,.38)
    +p('M29.3 119.9L31.7 121.5Q33.6 120.9 34.9 121.4L33.2 123.4L30.1 122.7Z',ivory)
    +line('M31.6 123.9L33.6 126.2M33.7 123.4L35.5 125.4M35.8 121.9L37.6 123.6',crease,.18));
  const skirtFold=component('deepseek-lifted-skirt-panel',
    p('M33.4 124.1Q42.3 128.6 54.6 121.5L57.1 146.3Q48.3 176.1 32.5 194.3L24.1 193Q31.1 160.2 33.4 124.1Z',m.dark,t.ink,.42)
    +p('M34.7 127Q34.1 153.7 28.1 186.8L31.1 191Q40.4 166.8 42.4 134L45 128Z',t.mid,'none',0,'opacity=".38"')
    +p('M34.7 126.5Q38.6 133 37.6 149L35.3 166.5Q40.5 144.6 41.7 129.5Z',t.ink,'none',0,'opacity=".4"')
    +line('M34.4 129.3Q33.1 158.5 27.1 187.3M37.4 130Q38.4 140.9 36.4 152M43.6 131.4L39.6 155.4',t.light,.25)
    +line('M27.1 188.3L30.9 192.4Q44.6 173.5 51.5 148.5',t.metal,.35)
    +line('M32.8 164.6Q36.8 160.7 40 163.7M35.5 164.3Q32.6 160.1 35.4 157.4M32.1 175.6Q35.8 172.1 38.7 173.9',t.metal,.22));
  // Move both the porcelain bowl and its authored supporting hand together.
  const rightHand=move(clip(pieces.hands,`${m.key}-support-palm-clip`,'M84 62H105V81H84Z'),'translate(24 10)');
  return {poseName:'提裙献饭',headAngle:1.5,body:coreBody(base,m,arms),top:torso('deepseek',pieces,m)+sleeves+sleeveFinish('deepseek',t),bottom:pieces.bottom+m.defs+skirtFold,
    hands:m.defs+leftHand+rightHand,prop:move(pieces.prop,'translate(24 10)'),fingers:move(pieces.fingers,'translate(24 10)'),effect:move(pieces.effect,'translate(24 10)'),
    metadata:{pose:'outward left arm lifts skirt; outward bent right arm offers rice',anchors:{leftElbow:[39,94],leftHand:[33,124],rightElbow:[101,98],rightWrist:[120,84],bowl:[117,69]}}};
}

function claudePose({pieces,base,t}){
  const m=material('claude',t),s=m.skin;
  const arms=component('claude-contrasting-book-and-skirt-arms',
    p('M55 59.4Q51.4 59.4 49 66.4L40.3 96.7Q38.6 102.7 42.3 105.3Q46 107.2 49.4 102.4L55.9 91.6L51.7 87.4L44.3 98.2L58.6 68Z',s,rim,.44)
    +p('M81.5 61.6Q85.9 60.5 88.1 67.5L94.1 94.9L102.8 123.5L97.5 126.7L86.7 97.6L80.2 74.2Z',s,rim,.44)
    +p('M51.4 66.9L42.5 97.9Q41.6 100.6 43.2 102.7Q41.3 101.4 42.1 98.2L50.3 67.5Z',ivory)
    +p('M84.2 66.3L91.6 96.6L100.1 123.8L98.9 124.7L89.7 97.1L82.7 68.6Z',skinShadow));
  const sleeves=m.defs+component('claude-left-bent-book-sleeve',
    p('M54.8 60.2Q50.3 58.2 48.3 66.7L38.8 95.6Q35.8 103.6 42.2 108.6Q48.1 112.4 52.7 105.2L58 94L51.8 88.7L45.6 97.1L59.5 71.4Z',m.silk,t.ink,.44)
    +p('M49.7 67.3L41 97.1Q38.7 102.9 43.8 106.5Q41.9 103.1 43.8 98.5L53.4 70.5Z',t.white)
    +pleat('M40.7 96.9Q38.9 102.5 42.1 105.7Q47.7 109.5 51.5 103.8L52.8 99.3Q48.7 104.6 45.9 103.8Q41.1 102.2 43.3 97.8Z','M41.6 102.8Q44.7 105.4 47.3 103.9',t,.18)
    +p('M48.4 96.4L52.6 90.2L56.9 94.2L52.9 101.3Z',t.light)
    +line('M41.2 99.1Q44.1 101.8 46.3 100.5M43.6 108Q46.8 109 49.7 106.2M46.2 85.1L49.9 72.4',t.mid,.25)
    +p('M51 89L55.8 88L60 92.4L58.5 94.1L58.7 96L56 97.2L54 95.8L52.1 96.5L48.6 92.5Z',m.silk,t.mid,.3)
    +lace([[50.7,91,-37],[52.6,92.6,-37],[54.7,94,-37],[56.5,94.8,-37]],t,.9)
    +line('M50.6 95.8L55.5 100.7M49.5 97.7L54.1 102',t.metal,.28))
    +component('claude-right-long-skirt-sleeve',
    p('M82.2 62.1Q87.3 61.1 89.4 70.1L96.2 95.9L105 123.3L97 128.9L85.2 99.2L79.6 76.3Z',m.silk,t.ink,.44)
    +p('M84 68.1L92.5 97.3L101.4 124.8L103.1 122.8L94.5 95.1L87.8 71.9Z',t.white)
    +pleat('M87.3 86.5L89.3 98.4L97.9 123.9L99.5 125.9L100.1 123.5L91.8 98L89.4 88.5Z','M90.8 99.7L98 121.5',t,.19)
    +line('M89.4 92.4Q91.1 95.5 94 96.2M90 96Q92 98.5 95.1 99M95.2 110.1L98.7 121.4',t.mid,.26)
    +p('M96.4 120.4L103.5 118.9L105.1 124.4L103.1 126L103.2 128L100.8 129.1L98.9 127.9L96.9 128.8L94.8 124.3Z',m.silk,t.mid,.3)
    +lace([[97.1,123.4,-19],[99.3,124.4,-19],[101.7,125,-19]],t,.85)
    +line('M96.9 119.7L103 118M96.2 117.8L102.4 116',t.metal,.29))
    +component('claude-shoulder-cape-on-new-arms',
    p('M64 56Q57.1 56.3 50.9 61.6L47.2 73.9Q56.6 77.4 65.4 69.2L70.8 62L76.7 56.6Q83.3 60.4 87.1 66.8L90.1 76.5Q81.7 76.6 75.3 68.8L72.8 63.5L68.6 61Z',m.silk,t.ink,.37)
    +p('M51 63.5L48.5 72.8Q57 74.9 64.9 66.7L62.8 62.7Q57.4 65.9 51 63.5Z',t.white)
    +line('M48.7 72.3Q58.5 75.5 67.9 62.7M76.5 63Q81.6 72.7 88.8 74.8',t.metal,.37)
    +line('M53.9 69.1Q57.3 66.5 59.7 67.8M57.1 67.4Q55.3 64.8 57.6 63.1M81.8 68.7Q84 68.5 85.8 71.1',t.mid,.22));

  const bookPalm=component('claude-left-palm-behind-raised-book',
    p('M51 90.2L55.2 93.5Q58 90 58.5 85.9L58.7 82.3Q58.7 80.8 57.6 81Q56.8 81.2 56.5 82.5L55.7 86L53.9 85.1L52.7 81.6Q52.2 80.2 51.4 80.6Q50.7 81.1 51.2 82.6L52 86.8Z',s,rim,.36)
    +p('M52.1 89.7L54.9 91.4Q56.9 88.7 56.9 85.6L55.3 87.2L53.7 86.7Z',ivory)
    +line('M54.4 88.8L55.8 86.7',crease,.2));
  const fingers=component('claude-fingers-around-book-edge',
    p('M56.5 81Q57.6 80.4 58 81.4Q58.4 82.1 57.3 83L54.1 85.7Q53.4 86.3 52.9 85.7Q52.4 85.1 53.3 84.3Z',s,rim,.3)
    +p('M57.3 84Q58.5 83.4 58.9 84.4Q59.1 85.1 58.3 85.7L55.1 88Q54.2 88.6 53.8 87.9Q53.5 87.2 54.3 86.7Z',s,rim,.3)
    +p('M57.8 87Q59 86.4 59.1 87.3Q59.2 88 58.4 88.4L55.6 90.2Q54.7 90.7 54.4 90Q54.1 89.3 55 88.9Z',s,rim,.28)
    +p('M57.7 89.6Q58.7 89.2 58.6 90Q58.4 90.7 57.6 91L55.7 92Q54.9 92.4 54.8 91.8Q54.7 91.2 55.4 90.9Z',s,rim,.27)
    +line('M54 85L55 84.3M54.8 87.3L55.8 86.6M55.4 89.5L56.3 89',ivory,.2));
  const skirtHand=component('claude-right-hand-on-skirt',
    p('M97.2 125.1L101.9 123.3L104.8 128.4Q106.2 131.2 104.8 133.2L102.8 135.8Q102 136.8 101.3 136.2Q100.7 135.6 101.5 134.7L102.6 133.1L100.3 135.1Q99.4 136 98.7 135.3Q98.2 134.7 99 133.9L100.8 131.9L98.5 133.5Q97.5 134.1 97 133.3Q96.7 132.7 97.5 132L99.8 130.2L98.1 128.6Z',s,rim,.36)
    +p('M98.6 125.3L100.9 124.7L103 129Q103.6 130.9 102.7 132L101.9 132.8L101.4 129.3Z',ivory)
    +line('M99.8 128.8Q101.7 129.1 102.1 130.7M99 132.5L100.2 131.5',crease,.18));
  const lifted=component('claude-right-gathered-skirt-edge',
    p('M87.6 123.8C92.8 130.8 96.8 133.8 101.1 132.7Q98.9 140.6 96.4 147.4L94.3 157.7Q90.5 145.5 87.6 123.8Z',m.silk)
    +p('M100 134Q96.1 136.2 92 138.9L93.5 147.8Q94 141.8 100 134Z',t.light)
    +p('M98.7 135.5Q95.1 141.2 95.7 148L94.4 153.6Q92.2 144.7 95.1 139.1Z',t.mid,'none',0,'opacity=".36"')
    +line('M101 133.1Q98.8 140.6 96.4 147.4L94.3 157.7',t.ink,.25)
    +line('M99.7 135.3Q94.4 138.9 92.4 143.5M98 138.1Q95.5 144.2 95.8 147.4M90.9 131.9Q94 135.5 96.2 135.6',t.mid,.22)
    +line('M99.4 138.3Q97.1 142.5 96.2 147.4M93.7 135.1L95.6 137.2',t.white,.32)
    +line('M96.1 142.4q-1.4-1.7-2.7-.7m1 .4q-1.5.1-1.8 1.1M95 147.4q-1.5-1.4-2.1-.3',t.metal,.18));
  return {poseName:'举书拈裙',headAngle:-1.5,body:coreBody(base,m,arms),top:torso('claude',pieces,m)+sleeves+sleeveFinish('claude',t),bottom:pieces.bottom+m.defs+lifted,
    hands:m.defs+bookPalm+skirtHand,prop:move(pieces.prop,'translate(-4 -41)'),fingers:m.defs+fingers,
    metadata:{pose:'left arm raises closed book against chest; right hand gathers skirt',anchors:{leftElbow:[42,103],leftGrip:[56,86],book:[47,83],rightElbow:[91,97],rightHand:[101,130]}}};
}

export function pose(id,context){
  if(id==='gpt')return gptPose(context);
  if(id==='deepseek')return deepseekPose(context);
  if(id==='claude')return claudePose(context);
  return null;
}
