import fs from 'node:fs';
import crypto from 'node:crypto';
const p=(d,f,opacity=1)=>`<path d="${d}" fill="${f}" fill-opacity="${opacity}"/>`;
const shade=(d,a)=>p(d,'#66728c',a);

// Native1017384 pressure construction is studied as a continuous garment:
// an intact base, long waist-root planes, overlapping alpha, then deep returns.
// Coordinates below are rebuilt for THIS waist-hung apron, not copied placket
// paint and not a rotated sleeve/three-scallop native skirt.
export function deepseekApronVolume(outline,step=3){
 // R08 native studies: 1001072-442 pressure fork and 1018139-421
 // layer returns. Unequal folds leave the two waist suspension points;
 // the loose cotton middle and lower returned edge remain independent.
 const defs=`<defs>
  <linearGradient id="ds-apron-volume-base" gradientUnits="userSpaceOnUse" x1="47" y1="140" x2="89" y2="145"><stop stop-color="#d8deea"/><stop offset=".2" stop-color="#f7f7fb"/><stop offset=".58" stop-color="#fffefd"/><stop offset="1" stop-color="#cbd2e0"/></linearGradient>
  <linearGradient id="ds-r08-cotton-turn" gradientUnits="userSpaceOnUse" x1="58" y1="127" x2="66" y2="131"><stop stop-color="#b8c1d2"/><stop offset=".48" stop-color="#d4d8e4"/><stop offset="1" stop-color="#f2f2f8"/></linearGradient>
  <linearGradient id="ds-r08-cotton-diagonal-valley" gradientUnits="userSpaceOnUse" x1="71" y1="131" x2="75.3" y2="134"><stop stop-color="#b8c2d4"/><stop offset=".42" stop-color="#d0d5e2"/><stop offset="1" stop-color="#f0eff6"/></linearGradient>
  <clipPath id="ds-apron-own-pressure-field"><path d="${outline}"/></clipPath>
 </defs>`;
 const roots=p('M57.5 104.3C62.1 109.9 70.7 112.3 78.84 109.1C75.6 113.4 70.2 115.1 66.17 113.71C61.65 112.16 58.49 108.81 57.5 104.3Z','#c1c9d9',.85)+
  p('M80.92 104.7C78.82 111.63 71.53 116.43 63.8 118.45C69.59 118.77 75.55 116.46 78.82 112.6C80.4 110.32 80.67 107.76 80.92 104.7Z','#abb9ce',.62)+
  p('M59.58 108.9C64.3 112.31 69.37 113.45 74.26 111.94C70.43 114.47 64.67 114.48 59.58 108.9Z','#fffefd',.96)+
  p('M80.02 108.38C77.1 114.21 70.95 117.61 65.34 118.83C69.97 118.59 76.49 116.21 79.12 112.65Z','#faf9fd');
 const longFolds=p('M58.1 105.6C56.8 115.4 55.2 123.6 56.3 131.1C57.2 137.4 60.8 142.2 65.3 146.3C58.3 142.8 54.2 135.2 54.7 128.4C54.8 120.2 56.7 112.2 58.1 105.6Z','url(#ds-r08-cotton-turn)')+
  p('M59.32 114.74C57.62 125.42 59.71 135.2 65.3 141.85C61.73 134.04 61.4 125.19 62.5 118.5Z','#fffefa',.94)+
  p('M80.9 106.2C80.6 118.3 75.98 125.93 69.41 133.91C64.98 139.53 62.65 145.94 63.83 153.12C60.51 146.37 61.76 140.66 65.74 134.56C72 125.37 77.12 117.78 80.9 106.2Z','url(#ds-r08-cotton-diagonal-valley)',.91)+
  p('M78.77 117.93C75.77 125.42 70.25 131.67 67.51 137.21C65.67 141.02 65.31 144.78 65.99 147.55C65.95 141.76 69.51 137.66 72.46 133.48C75.52 129.11 77.59 123.39 78.77 117.93Z','#fefcfb')+
  p('M79.22 120.01C78.09 130.6 76.32 138.3 72.02 146.7C75.59 143.76 79.09 136.4 79.75 130.72C80.17 126.21 80.03 123.37 79.22 120.01Z','#b5c0d3',.55)+
  p('M53.13 131.82C49.93 141.46 50.17 151.51 54.7 158.22C52.15 150.44 53.17 142.78 55.39 135.02Z','#d2d6e3',.9)+
  p('M82.14 135.6C85.21 144.64 87.2 153.03 84.69 160.09C86.23 155.91 82.75 150.09 81.3 145.53C80.43 142.76 80.73 139.43 82.14 135.6Z','#c1cbdc',.67);
 const returned=p('M49.2 149.9C48.1 157 51.8 164.8 58.2 169.7C64.7 174.5 72 175 79.1 172.2C71.3 177.1 62.8 176 56.1 171.2C49.5 166.4 46.9 157.8 49.2 149.9Z','#b5c0d3',.73)+
  p('M53.07 160.93C55.9 167.16 62.14 171.16 68.76 171.69C64.11 172.72 55.95 169.31 53.07 160.93Z','#fffdfb')+
  p('M48.02 157.84C49.11 165.51 54.88 171.95 62.46 174.35C69.97 176.74 78.04 174.13 84.37 168.35C79.11 174.7 71.43 177.22 63.43 175.31C54.83 173.27 49.24 166.9 48.02 157.84Z','#edf0f7')+
  shade('M83.66 153.59C85.52 162.14 82.44 168.45 76.7 171.62C84.5 169.44 88.77 161.96 83.66 153.59Z',.17);
 const localReturns=p('M55.95 125.63C56.01 130.25 57.9 134.74 61.16 137.86C58.56 136.65 56.07 134.06 55.31 131.54C55 129.47 55.21 127.78 55.95 125.63Z','#afbdd1',.57)+
  p('M76.44 119.45C74.71 123.36 71.89 126.05 68.82 127.84C71.4 127.25 74.27 125.6 75.72 123.74C76.53 122.39 76.57 120.94 76.44 119.45Z','#aab9ce',.48)+
  p('M69.71 127.53C72.13 126.24 73.86 124.92 75.2 123.33C74.38 125.26 72.64 127.21 69.71 127.53Z','#fffefa',.96)+
  p('M52.63 161.91C54.77 165.52 58.58 168.29 62.15 168.77C59.35 169.3 55.04 166.95 53.3 164.63C52.87 163.81 52.63 162.82 52.63 161.91Z','#aebcd1',.53)+
  p('M54.11 164.43C55.63 166.9 58.59 168.14 61.04 168.86C58.16 168.98 55.54 167.78 54.11 164.43Z','#fffefa');
 const layeredCotton=`<g data-component="deepseek-r10-cotton-overlapping-short-returns">`+
  p('M56.76 141.17C59.83 147.68 64.07 150.24 69.1 149.67C72.56 149.17 75.03 147.38 77.23 144.77C75.89 149.24 72.54 152.1 68.76 152.39C63.54 152.63 59.12 148.52 56.76 141.17Z','#c1c9d8',.77)+
  p('M60.3 146.91C63.16 150.05 67.04 151.12 70.14 150.15C67.36 152.05 63.38 151.25 60.3 146.91Z','#fffefd')+
  p('M75.86 145.9C73.6 150.17 71.35 151.69 68.22 152.34C71.17 152.86 74.28 151.07 75.5 148.65C75.86 147.82 75.98 146.9 75.86 145.9Z','#a9b7cc',.61)+
  p('M52.7 148.75C51.3 154.82 53.3 160.79 57.25 163.62C54.46 159.88 54.52 156.18 54.51 152.64C54.36 151.01 53.68 149.6 52.7 148.75Z','#cbd3e0')+
  p('M76.84 167.23C79.57 166.15 81.33 163.85 82.48 161.6C82.6 165.36 80.56 168.34 77.73 169.05C74.73 169.69 71.52 169.25 68.9 168.18C71.68 168.78 74.49 168.4 76.84 167.23Z','#b9c5d6',.69)+
  p('M73.12 168.64C76.14 168.93 79.06 168.08 81.02 166.48C79.75 169.31 75.39 170.04 73.12 168.64Z','#fffefd')+'</g>';
 const seams=`<path d="M57.61 112.8C56.38 117.82 55.72 122.94 55.85 127.51M55.99 130.73Q56.4 134.13 57.82 136.78M78.62 117.82Q76.18 124.12 72.97 128.59M65.88 139.64Q63.87 145.18 64.61 148.36M49.78 154.21Q50.07 158.06 51.55 160.93" fill="none" stroke="#a6b4ca" stroke-width=".13" stroke-linecap="round"/>`;
 return `<g data-component="deepseek-apron-continuous-volume">${defs}${p(outline,'url(#ds-apron-volume-base)')}<path d="${outline}" fill="none" stroke="#98a5ba" stroke-width=".2"/><g clip-path="url(#ds-apron-own-pressure-field)">${step>=1?roots:''}${step>=2?longFolds:''}${step>=3?returned+localReturns+layeredCotton+seams:''}</g></g>`;
}
export function apronVolumeProvenance(){
 const source='ai-workspace/workspace/research/official-female-catalog/extracted/1017384-430.swf/frames/1.svg',bytes=fs.readFileSync(new URL('../../../'+source,import.meta.url));
 return {source,sourceSha256:crypto.createHash('sha256').update(bytes).digest('hex'),kind:'Native-informed cotton pressure construction, newly rebuilt geometry',r08Studies:[{source:'1001072-442 p0.s13',use:'Actually viewed the converging waist pressure fork; new unequal root folds are authored for our apron.'},{source:'1018139-421 layer return',use:'Actually viewed the independent folded faces and narrow inner returns; new cotton low hem has its own short return.'},{source:'1017290-421 full long skirt',use:'Actually viewed long waist-rooted force lines and matte plane transitions; our heavy blue cloth keeps its own pattern and grip root.'}],use:'Studied original full waist-hung skirt paths2..11: uninterrupted base, long pressure groups7/8/9/10 and deep narrow returns6/11. R08 own apron waist roots(57.5,104.3)/(80.92,104.7), unequal diagonal pressure valleys, long returned fold(63.83,153.12) and lower hem near y175 replace the earlier apron pressure coordinates. No source d/three scallops/red lace/placket is pasted or rotated into the apron. Cotton opacity and complete curved planes are rebuilt for the own apron; original source borrowing does not establish an art score.'};
}
