// Gold and azure pose family. Shoulders, elbows, wrists and cloth are authored
// anew; faces keep the native fashion scale. Reference silhouettes are the
// zipzippipe Grok / Qwen standing illustrations, never bitmap traces.
// Material/gesture references: SWF 1023350-421 (extended hand and draped hem),
// 1023351-421 (carrying hand), 1001072-442 (narrow folded silk planes), and
// 1017839-421 (gravity-directed skirt folds).
const path=(d,fill,stroke='#343044',w=.48,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const line=(d,c,w=.3,extra='')=>path(d,'none',c,w,extra);
const group=(name,inner,transform='')=>`<g data-component="${name}"${transform?` transform="${transform}"`:''}>${inner}</g>`;
const circle=(x,y,r,fill,stroke,w=.25)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const shade=(d,c,o=.3)=>path(d,c,'none',0,`opacity="${o}"`);
const clip=(id,d,inner)=>`<defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse">${path(d,'#fff','none',0)}</clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
function unique(inner,prefix) {
  for(const id of [...new Set([...inner.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))]) {
    inner=inner.replaceAll(`id="${id}"`,`id="${prefix}-${id}"`).replaceAll(`url(#${id})`,`url(#${prefix}-${id})`).replaceAll(`href="#${id}"`,`href="#${prefix}-${id}"`);
  }
  return inner;
}
function materials(id,t) {
  const key=`pose-${id}`;
  return {skin:`url(#${key}-skin)`,dark:`url(#${key}-silk)`,light:`url(#${key}-lining)`,gold:`url(#${key}-gold)`,
    defs:`<defs><linearGradient id="${key}-skin" x1="0" y1=".1" x2="1" y2=".7"><stop stop-color="#ffc3a0"/><stop offset=".3" stop-color="#ffe7ca"/><stop offset=".7" stop-color="#ffedd7"/><stop offset="1" stop-color="#ffc5a3"/></linearGradient><linearGradient id="${key}-silk" x1="0" y1=".1" x2="1" y2=".65"><stop stop-color="${t.ink}"/><stop offset=".28" stop-color="${t.dark}"/><stop offset=".47" stop-color="${t.mid}"/><stop offset=".61" stop-color="${t.dark}"/><stop offset=".84" stop-color="${t.mid}"/><stop offset="1" stop-color="${t.dark}"/></linearGradient><linearGradient id="${key}-lining" x1="0" x2="1" y2=".5"><stop stop-color="${t.light}"/><stop offset=".4" stop-color="${t.white}"/><stop offset=".67" stop-color="${t.white}"/><stop offset="1" stop-color="${t.light}"/></linearGradient><linearGradient id="${key}-gold" x1="0" x2="1" y2=".3"><stop stop-color="#6f503c"/><stop offset=".28" stop-color="${t.metal}"/><stop offset=".48" stop-color="#f6dfb2"/><stop offset=".7" stop-color="${t.metal}"/><stop offset="1" stop-color="#856048"/></linearGradient></defs>`};
}
function bodyWithoutArms(id,base) {
  return clip(`${id}-pose-legs-cut`,'M0 0H140V198H0Z',base['406'])+base['436'];
}
function chain(points,c) {
  return points.map(([x,y,a=0])=>`<ellipse cx="${x}" cy="${y}" rx=".65" ry=".4" fill="none" stroke="${c}" stroke-width=".23" transform="rotate(${a} ${x} ${y})"/>`).join('');
}
function cuffLace(d,t) {
  return path(d,t.white,t.ink,.32);
}
function grok(context) {
  const {pieces,base,t}=context,m=materials('grok',t),skinRim='#f2a080',crease='#d58f75';
  const central=clip('grok-new-bodice','M51 48H87V64L82 70L83 84L82 99H56L59 78L58 67L51 64Z',pieces.top);
  const bareShoulders=group('grok-exposed-shoulders',
    path('M57 57Q51 58 49 66L46 76L51 80L56 72L61 61Z',m.skin,skinRim,.42)+
    path('M80 59Q85 59 87 65L92 77L87 82L81 72L77 62Z',m.skin,skinRim,.42)+
    shade('M50 64Q49 70 47.5 75L49.1 76.8L52 66Z','#fff1db',.6)+
    shade('M84 63L88.7 75.4L87.8 77.7L83 65Z','#fff1db',.5));
  const leftSleeve=group('grok-bent-axe-arm-sleeve',
    path('M53 67Q49 70 49 80L48 94Q49 101 55 100L60 89L60 73Z',m.dark,t.ink,.5)+
    path('M51 97Q42 98 31 97L28 88L35 86Q44 89 54 89L58 94Q57 98 51 97Z',m.dark,t.ink,.5)+
    path('M29.7 87.1L36.7 88.2L36 100.3L28.3 98.7L27.4 90.3Z',m.dark,t.ink,.5)+
    cuffLace('M30.9 89L33.3 90L32.7 92L34 93.6L32.6 95.1L33.4 97.4L31.6 98.5L29.8 97L30.2 94.4L28.9 92.9Z',t)+
    shade('M50.7 74Q49.3 85 51.5 91L54 94.4L55.5 91.8L53.1 85L53.4 75Z',t.light,.19)+
    shade('M36.5 90.1Q43 94.2 53.8 92.3L52.5 95.7L42 95.9L36.7 94.2Z','#10101b',.42)+
    line('M51.1 78L51.3 87Q52.4 91.7 54 93.5M37.2 88.8L46.7 91.8M30 89.1L35.5 90L34.9 98.3',t.metal,.34)+
    line('M48.7 92.3L52.4 93.9M40 92.5L45.5 94.1',t.light,.3)+
    line('M31 91.4q1.1-.8 2 .6m-1.9 1.7q1.2-1 2 .7m-2.1 1.4q1-1 2 .5',t.metal,.25));
  const rightSleeve=group('grok-extended-skirt-arm-sleeve',
    path('M85 67Q90 68 92 79L98 92Q104 95 113 100L111 108Q102 105 94 99L87 89L79 73Z',m.dark,t.ink,.5)+
    path('M108 98L116 101L114 110L106 107Z',m.dark,t.ink,.48)+
    cuffLace('M112 101L114.2 101.5L114.1 103.2L115.7 104.7L114.3 105.7L114 107.7L112.3 106.7L110.6 107.7L109.9 105.7L108.3 104.8L109.6 103.2Z',t)+
    shade('M86 73Q88 85 95.3 95L109.8 103.2L111 101.8L98 93Q91 82 89 75Z',t.light,.18)+
    shade('M88 84L89 94Q97 101.4 108 105.4L109 103.6Q98 98.7 92 91Z','#11101a',.4)+
    line('M87 78L92 91Q99 98 111 102M107 101L114 103M107 104L113 106',t.metal,.36)+
    line('M93.3 93L97 94M95 96L99 98M110 102l2 .8',t.light,.28));
  const sleeveFinish=group('grok-curved-leather-facets',
    // Short specular edges turn around the arm; the broad face stays matte.
    shade('M51.2 69.7Q48.7 77.9 49.8 85.8Q50.4 90.3 53.8 93.4L54.9 92.1Q51.9 88.8 52 83.8L53.3 72.1Z','#b8a0ac',.16)+
    shade('M55.6 75.3Q55.4 83.6 57.3 88.8L55.2 95.2Q52.9 91.1 53.5 87.3L54.3 83.8Z','#0a0b14',.52)+
    shade('M48.2 89.6Q51.8 92.3 54.1 91.4Q52.1 94.7 47.5 93.9L41.4 91.9Q45.5 92.5 48.2 89.6Z','#e3c2cf',.13)+
    shade('M36.7 90.4Q41.9 93.3 48 94.2L50.1 95.7Q41.8 95.1 36.6 92Z','#a58c9b',.18)+
    shade('M36.4 94.4Q43.9 97.8 50.8 96.4L48.1 97.4Q41.7 97.9 36.1 95.8Z','#080912',.55)+
    line('M50.8 76.9Q50.1 86.5 52.9 90.6M48.5 91.2Q51 93.1 53.2 92.6M45 93.6Q48.2 95 50.7 94.6','#dec2cf',.21)+
    line('M49.4 88.4Q50.6 89.7 51.8 89.6M50.4 91.1Q51.8 92.5 53 91.8', '#191624',.27)+
    shade('M86.4 70.5Q86.9 79.5 93.6 90.5Q95.9 94.5 100.6 96.4L106.7 100.1L107.9 101.3Q99 98.3 94.6 94.7Q88 86.6 84.8 74Z','#bfa2ad',.15)+
    shade('M89.7 82.3Q91.1 90.6 95.5 94.9L100.4 97.5Q95.1 97.7 92.8 94.3L89.3 89.8Z','#0b0b14',.62)+
    shade('M97.1 96.6Q104.4 101.2 111.7 102.8L111.2 104.5Q104 103.2 98.8 99.6Z','#c3a2b0',.16)+
    line('M89.6 79.1Q91.3 87.3 94.3 91.1M93.4 93.6Q95.7 93.9 97.2 95.4M95 95.3Q97.2 96 98.9 97.5','#d8bdc8',.2)+
    shade('M29.7 89.2Q31.6 90.5 35.9 91.3L35.5 93Q31.9 92.4 29 90.7Z','#c1a287',.17)+
    shade('M28.7 96.9Q31.3 98 35.2 98.7L35 99.5L28.7 98.1Z','#080914',.6)+
    shade('M108.9 99.7Q111.3 100.7 114.8 102.9L114.4 104.1Q111.5 102.2 108.1 101Z','#c6ab9b',.18)+
    line('M29.7 88.4Q32.6 89.9 35.8 90.1M108.3 100.4Q111.8 102 114.2 103.5','#f5d6ad',.18)+
    line('M30.1 98Q32.4 99.1 35 99.1M108.1 106.1L113.5 108.3','#755a50',.25));
  const leftPalm=group('grok-left-axe-palm',
    path('M36.4 87.7L39 91.5L35.7 95.4Q32.6 97.6 29.7 94.8L29.8 87.5Q31.4 85.8 33.5 86.7Z',m.skin,skinRim,.45)+
    shade('M36 89L35 92.7L32.6 94.7L31.1 94Q33.2 91.8 33.1 88.3Z','#fff2dc',.68)+
    line('M35.7 89.3Q34.9 91.4 33.4 91.8M34.7 93.2L33.2 94.3',crease,.22));
  const rightPalm=group('grok-right-skirt-pinch-palm',
    path('M103 106.7L107.4 109L110 108.6Q111.8 108.3 112.4 110.4L115.4 115.5Q115.9 116.4 115.2 116.7Q114.7 116.9 114.1 116L111.5 112.8L113.7 117Q114.2 118 113.5 118.2Q112.9 118.4 112.4 117.5L110.1 114L111.6 117.6Q111.9 118.4 111.2 118.7Q110.7 118.8 110.2 117.9L108.3 114.9L107 113.8L104.4 112.4L101.6 109.9Z',m.skin,skinRim,.42)+
    shade('M104.7 108.8L108.4 110.3L110.5 110.1L113.8 114.9L112 113.5L109.6 111.4L107.7 112Z','#fff1db',.65)+
    line('M108.7 111.7L110.9 114.5M110.4 111.2L113 114.8',crease,.2));
  const fingers=group('grok-axe-wrapped-fingers',
    [88.2,90.2,92.2,94.1].map((y,i)=>path(`M33.3 ${y}Q33.8 ${y-.7} 32.5 ${y-.85}L29.5 ${y-.7}Q28.6 ${y-.4} 28.8 ${y+.3}Q29 ${y+.8} 30 ${y+.7}L32.5 ${y+.5}Z`,m.skin,skinRim,.31)+line(`M29.4 ${y-.2}L30.4 ${y-.3}`,'#fff5e1',.24)).join('')+
    path('M35.1 88.3Q32.9 86.4 31.7 87.1Q31 87.6 31.9 88.4L34.3 90.2Z',m.skin,skinRim,.33)+
    line('M32.4 87.8L33.5 88.5',crease,.18));
  // The old axe is inverse-positioned, not resampled: the original crescent
  // facets, open X frame, engraved collars and leather wrapping remain intact.
  const axe=group('grok-upright-standard-axe',pieces.prop,'translate(28 44) scale(.87 1.12) rotate(15) translate(-46 -75)');
  const leftSkirt=clip('grok-weighted-left-skirt','M0 91H83L78 113L76 128L66 151L58 176L49 207H0Z',pieces.bottom);
  const raisedSkirt=group('grok-lifted-right-skirt',
    path('M78 97Q94 112 114 109Q118 109 119 116C113 132 111 149 117 168L125 190Q114 198 101 192L90 172L82 147Q80 133 83 122Z',m.dark,t.ink,.5)+
    path('M87 138Q92 160 104 190L99 192L88 173L82 147Z','#6b233e',t.ink,.35)+
    path('M75 102Q87 119 116 109Q114 123 99 132L82 143Q76 131 75 102Z',m.dark,t.ink,.45)+
    shade('M81 108Q88 126 103 120L111 115Q105 128 94 128L83 137L81 128Z','#0f1019',.46)+
    shade('M83 112Q91 123 107 118Q94 127 85 122Z',t.light,.18)+
    shade('M113 125Q108 150 119 187L116 187Q106 160 110 135Z',t.light,.17)+
    line('M76.5 105Q88 123 114.7 111.7M83 140Q94 132 101 130Q109 125 116 115M102 189Q114 195 123 189',t.metal,.52)+
    line('M84 139Q89 153 94 161M112 137Q111 151 116 166M117 172L122 187',t.mid,.32)+
    line('M105 181q1-5 4-3m-2 1q-2-3-3-1m5 5q1-4 4-3M88 133q2-4 5-2m-3 0q-1-3 2-4',t.metal,.3)+
    chain([[79,109,30],[81,111,30],[83,113,25],[85,114.5,20],[87,115.7,15],[89,116.5,10],[91,117,5],[93,117.2,0],[95,117.1,-5],[97,116.7,-10],[99,116.2,-15],[101,115.5,-20],[103,114.5,-25],[105,113.7,-25],[107,112.7,-25],[109,111.5,-25],[111,110.5,-25],[113,109.7,-20]],t.metal));
  const skirtFinish=group('grok-skirt-gathered-tension-planes',
    shade('M112.5 112.5C105.7 119.6 96.2 123.1 88.5 127.1Q83.6 129.8 82.5 135.9L85 138.3Q87.6 132.5 95.6 129.2Q108.3 124 112.5 112.5Z','#10101b',.53)+
    shade('M111.1 113.2Q98.5 123.1 89.5 122.9Q84.9 123.2 81.9 120.5L82.5 124Q89 127.6 97.9 122.5Q106.2 118.3 111.1 113.2Z','#b996a9',.14)+
    shade('M108.1 118Q100.7 126.7 91.3 130.4Q87.6 132.3 85.7 136.5L86.8 138.1Q90 133.7 95.7 132Q103.6 128.2 108.1 118Z',t.light,.12)+
    shade('M112.8 119.1C107.3 138.2 105.4 157.2 116.6 186.9L119.9 189.1C110.1 162.5 108.8 140.3 115.4 123Z','#0a0b14',.5)+
    shade('M112 128.9Q107.3 155.8 117 184.7L119.1 188.9L120.8 189.1Q109.1 160.1 113.2 139.5Z','#b99dad',.14)+
    shade('M91.4 139Q92.4 158.3 105.4 188.7L108.1 191.1Q97.9 164.7 94.6 149.2Z',t.light,.11)+
    shade('M85.7 143.5Q89 164.3 99.5 188.6L98.8 191.1L91.7 173.1Q86.9 160.4 85.7 143.5Z','#090a13',.56)+
    shade('M88.1 149.4Q92.5 164.6 99.7 181.7L103 189.2L100.7 188.8Q93.5 174.8 88.1 149.4Z','#a64864',.3)+
    shade('M89.3 156.8Q94.3 168.7 96.3 176.4L94.8 174.3Q90.8 164.6 89.3 156.8Z','#e38699',.14)+
    line('M112.1 115.5Q104.2 123.6 94.7 126.2M108.9 121.3Q104.7 126.1 100.7 128M86.5 131.7Q84.8 133.6 84.7 136.1',t.mid,.23)+
    line('M114.3 128.9Q110.1 146.7 114.2 166.2M117.6 177.8L121.2 187.7M94.4 153.9Q96.2 166.9 101.4 178.5', '#ceb1bf',.18)+
    line('M103.4 190.7Q113.8 195.6 122.5 190M84.4 140.6Q90.8 135.7 96.1 133.6', '#f1d4a6',.22));
  let stocking=base['406'].replace(/#[\da-f]{6}/gi,hex=>{
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const y=(rgb[0]*.21+rgb[1]*.72+rgb[2]*.07)/255;
    return y>.94?'#9a7a88':y>.85?'#765e70':y>.7?'#63495e':'#382a3d';
  });
  stocking=clip('grok-right-dark-stocking','M71 131H92V198H71Z',unique(stocking,'grok-new-stocking'));
  return {
    body:m.defs+bodyWithoutArms('grok',base)+stocking+bareShoulders,
    top:m.defs+central+leftSleeve+rightSleeve+sleeveFinish,
    bottom:m.defs+leftSkirt+raisedSkirt+skirtFinish,
    shoes:pieces.shoes,
    hands:m.defs+group('grok-aligned-left-palm',leftPalm,'translate(-4 2)')+group('grok-aligned-right-palm',rightPalm,'translate(109 103) scale(.7 1) translate(-103 -106.7)'),
    prop:axe,
    fingers:m.defs+group('grok-aligned-axe-fingers',fingers,'translate(-4 2)'),
    poseName:'举斧提裙',
  };
}

