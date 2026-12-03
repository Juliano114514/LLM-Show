import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

export function gptVolumeWings(){
 const shape='M61.36 67.64C58.2 67.51 56 68.89 54 70C39 74 20 92 15 123C21 110 29 108 36 114C34 101 43 96 50 103C48 90 53 83 59 82C58.31 78.25 59.44 75.5 63.1 73.83C63.99 72.21 63.53 68.76 61.36 67.64Z';
 const defs='<defs><radialGradient id="gpt-r4-wing-dome" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(15 -18 7 13 34 93)"><stop stop-color="#e9dcef"/><stop offset=".55" stop-color="#d2bbdf"/><stop offset="1" stop-color="#b39ac8"/></radialGradient><linearGradient id="gpt-r4-wing-rib" gradientUnits="userSpaceOnUse" x1="34" y1="88" x2="38" y2="92"><stop stop-color="#9d7fb4"/><stop offset=".48" stop-color="#c9b2db"/><stop offset="1" stop-color="#9477ad"/></linearGradient><radialGradient id="gpt-r4-wing-root" gradientUnits="userSpaceOnUse" cx="56" cy="75" r="11"><stop stop-color="#a184ba" stop-opacity=".48"/><stop offset="1" stop-color="#a184ba" stop-opacity="0"/></radialGradient></defs>';
 const ribs=p('M54.2 70.2C38 78.7 22.7 98.4 15.4 122L16 121.2C23.3 99.3 38 81.8 54.55 71.1Z','url(#gpt-r4-wing-rib)')+
  p('M53.2 75.4C42.3 85.4 35.6 100 35.8 113.8L36.3 112.8C36.7 99.8 43 85.9 53.7 76.2Z','url(#gpt-r4-wing-rib)')+
  p('M54.9 78.1C48.1 86.2 47.2 94.5 50 102.7L50.4 101.7C48.6 93.4 49.7 86.2 55.5 78.7Z','url(#gpt-r4-wing-rib)');
 const shoulderReturn=g('gpt-r49-wing-scapula-return',
  '<defs><linearGradient id="gpt-r49-wing-scapula" gradientUnits="userSpaceOnUse" x1="57" y1="67" x2="60" y2="80"><stop stop-color="#f9f1fc"/><stop offset=".25" stop-color="#e4d5ed"/><stop offset=".62" stop-color="#b49acb"/><stop offset="1" stop-color="#a98cbe" stop-opacity=".74"/></linearGradient></defs>'+
  p('M61.51 67.8C57.27 68.45 55.48 70.56 53.48 71.58C49.78 73.4 45.3 75.01 41.3 79.66C46.01 76.45 50.24 76.97 54.3 74.58C57.53 72.66 59.65 72.39 63.42 73.66C63.57 71.34 63.48 69.55 61.51 67.8Z','url(#gpt-r49-wing-scapula)')+
  p('M60.74 73.55C58.22 74.89 55.93 75.07 53.82 76.55C50.56 78.74 48.41 82.77 47.97 85.52C51.45 80.52 55.96 78.42 59.79 78.6C59.73 76.16 60.37 74.39 60.74 73.55Z','#a98bbd','none',0,'opacity=".4"')+
  l('M60.87 68.62C57.51 69.19 56.23 71.31 53.68 72.47C49.48 74.31 45.37 76.01 42.71 78.46','#fff7ff',.25)+
  l('M55.18 76.22C52.75 77.53 50.57 79.59 49.49 82.55','#f8effc',.16,'opacity=".75"'));
 // The membrane spans between the retained ribs. Its broad transmitted field
 // and shallow transverse tension arcs differ from the opaque hanging sleeves.
 // Keep the original perimeter and rib/socket paths: this is paint, not a pose edit.
 const tensionDefs='<defs><radialGradient id="gpt-r21-transmitted-bay" gradientUnits="userSpaceOnUse" cx="30" cy="100" r="24" gradientTransform="translate(2 6) scale(.96 .94)"><stop stop-color="#f4eaf8" stop-opacity=".08"/><stop offset=".56" stop-color="#d8c2e6" stop-opacity=".14"/><stop offset="1" stop-color="#a98bbe" stop-opacity=".48"/></radialGradient><linearGradient id="gpt-r21-taut-return" gradientUnits="userSpaceOnUse" x1="31" y1="100" x2="29" y2="110"><stop stop-color="#b798cc" stop-opacity="0"/><stop offset=".7" stop-color="#b798cc" stop-opacity=".12"/><stop offset="1" stop-color="#a083b6" stop-opacity=".33"/></linearGradient></defs>';
 const tension=clip('gpt-r21-taut-bays',shape,
  p('M51.9 75.7C38.8 85 29.9 97.9 23.9 111.8C27.9 107.5 32 107.9 35.5 111.2C36.6 99.6 43.4 85.5 51.9 75.7Z','url(#gpt-r21-transmitted-bay)')+
  p('M51.8 79.4C43.7 89.2 40.3 97.2 38.4 105.4C42.4 99.3 46.3 97.9 49.1 101C47.7 92.2 48.9 85.6 51.8 79.4Z','#baa0cc','none',0,'opacity=".2"')+
  p('M22.4 108.1C27.5 100.5 33.3 97.8 38.7 97.9C34.8 100 32.4 103.3 31.1 107.9C27.7 106.7 24.7 107.1 22.4 108.1Z','url(#gpt-r21-taut-return)')+
  p('M38.4 100.9C41.8 94.5 45.8 91.8 49.2 92C47.2 94.2 46.6 96.5 47.8 99.4C44.8 97.7 41.5 98.6 38.4 100.9Z','#b39ac7','none',0,'opacity=".16"')+
  l('M24.6 103.6C29 98.6 34 95.8 39.8 95.5M41.1 94.1C43.2 90.9 45.7 88.9 48.7 88.1','#f8effc',.24,'opacity=".62"')+
  l('M22.7 109.4C27.1 105 30.9 104.7 34.4 107.1M39.3 102.3C42.1 98.5 45.5 97.4 48.4 99.1','#9879ae',.13,'opacity=".42"')+
  p(shape,'url(#gpt-r4-wing-root)')+shoulderReturn);
 const membrane=tensionDefs+p(shape,'url(#gpt-r4-wing-dome)','none',0,'opacity=".66"')+tension+
  l(shape,'#9780ab',.35)+ribs+
  // A fine scalloped lip rather than the former broad, opaque cloth-like band.
  p('M16.8 120.3C23.1 110 29.5 109.4 35.6 113.6L35.55 113.15C29 108.3 22.1 110.4 16.8 120.3Z','#9b7daf','none',0,'opacity=".8"')+
  p('M36.8 112C37.4 103.2 43.6 97.9 49.8 102.6L49.65 102.1C43.5 97.5 36.8 102.5 36.8 112Z','#9b7daf','none',0,'opacity=".8"')+
  l('M19.4 116.5C23.7 111.2 28.8 109.3 32.9 111.8M38.5 106.7C41.1 101.6 44.8 100.1 47.8 101.3','#f9efff',.19,'opacity=".74"')+
  l('M53.6 71.7C38.2 81.7 24.3 100.3 17 118.8M52.7 77.2C43 87.3 37.6 100.5 36.6 109.7','#ded0e9',.15,'opacity=".5"');
 return g('gpt-r4-volumed-membrane-wings',defs+membrane+g('gpt-r4-right-membrane-wing',namespace(membrane,'gpt-r4-mirror'),'translate(140 0) scale(-1 1)'));
}

