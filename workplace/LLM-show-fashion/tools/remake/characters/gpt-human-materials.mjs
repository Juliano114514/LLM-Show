import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

export function gptPointedEar(face){
 const nativeEars=/<use\b[^>]*\bxlink:href="#base-450-shape0"[^>]*\/>/;
 if(!nativeEars.test(face))throw new Error('GPT native face ear source missing');
 const shell='M79.5 39.11C82.15 39.42 84.38 38.16 86.61 37.34C88.06 36.77 89.75 36.61 91.57 36.04C90.03 37.77 88.97 39.82 87.22 41.58C85.53 43.22 83.77 44.63 81.63 44.9C80.03 45.11 78.88 45.18 78.32 44.78Z';
 const rim='M81.06 39.11C83.09 39.25 84.83 38.05 86.61 37.34C88.06 36.77 89.75 36.61 91.57 36.04C90.03 37.77 88.97 39.82 87.22 41.58C85.53 43.22 83.77 44.63 81.63 44.9L79.25 45.01';
 const ear=g('gpt-r49-temple-pointed-ear',
  '<defs><linearGradient id="gpt-r49-ear-cartilage" gradientUnits="userSpaceOnUse" x1="79.6" y1="43.8" x2="89.1" y2="36.8"><stop stop-color="#fbe2cc"/><stop offset=".43" stop-color="#ffd2b8"/><stop offset=".8" stop-color="#f0af9a"/><stop offset="1" stop-color="#ffe6d4"/></linearGradient></defs>'+
  p(shell,'url(#gpt-r49-ear-cartilage)')+
  p('M82.06 40.29C84.52 40.28 86.4 38.87 88.84 37.71C87.38 39.56 86.73 40.81 85.22 41.81C84.16 42.59 83.06 42.91 82.43 43.66C82.66 42.26 83.81 41.64 82.06 40.29Z','#e9a18b','none',0,'opacity=".68"')+
  p('M81.65 42.03C82.67 41.75 83.18 42.35 82.83 43.08C82.5 43.66 81.69 43.98 80.74 44.1C81.17 43.65 81.35 42.8 81.65 42.03Z','#ffddc3')+
  l('M83 39.89C84.62 39.63 86.19 38.56 87.5 38.1','#fff0df',.28)+l(rim,'#e19f81',.43));
 // Replace the right ear where the native 450 layer sits under the cheek.
 // The exact left ear and the other face layers still use their source paint.
 return face.replace(nativeEars,source=>clip('gpt-r49-native-left-ear','M0 0H72V226H0Z',source)+ear);
}

