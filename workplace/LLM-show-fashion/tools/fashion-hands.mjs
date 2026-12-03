// New hands for the fashion F_1_0 proportions. Material references:
// 1000017-448.swf (warm narrow rim, broad ivory light, tiny finger creases),
// 1023350-421.swf (open supporting palm), 1023351-421.swf (hand on a book).
// These are authored palm/finger components, not raster contours. No arm is
// replaced: sleeves still follow the original shoulders and elbow positions.
// Before composing, mask the source hands out of the 448 body layer:
// left [53,115,69,134], right [88,53,104,73]. Keep the underlying forearms.
// Draw hands behind props; draw grip after props. Cuffs cover the wrist joins.
const outline='#f6a17e',crease='#d99276',shadow='#ffc3a3',light='#fff1df';
const p=(d,fill,stroke=outline,w=.52)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const l=(d,w=.22)=>p(d,'none',crease,w);
const g=(name,inner)=>`<g data-component="${name}">${inner}</g>`;

// Black paths in a white SVG mask. The right shoulder at x80..86/y61..73
// stays intact; only the isolated hand beyond x88 is removed from source 448.
export const handCutouts='M53 115L62.6 113.7L69 134H53ZM88 53H104V73.2L96.0 74.0L94.2 68.0L88 65.5Z';

function materials(id){
  const key=`hands-${id}-skin`;
  return {fill:`url(#${key})`,defs:`<defs><linearGradient id="${key}" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#ffcfb0"/><stop offset=".28" stop-color="#ffead3"/><stop offset=".7" stop-color="#ffe7cd"/><stop offset="1" stop-color="#ffc5a4"/></linearGradient></defs>`};
}

function relaxedLeft(s){
  return g('left-relaxed-hand',
    p('M55.3 115.5L60.9 113.9L62.4 118.4L65.4 125.9Q65.7 127.0 65.0 127.3Q64.5 127.5 64.0 126.5L61.3 120.8L63.6 127.7Q63.9 128.9 63.2 129.1Q62.6 129.3 62.1 128.1L59.4 121.4L61.4 128.2Q61.7 129.4 61.0 129.6Q60.4 129.7 60.0 128.7L57.7 122.0L59.1 127.8Q59.4 128.9 58.7 129.1Q58.1 129.3 57.6 128.1L55.9 122.2Q55.5 119.8 55.3 115.5Z',s)+
    p('M55.8 116.1L57.1 115.7L58.6 120.2L60.7 127.6L60.3 127.6L57.6 121.2Q56.4 119.0 55.8 116.1Z',light,null)+
    p('M60.4 115.3L61.8 118.7L63.9 124.3L62.9 122.6L60.8 118.6Z',shadow,null)+
    p('M55.6 118.2Q56.8 119.2 57.4 121.0L58.5 122.5Q59.1 122.9 59.5 122.4Q59.9 121.9 59.3 121.1L57.8 118.4L57.0 116.0',s,outline,.38)+
    l('M57.3 121.1L58.8 125.5M59.5 120.8L61.6 126.3M61.1 120.3L63.5 125.6')+
    p('M58.6 127.0l.3 1.0M60.7 127.3l.2.9M62.8 127.1l.2.9M64.6 125.7l.3.8','none','#fff8eb',.28));
}

function raisedOpen(s){
  return g('right-open-hand',
    p('M95.7 73.7L100.3 72.4Q100.1 69.1 98.4 66.0L96.9 62.2Q95.5 59.1 93.0 57.6Q92.0 57.1 91.7 57.8Q91.4 58.4 92.4 59.2L94.4 62.3L90.5 60.8L86.0 59.2Q84.6 58.9 84.4 59.7Q84.2 60.4 85.6 60.9L90.3 63.0L86.4 62.1Q85.1 61.9 85.0 62.7Q85.0 63.3 86.2 63.6L91.7 65.2L88.4 64.9Q87.4 64.9 87.4 65.6Q87.4 66.2 88.6 66.4L93.0 67.2Q94.4 68.2 95.7 73.7Z',s)+
    p('M96.1 71.8Q94.9 67.5 93.9 66.6L92.5 65.8Q95.4 66.1 96.5 69.1L97.2 72.3Z',shadow,null)+
    p('M93.3 58.6Q95.9 61.0 96.8 64.2L98.6 69.2L98.6 71.1Q97.2 66.5 95.3 63.1Z',light,null)+
    p('M94.5 64.1Q94.4 62.3 95.2 62.1Q96.0 62.0 96.2 63.3L97.0 66.4Q97.0 67.0 96.4 67.2Q95.5 66.9 94.5 64.1Z',s,outline,.34)+
    l('M90.6 63.1L93.8 64.1M91.7 65.2L94.0 65.7M93.5 67.4Q95.0 68.4 95.5 69.8')+
    p('M85.1 59.7l.8.2M85.7 62.6l.8.2M88.0 65.4l.8.1','none',light,.27));
}

