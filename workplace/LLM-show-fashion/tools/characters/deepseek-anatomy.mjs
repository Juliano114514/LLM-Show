import {authoredBody} from '../fashion-authored-body.mjs';
// DeepSeek-only anatomy and sewing pass. 1000017/448 supplies the narrow warm
// skin rim; 1023350/421 supplies relaxed fingers; 1001072/442 supplies short
// cloth planes meeting at seams. Coordinates stay on the 140 × 226 stage.
const p=(d,f,s='none',w=.24)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const l=(d,c,w=.17)=>p(d,'none',c,w);
const g=(name,s,tf='')=>`<g data-component="ds-anatomy-${name}"${tf?` transform="${tf}"`:''}>${s}</g>`;
const skin='url(#ds-anatomy-skin)',rim='#e8a17f',light='#fff1dd',shade='#ffc6a6';
const defs='<defs><linearGradient id="ds-anatomy-skin" x1="0" x2="1" y2=".18"><stop stop-color="#ffd1b1"/><stop offset=".3" stop-color="#ffecd5"/><stop offset=".73" stop-color="#ffe5cc"/><stop offset="1" stop-color="#ffc5a6"/></linearGradient></defs>';

function replace(svg,name,next){
  const at=svg.indexOf(`data-component="${name}"`);if(at<0)throw new Error(`DeepSeek anatomy source missing: ${name}`);
  const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;
  for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){
    depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
    if(!depth)return svg.slice(0,start)+next+svg.slice(open+m.index+m[0].length);
  }
  throw new Error(`DeepSeek anatomy unclosed: ${name}`);
}

function shoulders(){return g('continuous-shoulder-arm-contours',
  p('M55.8 58.7C52 58.9 50.7 61.7 48.8 66.9C46.9 73.1 43.7 81.7 39.9 90.4C38.7 93.3 37.5 96.7 36.2 100.2L29 115.7L34.8 119.3C39.8 110.7 43.6 101.4 46.4 95.3C49.6 88.8 54.1 78 58.8 70.3C60.5 66.3 59.8 61.2 55.8 58.7Z',skin,rim,.29)
  +p('M82 60.4C85.2 60.5 86.6 62.5 88.4 66.9C92.3 76.4 96 84.2 100.5 90.4C100.9 91 101.7 91 102.6 90.4L117.3 77.9L122.2 82.6C117.1 87.4 110 94 104.6 98.7C100.5 102.5 97.5 99.6 95.3 96.4C89.4 88.8 85 81.4 80.8 74.8C78.5 70.9 78.9 63.3 82 60.4Z',skin,rim,.29)
  +p('M54.1 60.9C51.9 64 51.2 66.8 49.6 71.2L50.7 72.2C52.5 68.9 53.7 64.5 56.3 62Z',light)
  +p('M83.1 62C85.7 64.2 86.8 68 88.8 72.1L87.2 71.5C85.4 67.5 84 65 81.9 64Z',shade)
  +l('M51.1 65.2C51.8 62.9 53.2 61.4 54.8 61.2M82.5 62.1Q84.5 63.1 85.2 65.3','#fff3e4',.2));}

function pinchingHand(){return g('left-curved-skirt-pinch',
  p('M28.5 118.8C29.6 119 31.5 120 33 120.9C34.8 119.7 36.1 120.1 37.2 121.2L39.1 123.2C39.8 124.1 39.1 124.7 38.5 124.2L36.4 122.8C35.8 122.5 35.2 122.8 35.1 123.4C35 124.4 35.8 125.3 36.8 126.2C37.6 126.9 37.1 127.7 36.4 127.3L34.2 125.5C34.2 126.3 34.8 127.1 35.3 127.8C35.8 128.6 35.1 129.2 34.4 128.6L32.2 126.4C32.2 127.1 32.5 127.5 32.7 127.9C33.1 128.7 32.4 129 31.8 128.4C29.9 126.7 28.7 124.9 28.3 122.9Z',skin,rim,.27)
  +p('M29 119.7L32.4 121.8C33.3 121.5 34.4 121.3 35.1 121.6C33.7 122.2 32.7 123.4 32.4 124.7C31.1 123.7 30 121.9 29 119.7Z',light)
  +p('M35 123.2C35.1 124.8 36 125.9 36.9 126.8L36.3 127C35.1 126 34.1 125.2 34.2 123.9Z',shade)
  +l('M30.6 122.9Q31.5 123.4 31.9 124.2M32.5 124.3L33.6 125.3M35.9 122L37.4 123.2','#cc987c',.14)
  +l('M38 123.2l.7.5M36.1 126.4l.5.4M34.3 127.8l.5.5',light,.16));}