// The grooves cut out horn paint so the selected hair can return over the
// socket in its original color. Both root ends follow separate crown arcs.
export function gptStoneHorns(){
 const horns={
  left:{
   tip:'52.39 10.17',
   outside:'M58.2 32.73C55.86 31.97 54.24 30.57 53.23 28.79L52.21 27.62C52.22 26.69 51.68 25.7 51.42 24.78L50.86 23.8C51.26 22.59 51.48 21.5 51.42 20.56C52.28 18.76 53.34 17.2 53.52 15.32C53.74 13.51 53.18 11.73 ',
   inside:'C54.9 11.88 56.16 14.64 55.92 17.42C55.78 19.02 55.54 20.34 56.08 21.89L56.82 22.86C56.89 24.29 57.65 25.17 58.3 25.97L59.04 26.37C59.75 27.39 60.62 28.6 61.26 29.76C61.3 31.32 60.28 33 59.28 33.38',
   light:'M52.9 11.68C54.62 13.77 54.95 15.57 54.66 17.55C54.52 19.21 53.61 21.63 54.08 23.22C53.32 22.83 53.05 22.19 53.2 20.93C53.43 19.21 54.24 17.34 54.24 15.6C54.32 14.01 53.62 12.86 52.9 11.68Z M54.33 24.27C54.99 24.57 55.85 25.22 56.63 26.22C57.33 27.2 57.74 28.23 57.83 29.47C56.71 28.98 55.76 28 55.2 26.96C54.86 26.3 54.63 25.18 54.33 24.27Z',
   returnFace:'M51.59 20.63C51.92 22.45 52.97 23.69 53.57 25.21C54.17 26.99 55.64 28.47 56.74 29.3C57.82 30.24 58.97 31.56 58.36 33.55C56.94 33.62 55.11 32.62 54.18 31.34C52.45 29.21 50.01 25.43 50.86 23.8Z',
   ridges:'M53.63 17.79C54.31 17.62 55.01 17.82 55.84 18.18M51.71 22.03C52.62 21.7 53.18 21.94 53.81 22.32M56.04 23.63C55.43 23.45 55.04 23.47 54.61 23.61M52.79 26.74C53.44 26.32 54.12 26.3 54.88 26.53M58.83 27.61C58.17 27.33 57.45 27.4 57.02 27.6',
   contact:'M58.04 31.44C58.69 30.56 59.1 29.23 59.93 28.63C60.57 28.2 61.26 28.45 61.65 28.78C61.43 29.82 61.29 30.64 60.71 31.48C60.14 32.49 59.6 33.28 58.75 33.7C59.08 32.89 59.4 32.33 59.65 31.52C59.07 31.91 58.63 32.13 58.02 32.22Z',
   cut:'M57.9 34.47C58.41 32.64 58.74 31.29 59.31 29.97C59.79 28.85 60.39 28.27 61.1 27.87C60.61 28.51 60.21 29.21 59.99 30.1C59.62 31.68 59.34 33.09 59.07 34.51Z M59.57 34.34C60.07 32.47 60.66 31.48 61.56 30.37C61.16 31.45 60.82 32.66 60.77 34.37Z M56.77 33.63C57.31 31.8 57.43 30.35 58.18 29.06C58.63 28.26 59.31 27.75 59.98 27.46C59.37 28.07 58.91 28.72 58.58 29.51C58.1 30.62 57.84 32.13 57.57 33.71Z',
   lockShadow:'M57.37 31.37C57.57 30.01 58.43 28.52 59.36 27.95',
   tone:['#aa96b6','#e9dfec','#f7f1f4','#c2b1d0'],
  },
  right:{
   tip:'52.47 8.72',
   outside:'M58.28 32.6C56.31 31.57 54.72 29.88 53.76 28.24L52.69 27.3C52.64 26.34 52.15 25.48 51.8 24.51L51.26 23.54C51.58 22.65 51.78 21.31 51.59 20.44C52.12 18.82 53.08 17.37 53.34 15.55C53.66 13.11 53.5 10.77 ',
   inside:'C55.06 10.51 56.29 13.84 56 16.61C55.76 18.62 55.87 20 56.49 21.25L57.29 22.22C57.55 23.74 58.01 24.24 58.8 25.05L59.65 25.62C60.15 26.99 61.38 28.11 61.97 29.28C61.68 31.08 60.38 32.96 59.42 33.39',
   light:'M53.05 10.19C54.53 12.32 54.91 14.66 54.56 16.54C54.19 18.71 54.41 20.02 54.99 21.93C53.99 21.51 53.49 20.7 53.4 19.44C53.35 18.14 53.88 16.39 53.95 14.77C54.03 13.04 53.71 11.42 53.05 10.19Z M55.41 23.32C56.3 23.62 57.23 24.23 57.96 25.28C58.73 26.39 59.06 27.65 59.22 28.89C58.23 28.41 57.61 27.57 57.05 26.58C56.5 25.52 56.12 24.52 55.41 23.32Z',
   returnFace:'M51.86 19.94C52.04 22.19 53.03 23.96 54.05 25.11C54.82 26.18 55.45 27.49 56.56 28.45C57.8 29.45 58.88 31.2 58.78 33.17C57.53 32.84 56.07 31.85 55.09 30.28C53.14 28.56 51.1 25.58 51.26 23.54Z',
   ridges:'M53.63 16.54C54.31 16.34 54.97 16.51 55.75 16.86M52.05 21.11C52.83 20.97 53.62 21.23 54.15 21.56M56.89 23.31C56.39 23.05 55.94 23.01 55.59 23.09M53.32 26.38C54 26.04 54.6 26.13 55.15 26.33M59.54 27.25C59.19 27.07 58.66 27.08 58.3 27.2',
   contact:'M58.27 32.06C58.81 31.29 59.2 29.73 60.1 28.84C60.58 28.38 61.41 28.08 62.29 28.32C61.75 29.09 61.54 30.11 61.18 30.98C60.58 32.34 59.75 33.44 58.88 33.72C59.25 32.99 59.44 32.48 59.62 31.97C59.13 32.15 58.64 32.27 58.27 32.06Z',
   cut:'M58.35 34.48C58.62 32.53 59.25 31.02 59.82 29.89C60.42 28.68 60.96 28.38 61.86 27.89C61.15 28.62 60.86 29.36 60.53 30.4C60.1 31.73 59.78 33.07 59.51 34.48Z M60.21 34.59C60.35 33.09 60.88 31.88 61.94 30.77C61.39 32.12 61.3 33.16 61.1 34.72Z',
   tone:['#ab97bb','#ded2e6','#f6f0f6','#c7b9d4'],
  },
 };
 return g('gpt-r60-crown-side-dragon-horns',Object.entries(horns).map(([side,horn])=>{
  const id='gpt-r60-horn-'+side;
  const outside=horn.outside+horn.tip;
  const bone=outside+horn.inside+'Z';
  const [shadow,middle,pearl,turn]=horn.tone;
  const defs=`<defs>
   <linearGradient id="${id}-tone" gradientUnits="userSpaceOnUse" x1="51.1" y1="25.8" x2="58.5" y2="23.5"><stop stop-color="${shadow}"/><stop offset=".34" stop-color="${middle}"/><stop offset=".66" stop-color="${pearl}"/><stop offset="1" stop-color="${turn}"/></linearGradient>
   <linearGradient id="${id}-scalp" gradientUnits="userSpaceOnUse" x1="53.2" y1="29.15" x2="55.35" y2="33.77"><stop stop-color="white"/><stop offset=".49" stop-color="white" stop-opacity=".59"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
   <linearGradient id="${id}-pressure" gradientUnits="userSpaceOnUse" x1="59.2" y1="28.35" x2="61.8" y2="33.65"><stop stop-color="#513b5a" stop-opacity=".03"/><stop offset=".37" stop-color="#584562" stop-opacity=".44"/><stop offset="1" stop-color="#63516d" stop-opacity="0"/></linearGradient>
   <mask id="${id}-root" maskUnits="userSpaceOnUse" x="49" y="6" width="15" height="30">${p('M49 6H64V36H49Z',`url(#${id}-scalp)`)}${p(horn.cut,'#000')}</mask>
  </defs>`;
  const paint=p(bone,`url(#${id}-tone)`)+clip(id+'-body',bone,
   p(horn.returnFace,'#a995bc','none',0,'opacity=".3"')+
   p(horn.light,'#fffbf9','none',0,'opacity=".72"')+
   l(horn.ridges,'#a18aad',.24,'opacity=".67"')+
   (horn.lockShadow?l(horn.lockShadow,'#806b94',.28,'opacity=".53"'):''))+
   l(outside,'#8b749a',.41)+l(`M${horn.tip}${horn.inside}`,'#9f8bae',.26);
  return g(id,defs+p(horn.contact,`url(#${id}-pressure)`)+`<g mask="url(#${id}-root)">${paint}</g>`,side==='right'?'translate(140 0) scale(-1 1)':'');
 }).join(''));
}
