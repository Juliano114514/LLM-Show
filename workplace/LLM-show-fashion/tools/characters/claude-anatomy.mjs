import {authoredBody} from '../fashion-authored-body.mjs';
// Claude-only articulated drawing, using the fine warm edge and small closed
// light/shadow planes of 1000017/448, 1001072/442 and 1023351/421.
const p=(d,f,s='none',w=.22,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const l=(d,c,w=.17)=>p(d,'none',c,w);
const g=(n,s,tf='')=>`<g data-component="claude-v3-${n}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const skin='url(#claude-v3-skin)',rim='#e9a17f',crease='#ce947a';
const defs='<defs><linearGradient id="claude-v3-skin" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#ffd1b1"/><stop offset=".33" stop-color="#fff0db"/><stop offset=".76" stop-color="#ffe7ce"/><stop offset="1" stop-color="#ffc2a0"/></linearGradient></defs>';

function replace(source,name,replacement){
  const marker=`data-component="${name}"`,at=source.indexOf(marker);
  if(at<0)throw new Error(`Claude component missing: ${name}`);
  const start=source.lastIndexOf('<g',at),open=source.indexOf('>',at)+1;
  let depth=1,end=open;
  for(const m of source.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
    depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
    if(!depth){end=open+m.index+m[0].length;break;}
  }
  if(depth)throw new Error(`Claude component unclosed: ${name}`);
  return source.slice(0,start)+replacement+source.slice(end);
}

function sleeves(){
  const left=g('rounded-bent-book-sleeve',
    p('M55.3 60.5C52.1 59.3 49.9 61.5 48.6 66.7C46.7 75.6 42.1 86.7 39.4 95.9C37.8 101.2 39.3 106.3 43.3 108.1C47.8 110.4 51.1 107.5 53.5 103.3C55.4 100.5 56.5 97.6 58 94.4L52.4 89.7C49.8 91.9 48 95.8 45.8 98.8C45.5 99.2 45 99.4 44.6 99.1C47.3 90.4 52.8 80.9 55.9 73.2C57.5 69.2 59.3 64.2 55.3 60.5Z','#f5e9d5','#8e7863',.3)+
    p('M51.3 65.7C49.6 76.7 45.1 87.4 42 97.2C40.7 101.4 42.3 105.3 45.6 106.5C42 106.1 39.7 103.3 40.6 98.5C43.5 85.9 47.8 75.6 49 68.8Z','#d3c0a8')+
    p('M53.5 65.1C53.4 75.3 47.4 87 45.1 94.9C44 98.6 43.9 101.3 45.8 102.7C42.6 101.8 44.1 96.9 44.9 93.2C47.5 82.9 51.1 73.2 51.4 66.4Z','#fffaf0')+
    p('M43.1 103.7C46.9 106.6 50.2 103.3 52.7 99.8L55.4 95.8L56.7 96.3C54.9 101.4 51.9 106.9 47.4 107.6C45.6 107.7 44.2 106.1 43.1 103.7Z','#c9b39b')+
    l('M40.3 98.7C41.1 100 43.1 100.9 44.6 100.3M41.4 102.1C42.4 103.6 44.6 104.1 46.4 103.4M46.3 105.8C48.3 105.4 50.4 103.3 51.2 101.9','#a78e76',.19)+
    l('M41.2 98.3C42.2 99.5 43.2 99.9 44.4 99.7M42.3 101.7C43.4 102.7 44.7 103 46 102.7','#fffdf6',.26)+
    p('M51.5 89.2C53.7 88.9 55.7 89.8 57.8 92.1L58.5 94.2L57.4 94.8C58.3 96.2 57.1 97.3 55.8 96.8L54.1 95.8C52.6 97 51.5 95.9 51.5 94.9L49.7 93.6C49.2 91.8 50 90.4 51.5 89.2Z','#fff6e6','#ac9273',.24)+
    l('M50.4 92.4Q53.5 94.7 56.9 94.6M51.8 90.4Q54.9 91.2 57 93.6','#d2b58a',.2));
  const right=g('rounded-shoulder-elbow-sleeve',
    p('M81 63.7C84.3 61.2 87.4 63.7 88.8 69.6C90.3 76.9 91 83.3 93.8 90.5C95.1 93.5 96.4 96.2 95.5 99.5C97.3 107.8 101.4 116.4 104 123.3L98.2 127.7C94.6 118.4 89.6 107.5 87.3 99.2C85.6 91.5 83.6 84.3 81.8 77.4C80.4 71.7 78.8 66 81 63.7Z','#f5e9d5','#8e7863',.3)+
    p('M84 66.8C86.2 73.6 86.1 82 89.2 89.6C90.3 93 92.8 94.2 94.2 96.7C91.7 96.6 90 95.7 88.5 93.2C86 87.2 84.3 76.8 82.6 70.4Z','#fffaf1')+
    p('M87 68.2C88.8 76.2 89.9 85.5 93.6 92.8C95.6 95.7 94.7 98.8 95.2 101.4L99.5 114.9L98.1 113.9C95.8 109.3 92.8 103 92.1 99.3C92.9 96.6 91.9 95.9 90.4 93C87.6 85.7 86.4 76.7 85 70Z','#d7c3a8')+
    p('M89.2 96.5C90.5 98 92 98.3 94.6 97.7C93.6 99.7 91.8 100.5 90 99.8Z','#bca184')+
    l('M88.4 92.9C89.2 94.5 91.2 95.5 93.3 95.3M89 96.2Q91.2 98.6 94.4 96.8M90.8 99.4Q92.4 100.9 94.6 99.5','#ab9072',.2)+
    l('M88.7 92.1Q90.6 94.5 92.9 94.4M90.3 98.2Q92 99.5 94 98.7','#fff9ed',.26));
  return {left,right};
}

function shoulderCape(){return g('soft-shoulder-neck-cape',
  p('M64 56.8C58.9 57.4 53.9 59.4 51 62.3C49.1 65.3 48.2 68.9 47.8 72.8C53.4 75.7 59.4 73 64.4 69.1L70.7 62.8L76.4 57.3C81.2 60.1 85 63.1 87.1 67.6C88.7 70.5 89.1 73 89.4 75.4C83.9 75.3 79.7 72.4 76.2 68L72.5 63.1L68.3 61.4Z','#fff3de','#806b55',.28)+
  p('M52 63.5C56.3 62.7 59.7 59.6 63 59.5L65 61.7C60.3 64.7 57.2 65.5 51.4 66.2Z','#e0c7a8')+
  p('M49.1 70.2Q55.8 72.8 63.6 65.6L65.3 64.5C61.2 70.1 55.3 74 49 71.5Z','#e7d2b5')+
  p('M77.5 60.7Q83.7 64.2 86.4 70.8L87.4 73.3C82.1 72.4 79.9 67.6 77.5 60.7Z','#e0c7a8')+
  l('M49.3 71.3C55.6 73.5 62.1 69.2 67.1 63.6M77.5 63.6C80.3 69.3 83.4 72.7 88.1 74.1','#b49463',.22)+
  l('M51.1 63.1C55.7 60.9 59.3 59.6 62 59.2M50 69.8Q55.7 71.4 60.4 67.7M80.7 63.9Q84.8 67.6 86.9 71.8','#fffdf4',.29));}

function collar(){return g('curved-neck-ruff',
  p('M65 52.5C65.2 54.4 66.4 54.9 67.7 53.9C68.6 55.9 70.1 56.7 71.7 55C73 56.5 74.5 55.8 75.5 54.4L77 54.6L77.6 58.3L73.8 62.3L66.1 60.1Z','#fff5e3','#a78d6d',.2)+
  p('M66 55.4Q70.6 58.7 76.3 55.9L76.2 57.4Q71 59.7 66.4 57Z','#e2ceb0')+
  l('M67.3 56Q70.8 58.2 74.7 56.8M66.5 57.4L67.9 59.2M75 58.1L73.5 60.1','#fffdf4',.23));}

function bookPalm(){return g('book-palm-and-opposed-thumb',
  p('M51.2 89.9C52.4 89 52.3 87.6 51.9 85.6L51.4 82.4C51.2 81.4 51.7 80.9 52.2 81.1C52.9 81.3 53 82.9 53.6 84.1L54.6 85.7C55.3 85.7 55.8 85.3 56.1 84.4L57 81.8C57.4 80.8 58.4 80.9 58.4 81.8C58.5 84.4 57.8 88.3 56.2 91.4L55.1 93L51.2 90.3Z',skin,rim,.27)+
  p('M52.3 89.8C53.6 88.9 53.5 87.3 53.2 85.7L54.8 87.1L56.1 86.8C55.8 88.2 55.4 90.1 54.5 91.2Z','#fff3df')+
  p('M57.7 83.2C58 86.3 56.8 89.4 55.8 90.8L55.8 89.6C56.8 87.4 57.1 85.3 57.7 83.2Z','#ffc6a6')+
  l('M54 88.2Q55.1 88.9 56 87.7M53.8 90.2L54.9 91.2',crease,.16));}

function bookFingers(){
  const finger=(d,nail)=>p(d,skin,rim,.23)+l(nail,'#fff9ec',.22);
  return g('articulated-book-fingers',
    finger('M56.7 81.4C57.3 80.8 58.1 81 58.1 81.6C58.2 82.3 57.5 82.9 56.6 83.7L54.4 85.4C53.7 85.9 53.2 85.6 53.3 85.1C53.4 84.6 54.2 84.1 54.9 83.5Z','M56.6 82.4l.7-.5')+
    finger('M57.3 84.4C58.1 83.8 58.9 84 58.8 84.6C58.7 85.2 58.2 85.7 57.3 86.2L55 87.7C54.4 88.1 54 87.8 54.1 87.3C54.2 86.9 54.8 86.5 55.4 86.1Z','M57.1 85.5l.8-.5')+
    finger('M57.9 87.2C58.5 86.8 59.1 86.9 59 87.5C58.9 88 58.5 88.4 57.9 88.7L55.8 90C55.2 90.4 54.8 90.1 54.9 89.6C55.1 89.3 55.5 89 56.1 88.7Z','M57.5 88.1l.7-.4')+
    finger('M57.8 89.9C58.3 89.6 58.7 89.8 58.5 90.3C58.3 90.8 57.8 91.1 57.4 91.3L56.1 91.9C55.6 92.1 55.4 91.9 55.6 91.5C55.8 91.1 56.3 90.8 56.7 90.6Z','M57.3 90.7l.5-.2')+
    l('M54.8 84.9l.5-.5M55.5 87.1l.5-.4M56.2 89.2l.4-.3',crease,.13));
}

function skirtPalm(){return g('curved-skirt-pinch',
  p('M97.7 125.8L101.7 124.7C102.4 126.2 103.9 127.9 104.5 129.8C105 131.3 104.8 132.5 104 133.5L102.9 134.8C102.4 135.3 101.8 135.2 101.8 134.6C101.8 134.2 102.8 132.9 102.9 132.3C103.1 131.8 103 131.4 102.7 131.1C102.2 132.1 101.1 132.8 100.1 133.2C99.4 133.6 98.7 133.2 99 132.7L100.6 131.2C99.7 131.8 98.8 132.3 98.3 131.8C97.9 131.4 98.2 131 99 130.6L100.3 129.8C99.1 128.8 98.2 127.5 97.7 125.8Z',skin,rim,.27)+
  p('M98.7 126.2L100.6 125.7C101.2 127.5 102.4 128.6 102.4 129.9L101.1 130C100.3 129 99.5 127.9 98.7 126.2Z','#fff4e2')+
  p('M103.3 128.7C104.7 130.6 104.1 132.5 103 133.5L103.4 132.2C103.9 131 103.6 130 103.3 128.7Z','#ffc5a4')+
  l('M100.1 128.8Q101.2 129 101.8 130.1M100.4 131.3L101.1 130.8M102.2 133.2L102.6 132.6',crease,.15)+
  l('M98.4 131.3l.6-.3M99.3 132.9l.6-.4M102.4 134.3l.3-.4','#fff9ec',.17));}

function cloth(){return g('linen-grain-and-pull-folds',
  p('M58.9 129C54.5 153 55.6 169 49.7 189L48.7 192.2C52 171.5 51.3 158.2 57 136Z','#bda88d','none',0,'opacity=".24"')+
  p('M66.2 137C63.8 160 66.2 184.4 62.2 202.8L63.5 202.8C67.3 182.9 65.4 160.8 66.9 141Z','#fffdf3','none',0,'opacity=".8"')+
  p('M78 147C77.5 161.4 83.7 187.4 88.2 199.1L87.1 198.7C81.6 183.6 77.1 162.9 78 147Z','#835d39','none',0,'opacity=".2"')+
  l('M58.1 143.2C55.7 157.2 56.9 166.5 54.1 178.9M61.9 161.7C60.4 176.2 61.5 187.8 58.8 196.2M72.7 152C73.7 165.8 76.3 181.6 78.5 191.6','#c9b695',.13)+
  l('M59.2 145.8C57.4 156.6 58.3 163.4 56.7 171.3M65.5 177.6C65.4 185.4 64.4 194.7 64.3 198.4M73.6 158.1C74 170.6 76.8 180.4 77.1 185.6','#fffdf6',.18));}

function cuff(){return g('curved-laced-forearm',
  p('M89.2 93.5C90.8 94.1 92.3 93.1 94 93.1C94.3 102.3 101 113.8 103 121.9L98.5 124C94.6 113.4 91.4 104.2 89.2 93.5Z','#f6ebd7','#a68c6b',.22)+
  p('M90.3 95.1C92.8 105.2 95.7 114.8 99.2 122.2L100.3 122C97.4 112.7 93 103.6 91.6 94.7Z','#e1cbb0')+
  p('M93.3 95.1C93.6 104.1 99.4 114.7 101.8 121.2L102.4 121C100.2 111.7 95.3 101.7 94 95.1Z','#fffaf0')+
  [98,103,108,113,118].map((y,i)=>{const x=90.1+(y-94)*.31;return `<ellipse cx="${x}" cy="${y}" rx=".29" ry=".4" fill="#82674d"/><ellipse cx="${x+2.7}" cy="${y-.65}" rx=".29" ry=".4" fill="#82674d"/>`+l(`M${x+.1} ${y}Q${x+2} ${y+.5} ${x+4.1} ${y+3.7}M${x+2.7} ${y-.5}Q${x+1} ${y+1.8} ${x+1.5} ${y+4.4}`,'#947452',.19)+l(`M${x+.1} ${y-.2}Q${x+2} ${y+.3} ${x+3.8} ${y+3.3}`,'#fff8e6',.11);}).join('')+
  p('M97.3 121.8C99.3 122.3 100.7 120.5 102.9 121.2C103 122.6 104 123.3 104.3 124.2C104.8 125.6 103.1 126.4 102.5 125.9C102.6 127.5 100.9 127.6 100.2 126.5C99.4 127.4 97.8 126.9 97.8 125.7C96.2 126.1 95.9 124.4 96.8 123.7Z','#fff7e7','#ad9373',.21)+
  l('M97.5 123.6Q99.7 124.8 103.5 123.2M98.7 124.8l-.1 1.1M100.8 124.4l.2 1.5','#ccb18a',.17));}

function standingPalm(){return g('standing-book-palm',
  p('M55.8 115.5L60.2 114.5C60.6 117.3 61.5 119.4 63.1 121.4C64.7 123.5 63.8 126.6 63.1 129C62.8 130 62.2 130 61.7 129.5L60.1 127.8C59.8 126.3 59.5 124.8 59.7 123.1C58.5 120.6 56.7 118.9 55.8 115.5Z',skin,rim,.28)+
  p('M57 116.1L58.4 115.7Q59.1 119.3 61.1 122.1L61.3 127.5L60.7 127.2L60.4 122.9Q58.5 119.8 57 116.1Z','#fff4e1')+
  l('M61.5 124.8Q62.7 124.5 63.2 123.4M61.4 127L62 128.2',crease,.15));}

function standingOpen(){return g('standing-open-fingers',
  p('M95.8 73.5L99.8 72.5C99.7 69.5 98.2 66.4 97.2 64C96.4 61.9 95.1 59.1 93.2 58.2C92.6 57.8 92.1 58.2 92.4 58.8L94.7 62.6C92.1 61.7 88.6 60 86 59.7C85.1 59.5 84.9 60.2 85.7 60.6L91.1 63.1L86.9 62.4C85.8 62.2 85.7 63 86.6 63.3L92 65L89 65.1C88 65 87.9 65.8 88.8 66L93.7 67.2C94.7 68.7 95.2 71.1 95.8 73.5Z',skin,rim,.29)+
  p('M96.4 72.3Q95.7 68.3 94.3 66.9L93 66.2Q95.6 66.5 96.5 68.8L97.7 72Z','#ffc7a7')+
  p('M94.1 59.5Q95.9 61.2 96.7 64.4L98.7 70.9L98.3 72Q96.9 66.8 95.2 63.3Z','#fff3df')+
  p('M94.6 63.6Q94.6 62.7 95.2 62.9Q95.8 63 96 64L96.8 66Q97 66.6 96.4 66.7Q95.3 66.4 94.6 63.6Z',skin,rim,.22)+
  l('M91.1 63.1L93.6 64M92 65L94 65.6M94 68Q95.1 69 95.2 70.3',crease,.15));}

export function refineClaudeAnatomy({pieces,variant}){
  const out={...pieces};
  out.body=authoredBody('claude',variant);
  // Replace the previous cape/ruff, rather than accumulating double hems.
  out.top=replace(out.top,'claude-pass-shoulder-cape-directed-folds',shoulderCape());
  const oldRuff=/<path d="M64\.6 52\.2[^>]*\/>/;
  if(!oldRuff.test(out.top))throw new Error('Claude original ruff missing');
  out.top=out.top.replace(oldRuff,collar());
  out.bottom+=cloth();
  if(variant==='standard'){
    const s=sleeves();
    out.top=replace(out.top,'claude-left-bent-book-sleeve',s.left);
    out.top=replace(out.top,'claude-right-long-skirt-sleeve',s.right);
    out.top=replace(out.top,'claude-shoulder-cape-on-new-arms','');
    out.top=replace(out.top,'claude-sleeve-curved-planes','');
    out.top=replace(out.top,'claude-pass-laced-right-forearm-sleeve',cuff());
    out.hands=defs+replace(replace(out.hands,'claude-left-palm-behind-raised-book',bookPalm()),'claude-pass-relaxed-skirt-pinching-wrist',skirtPalm());
    out.fingers=defs+replace(out.fingers,'claude-fingers-around-book-edge',bookFingers());
    out.bottom+=g('pinch-tension-curves',
      p('M100.4 133.4C96.9 135.5 95.9 140.6 95.5 145.4L94.9 148.2C94.1 142.8 95.7 137.4 100.4 133.4Z','#bda27c','none',0,'opacity=".44"')+
      l('M99.9 134.3Q96.4 137.5 95.3 141.3M99.1 135.6Q94.1 137.7 93.7 140.2','#a98d69',.16)+
      l('M98.9 135.1Q96.2 138.4 95.8 141.2','#fffaf1',.25));
  }else{
    out.hands=defs+replace(replace(out.hands,'left-book-palm',standingPalm()),'right-open-hand',standingOpen());
    out.fingers=defs+replace(out.fingers,'left-claude-book-fingers',g('standing-articulated-book-fingers',bookFingers(),'translate(4 38)'));
  }
  return out;
}
