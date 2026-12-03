import {doc, path as shape, line} from './classic-remake-kit.mjs';

const scenes = {
  kimi: {name:'月谱练习室', colors:['#d9d7ef','#bebcdb','#8a8db2','#faf0dd'], motif:'M19 63c-11 11-5 27 12 23-12 13-32 3-31-10 0-7 7-13 19-13Z M114 91h18v1h-18z M113 96h17v1h-17z M111 101h16v1h-16z'},
  seed: {name:'浮晶演示台', colors:['#cadfef','#a6cdd7','#6e9db4','#d9fff2'], motif:'M13 54l9 14-7 15L5 69Z M117 85l14 8-5 19-12-9Z M18 128l9 8-10 16-7-13Z'},
  mistral: {name:'绯金回廊', colors:['#f4dfcd','#dcaa99','#ab6c60','#fff0be'], motif:'M6 45h26v7H6z M9 52h6v96H9z M17 54h4v92h-4z M109 54h6v88h-6z M119 50h11v99h-11z'},
  llama: {name:'绒云午后', colors:['#f3eada','#d9cdbc','#998ca1','#fffaf1'], motif:'M1 68h9v-4h9v4h8v8H1z M110 60h8v-4h10v4h9v8h-27z M3 121h9v-4h10v4h6v8H3z'},
  minimax: {name:'珊瑚放映室', colors:['#f1d7d2','#d3a4ac','#9e7089','#ffe7c9'], motif:'M5 51h24v16H5Z M8 54h3v2H8Z M16 54h3v2h-3Z M24 54h3v2h-3Z M111 87h24v16h-24Z M116 91l11 5-11 4Z'},
  hunyuan: {name:'霜窗雪台', colors:['#d8eaf1','#a9cedb','#739db0','#ffefdc'], motif:'M18 51h2v22h-2z M8 61h22v2H8z M115 76h2v24h-2z M105 86h22v2h-22z M14 125h2v14h-2z M8 131h14v2H8z'},
};

function star(x,y,color){
  return shape(`M${x} ${y-3}h1v2h2v1h-2v2h-1v-2h-2v-1h2Z`,color);
}

export function expansionScene(id){
  const scene=scenes[id];
  if(!scene)return null;
  const [sky,floor,trim,light]=scene.colors;
  const background=shape('M0 0h140v226H0Z',sky)+
    shape('M0 175h140v51H0Z',floor)+
    shape('M0 0h140v22h-4V5H4v17H0Z M0 162h4v55h132v-55h4v64H0Z',trim)+
    line('M4 13h132M4 174h132M4 179h132M14 212 39 182M126 212l-25-30',light,.8)+
    shape(scene.motif,trim)+
    star(12,39,light)+star(125,43,light)+star(22,115,light)+star(128,133,light);
  const effect=[[27,37],[111,51],[10,98],[131,119],[27,169],[110,182],[18,203],[123,211]]
    .map(([x,y],i)=>star(x,y,i%3===0?light:floor)+shape(`M${x+4} ${y+3}h1v1h-1Z`,light)).join('');
  return {name:scene.name, background:doc(background,scene.name), effect:doc(effect,`${scene.name} · 闪光`)};
}
