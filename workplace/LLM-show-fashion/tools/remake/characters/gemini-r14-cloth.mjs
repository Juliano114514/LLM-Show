import {path as p,group,clip,fold} from '../../fashion-brushwork.mjs';
import {geminiR11Panel} from './gemini-r11-cloth.mjs';

// Local compression and returned lips fan below the waist loading point.
// The R10 cut, R11 lower return, ornament endpoints and slope binding survive.
export function geminiR14Panel(side,slope=0){
 const base=geminiR11Panel(side,slope),id='gemini-r14-panel-'+side;
 const a=slope*(side==='left'?5.2:7.1);
 const folds=side==='left'?[
  [[53+a*.4,111,0],[49,118,1.0],[44,122,1.4],[40,127,.3]],
  [[43,128,0],[39,132,1.6],[35,134,1.1],[31,139,0]],
  [[36,142,0],[32,145,1.2],[28,146,.65],[25,151,0]]
 ]:[
  [[84+a*.3,113,0],[87,119,1.0],[92,124,1.45],[95,130,0]],
  [[91,132,0],[94,137,1.7],[99,139,1.1],[104,144,0]],
  [[94,146,0],[97,150,1.0],[102,151,.7],[105,155,0]]
 ];
 const c={shadow:'#29263a',deep:'#29263a',light:'#b59eaf'};
 const lip=side==='left'
  ?'M40.4 129.7C37.6 133.2 36.2 135.8 32.5 137.0C34.7 137.2 37.8 135.9 39.4 133.7C40.2 132.4 40.2 131.0 40.4 129.7Z'
  :'M93.0 134.3C94.5 138.7 97.1 140.5 101.1 141.9C98.2 141.9 95.9 140.8 94.6 139.1C93.6 137.6 93.3 136.2 93.0 134.3Z';
 const paint=folds.map((k,i)=>fold(id+'-compression-'+i,k,c)).join('')+p(lip,'#8d748e','none',0,'opacity=".74"');
 return {outline:base.outline,paint:base.paint+group(id,clip(id+'-inside',base.outline,paint))};
}
