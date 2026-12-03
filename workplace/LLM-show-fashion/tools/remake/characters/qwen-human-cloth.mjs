import {path as p,clip,group as g} from '../../fashion-brushwork.mjs';

// Local pressure and reflected-light volumes are attached to Qwen's existing
// chest, waist and overlapping robe boundaries. These are derived paint, not
// extra native items or a claim that procedural strokes establish a score.
export function qwenBodiceVolume(){
 const boundary='M66.6 54.3C63.1 55.8 58.6 58 56.1 62.1C54.7 66.1 54.1 71.3 55 75.5C56.8 79.6 59.5 84.7 60.7 89.5C66.6 92 74.8 92.4 81.1 89.7C81.1 84.3 80.3 80.9 82 77.3C84 73.3 84.5 68.4 81.4 62.2C79.5 59.1 75.4 57.8 73.7 54.4Z';
 return g('qwen-human-bust-waist-continuous-volume',`<defs>
 <radialGradient id="qw-human-chest" gradientUnits="userSpaceOnUse" cx="64.6" cy="69.2" r="11.7" gradientTransform="translate(0 26) scale(1 .62)"><stop stop-color="#fffefe"/><stop offset=".53" stop-color="#f8f5fd"/><stop offset="1" stop-color="#bec6dd"/></radialGradient>
 <linearGradient id="qw-human-side-return" x1="56" y1="72" x2="64" y2="75" gradientUnits="userSpaceOnUse"><stop stop-color="#8e9dbf"/><stop offset=".42" stop-color="#c4cde2"/><stop offset="1" stop-color="#eff0f9" stop-opacity="0"/></linearGradient>
 <linearGradient id="qw-human-waist-pressure" x1="68" y1="82" x2="68" y2="89" gradientUnits="userSpaceOnUse"><stop stop-color="#9eaccb" stop-opacity="0"/><stop offset=".6" stop-color="#a8b4cf" stop-opacity=".7"/><stop offset="1" stop-color="#7d8dad"/></linearGradient>
 </defs>`+clip('qw-human-fitted-bodice',boundary,
 p('M56.3 61.8C60 58.2 66.3 58.8 69.7 63.2C72.7 67.8 72.6 72.8 69.6 75.5C66.5 77.8 60.8 78.1 57 74.7C55.5 71.2 55.2 65.2 56.3 61.8Z','url(#qw-human-chest)')+
 p('M56.7 63.2C56 68.5 57 72.6 60.7 76.8C62.9 79.3 63.5 83.7 63.3 88.2L60.4 87.3C59.5 82.9 57.6 79.4 55.7 75.2C53.8 71 55.3 65 56.7 63.2Z','url(#qw-human-side-return)')+
 p('M78.3 63.4C81.7 66.6 82.1 70.5 80.7 74.9C79.3 78.5 78.7 82.1 79.8 87.8L77.5 89.3C76.1 84.5 76.2 80.4 77.5 77.1C79.8 71.7 80.1 67.9 78.3 63.4Z','#afbcd5','none',0,'opacity=".75"')+
 p('M60.7 81.7C64.2 84.6 70.7 85.8 76.3 83.3C74.4 85.5 70.1 86.1 67.4 86.1C65.4 86.2 63.9 87.3 64.2 89L61.4 88.3Z','url(#qw-human-waist-pressure)')+
 p('M62.1 78.8C64.1 80.8 66.5 81.7 69.2 81.8C65.8 82.2 63.5 81.4 62.1 78.8Z','#fdfbff')+
 p('M73.5 85.7C75.9 85.3 77.3 84.3 78.3 82.5C77.7 85.4 77.3 87.9 78.2 89L75.9 89.5C75.2 87.7 75.8 86.5 73.5 85.7Z','#a4b2ce','none',0,'opacity=".7"')+
 p('M65.5 88.3C67.3 88.6 68.8 88.4 70.1 87.8C68.7 89.1 67.3 89.5 65.5 89.2Z','#fdfbff')));
}

export function qwenRobeVolume(ivory){
 return g('qwen-human-waist-to-hem-pressure-volume',`<defs>
 <linearGradient id="qw-human-ivory-fold" x1="50" y1="145" x2="60" y2="149" gradientUnits="userSpaceOnUse"><stop stop-color="#8f9cba" stop-opacity=".72"/><stop offset=".42" stop-color="#c4cede" stop-opacity=".4"/><stop offset="1" stop-color="#f8f5fc" stop-opacity="0"/></linearGradient>
 <linearGradient id="qw-human-hem-turn" x1="52" y1="169" x2="56" y2="193" gradientUnits="userSpaceOnUse"><stop stop-color="#b7c1d7" stop-opacity="0"/><stop offset=".69" stop-color="#a5b1cb"/><stop offset="1" stop-color="#ced6e6"/></linearGradient>
 </defs>`+clip('qw-human-ivory-following-drape',ivory,
 p('M64.8 96.1C63 108.2 57.2 125.6 55.3 141.8C53.8 155.4 47.9 174.1 41.4 184.7C43.3 177.8 46.4 169.3 48.3 158.5C50.6 144.9 50.4 134.9 55.1 121.6C58.2 112.7 60.6 102.6 64.8 96.1Z','url(#qw-human-ivory-fold)')+
 p('M72.1 97C68.9 110.7 65 126.3 61.3 139.8C63.3 129.2 64.5 118.5 67 109.3C68.3 104.8 70.1 100.6 72.1 97Z','#fffdfd','none',0,'opacity=".72"')+
 p('M55.4 165C54.9 174.3 55.5 180.9 61.6 187.6C58.8 188.4 55.7 187.6 54.8 185.6C51.4 178.6 52.5 171.1 55.4 165Z','url(#qw-human-hem-turn)')+
 p('M44.9 184.4C48.1 180 47.8 174.6 49.7 169.3C49.8 175.2 51.6 181.3 48 188.8C47.2 190.1 46 191.1 43.9 192.6L42 192C44 189.8 44 187.1 44.9 184.4Z','url(#qw-human-hem-turn)','none',0,'opacity=".65"')+
 p('M62.3 97.2C60.8 101.2 58.5 103 56.6 106.8C57.8 102.3 59.5 99.6 62.3 97.2Z','#aab8d2','none',0,'opacity=".7"')));
}
