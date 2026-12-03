import {path as p,line as l,brush,fold,group as g} from '../../fashion-brushwork.mjs';

export function gptR12LeftCurlReturn(key){
 return g(key+'-r12-concave-return',
  `<defs><linearGradient id="${key}-r12-valley" gradientUnits="userSpaceOnUse" x1="48.3" y1="73" x2="53.5" y2="74.5"><stop stop-color="#b697cc" stop-opacity=".26"/><stop offset=".42" stop-color="#9270a8" stop-opacity=".86"/><stop offset=".68" stop-color="#b393cb" stop-opacity=".68"/><stop offset="1" stop-color="#d7bfE7" stop-opacity=".1"/></linearGradient></defs>`+
  p('M55.62 61.35C54.46 66.21 50.66 69.3 49.3 73.9C48.1 78.45 50.87 81.83 54.15 85.05C50.71 83.11 47.87 79.58 48.33 75.15C48.91 69.98 52.59 66.6 55.62 61.35Z',`url(#${key}-r12-valley)`)+
  brush(key+'-r12-valley-reflection',[[55.6,61.5,0],[53.3,67.3,.035],[50.3,73.8,.065],[50.7,78,.045],[53.4,82.8,0]],'#e4ceee',.78)+
  brush(key+'-r12-buried-fibre',[[49.5,71.8,0],[48.9,76.5,.06],[50.4,80.9,.045],[52.2,83.5,0]],'#9e7ab5',.8));
}

export function gptR12DiagonalPressure(){
 return g('gpt-r12-diagonal-satin-load-and-return',
  fold('gpt-r12-diagonal-root-load',[[64.1,116.2,0],[68.7,121.9,.42],[74.3,126.5,.67],[79,134.7,1.16],[81.4,141.5,.73],[85.9,149.2,0]],{shadow:'#c6a8d6',deep:'#9b79b1',light:'#fff7ff'})+
  p('M72.8 123.2C77.2 126.9 79.9 132 81.5 137.6C83 142.8 84.5 146.1 87.2 150.5C82.8 147.4 81 142.4 79.6 137.7C78 132.1 76.5 127.3 72.8 123.2Z','#cfb6dd','none',0,'opacity=".77"')+
  brush('gpt-r12-diagonal-turned-peak',[[73.3,124.4,0],[77.2,130.9,.27],[79.7,137.8,.42],[81.8,143,.16],[84,146.5,0]],'#fff7ff',.95)+
  l('M66.2 118.6C68.1 120.6 70 122 71.9 123.2','#ac8ebf',.22));
}

export function gptR12ShoulderClasp(family='standard'){
 const anchors={standard:[88.8,73.9],'pose-0':[86.6,73.1],'pose-1':[88.8,72.2],'pose-3':[86.5,70.7]};
 const[x,y]=anchors[family];
 return g('gpt-r12-original-shoulder-linked-clasp',
  p('M-.9-.55L.5-1.05L.92-.1L-.43.48Z','#d4c2df','#9479a8',.14)+
  [[0,0,.47,.59],[.66,.7,.4,.56],[-.2,1.12,.41,.53]].map(([cx,cy,rx,ry])=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#876c9c" stroke-width=".22"/>`+l(`M${cx-rx*.6} ${cy-.27}Q${cx-.1} ${cy-ry-.05} ${cx+rx*.6} ${cy-.31}`,'#fff8ff',.12)).join(''),`translate(${x} ${y})`);
}
