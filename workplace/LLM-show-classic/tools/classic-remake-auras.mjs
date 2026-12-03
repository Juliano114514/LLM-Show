// Sparse, opaque pixel clusters. This layer sits behind the figure; no blur,
// full-screen glitter veil, or changes to the authored body are involved.
import {doc} from './classic-remake-kit.mjs';
const palettes={
  gpt:['#807399','#b5a1cb','#e4d5ed','#fffaff'],
  deepseek:['#356897','#68b8d4','#b6eced','#f6fffc'],
  claude:['#936232','#cf9950','#f4d48a','#fff6d7'],
  grok:['#6d4f63','#a77988','#dbb3b3','#fff1da'],
  qwen:['#675ba1','#9296db','#d0ddf3','#fcfcff'],
  gemini:['#5f68ae','#a692db','#efbce4','#fff7ff'],
  glm:['#536e86','#98b1c9','#d5e2eb','#fcfeff'],
  kimi:['#67648f','#9d96c4','#dfcfee','#fff9fa'],
  seed:['#527d9c','#72bbd0','#b5f2ec','#f7fffc'],
  mistral:['#9b6050','#c87e51','#ecc284','#fff6d8'],
  llama:['#81758a','#ab9dae','#e6d6bf','#fff9ed'],
  minimax:['#986082','#ce94a0','#ffcfcb','#fff4df'],
  hunyuan:['#527d93','#73a7bf','#cbe9ed','#fcfffd'],
};
const patterns={
  star:['...0...','...1...','..121..','0123210','..121..','...1...','...0...'],
  diamond:['..0..','.121.','01210','.121.','..0..'],
  cross:['.1.','131','.1.'],
  flower:['.11.','1231','1321','.11.'],
  bubble:['.0110.','012210','12..21','12..21','012210','.0110.'],
  crescent:['.011.','012..','12...','12...','012..','.011.'],
};
const motifFor={gpt:['star','diamond'],deepseek:['bubble','cross'],claude:['flower','star'],grok:['diamond','star'],qwen:['flower','diamond'],gemini:['star','diamond'],glm:['crescent','star'],kimi:['crescent','star'],seed:['diamond','cross'],mistral:['flower','diamond'],llama:['bubble','flower'],minimax:['flower','cross'],hunyuan:['cross','star']};
const anchors=[[23,64],[38,44],[103,45],[120,66],[123,105],[106,129],[32,128],[16,102]];
const rect=(x,y,color,opacity=1)=>`<path fill="${color}"${opacity<1?` fill-opacity="${opacity}"`:''} d="M${x} ${y}h1v1h-1Z"/>`;
function stamp(pattern,cx,cy,colors){
  const rows=patterns[pattern],left=Math.round(cx-rows[0].length/2),top=Math.round(cy-rows.length/2);
  return rows.flatMap((row,y)=>[...row].flatMap((key,x)=>key==='.'?[]:[rect(left+x,top+y,colors[Number(key)])])).join('');
}
export function remakeAura(id){
  const colors=palettes[id];if(!colors)throw new Error(`Unknown aura ${id}`);
  let markup='';
  // Interrupted orbital dots keep the light page readable and remain small
  // enough to belong to the native 140x226 glitter/sticker vocabulary.
  for(let i=0;i<36;i++){
    const angle=(i*10-175)*Math.PI/180;
    const x=Math.round(70+50*Math.cos(angle)),y=Math.round(87+43*Math.sin(angle));
    if((x>32&&x<103&&y>53&&y<118)||i%3===1)continue;
    markup+=rect(x,y,colors[i%4===0?1:2],i%4===0?1:.9);
  }
  for(const [index,[x,y]]of anchors.entries()){
    const pair=motifFor[id],pattern=pair[index%pair.length];
    // Gemini's two related stellar colors retain blue / pink distinction.
    const ink=id==='gemini'&&index%2?['#91609e','#c58bd1','#f4c5e7','#fff9ff']:colors;
    markup+=stamp(pattern,x,y,ink);
    if(index%2===0)markup+=rect(x+6,y-4,colors[2])+rect(x+7,y-4,colors[3])+rect(x-5,y+5,colors[1]);
  }
  return doc(`<g id="${id}-native-pixel-aura">${markup}</g>`,`${id} · remade classic pixel aura · opaque motif clusters`);
}
