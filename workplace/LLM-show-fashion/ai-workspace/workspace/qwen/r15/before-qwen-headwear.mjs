import {group, line, path} from '../../fashion-brushwork.mjs';

const clasp='<g transform="translate(-7 3)">';
const oldDrop='<g transform="translate(-9 6)">';

function hatBrim(){
 const defs=`<defs>
  <linearGradient id="qw-hat-brim-silk" x1="0" y1="0" x2=".18" y2="1"><stop stop-color="#fff4e9"/><stop offset=".37" stop-color="#eee6e9"/><stop offset=".73" stop-color="#bec1d4"/><stop offset="1" stop-color="#898eac"/></linearGradient>
  <linearGradient id="qw-hat-brim-contact" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#32374f" stop-opacity=".9"/><stop offset="1" stop-color="#343951" stop-opacity="0"/></linearGradient>
 </defs>`;
 return group('qwen-hat-seated-pleated-brim',defs+
  path('M-9.5 4.7C-4.5 3.3 2.2 2.8 9.6 1.7C10.3 3.1 9.9 5 8.7 5.9C5.3 8.2-2.1 8.1-7.8 7.4C-9.2 7.2-10.3 6-9.5 4.7Z','url(#qw-hat-brim-contact)')+
  path('M-10.9 2.9C-5.4 2.2 1.4 1.5 6.3.7C8.2.4 9.1-.7 10.4-.7C12.1-.6 12.2 1.7 10.8 2.6C10.8 3.6 10.1 4.2 9.2 4.4C8.9 5.3 7.4 5.7 6.4 5.3C5.7 6.1 4.3 6.2 3.3 5.8C2.3 6.5.4 6.6-.5 6.1C-1.9 6.9-3.4 6.5-4.2 6.2C-5.9 6.8-7.4 6.4-8 6.1C-9.3 6.4-10.4 6.2-11 5.5Z','url(#qw-hat-brim-silk)','#7e778b',.21)+
  path('M-8.4 3.3C-8.3 4.2-8.1 4.9-7.7 5.7L-8.9 5.9C-9.2 5.1-9.1 4.3-8.4 3.3ZM-3.7 2.8C-3.8 4-3.7 5-3.1 6.1L-4.2 6.2C-4.8 4.9-4.5 3.8-3.7 2.8ZM1 2.4C.7 3.7.8 4.7 1.6 5.9L.3 6.1C-.3 4.9-.1 3.4 1 2.4ZM6.3 1.6C5.9 2.9 6.3 4 7.1 5.2L6 5.4C5.1 4.1 5.2 2.8 6.3 1.6ZM10.4.1C9.5.8 9.3 1.8 9.9 2.9L9.2 4.4C8.1 2.9 8.8 1.2 10.4.1Z','#9197b5','none',0,'opacity=".6"')+
  line('M-10.1 3.1C-3.9 2.4 2.9 1.6 7.3.8C8.2.6 8.9.2 9.6-.1','#d3b380',.27)+
  line('M-6.5 3.5Q-7.2 4.5-6.5 5.4M-1.7 2.9Q-2.2 4.2-1.5 5.5M3.4 2.6Q2.8 3.7 3.6 4.9M7.8 1.8Q7.3 2.7 7.9 3.7','#fff8f1',.25));
}