function bookHand(s,id){
  // The cover's near edge is x60..62, so most of the palm sits behind it.
  const behind=g('left-book-palm',
    p('M55.5 115.3L60.8 114.1L62.5 119.1Q65.0 121.5 64.4 125.3L63.6 129.6Q63.4 130.6 62.5 130.5L59.9 128.2L59.5 122.8L57.5 119.9Z',s)+
    p('M56.3 115.7L58.0 115.3L60.1 121.1L60.5 126.7L61.7 128.7L60.6 128.0L59.2 121.9Z',light,null)+
    p('M62.2 119.4Q64.5 122.0 63.7 125.0L63.0 128.8L62.3 127.6L62.5 123.0Z',shadow,null));
  const front=g(`left-${id}-book-fingers`,
    p('M62.2 119.7Q62.4 118.5 61.4 118.3Q60.6 118.2 60.0 119.2L57.7 121.7Q57.2 122.4 57.9 122.8Q58.5 123.1 59.1 122.5L61.1 120.6Z',s,outline,.36)+
    p('M63.0 122.1Q63.2 121.4 62.5 121.2Q61.8 121.0 61.2 121.6L59.4 123.1Q58.9 123.7 59.5 124.1Q60.0 124.4 60.6 124.0L62.5 123.0Z',s,outline,.34)+
    p('M63.1 124.2Q63.4 123.6 62.7 123.4Q62.1 123.2 61.6 123.8L60.0 125.2Q59.6 125.8 60.2 126.1Q60.7 126.3 61.3 125.9L62.9 125.0Z',s,outline,.32)+
    p('M63.0 126.3Q63.1 125.7 62.5 125.6L60.9 126.9Q60.6 127.5 61.1 127.7Q61.5 127.9 62.0 127.5Z',s,outline,.31)+
    p('M58.0 122.0l.6-.6M59.7 123.5l.6-.4M60.3 125.6l.6-.4','none',light,.24)+
    l('M61.4 119.0L60.8 119.8M62.6 122.0L62.0 122.5M62.7 124.2L62.1 124.7',.18));
  return {behind,front};
}

function axeHand(s){
  const behind=g('left-axe-palm',
    p('M55.5 115.4L60.7 114.2L62.2 118.5Q64.6 121.7 63.4 125.1Q62.6 127.7 60.4 128.5L57.3 127.5L56.9 121.0Z',s)+
    p('M56.3 116.0L58.0 115.6L59.6 120.4L59.3 126.0L58.0 126.9L57.9 121.0Z',light,null)+
    p('M61.5 119.4Q63.6 121.8 62.8 124.4L61.7 126.4L61.0 126.3L61.8 122.1Z',shadow,null));
  const front=g('left-axe-grip',
    p('M62.1 120.7Q61.7 119.4 60.5 119.4L57.9 119.7Q56.9 120.0 57.2 120.8Q57.4 121.4 58.3 121.3L60.1 121.2L61.0 122.2Z',s,outline,.35)+
    p('M62.2 122.6Q62.5 121.7 61.5 121.5L58.0 121.9Q57.0 122.1 57.2 122.9Q57.4 123.4 58.2 123.4L61.5 123.1Z',s,outline,.34)+
    p('M62.0 124.7Q62.4 123.9 61.5 123.7L58.3 124.0Q57.5 124.2 57.7 124.9Q57.8 125.5 58.7 125.5L61.4 125.2Z',s,outline,.33)+
    p('M61.6 126.6Q61.9 125.9 61.1 125.7L58.9 125.9Q58.2 126.1 58.4 126.7Q58.5 127.3 59.2 127.2L61.0 127.0Z',s,outline,.31)+
    p('M57.6 120.5l.8-.1M57.7 122.6l.8-.1M58.2 124.7l.8-.1','none',light,.25)+
    l('M60.3 119.8Q61.3 120.0 61.4 120.7M61.4 122.1L60.9 122.5M61.4 124.3L60.8 124.5',.18));
  return {behind,front};
}