function qwen(context) {
  const {pieces,base,t}=context,m=materials('qwen',t),skinRim='#f2a080';
  const glove='#f7f2fb',gloveShadow='#ccc7df',gloveInk='#7d7898';
  const central=group('qwen-turning-qipao-bodice',clip('qwen-qipao-region','M57 48H84L82 68L83 82L81 99H56L59 79L57 65Z',pieces.top),'rotate(1.6 70 80)');
  const shoulder=group('qwen-bare-shoulder-skin',
    path('M55.5 58Q51 59.4 50.2 64.5L47.2 77.5L51.5 80L57 70L60 60Z',m.skin,skinRim,.4)+
    path('M81 59Q86.8 60.6 88.8 67.2L92.4 79.3L86.8 81.4L81.4 70.7L78.5 61Z',m.skin,skinRim,.4)+
    shade('M84 63L87.7 75.9L86.4 78.5L82.4 65Z','#fff2dd',.7));
  const leftSleeve=group('qwen-left-raised-fan-sleeve',
    path('M54 64Q49 67 49 78L45 90Q46 98 52 99L57 91L59 75Z',m.dark,t.ink,.5)+
    path('M49 96Q44 91 37 80L33.7 75.2L41.7 71.3L48.5 82.7L57 91Q57 97 49 96Z',m.dark,t.ink,.5)+
    path('M39.7 80.4Q36 93 38 111L32 134Q42.6 142.7 55 134L52 109L54.1 96L48.9 89.2Z',m.dark,t.ink,.5)+
    path('M33.7 75.2L41.7 71.3L44.4 77L37.8 81.7Z',m.light,t.metal,.4)+
    path('M35.7 75.6L40.8 73L42.6 76.5L38.3 79.3Z',gloveShadow,t.mid,.26)+
    shade('M42.1 87Q38.7 103 43 113L39.2 132.5L43.5 136Q48.1 119 45.2 106L45.5 92Z',t.light,.19)+
    shade('M38.4 96Q41.4 114 34.7 132.7L37.6 135L42 113.7L40.5 101Z','#252845',.43)+
    shade('M42.8 79.3L48.7 89.8Q50.4 93.1 53.4 93.6L52 95Q48 94.7 46.5 91.1Z',t.light,.23)+
    line('M38.3 83Q35.6 107.6 34.3 133.3Q43.9 139.9 53.2 133M40 85Q38 102 41 113L37.7 132.6',t.metal,.5)+
    line('M44.8 98.4Q48.2 114.6 44.3 130.9M50 100.3L50.2 126.1M43.5 80.5L48.1 88.8',t.mid,.32)+
    line('M39.5 124q2-4 5-2 2 2-1 3h-4q-3 1-1 3m5-12q2-4 5-2 2 2-1 3M38 135l2 1 2-5 2 1-1 4 2 1 2-4',t.metal,.3));
  const rightSleeve=group('qwen-right-extended-bag-sleeve',
    path('M85 66Q90 69 92 81L97 95L104 115L98 120L90 100L84 87L80 75Z',m.dark,t.ink,.5)+
    path('M88 82Q91 96 102 113L106 122Q105 135 112 147Q101 155 89 149L87 119Q82.3 101 82.2 85Z',m.dark,t.ink,.5)+
    path('M99 110L106 115L103 122L97 117Z',m.light,t.metal,.4)+
    path('M99.8 111.8L104.4 115.2L102.6 119.7L98.7 116.4Z',gloveShadow,t.mid,.28)+
    shade('M87.4 88.2Q89.8 108.4 95.7 118.8L100.4 144.4L104.6 147.6L99.8 118.4L91.2 98Z',t.light,.19)+
    shade('M89.3 109.4L90.6 142.8L93.8 148.2L94.5 132.4L92.3 118.6Z','#22233f',.36)+
    line('M106.3 124.7Q106.4 137.7 110.1 146Q100.4 153.4 90.3 147.1M104.5 126.2Q104.2 140.1 107.5 145.8',t.metal,.52)+
    line('M94.5 118.7L100.3 139.7M93 131.5L95 144.7M91.4 95.5L96.6 109.3',t.mid,.32)+
    line('M98 135q3-4 5-1 1 2-2 2m-2 2q-3 0-2-3m5 9q2-3 5-1',t.metal,.3));
  const sleeveFinish=group('qwen-satin-sleeves-tension-and-return',
    // Round, unequally spaced folds leave broad quiet satin between them.
    shade('M50.7 68.2Q48.4 76.7 50.1 86.5Q51.1 91.2 53.9 93L54.8 92Q52.3 88.2 52.5 82.5L53.5 71.4Z','#b7c5e4',.22)+
    shade('M43.2 77.7Q45.5 84.5 50.3 89.1Q52.5 91.8 54.5 91.5Q52.7 94.3 49.9 92.1Q45.4 88.6 43.2 77.7Z','#151a39',.58)+
    shade('M39.9 86.9C37.8 100.1 38.6 114.2 34.9 130.8L36.7 134.7Q42 116.6 41.4 105.6Z','#1c2342',.6)+
    shade('M42.7 88.8Q40.5 100.3 43.8 111.7Q45.7 120.8 41.9 133.9L43.6 135.3Q48 119.6 46.4 111.3Q43.3 101.1 44.3 91.9Z','#c0ccec',.22)+
    shade('M42.4 95.8Q42 105.8 44.6 114.2Q46 122.4 43.2 130.7Q47.3 121.2 46.1 113.7Q43.7 106.5 43.7 98Z','#f1f3ff',.17)+
    shade('M49.5 98.7Q48.5 110.6 51.9 130.2L53.4 132.9Q52.9 117.4 52 111.2Z','#10182f',.47)+
    shade('M48.7 107.3Q49.1 123 51.2 133.2L49.9 134.5Q47.2 124.5 48.7 107.3Z','#c3cbe6',.18)+
    line('M39.4 96.5Q40.5 100.1 42 100.6M40.8 99.7Q42 103 43.6 103.5M49 87.3Q51.1 88.3 52.2 89.9',t.light,.2)+
    line('M43.5 100.8Q43.4 108.1 45.5 114.9Q46.8 122.7 44.5 130.4M38.5 111.9L36.4 130.9', '#e2e8fa',.2)+
    shade('M87.6 84.8Q87.3 93.2 91.8 103.1L98.8 118.2L100.8 128.2L101.4 139.3Q104.8 128.9 101.5 118Q95.5 106.2 91.3 91.1Z','#becaea',.2)+
    shade('M87.6 101.8Q87.4 111.3 90.7 119.2L90.8 139.7L92.9 145.2Q94.9 133.7 92.6 119.1Q89.8 111 87.6 101.8Z','#18203d',.55)+
    shade('M95 112.6Q98.9 122.2 100.1 132.4L102.9 146.4L104.7 147.5Q104.4 135.7 101.6 124.9Z','#cad5ee',.23)+
    shade('M102.4 124.8Q104.2 135.7 106.5 144.2L107.5 145.4L108.6 144.9Q105.6 135.2 104.3 124.1Z','#f4f4ff',.15)+
    shade('M91.8 95.8Q94.6 99.9 94.7 104.3Q95.6 107.3 98.1 110.5L100 111.9Q94.6 109.8 93.3 104.2Z','#151c37',.58)+
    line('M91.4 101Q94.4 102.7 95.2 105.3M93.1 105Q95.2 105.9 96.3 108.3M92.4 119.4Q94 120.4 95.7 120M95.2 130.8Q96.7 132.6 98.8 132.1',t.light,.21)+
    line('M96.8 119Q99.7 128.4 100.6 138.9M91.4 125.2L92.5 141.4', '#d5ddf3',.19)+
    // A narrow turned hem has separate face, shadow and reflected gold edge.
    line('M34.3 132.7Q43.8 140 53.1 132.7M90.8 147Q100.6 152.8 110.1 145.7', '#705f64',.65)+
    line('M34.5 132.5Q43.7 138.6 52.9 132.4M91.1 146.8Q100.5 151.4 109.8 145.6', '#dfc298',.31)+
    line('M35.1 132.3Q43.8 137.9 52.4 132.3M91.6 146.5Q100.2 150.6 109.4 145.5', '#fff0cf',.16)+
    line('M34.2 76.5L37.9 81.5M99.7 112Q102 114.1 105 115.6', '#856c5b',.35)+
    line('M34.8 76.2L38.1 80.6M99.9 111.8Q102.3 113.7 104.8 115.2', '#fae5be',.18));
  const fanPalm=group('qwen-left-gloved-fan-palm',
    path('M39.1 88.1L43.1 93Q43.6 94.8 41.6 96L38.7 94.4L36 91.5L34.5 87.2Q34.2 85.3 35.5 84.8L39.2 84.7L41.1 86.2Q41.7 87.3 40.8 87.8L38.6 87.2Z',glove,gloveInk,.4)+
    shade('M35 87.3Q36.8 87.3 38.3 89.7L40.7 94.9L41.7 94L39.3 89.2L37.1 87Z',gloveShadow,.7)+
    line('M37.4 90.5L39.1 92.6M40.3 94.6L41.7 93.8',gloveInk,.2));
  const bagPalm=group('qwen-right-gloved-bag-palm',
    path('M103.3 109.8L107 112.6Q109 113 110.2 115.6L111.2 119.7Q111.5 120.8 110.7 121Q110 121.1 109.6 120L108.5 117.8L108.8 121.1Q108.8 122 108 122Q107.5 121.9 107.2 121.1L106.6 118.9L106.1 121Q105.8 121.9 105.1 121.5Q104.6 121.2 104.8 120.2L105.3 116.8L103.6 115.3L101.5 112.2Z',glove,gloveInk,.4)+
    shade('M103.7 110.8L106.6 113.7L108 114.1L109.3 117.3L107.7 115.7L105.8 115L103.8 113.5Z',gloveShadow,.65)+
    line('M107.3 115.5L108.7 118.1M105.4 115.4L106.4 116.7',gloveInk,.18));
  const fanGrip=group('qwen-left-fan-glove-fingers',
    path('M39.3 86Q39.9 84.9 38.7 84.5L35.2 85.7Q34 86 34.2 86.9Q34.5 87.5 35.4 87.2L38.6 86.5Z',glove,gloveInk,.31)+
    path('M39.4 88.1Q39.8 87.2 38.7 87L35.2 88.1Q34.2 88.5 34.5 89.2Q34.8 89.7 35.7 89.4L38.8 88.7Z',glove,gloveInk,.3)+
    path('M39.6 90Q39.7 89.2 38.7 89.4L35.9 90.2Q35.2 90.6 35.4 91.1Q35.7 91.7 36.4 91.3L38.9 90.8Z',glove,gloveInk,.28)+
    line('M35 86.4L36.1 86.1M35.4 88.7L36.3 88.4','#fff',.23));
  const bagGrip=group('qwen-right-bag-glove-fingers',
    path('M108.4 116.6Q108 115.8 107 116.3L104.8 117.2Q104 117.6 104.4 118.3Q104.6 118.8 105.5 118.4L107.8 117.7Z',glove,gloveInk,.3)+
    path('M109 118.4Q109.2 117.7 108.2 117.7L106.2 118.8Q105.5 119.1 105.8 119.8Q106.1 120.3 106.8 119.8L108.5 119.2Z',glove,gloveInk,.28));
  // Split the existing detailed fan and bag in source coordinates. Their silk,
  // ribs, flower sprigs, tassels and crest are preserved as vector components.
  const fan=group('qwen-left-standard-fan',clip('qwen-original-fan','M82 35H119V74H82Z',pieces.prop),'translate(36 71) rotate(18) scale(-1.3 1) translate(-93 -66)');
  const fanTassel=group('qwen-fan-long-tassel',line('M34.8 78.2Q34.1 89.1 35 99.5L35 108.4',t.metal,.4)+
    path('M35 98.2l1.5 2.5-1.5 2.5-1.5-2.5Z',t.mid,t.metal,.3)+
    circle(35,108.7,.8,t.metal,t.ink,.23)+
    path('M34 109.2L36 109.2L37.4 121.3Q35 122.6 32.6 121.3Z',m.dark,t.ink,.3)+
    line('M34.3 110L33.8 120.8M35 110L35 121.2M35.8 110L36.4 120.8',t.light,.22));
  const bag=group('qwen-right-standard-bag',clip('qwen-original-bag','M48 133H73V161H48Z',unique(pieces.prop,'qwen-bag-pose')),'translate(43 8)');
  const bagChain=group('qwen-bag-long-handles',line('M103 124Q96 132 97.2 142M105.2 124Q111.2 132 109 142',t.metal,.5)+
    line('M102.4 125.2Q97.2 132.3 98 140.7M105.7 125.4Q110 132.4 108.5 140.9','#f7e0b6',.18)+
    chain([[101.5,126.4,-24],[100.2,128.6,-25],[99,131,-20],[98.4,133.5,-10],[98,136,0],[98,138.5,0],[106.8,126.3,24],[108,128.6,25],[109,131,20],[109.4,133.5,10],[109.4,136,0],[109,138.5,-5]],t.metal));
  return {
    body:m.defs+bodyWithoutArms('qwen',base)+shoulder,
    top:m.defs+central+leftSleeve+rightSleeve+sleeveFinish,
    shoes:pieces.shoes,
    hands:m.defs+group('qwen-aligned-left-palm',fanPalm,'translate(-1 -13)')+group('qwen-aligned-right-palm',bagPalm,'translate(-2 6)'),
    prop:m.defs+fan+fanTassel+bagChain+bag,
    fingers:group('qwen-aligned-fan-fingers',fanGrip,'translate(-1 -13)')+group('qwen-aligned-bag-fingers',bagGrip,'translate(-2 6)'),
    poseName:'持扇提袋',
  };
}

/** Native stage SVG overrides; callers retain the shared face/head scale. */
export function pose(id,context) {
  if(id==='grok')return grok(context);
  if(id==='qwen')return qwen(context);
  return null;
}
