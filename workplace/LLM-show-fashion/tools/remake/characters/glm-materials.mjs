import {glmR21FallPaint} from './glm-r21-surfaces.mjs';
import {glmR14RearShell,glmR14TempleFibres} from './glm-r14-surfaces.mjs';
import {loadGlmDirectionalFur} from './glm-r4-fur.mjs';
import {loadGlmNativeClumps} from './glm-r5-native-clumps.mjs';
import {glmR08Fringe,glmR08FallFibres} from './glm-r08-surfaces.mjs';

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';
const tag=(id,s,tf='')=>g('glm-material-'+id,s,tf);
function furTone(hex,white=false){const q=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=Math.max(0,Math.min(1,(q[0]*.38+q[1]*.45+q[2]*.17-28)/158)),a=white?[190,186,202]:[21,23,31],b=white?[255,250,255]:[76,69,86];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*v).toString(16).padStart(2,'0')).join('');}
function patch(id,raw,box,tf,white=false,opacity=1){
 const [x,y,w,h]=box,key='glm-native-fur-'+id;
 const painted=typeof raw==='string'?namespace(raw.replace(/#[a-f\d]{6}/gi,hex=>furTone(hex,white)),key+'-paint'):`<use xlink:href="#${white?raw.white:raw.dark}"/>`;
 return tag('native-fur-'+id,`<defs><linearGradient id="${key}-x"><stop stop-color="white" stop-opacity="0"/><stop offset=".2" stop-color="white"/><stop offset=".78" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><linearGradient id="${key}-y" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset=".17" stop-color="white"/><stop offset=".82" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="${key}-mx" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${key}-x)"/></mask><mask id="${key}-my" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${key}-y)"/></mask></defs><g opacity="${opacity}" mask="url(#${key}-mx)"><g mask="url(#${key}-my)">${painted}</g></g>`,tf);
}
export function glmFurTail(rawFur){
 const fur={dark:'glm-front-tail-native-dark-library',white:'glm-front-tail-native-white-library'},library=`<defs><g id="${fur.dark}">${namespace(rawFur.replace(/#[a-f\d]{6}/gi,h=>furTone(h,false)),'glm-tail-dark-library')}</g><g id="${fur.white}">${namespace(rawFur.replace(/#[a-f\d]{6}/gi,h=>furTone(h,true)),'glm-tail-white-library')}</g></defs>`;
 const body='M89.5 119C97.7 123.2 104.8 130.9 109.6 138.3C115 141.2 120.5 145.3 123.8 150.1L122 149.8C128 155.6 132.8 162.3 133.8 169.7L132.2 168.2C134 175 133.6 181.7 130.9 187.4L131.7 184.4C128.3 195.2 119.4 202.6 108.5 207.4L112 203.3C106.9 206.7 102.7 207.6 98.2 207.4L101.8 204.5C97.1 205.6 94.4 205.9 91.5 205.2C102.3 199.3 108.9 194.1 109.4 188.1C110.2 182.2 106.7 177 103.3 173.2L103.4 175.3C102.7 170.2 99.5 165.1 97.2 160.3L96.9 162.1C94 156.7 93.6 151.4 91.6 147.4L91 150C89 142 88.5 132.3 86.8 125Z';
 let s=library+p(body,'#24232e','#191d27',.25);
 s+=clip('glm-r3-tail-main-volume',body,p('M91 125C95.6 137 98.2 149.1 106.7 159.2C111.7 165.2 115.4 172.7 115 179.3C119.4 173.2 116.6 165 112.6 159.7C105.2 149.9 101.4 134.8 91 125Z','#35313f')+p('M118.9 158.6C125.1 165.6 126.9 173.1 125.1 179.4L123.8 177.1C124.7 184.3 122.3 189.4 119.6 192.9C127.4 185.8 128.7 175.1 124.7 166.9Z','#191d28')+
 patch('dark-root-flow',fur,[76,158,17,20],'translate(17 -34) rotate(-25 84 168)',false,.7)+
 patch('dark-upper-left',fur,[64,158,16,20],'translate(29 -23) rotate(-31 72 168)',false,.73)+
 patch('dark-upper-outside',fur,[85,158,16,20],'translate(22 -19) rotate(-28 95 167)',false,.7)+
 patch('dark-centre',fur,[75,158,18,20],'translate(30 -5) rotate(-12 83 168)',false,.78)+
 patch('dark-turn',fur,[71,158,20,20],'translate(39 4) rotate(6 83 168)',false,.7)+
 patch('dark-lower',fur,[84,158,17,20],'translate(29 11) rotate(25 95 168)',false,.73));
 // Original source fur edges remain at native strand scale; no whole-bag shape or strap is used.
 s+=patch('dark-fine-right-edge',fur,[89,159,12,19],'translate(33 -1) rotate(5 95 167)',false,.64);
 const tip='M109.6 187.2C111 185.9 112 184.7 113 183.5L112.4 186C113.5 185.6 114.5 184.8 115.1 183.7L114.8 185.5C116.2 184.5 117 182.4 118.2 181.3L117.5 184C119 183.3 120.1 181 121.2 180L120.8 182.7C122.1 182 123.3 181.8 124.1 181.1L123.8 183.4C125.4 183 126.7 182.3 127.8 181.9L127.1 184C128.7 183.8 129.7 184.2 130.6 184.8C129.9 190.1 126.6 196.1 121.5 200.1L122.8 198.2C119.4 201.5 115.5 204.1 111.3 205.7L113 203.8C109.9 205.5 106 206.9 102.1 207.2L104.3 205.3L100.1 206.2L101.6 204.6L96.7 205.6L98.4 204.1L93.9 205.2C101.6 200 108.5 194.1 110.2 189.3Z';
 s+=p(tip,'#eee9f0','#aaa0b6',.22)+clip('glm-r3-white-tip-volume',tip,
 p('M123.5 185.8C119.7 195.6 109.3 202.1 99.1 205C110.1 200 115.2 193.3 117.9 187.3L116.6 192.4C120.3 189.2 122.2 187.7 123.5 185.8Z','#fffaff')+
 patch('white-inward',fur,[64,158,17,20],'translate(34 29) rotate(70 72 168)',true,.75)+
 patch('white-main',fur,[76,158,17,20],'translate(36 26) rotate(56 84 168)',true,.8)+
 patch('white-upper',fur,[86,158,15,20],'translate(27 18) rotate(38 95 168)',true,.73));
 s+=patch('white-fine-fanned-edge',fur,[64,158,10,20],'translate(34 30) rotate(65 70 168)',true,.56);
 return tag('bushy-fox-tail-local-native-fur',s);
}
export function glmTailRoot(rawFur){const fur={dark:'glm-root-tail-native-dark-library'},library=`<defs><g id="${fur.dark}">${namespace(rawFur.replace(/#[a-f\d]{6}/gi,h=>furTone(h,false)),'glm-root-dark-library')}</g></defs>`;const d='M85.8 109.3C91.8 108.5 98.2 114.9 102.6 123.4C107.8 132 110.1 144.5 108.1 153.8C105.4 144.7 99.4 138.4 94.5 131.8C88.3 124.4 84.9 117.8 85.8 109.3Z';return tag('back-tail-root',library+p(d,'#24232f','#272837',.24)+clip('glm-r3-tail-root-paint',d,p('M87.6 112.5C92.7 118.8 95.3 127.7 99.4 133.8C96.9 125.9 95.1 116.5 87.6 112.5Z','#413b49')+patch('root-short-fur',fur,[76,158,17,20],'translate(13 -42) rotate(-24 84 168)',false,.7)));}
export function glmFoxEarMaterial(rawFur){
 const d='M43.1 21.2C47.9 21.9 52.5 23.4 56 25.3L53.8 26.5C49.5 25.4 46 23.7 43.1 21.2Z';
 const one=clip('glm-r4-native-inner-ear-fur',d,patch('inner-ear-native-fine-white',rawFur,[75,155,17,10],'translate(-32 -136) rotate(13 80 158)',true,.86));
 return tag('inner-ear-local-native-fur',one+tag('mirrored-right-ear-fur',namespace(one,'glm-r4-right-inner-ear'),'translate(140 0) scale(-1 1)'));
}
function component(svg,name){const at=svg.indexOf('data-component="'+name+'"');if(at<0)throw new Error('Missing GLM retained crown '+name);const start=svg.lastIndexOf('<g',at),open=svg.indexOf('>',at)+1;let depth=1;for(const m of svg.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:m[0].endsWith('/>')?0:1;if(!depth)return svg.slice(start,open+m.index+m[0].length);}throw new Error('Unclosed GLM crown '+name);}
function hairTone(hex){const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),v=Math.min(1,(c[0]*.3+c[1]*.55+c[2]*.15)/225),a=[19,22,29],b=[110,103,119];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*Math.pow(v,.85)).toString(16).padStart(2,'0')).join('');}
function hairFlow(id,flow,box,tf,opacity=.72){
 const [x,y,w,h]=box,k='glm-r3-flow-'+id;
 return tag('native-flow-'+id,`<defs><linearGradient id="${k}-fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset=".17" stop-color="white"/><stop offset=".78" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="${k}-mask" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${k}-fade)"/></mask></defs><g opacity="${opacity}" mask="url(#${k}-mask)">${typeof flow==='string'?namespace(flow,k+'-paint'):`<use xlink:href="#${flow.ref}"/>`}</g>`,tf);
}
export function glmLongHair(existingFront,materials){
 const cap=materials.cap.replace(/#[a-f\d]{6}/gi,hairTone),paint=materials.flow.replace(/#[a-f\d]{6}/gi,hairTone);
 const leftRoot='M63 27C64 44 64 68 64 84C65 97 62 108 55 112C46 116 38 107 38 94C38 76 44 62 47 49C49 36 54 27 63 27Z';
 const rightRoot='M77 27C88 28 94 45 97 61C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C76 48 76 36 77 27Z';
 const leftFall='M55.6 42.7C57.7 47.9 59.8 54.7 61.5 61.1C63 69 64 78 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 56C50 50 53.9 46.8 55.6 42.7Z';
 const rightFall='M82.8 36.5C87 42 91 52 94.6 62C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C78 54 82.3 47.8 86.3 43Z';
 const part=(id,boundary,tf='')=>tag('complete-native-mother-fall-'+id,clip('glm-r4-mother-selector-'+id,boundary,glmR21FallPaint(id,paint)),tf);
 const looseBackStrands=tag('r63-back-hair-edge',`<defs>
  <linearGradient id="glm-r63-loose-back-tone" gradientUnits="userSpaceOnUse" x1="0" y1="93" x2="0" y2="142">
   <stop stop-color="#232330"/><stop offset=".53" stop-color="#373748"/><stop offset="1" stop-color="#51495c" stop-opacity=".66"/>
  </linearGradient>
 </defs>`+
  p('M48.9 82.38C48.5 96.46 41.32 104.04 38.46 115.56C35.74 126.21 37.98 134.34 44.77 137.66C39.73 137.68 35.89 133.3 35.47 126.9C34.64 117.54 39.91 109.2 42.69 101.97C45.26 95.49 47.74 89.06 48.9 82.38Z','url(#glm-r63-loose-back-tone)')+
  p('M48.26 101.63C46.46 113.06 40.11 119.35 40.33 128.65C40.41 134.94 43.53 140.63 48.74 142.76C43.61 142.49 39.06 137.59 38.91 130.08C38.66 121.11 44.99 114.45 48.26 101.63Z','#242633')+
  p('M91.37 80.56C97.75 89.93 96.99 101.07 101.56 109.7C105.55 117.22 112.38 122.61 109.49 131.53C109.48 123.03 103.19 117.9 99.86 111.67C95.61 103.73 96.42 92.49 91.37 80.56Z','url(#glm-r63-loose-back-tone)')+
  l('M39.98 113.26C38.93 116.13 38.09 119.95 38.15 123.11M42.14 130.96C42.37 133.31 43.24 135.55 44.6 137.25M103.4 113.86C104.64 116.08 106.08 117.57 107.53 119.85','#857b90',.19,'stroke-opacity=".46"'));
 // Full original side falls carry their own outer curves AND internal paint.
 // Select only a covered root, then move each complete fall rigidly, scale1.
 // The small materials research contains no autonomous hair silhouettes.
 const back=looseBackStrands+part('left-low',leftFall,'translate(0 43) rotate(5 55 50)')+
  part('right-low',rightFall,'translate(-2 45) rotate(-4 86 50)')+
  part('left-upper',leftRoot)+part('right-upper',rightRoot)+
  tag('whole-native-402-back-shell',namespace(glmR14RearShell(cap),'glm-native-round-back-cap'));
 const crown=tag('complete-official-female-1017386-fringe',glmR14TempleFibres(glmR08Fringe(materials.fringe)),'rotate(-6 70 51)');
 const front=part('front-left',leftRoot,'translate(1 -1) rotate(-2 59 39)')+
  part('front-right',rightRoot,'translate(-1 1) rotate(2 82 40)')+crown;
 return {back:tag('glm-r4-native-mother-long-black-hair',back),front:tag('glm-r4-native-mother-face-falls',front)};
}
export function glmClothRepaint(svg){return svg.replace(/#[a-f\d]{6}/gi,hex=>{
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));const bright=(r*.3+g*.5+b*.2)/255;const t=Math.max(0,Math.min(1,(bright-.48)/.5));return '#'+[153,150,170].map((v,i)=>Math.round(v+([255,252,255][i]-v)*t).toString(16).padStart(2,'0')).join('');});}