export function replaceGptWings(svg){
 if(svg.includes('data-component="gpt-r4-volumed-membrane-wings"'))return svg;
 const open=/<g\b[^>]*\bid="[^"]*-membrane-wings"[^>]*>/.exec(svg);
 if(!open)throw new Error('GPT wing source group missing');
 const start=open.index,at=start+open[0].length;let depth=1;
 for(const m of svg.slice(at).matchAll(/<\/?g\b[^>]*>/g)){
  depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;
  if(!depth)return svg.slice(0,start)+open[0]+gptVolumeWings()+'</g>'+svg.slice(at+m.index+m[0].length);
 }
 throw new Error('Unclosed GPT wing source group');
}

export function gptTailCylinder(){
 const defs='<defs><linearGradient id="gpt-r51-tail-return-volume" gradientUnits="userSpaceOnUse" x1="94" y1="190" x2="105" y2="202"><stop stop-color="#856b9d" stop-opacity=".74"/><stop offset=".33" stop-color="#b69acd" stop-opacity=".38"/><stop offset=".59" stop-color="#fff8ff" stop-opacity=".63"/><stop offset="1" stop-color="#9579ac" stop-opacity=".42"/></linearGradient><radialGradient id="gpt-r51-root-contact" gradientUnits="userSpaceOnUse" cx="78.2" cy="110.8" r="18"><stop stop-color="#6e5a86" stop-opacity=".49"/><stop offset=".51" stop-color="#9d84b4" stop-opacity=".23"/><stop offset="1" stop-color="#9d84b4" stop-opacity="0"/></radialGradient></defs>';
 return g('gpt-r51-tail-continuous-volume',defs+
  p('M73.93 106.6C81.9 105.68 86.08 108.23 89.09 113.29C92.77 118.92 95.2 127.86 91.22 136.63C92.64 125.87 86.86 116.48 79.2 115.91L73.93 114.7Z','url(#gpt-r51-root-contact)')+
  p('M91.68 139.82C91.31 145.31 91.56 148.77 95.04 150.74C98.81 152.71 105.26 155.55 108.76 159.43C103.49 156.07 98.93 155.35 93.59 154.43C88.23 153.52 88.45 148.21 91.68 139.82Z','#b7a0cd','none',0,'opacity=".48"')+
  p('M103.73 166.13C111.64 170.82 114.12 179.32 110.1 190.12C106.95 198.55 98.23 207.82 89.72 213.04C84.13 215.52 78.76 215.38 75.38 212.27C73.57 210.61 73.68 207.99 75.21 206.23C76.02 207.91 77.53 208.69 79.77 208.88C87.8 209.26 97.38 202.07 102.31 193.81C107.15 185.71 108.2 178.56 104.88 173.53C101.6 168.55 96.54 166.48 90.33 166.32C96.27 165.15 99.93 164.95 103.73 166.13Z','url(#gpt-r51-tail-return-volume)')+
  p('M117.12 166.79C120.52 173.46 118.55 182.27 114.58 188.99C110.62 196.28 106.72 201.46 99.3 205.99C106.11 199.49 110.96 192.34 112.69 186.63C116.38 179.88 116.87 173.25 117.12 166.79Z','#9375ab','none',0,'opacity=".34"')+
  p('M77.04 210.79C80.73 211.35 86.21 209.71 90.63 207.27C88.71 209.45 85.13 211.81 81.91 212.48C79.65 212.52 78.21 211.92 77.04 210.79Z','#e8d9f0')+
  l('M79.06 212.13C82.22 212.41 85.67 211.35 88.01 210.04M95.71 205.47C98.66 203.34 101.88 200.29 103.61 197.84','#fff9ff',.27));
}
