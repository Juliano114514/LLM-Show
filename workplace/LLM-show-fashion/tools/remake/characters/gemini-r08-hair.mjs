import {brush,group} from '../../fashion-brushwork.mjs';

// The donor has seventeen compound white hatches at this exact opacity. Their
// geometry is retained, but the repeated bright scratches no longer compete
// with the lock's returning edge and its separately tapered fibres.
export function geminiR08QuietHatches(svg){
 return svg.replace(/<path\b[^>]*\/>/g,tag=>
  /\bfill="#ffffff"/.test(tag)&&/\bfill-opacity="0\.3019608"/.test(tag)
   ?tag.replace('fill-opacity="0.3019608"','fill-opacity="0.075" data-r08-highlight="quiet-donor-hatch"'):tag);
}

const strand=(name,points,tone='#aab4e0',alpha=.63)=>brush('gemini-r08-'+name,points,tone,alpha);

export function geminiR08FrontStrands(){
 return group('gemini-r08-rooted-front-lock-detail',
  strand('left-cheek-valley',[[52.3,40.4,0],[49.8,46.9,.37],[50.3,52.0,.56],[53.7,57.4,.45],[51.8,63.1,.28],[53.0,69.0,0]],'#303867',.65)+
  strand('left-cheek-outer-fibre',[[51.7,40.7,0],[49.1,47.0,.11],[49.5,51.6,.16],[52.9,56.9,.12],[51.3,62.0,.07],[51.9,65.1,0]])+
  strand('left-cheek-split-fibre',[[51.0,43.7,0],[48.7,48.8,.07],[50.0,53.1,.13],[52.6,56.6,.08],[52.5,59.3,0]],'#7d8ac3',.79)+
  strand('left-cheek-return-fibre',[[53.6,57.8,0],[52.5,62.4,.12],[53.0,66.2,.08],[54.1,69.3,0]],'#bfbbeb',.57)+
  strand('right-chest-valley',[[85.3,47.7,0],[83.3,54.5,.46],[86.4,61.4,.73],[85.0,68.3,.62],[81.8,76.8,.28],[82.6,83.1,0]],'#2d345e',.72)+
  strand('right-chest-ridge',[[85.0,49.6,0],[84.0,54.4,.15],[87.1,61.3,.20],[86.0,67.7,.15],[83.0,75.6,.10],[82.9,80.6,0]],'#a4addf',.68)+
  strand('right-chest-fibre-one',[[86.1,52.6,0],[85.4,55.8,.09],[88.0,61.5,.12],[87.1,67.7,.09],[84.8,73.0,0]],'#7685bf',.85)+
  strand('right-chest-fibre-two',[[84.2,58.0,0],[85.9,62.4,.12],[84.9,68.4,.15],[82.0,75.1,.09],[82.3,79.5,0]],'#c0b5e6',.47)+
  strand('right-chest-turn-tip',[[84.2,73.3,0],[82.8,77.7,.11],[83.1,82.0,.08],[82.6,85.3,0]],'#7c80bb',.68)+
  strand('crown-left-root',[[62.1,24.5,0],[58.2,28.1,.11],[55.8,33.7,.14],[55.7,40.0,0]],'#acbce9',.62)+
  strand('crown-left-parting',[[63.0,25.2,0],[59.7,29.3,.08],[57.7,35.0,.11],[57.6,39.7,0]],'#6f80bb',.72)+
  strand('central-root',[[66.4,23.4,0],[65.5,27.4,.12],[66.1,32.6,.15],[68.0,37.4,0]],'#b5bce9',.62)+
  strand('central-return',[[70.6,25.4,0],[71.4,29.8,.10],[71.0,33.1,.12],[69.5,36.5,0]],'#424d87',.65)+
  strand('crown-right-root',[[71.8,24.3,0],[75.3,28.2,.12],[79.2,31.8,.16],[82.5,36.0,.09],[84.1,40.6,0]],'#a4b1df',.62)+
  strand('crown-right-parting',[[74.0,25.9,0],[78.0,29.4,.08],[81.3,32.9,.10],[83.3,37.7,0]],'#687db6',.77));
}

export function geminiR08CurlStrands(){
 return group('gemini-r08-lower-lock-divisions',
  strand('left-lower-valley',[[36.1,101.4,0],[29.4,108.8,.40],[22.1,114.3,.45],[18.0,120.1,.27],[19.7,126.6,0]],'#725596',.52)+
  strand('left-lower-fibre',[[35.8,102.8,0],[28.7,109.4,.10],[21.5,115.0,.13],[17.7,120.9,.09],[19.0,124.6,0]],'#dab1ec',.52)+
  strand('left-lower-split',[[27.1,110.7,0],[22.2,114.9,.08],[19.2,119.7,.11],[20.3,124.0,0]],'#a27ec7',.74)+
  strand('right-lower-valley',[[100.2,104.4,0],[105.2,111.8,.31],[111.1,118.1,.34],[111.0,124.0,.23],[108.6,128.7,0]],'#775498',.5)+
  strand('right-lower-fibre',[[101.6,106.6,0],[106.5,112.9,.09],[112.0,119.2,.13],[111.8,124.5,.07],[109.8,127.0,0]],'#d8a8eb',.5)+
  strand('right-lower-split',[[104.8,112.2,0],[109.7,118.4,.09],[110.1,122.8,.10],[108.7,126.8,0]],'#a37cc8',.71));
}