export async function glmMaterialLibrary(repo){
 const specs={cap:'qq-show-fashion/fashion/extracted/1026875-402.swf/frames/1.svg',flow:'qq-show-fashion/fashion/extracted/1026875-482.swf/frames/1.svg',fur:'qq-show-fashion/fashion/extracted/1043302-421.swf/frames/1.svg',vest:'qq-show-fashion/fashion/extracted/1001072-442.swf/frames/1.svg',whiteSkirt:'LLM-show-fashion/ai-workspace/workspace/research/official-female-catalog/extracted/1017290-421.swf/frames/1.svg',whiteFork:'LLM-show-fashion/ai-workspace/workspace/research/native-material-units/units/cloth-white-pressure-fork/paint-patch-local.svg',whiteSide:'LLM-show-fashion/ai-workspace/workspace/research/native-material-units/units/cloth-white-side-return/paint-patch-local.svg',darkPressure:'LLM-show-fashion/ai-workspace/workspace/research/native-material-units/units/cloth-black-pressure-return/paint-patch-local.svg'};
 specs.fringe='LLM-show-fashion/ai-workspace/workspace/research/official-female-catalog/extracted/1017386-482.swf/frames/1.svg';
 specs.r3EarStrip='LLM-show-fashion/ai-workspace/workspace/glm/r3-native-ear-fur-strip.svg';
 specs.r3FurBase='qq-show-fashion/fashion/extracted/1043299-421.swf/frames/1.svg';
 specs.r3FurDetail='qq-show-fashion/fashion/extracted/1043299-442.swf/frames/1.svg';
 const notes={cap:'Whole native rear shell retains geometry, scale and round root; black palette only. Complete original mother-fall alpha boundaries rebuild the GLM lengths around it. R11 replaces their interior paint with unequal rooted charcoal locks; R12 varies peak length/density inside these same roots. Source geometry and rigid placements remain.',flow:'Complete native 1026875-482 long-hair mother component: real left/right fall outer curves and paint are retained at scale1, curved semantic root selections and distinct rigid translations/rotations rebuild GLM long black falls. No small internal unit is treated as an autonomous silhouette; The officialF1017386 thick broken fringe and402 rear root remain. R2 narrows the lower long-fall envelope by rigidly moving left-low7px inward and right-low3px inward; curves remain unchanged, no stretched hair. R11 replaces interior native fibre paint with full unequal rooted lock fields inside the exact original alpha and selectors, rather than overlaying the old wide reflections. Native geometry is not stretched/TPS/traced; all placements are explicit in glmLongHair.',fur:'Only source fur body x64..101,y158..178 for tail and a small white inner-ear field x75..92,y155..165; strap and complete bag outline excluded. Local colour planes/gradients and fine edge scale rigidly translated/rotated into own GLM black/white fur volume; masks blend patch joins, not a complete garment substitution.',vest:'Only small original white cloth pressure/return planes around source x53..67,y65..94 are used inside the authored blouse/sleeve surfaces. Original vest outline and V neckline are not substituted for GLM blouse; its collar, full sleeves, Z bow and black corset remain authored.',whiteSkirt:'R3 uses the COMPLETE1017290-421 native white gown base, gradients, outlines and pressure-paint construction, omitting only original rose-print path4. The complete material is registered rigidly to each actual own GLM skirt panel waist (white-10px,left-black-11px,centre-1px,right-black+8px,returned-white+7px; all+12px y), with scale1. Black hue mapping preserves the original fine local gradient structure; own GLM black/white panel contours, return, ruffle hem, Z.AI ribbon and pixel identity remain. No red gown seam or rose pattern is substituted.'};
 notes.r3EarStrip='Intact actual1043302-421 left-edge native fur clump paint paths: control hull wholly inside source x62..75,y>=154, including their genuine tuft contours and original stage matrices. All qualifying closed source clumps retained as one source field, not invented bristle lines. This excludes the1043299 fur-strip buckle, which was rejected during R3 preview. Source field turns rigidly -90 degrees at scale1 over the complete1043299 ear fur volume. Black hue mapping and source SHA/selection retained in ROUND3 audit.';
 notes.r3FurBase='Whole actual1043299-421 shape2 fur shell, combined with the matching442 sprite0 native fur paint at their original registration. Clothing/fringe/buckle components excluded by physical-shape selection; whole matched fur construction is now the primary tail/root/ear paint, not faded small bag patches.';
 notes.r3FurDetail='Matching1043299-442 sprite0/shape0 complete fur physical-layer paint combined at unchanged original stage registration with421 shape2. Subsequent scale1 rigid placements reconstruct own GLM tail and ear silhouettes; black/pale hue mapping disclosed. No original whole garment worn in place of GLM clothing.';
 notes.fringe='R08 uses the complete official female1017386-482 thick irregular fringe as an alpha boundary for six newly authored rooted charcoal locks and tapered fibre paint. A 0.22px SVG morphological closing fills sub-pixel internal paint slits that otherwise reveal face skin as bright short marks. Jagged tips and scalp registration remain within that mask tolerance; native interior fibre paint is replaced, not claimed as retained. Native1005072-482 and1026875-482 are visual structure guides, not newly transplanted geometry.';
 notes.whiteFork='Native closed INTERNAL pressure-fork paint from1001072-442, retained at scale1 and rigidly placed inside GLM sleeve/apron cloth; never a garment silhouette.';notes.whiteSide='Native closed INTERNAL side-return paint from1001072-442 at scale1, joined to local pressure/return within own GLM cut pieces; original closed patch is not used as outer edge.';notes.darkPressure='Native closed INTERNAL pressure-return paint from1031454-442 at scale1, charcoal recolour and local rigid placement inside own waist/curtains; not an original garment substitution.';const out={provenance:[]};for(const [key,file] of Object.entries(specs)){const bytes=await fs.readFile(path.join(file.startsWith('qq-show-fashion/')?path.dirname(repo):repo,file));out[key]=bytes.toString('utf8').replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');const record={part:key,source:file,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),changes:notes[key]};if(['whiteFork','whiteSide','darkPressure'].includes(key)){const metaFile=path.join(repo,path.dirname(file),'metadata.json'),metaBytes=await fs.readFile(metaFile),meta=JSON.parse(metaBytes);if(record.sha256!==meta.files.paintPatchLocal.sha256)throw Error('Native cloth unit changed '+key);record.originalSource=meta.source;record.metadataFile=path.relative(repo,metaFile).replaceAll('\\','/');record.metadataSha256=crypto.createHash('sha256').update(metaBytes).digest('hex');record.classification=meta.classification;record.autonomousSilhouette=false;record.scale=1;}out.provenance.push(record);}const flow=await loadGlmDirectionalFur(repo);out.directionalFur=flow.glyphs;out.provenance.push(flow.provenance);const clumps=await loadGlmNativeClumps(repo);out.r5ClumpFur=clumps.glyphs;out.provenance.push(clumps.provenance);return out;
}
