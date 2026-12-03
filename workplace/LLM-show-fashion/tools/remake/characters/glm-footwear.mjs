import {path as p,line as l,group as g} from '../../fashion-brushwork.mjs';
const tag=(n,s,tf='')=>g('glm-bound-shoe-'+n,s,tf);
export const GLM_STANDARD_REAR_SHIN_TURN='rotate(2.7 75 151)';
const lace=(x,y,slant=0)=>{let s='';const rows=[[0,0,3.3,.4],[-.1,2.4,3.3,2.8],[-.4,4.9,3.8,5.4],[-.5,7.4,4.7,7.8]];for(let i=0;i<rows.length;i++){const [a,b,c,d]=rows[i];s+=`<circle cx="${x+a}" cy="${y+b}" r=".24" fill="#625a6d"/><circle cx="${x+c}" cy="${y+d}" r=".24" fill="#625a6d"/>`;if(i<rows.length-1){const [aa,bb,cc,dd]=rows[i+1];s+=l(`M${x+a} ${y+b}L${x+cc} ${y+dd}M${x+c} ${y+d}L${x+aa} ${y+bb}`,'#34303f',.32);}}return tag('laces',s,slant?`rotate(${slant} ${x} ${y})`:'');};
// Authored white lace-up / black toe GLM ankle boots in original stage registration.
// 415 and 418 are moved around [0,0] once, using official per-foot offsets.
export function glmBoundBoots(offsets,{standard=false}={}){
 const defs='<defs><radialGradient id="glm-boot-left-toe-local" gradientUnits="userSpaceOnUse" cx="29" cy="214" r="6"><stop stop-color="#6f697e"/><stop offset=".38" stop-color="#3b3b4b"/><stop offset="1" stop-color="#171f2d"/></radialGradient><radialGradient id="glm-boot-right-toe-local" gradientUnits="userSpaceOnUse" cx="87.5" cy="214.3" r="7"><stop stop-color="#686579"/><stop offset=".4" stop-color="#36384a"/><stop offset="1" stop-color="#161f2d"/></radialGradient></defs>';

 const left=tag('left-418',p('M25.6 198.5C27.4 199.3 30 199.5 32.5 198.7C31.5 205.6 32.1 208.5 34.7 212.6C36 214.8 36 217.5 34.1 218.6C31.7 220.4 27.1 219.6 25.2 217.8C23.7 216.5 24 213.3 24.7 209.3C25.5 205.2 25.6 201.8 25.6 198.5Z','#eae5ee','#706879',.44)+p('M27 201C27.4 205.8 26.2 209.5 26.5 212.1L31.9 213.1C30 209.2 29.6 205.3 30.7 201.3Z','#fffafd')+p('M24.9 212.7C27.8 211.3 31.6 211.9 33.3 213.2C35.7 215.6 35.8 217.4 33.2 218.3C30.6 219.4 27.3 218.5 25.5 217.1C24.9 216.4 24.3 214.2 24.9 212.7Z','url(#glm-boot-left-toe-local)','#505266',.29)+p('M25.2 217.4C28.1 219 31.7 219.7 34.6 217.8L34.1 219C30.5 221 26.4 219.4 24.8 217.8Z','#111b29')+l('M26.1 214C28.3 213.6 30.7 214.2 32.4 215.1','#aaa7b6',.23)+l('M26.1 200C27.8 201 29.9 201 32 200.2','#8d849a',.24)+lace(27.1,202)+p('M25.9 201C26.2 205 25.1 208.9 25.4 211.1L26.8 210C27 207.2 26.5 203.6 27.1 201.3Z','#c3b8cf')+p('M27.6 199.7Q30 200.7 31.7 200.2L31.1 201.1Q29.5 201.9 27.6 199.7Z','#a79ab6')+p('M26.3 213.7C28.2 213.3 29.7 213.9 30.9 214.7L29.4 214.5L27.7 214.3Z','#b2a9bf')+l('M30.2 216.9Q32 217.2 33.3 216.5','#78748a',.19));
 const right=tag('right-415',p('M75.2 198.9C77.6 199.9 79.7 200.2 82 199.4C81.1 203.4 81.8 207 84.2 209.5C86.8 211.8 90.5 213.2 92.2 215.1C93.8 216.8 93.3 218.5 91.2 218.9C87.3 219.6 83.5 218 79.2 216L77.4 219.2L74.2 218.6C73.3 213.4 74.7 205.2 75.2 198.9Z','#eae5ee','#706879',.44)+p('M76.6 201C75.8 207.2 77.5 210.6 80.6 212.4L84.2 213.7C81.2 209.6 79.1 206 80.3 201.5Z','#fffafd')+p('M84 210.7C87.6 211.9 91.1 214.1 92.1 215.9C93.3 217.7 91.1 219.2 87.8 218.3C85.1 217.7 82 216.1 80.7 214.4Z','url(#glm-boot-right-toe-local)','#48495e',.3)+p('M74 214.5L78.5 215.6L77.4 219.1L74.2 218.5Z','#33303d')+l('M74.1 217.8L77.2 218.6L79.1 215.8C83.4 217.2 88.4 220.1 92.6 217.6','#101d2b',.55)+l('M85.4 213C88 214 89.7 215.4 90.7 216.2','#aaa7b6',.24)+l('M75.8 200.3C77.5 201.3 79.5 201.4 81.1 200.8','#8d849a',.23)+lace(76.4,202.8,-9)+p('M75.3 204.3C74.9 207.8 75.4 210.8 77 212.4L77.8 211.9C76.7 209.8 76.4 207.1 76.9 205.2Z','#bfb4cb')+p('M76.5 201Q79 202.5 80.8 201.6L80.3 202.7Q77.9 202.9 76.5 201Z','#a79ab6')+p('M86.1 213.1C88.3 214.2 89 214.9 89.9 215.7L88.7 215.3L86.6 214.1Z','#a39ab1')+l('M88.4 217.6L90.9 217.6','#77748b',.18));
 const frontShaft=standard?tag('standard-front-shaft-and-lace-bow',
  p('M26.58 202.77C27.76 203.47 29.59 203.66 31.1 203.26L31.03 204.24C29.36 204.71 27.82 204.51 26.69 203.64Z','#d9ccde')+
  l('M27.18 203.06Q28.79 203.7 30.38 203.5','#fff8fc',.22)+
  p('M28.68 205.19C27.82 204.1 26.69 204.22 26.58 205.15C26.47 205.72 27.01 205.98 27.64 205.69L28.78 205.43C29.48 206.26 30.52 206.53 30.71 205.64C30.88 204.89 29.67 204.71 28.68 205.19Z','#34313f','#736a81',.17)+
  l('M28.73 205.32Q28.14 206.38 27.68 207.08M28.75 205.36Q29.49 206.4 29.6 207.26','#373745',.28)+
  l('M27.02 205.28Q27.4 204.89 27.89 205.13M29.23 205.34Q29.66 205.37 29.99 205.72','#cdc2d1',.15)
 ):'';
 const rearShaftReturn=standard?tag('standard-rear-shaft-leather-return',
  p('M75.73 200.82C74.72 203.18 73.04 205.6 72.47 208.19C71.73 210.42 72.11 212.39 73.1 213.86C73.99 215.13 75.55 215.87 77.25 215.53L82.11 213.49C83.82 214.89 86.25 215.96 88.25 215.84L91.35 214.06C90 211.97 87.84 210.63 86.06 209.53C84.43 208.44 83.69 207.75 82.86 206.08L81.08 202.11Z','#d4c8da','#8e839a',.29)+
  p('M82.44 206.67C84.36 209.1 85.68 209.66 87.23 211.13C88.88 212.26 90.55 213.18 91.18 214.18L89.48 215.05C87.75 213.62 85.71 212.05 84.32 210.54Z','#a698b1')+
  l('M73.22 207.4Q72.55 210.75 73.92 212.91','#f0e7f2',.2)
 ):'';
 const frontShaftReturn=standard?p('M31.21 201.41C32.27 202.72 32.89 204.56 32.8 207C32.77 208.57 33.28 210.16 33.84 211.61L31.71 212.05C30.83 209.21 30.67 205.34 31.21 201.41Z','#c5b9cf','#a297ae',.21):'';
 const bind=(side,s)=>{const [dx,dy,a]=offsets[side];return tag(side+'-official-placement',s,`translate(${dx} ${dy}) rotate(${a} 0 0)`);};
 const leftPressure=p('M25.8 207.4C27 208.5 28.3 208.2 29.2 208.8L28.1 209.4C27.2 208.8 26.3 209.1 25.8 208.5Z','#bdb0c6')+l('M25.6 209.7Q27.5 210.5 29.9 210.1M26.2 205.4l.8.5M31.1 210.2l.5.8','#a295af',.17)+l('M26.3 209.4Q28.2 209.8 29.4 209.5','#fffaff',.2);
 const rightPressure=p('M75.8 207.9C77.2 209.3 78.7 209.4 79.8 209.8L80.3 210.9C78.5 210.8 76.9 210 75.8 209.2Z','#bcb0c5')+l('M75.7 210.4Q77.8 211.4 79.5 211.3M78 205.4l1 .7M80.8 211.8l1 .2','#a99bb3',.17)+l('M76.9 208.9Q78.7 209.9 79.6 209.6','#fffaff',.2);
 const rear=bind('right',rearShaftReturn+right+rightPressure);
 const standardRear=standard?tag('standard-rear-shin-turn',rear,GLM_STANDARD_REAR_SHIN_TURN):rear;
 return defs+standardRear+bind('left',frontShaftReturn+left+leftPressure+frontShaft);
}
