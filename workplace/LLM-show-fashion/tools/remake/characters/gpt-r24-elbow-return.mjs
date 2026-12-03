import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

// The source sleeve has a pale outer face and a quieter, short concave return.
// These frames follow the retained actual elbow turns in the standard and the
// three native upper-body families. They never move the sleeve/skin boundary.
export function gptR24ElbowReturn(id,fold){
 const frames={
  standard:[.95,-.35,.1,.95,91,90.2],
  'default-right':[.95,-.05,.05,1,97,97.5],
  'open-right':[.85,.53,-.53,.85,97.8,103],
  'raised-right':[.97,-.2,.2,.97,91.1,92.5],
 };
 const frame=frames[id];if(!frame)return '';
 const key='gpt-r24-'+id+'-compressed-inner-facing';
 const paint=
  // A bounded, curved inner pocket closes toward the bend instead of running
  // down the entire sleeve as a parallel long bright strip.
  p('M-3.4-1.45C-2.3.65-1 .9.15.4C1-.05 2-1.5 3.1-2.5L2.7-1.1C1.7.8.9 2.15-.25 2.35C-1.55 2.5-2.9.7-3.4-1.45Z','#846596','none',0,'opacity=".88"')+
  p('M-2.7-1.2C-1.8-.1-.6.2.2-.3C1.1-.85 2-1.8 2.6-2.2L2.3-1.25C1.2.1.4 1.1-.5.9C-1.4.7-2.2-.1-2.7-1.2Z','#d9c4e6')+
  // Two unequal compressed folds emerge from the supported near side. The
  // broad outer face, matte reverse and interrupted rim use separate areas.
  p('M-2.85-1.65C-1.9-2.05-1.05-1.65-.48-.95C-1.35-1.28-2.08-1.08-2.85-1.65Z','#a184b5')+
  p('M-2.2-.2C-1.6-.55-1.03-.37-.58.03C-1.18-.1-1.52.19-2.2-.2Z','#9879ac')+
  l('M-2.35-.86C-1.65-.2-1.05-.04-.36-.25','#fff7ff',.25)+
  l('M.78-.67C1.3-1.1 1.73-1.62 2.08-1.96','#eee0f5',.18)+
  l('M-1.45 1.18C-.92 1.61-.3 1.71.18 1.46','#b79ac9',.2);
 return g(key,clip(key+'-retained-fold',fold,g(key+'-paint',paint,'matrix('+frame.join(' ')+')')));
}