function bowlHand(s){
  const behind=g('right-bowl-palm',
    p('M95.8 74.1L100.2 73.2L99.2 69.5Q98.5 67.8 96.1 67.4L92.6 67.3L89.4 65.9Q88.3 65.4 87.9 66.1Q87.6 66.8 88.7 67.5L92.1 69.3Q94.3 70.2 95.8 74.1Z',s)+
    p('M96.1 72.5Q94.5 68.9 92.3 68.7L89.2 67.2L88.8 66.6L92.3 68.0L96.3 68.4Q98.0 69.6 98.2 72.9Z',light,null)+
    p('M96.1 68.4Q98.5 69.1 99.3 72.6L98.3 73.1Q97.8 70.1 96.1 68.4Z',shadow,null)+
    l('M92.6 69.1Q94.2 69.6 95.0 70.7'));
  const front=g('right-bowl-fingertips',
    p('M94.6 67.8L94.0 65.8Q93.8 65.0 94.5 64.9Q95.2 64.8 95.5 65.7L96.2 67.4Z',s,outline,.33)+
    p('M96.0 67.7L95.8 65.8Q95.8 65.1 96.5 65.2Q97.1 65.4 97.2 66.0L97.6 68.0Z',s,outline,.31)+
    p('M97.5 68.2L97.6 66.7Q97.7 66.1 98.2 66.4Q98.8 66.7 98.8 67.4L98.7 69.0Z',s,outline,.29)+
    p('M94.4 65.4l.2.7M96.3 65.7l.1.7','none',light,.23));
  return {behind,front};
}

function fanHand(s){
  const behind=g('right-fan-palm',
    p('M96.0 74.7L100.1 73.3L98.5 69.7Q97.7 67.3 95.9 66.5L93.7 65.5Q92.6 65.2 92.3 66.0Q92.2 66.6 93.1 67.2L94.5 68.5Q93.5 69.8 94.0 70.9Z',s)+
    p('M96.5 73.4L95.2 70.6Q94.8 69.6 95.6 68.7L96.3 68.0Q97.6 69.4 98.6 73.0Z',light,null)+
    p('M97.0 68.4Q98.3 70.1 99.5 73.0L98.6 73.3L97.4 70.0Z',shadow,null));
  const front=g('right-fan-pinch',
    p('M95.8 69.5L94.9 66.8Q94.5 65.9 93.8 66.1Q93.2 66.3 93.5 67.1L94.0 69.0L92.4 68.6Q91.5 68.5 91.4 69.2Q91.4 69.8 92.4 70.1L94.3 70.9Z',s,outline,.35)+
    p('M95.8 69.9Q96.8 69.1 97.3 70.0Q97.7 70.7 97.0 71.4L95.6 72.0Q94.9 72.1 94.8 71.4Q94.7 70.8 95.8 69.9Z',s,outline,.32)+
    l('M94.2 66.7L94.6 67.7M92.1 69.2L93.0 69.4',.18)+
    p('M93.8 66.6l.2.7M91.9 69.0l.7.1','none',light,.24));
  return {behind,front};
}

function bagHand(s){
  const behind=g('left-bag-palm',p('M55.3 115.4L60.7 114.0L62.4 120.7Q63.4 122.8 62.5 125.0Q62.0 126.5 60.6 127.4L57.7 126.7L56.8 121.5Z',s)+p('M56.1 116.0L57.7 115.5L59.6 121.2L59.2 125.9L58.2 126.0L57.8 121.4Z',light,null));
  const front=g('left-bag-fingers',p('M61.6 122.5Q61.3 121.7 60.4 121.9L58.0 122.6Q57.4 123.0 57.7 123.6Q58.0 124.0 58.7 123.8L60.5 123.4Z',s,outline,.33)+p('M62.0 124.4Q62.0 123.7 61.2 123.7L59.0 124.3Q58.3 124.6 58.5 125.2Q58.8 125.7 59.5 125.4L61.2 125.1Z',s,outline,.31)+p('M60.6 126.6Q61.8 126.1 62.0 125.6L61.3 125.6L59.7 126.0Q59.2 126.6 59.9 126.8Z',s,outline,.29)+l('M60.3 122.5L59.6 122.7M61.1 124.2L60.4 124.5',.17));
  return {behind,front};
}

export function hands(id){
  const m=materials(id),s=m.fill;
  let left=relaxedLeft(s),right=raisedOpen(s),grip='';
  if(id==='claude'||id==='glm'){const h=bookHand(s,id);left=h.behind;grip=h.front;}
  if(id==='grok'){const h=axeHand(s);left=h.behind;grip=h.front;}
  if(id==='deepseek'){const h=bowlHand(s);right=h.behind;grip=h.front;}
  if(id==='qwen'){
    const fan=fanHand(s),bag=bagHand(s);
    left=bag.behind;right=fan.behind;grip=fan.front+bag.front;
  }
  if(!['gpt','deepseek','claude','grok','qwen','gemini','glm'].includes(id))throw new Error(`Unknown fashion hands: ${id}`);
  return {arms:'',hands:m.defs+left+right,grip:m.defs+grip};
}
