import {namespace} from '../../fashion-character.mjs';
import {group as g,clip} from '../../fashion-brushwork.mjs';

export function glmBookPlacement(anchor,stage,angle=0,scale=.85){
 const radians=angle*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
 const project=([x,y])=>{
  const dx=scale*(x-anchor[0]),dy=scale*(y-anchor[1]);
  return [stage[0]+dx*cos-dy*sin,stage[1]+dx*sin+dy*cos].map(value=>Number(value.toFixed(3))).join(' ');
 };
 const cover='M'+[[48,77.8],[75.2,82.1],[70.7,117.6],[43.1,112]].map(project).join('L')+'Z';
 const transform=`translate(${stage.join(' ')}) rotate(${angle}) scale(${scale}) translate(${-anchor[0]} ${-anchor[1]})`;
 return {cover,transform};
}

export function glmBookContactShadow(hands,cover,id){
 const key='glm-r3-contact-'+id;
 const silhouette=namespace(hands.replace(/#[a-f\d]{6}/gi,'#09070e'),key+'-source');
 return `<defs><filter id="${key}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".17"/></filter></defs>`+
  clip(key+'-book-only',cover,g(key+'-palm-on-cover',`<g opacity=".57" filter="url(#${key})">${silhouette}</g>`,'translate(.34 .44)'));
}