function relaxedHand(){return g('left-relaxed-separated-fingers',
  p('M55.5 115.2C57 114.6 59.1 114.1 60.7 114.3C61.3 116.5 61.5 118.6 62.5 120.6L65 125.9C65.5 127 64.6 127.6 64 126.6L61.5 122.2L63.3 127.7C63.6 128.8 62.6 129.2 62.2 128.2L59.9 122.6L61.2 128.3C61.5 129.3 60.5 129.7 60.1 128.7L58.3 123L59.1 127.8C59.3 128.8 58.4 129 58.1 128.1L56.5 122.8C55.8 120.6 55.4 117.9 55.5 115.2Z',skin,rim,.27)
  +p('M56.2 115.9L57.6 115.4C57.7 118.2 58.4 120.5 59.1 122.1L60.4 127.8C59.3 125.2 58.3 122.7 57.3 120.8Z',light)
  +p('M56.2 117.1C57.4 117.9 58.1 119.1 58.8 120.1L60 121.5C60.6 122.3 60 123.1 59.3 122.6L57.7 121.2C56.9 120.4 56.4 119 56.2 117.1Z',skin,rim,.22)
  +l('M58.6 121.3L59.5 124.1M60.4 121.7L61.8 125.6M62 121.7L63.5 124.9','#cd987b',.13));}

function supportHand(){return g('right-bowl-support-palm',
  p('M118.2 83.2L122.6 82.4C122 79.7 121.6 77.3 120.1 76.9C118.2 76.2 116.6 77.5 114.8 77.1L112.3 75.7C111.3 75.1 110.6 75.5 111 76.2C112.5 78.3 115.1 79.1 116.2 80.2C117.1 81 117.6 82.1 118.2 83.2Z',skin,rim,.27)
  +p('M112.3 76C114.6 77.9 117 78.1 118 79.7L119.6 82.3L120.5 82.2C119.9 79.5 118.8 77.7 116.8 77.8L114.6 77.8Z',light)
  +p('M120.1 77.4C121 78.4 121.4 80 121.8 82.1L122.2 82C121.9 79.7 121.5 78.3 120.1 77.4Z',shade)
  +l('M116.3 78.9Q118.3 78.8 119 80.5M119.4 81Q120 80.7 120.7 80.9','#cf977b',.15));}

function bowlFingers(){return g('right-bowl-precise-contact-fingers',
  p('M117.2 78.1C116.3 77.1 115.9 75.9 115.7 74.9C115.5 74.2 116.2 73.9 116.6 74.6C117.2 75.3 117.3 76.5 118 77Z',skin,rim,.22)
  +p('M118.1 78.2C117.9 77.4 117.9 76.3 117.7 75.5C117.6 74.8 118.4 74.7 118.7 75.5L119.4 78.3Z',skin,rim,.21)
  +p('M119.5 78.5L119.4 76.5C119.4 75.9 120.1 75.9 120.3 76.6L120.9 78.8Z',skin,rim,.2)
  +l('M116.1 74.8l.3.8M118.1 75.5l.2.9',light,.16));}

