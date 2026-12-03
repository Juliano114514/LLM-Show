import {path as p,group,tress} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

// Native packet coordinates, before its unchanged rigid placement. The alpha
// mask is the original native curl, so authored bodies stay on existing hair.
export function geminiR14CurlSurface(name,paint){
 const id='gemini-r14-'+name,left=name.startsWith('left');
 const knots=left?[
  [[51,43,0],[46,49,2.3],[47,54,2.0],[53,58,2.7],[49,63,2.0],[47,68,1.4],[51,73,1.3],[47,80,0]],
  [[56,44,0],[53,50,1.1],[56,56,1.6],[53,62,1.2],[54,69,.9],[51,76,0]],
  [[45,53,0],[43,58,.8],[46,63,1.1],[44,69,.65],[46,74,0]]
 ]:[
  [[88,43,0],[94,49,2.1],[93,55,2.4],[87,61,2.0],[90,67,1.5],[87,76,0]],
  [[84,46,0],[88,51,1.2],[86,57,1.6],[83,62,1.0],[86,69,.8],[84,78,0]],
  [[97,52,0],[99,58,.8],[96,63,1.2],[98,69,.6],[95,74,0]]
 ];
 const mask=`<defs><mask id="${id}-silhouette" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226" style="mask-type:alpha">${namespace(paint,id+'-mask-source')}</mask></defs>`;
 const c={edge:'#65437f',shadow:'#784f93',base:'#9e6ab5',mid:'#bb85ce',light:'#ddb0e8',glint:'#e8c9ed'};
 return group(id,paint+mask+`<g mask="url(#${id}-silhouette)">`+
  // Suppress isolated donor micro-lines under the new closed main bodies.
  p('M0 35H140V87H0Z','#82569c','none',0,'opacity=".70"')+
  knots.map((k,i)=>tress(id+'-bundle-'+i,k,c,{density:i===0?5:3,shine:i===0?.42:.24})).join('')+'</g>');
}