function hatRibbon(){
 const defs=`<defs><linearGradient id="qw-r44-hat-ribbon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbf6f3"/><stop offset=".38" stop-color="#d4d8e7"/><stop offset=".71" stop-color="#a6adc9"/><stop offset="1" stop-color="#e8e5ef"/></linearGradient></defs>`;
 const ribbon='#747f9f',finish='#f9f4f5';
 return group('qwen-r44-hat-crest-silk-bow',defs+
  path('M-8.2 3.8C-10.5 2.1-15 2.8-15.9 5.2C-16.2 6.6-14.7 8.1-12.9 8.4C-11.3 8.3-9.7 7.1-8.3 5.8Z','url(#qw-r44-hat-ribbon)',ribbon,.24)+
  path('M-10.6 5.6C-12.4 5.4-14.5 5.9-15.4 6.6C-14.6 7.5-13.5 7.8-12.4 7.4C-11.8 7-11.2 6.4-10.6 5.6Z','#a1a9c4')+
  path('M-9 6C-10.5 7.6-12.9 8.6-15.4 9.6L-14.3 12.4C-11.8 11.2-10 9.6-8.7 7.2Z','url(#qw-r44-hat-ribbon)',ribbon,.23)+
  path('M-9.1 6.8C-9.6 9.7-10.7 12.4-11.9 14.2L-9.5 15.2C-8.1 12.3-7.8 9.8-8 7Z','url(#qw-r44-hat-ribbon)',ribbon,.24)+
  line('M-15 5.4C-13.6 4.4-12.4 4-11 4.2M-14.4 10.9C-12.2 9.9-11.1 9-10 7.9M-10.6 13.7C-9.9 12.5-9.2 10.9-9 9.1',finish,.16));
}

function hatPendant(){
 const defs=`<defs>
  <linearGradient id="qw-r44-hat-bead-blue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c5d4ed"/><stop offset=".52" stop-color="#8198cc"/><stop offset="1" stop-color="#40548e"/></linearGradient>
  <linearGradient id="qw-r44-hat-tassel-silk" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#445993"/><stop offset=".38" stop-color="#aabde7"/><stop offset=".63" stop-color="#7c97cb"/><stop offset="1" stop-color="#455b93"/></linearGradient>
 </defs>`;
 const gold='#a88c66';
 return group('qwen-r44-hat-gravity-pendant',defs+
  line('M0-.8C-.15.9-.19 2.1 0 3.5M0 4.85V6.9',gold,.29)+
  '<ellipse cx="0" cy=".9" rx=".58" ry=".64" fill="#f4ecde" stroke="#a68e6d" stroke-width=".16"/>'+
  '<ellipse cx="-.08" cy="2.5" rx=".45" ry=".51" fill="#e8e3e9" stroke="#a68e6d" stroke-width=".14"/>'+
  path('M0 3.32L.79 4.22L0 5.17L-.78 4.19Z','url(#qw-r44-hat-bead-blue)','#8c7256',.19)+
  line('M-.29 4.03L-.04 3.72','#e9eef7',.13)+
  path('M-.41 6.49Q0 6.19.41 6.49L.53 7.28H-.53Z','#d2b58d','#9d805e',.13)+
  path('M-.51 7.17C-.64 8.47-.98 9.93-1.25 12C-.64 12.68.71 12.76 1.17 12.18C.95 10.41.57 8.84.53 7.17Z','url(#qw-r44-hat-tassel-silk)','#495781',.22)+
  line('M-.23 7.72C-.27 9.2-.5 10.68-.65 11.97M.24 7.79C.34 9.03.46 10.68.57 12.02','#e5eafb',.12,'opacity=".72"'),
  'translate(-13.2 9.4) rotate(26)');
}

export function qwenHatOrnaments(headwear){
 // Keep the existing clasp and crown. The inherited tassel is a flat group
 // in the same local coordinate system, so it can be exchanged independently.
 const dropStart=headwear.indexOf(oldDrop);
 const dropEnd=headwear.indexOf('</g>',dropStart);
 if(headwear.indexOf(clasp)<0||dropStart<0||dropEnd<0)throw new Error('Qwen hat clasp or tassel anchor is missing');
 const ornamented=headwear.slice(0,dropStart)+hatPendant()+headwear.slice(dropEnd+'</g>'.length);
 const band=/<path d="M-11,3Q0,0 10,1[^"]*"[^>]*\/><path d="M-10,4Q-1,1 9,2[^"]*"[^>]*\/>/;
 const bandFinish=/<path d="M-1 2Q3 \.9 8\.7 2[^"]*"[^>]*\/><path d="M-\.5 2\.3Q4 1\.3 8\.2 2\.2[^"]*"[^>]*\/>/;
 if(!band.test(ornamented)||!bandFinish.test(ornamented))throw new Error('Qwen hat band or band finish is missing');
 return ornamented.replace(band,hatBrim()).replace(bandFinish,'').replace(clasp,hatRibbon()+clasp);
}