function neckAndSeams(){return g('neck-collar-and-bodice-seams',
  p('M65.7 54.7Q70.8 57.1 75 54.3L74.6 55.7Q70.6 58.9 66.6 56.4Z','#eab798')
  +l('M65.1 56.8Q69.8 59.8 76.5 56.2','#fff4e6',.19)
  +l('M61.9 64.8C61.5 70.1 62 75.2 60.9 79.9M77 65.2C77.1 70.4 78.2 74.6 79.1 78.9','#839ab8',.17)
  +l('M62.5 65.4C62.1 70.7 62.7 75.4 61.5 80.2M76.4 65.8Q76.7 74 78.5 79.4','#fffefd',.23)
  +l('M68.5 66.5Q68.8 72.8 68.1 80.6','#a7b6cb',.14)
  +l('M58.4 91.7Q68.5 94 80.4 91.3','#1a2944',.17)
  +l('M58.7 92.4Q68.9 94.7 80.1 92','#7187a8',.14));}

function elbowFolds(){return g('short-elbow-folds-and-cuff-depth',
  p('M38.8 90.9C39.8 93.7 41.5 94.2 44.1 92.5C43.5 95.2 41.9 96.2 40.1 95.5L37.3 99.7C38.1 96.2 39.3 94.4 38.8 90.9Z','#1c2f4e')
  +p('M39.9 92.3C40.5 93.3 42 93.3 43.2 92.9C42.7 94.1 41.6 94.7 40.4 94.1Z','#6e8daf')
  +l('M39 94.6Q40.4 96 42.1 95.5M37.7 98Q39 98.9 40.3 97.8M34.8 105.3Q35.9 104.5 37.4 104.7','#a0b6ce',.16)
  +p('M97.3 93.5C99 97.7 101.1 99.3 104.3 96.5C103.6 99.7 101.5 100.6 99 98.3Z','#14253f')
  +p('M99.7 96.5C101 98.6 102.1 98.8 104 97.3C102.8 99.1 101.7 99.6 100.2 98.8Z','#7b96b5')
  +l('M98.5 96.7Q100.2 99.5 102 99.1M100.2 100.4Q102.7 102.3 105 99.5M106.8 93.4Q111 91 112.6 88.5','#a3b9cf',.16)
  +p('M116.8 78.7Q119.8 79.4 121.8 82L120.9 82.4Q118.9 80.2 116.8 79.9Z','#9daec6')
  +l('M117.1 78.6Q119.4 79.1 121.4 81.2','#fffefd',.24)
  +l('M29.1 117.3Q31.5 118.4 33.3 120.4','#9caec5',.18));}

function apronStrokes(){return g('apron-drape-fine-turns',
  l('M58.8 108C58.5 115.6 60 121.7 62.7 124.9M67 110C64.7 117.1 65 122.5 66.2 126.1M77.6 108Q78.4 116.8 81.5 123','#aebdd2',.15)
  +l('M59.5 109C59.4 115.7 60.9 122 64 125.3M67.7 111Q65.1 120 67 126','#fffefd',.23)
  +l('M58.7 134C65.6 139 74.2 138.7 81 133.8M54.9 152.6C63.9 158.1 75.6 157.1 83.7 152.8','#c0cbdd',.15)
  +l('M48.5 159.7C50.2 168 57.1 172.1 66.7 173.3M83.1 169.9Q89.1 165.3 88.1 157.4','#9eafc8',.13));}

export function refineDeepseekAnatomy(pieces,variant){
  const out={...pieces},standard=variant==='standard';
  out.body=authoredBody('deepseek',variant,{arms:standard?shoulders():'',extraDefs:standard?defs:''});
  out.top+=neckAndSeams();
  out.bottom+=apronStrokes();
  if(standard){
    out.top=replace(out.top,'deepseek-sleeve-curved-planes','');
    out.top+=elbowFolds();
    out.hands=defs+pinchingHand()+supportHand();
    out.fingers=defs+bowlFingers();
  }else{
    out.hands=defs+relaxedHand()+g('standing-bowl-palm',supportHand(),'translate(-24 -10)');
    out.fingers=defs+g('standing-bowl-fingers',bowlFingers(),'translate(-24 -10)');
  }
  return out;
}
