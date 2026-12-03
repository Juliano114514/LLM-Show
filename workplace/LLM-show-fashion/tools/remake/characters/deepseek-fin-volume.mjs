// Preserve the accepted fin silhouette, root anchors, cap and bow. Only the
// fin's broad cross-section and turned-under white edge are reconstructed.
const p=(d,fill,stroke='none',width=0)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const outline='M56,34C50,38 47,41 42,42C45,47 51,48 58,43Z';
const oldDetails=[
 'M43,42Q49,45 55,41L55,44Q48,48 43,42Z',
 'M46,42Q50,41 54,38M49,44Q53,43 56,41',
 'M44,43L46,43.8 47,43.2 48,44.5 49.3,44 50.8,45 52,44.2 53.5,44.7 55,43.6'
];
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const matching=d=>new RegExp('<path\\b[^>]*\\bd="'+escaped(d)+'"[^>]*/>','g');
export function deepseekFinVolume(headwear){
 const defs='<defs><linearGradient id="ds-r5-fin-broad-volume" gradientUnits="userSpaceOnUse" x1="52" y1="36" x2="49" y2="46"><stop stop-color="#293754"/><stop offset=".43" stop-color="#3e527a"/><stop offset=".7" stop-color="#607da4"/><stop offset="1" stop-color="#2b3a5b"/></linearGradient><linearGradient id="ds-r5-fin-returned-ridge" gradientUnits="userSpaceOnUse" x1="53" y1="39" x2="54" y2="44.8"><stop stop-color="#4f6d96"/><stop offset=".48" stop-color="#7898bc"/><stop offset="1" stop-color="#35496f"/></linearGradient><linearGradient id="ds-r5-fin-underface" gradientUnits="userSpaceOnUse" x1="49" y1="42.8" x2="49" y2="46.3"><stop stop-color="#7897bb"/><stop offset=".45" stop-color="#c6dbed"/><stop offset="1" stop-color="#8aabca"/></linearGradient></defs>';
 const fin='<g data-component="deepseek-fin-continuous-cross-section">'+
  p(outline,'url(#ds-r5-fin-broad-volume)','#293754',.32)+
  p('M55.8 35.3C52.2 38.2 49.7 40 45.4 41.7C48.4 42.6 52.4 41.7 56.4 39.4L57.3 42C52.4 44.9 47.5 44.9 43.6 42.7C48.6 43 53.1 39.7 55.8 35.3Z','url(#ds-r5-fin-returned-ridge)')+
  p('M42.7 42.4C46.7 45.3 51.2 46.4 57.4 42.8L57.1 43.7C51.8 47.2 46.3 46.8 42.7 42.4Z','url(#ds-r5-fin-underface)','#708daf',.16)+
  p('M43.8 43.3L45.5 44.2L46.6 43.8L48 45L49.2 44.5L50.8 45.2L52.1 44.5L53.3 44.8L55.9 43.6','none','#f5f8fc',.18)+
  p('M56.6 40.9C52.9 43.9 49.1 44.6 45.7 43.7C49.1 45.2 53.2 44.4 57 42.4Z','#2e4266')+'</g>';
 let count=0;
 for(const d of oldDetails)headwear=headwear.replace(matching(d),'');
 headwear=headwear.replace(matching(outline),()=>{count++;return fin;});
 if(count!==2)throw new Error('Expected both existing DeepSeek fin silhouettes');
 return defs+headwear;
}
export const deepseekFinProvenance=()=>({kind:'own continuous fin cross-section',revision:'r36-round5-20261110',source:'Existing DeepSeek exact outer d and root anchors retained; corresponding normal ZipZipPipe fin silhouette/white underside studied.',construction:'A broad convex pressure face turns continuously into a supported ridge, then a real closed white underside. Old disconnected flat interior strokes are replaced; cap and bow unchanged. No new mother, whole-image deformation or extra decorative line system.'});
