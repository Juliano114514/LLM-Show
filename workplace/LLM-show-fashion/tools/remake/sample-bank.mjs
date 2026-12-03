import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {readBase,namespace,strip,wrap} from '../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),repo=path.dirname(root),out=path.join(root,'ai-workspace/workspace/reference-20');
const sharp=createRequire(path.join(repo,'LLM-show-classic/tools/.deps/package.json'))('sharp'),base=await readBase(repo);
await fs.mkdir(out,{recursive:true});
// Selection was made by viewing all 80 recovered upper/lower garment previews.
// Every anchor below is an actual female-fashion frame. Raw frames remain intact.
const samples=[
 ['1000018-406','Default pelvis, legs and feet','default','Default asymmetric pelvis and long shins; skin planes and warm rim.'],
 ['1023350-421','Open palms, crossed legs, ruffled dress','complete','Round deltoids and elbows; warm orange skin border; closed black/grey cloth planes.'],
 ['1023351-421','Hip shift, bent arm, fitted dress, boots','complete','Compressed waist and shifted hip; short-thigh/long-shin convention; cuff overlaps.'],
 ['1023352-421','Raised hand, narrow stance, visible skin only','visible-skin','Raised wrist and finger grouping; close knees; local limb shadows.'],
 ['1016674-421','Fishnet legs and tall boots','lower','Visible abdomen and asymmetrical legs; lattice follows skin volume; boot fold planes.'],
 ['1024708-421','Short skirt and pink boots','lower','Paired knees and narrow shins; softly gathered skirt hem and boot cuffs.'],
 ['1026494-421','Bent knees and laced brown boots','lower','Bent knee cap and displaced calf; alternating leather light/dark islands.'],
 ['1026682-421','Crossed legs in black trousers','lower','Crossed lower-leg axis; trousers follow knee compression and ankle taper.'],
 ['1026698-421','Pink pleated skirt and heeled feet','lower','Narrow leg stance; hem occlusion and native warm skin contour.'],
 ['1026703-421','Dotted skirt, relaxed legs, sneakers','lower','Soft knees; asymmetric casual feet; cloth folds broaden near hem.'],
 ['1028923-421','Bare legs and thin strapped heels','lower','Soft inner knee, long shin, compact ankle; separated ankle/heel highlights.'],
 ['1028931-421','Short skirt, splayed legs and heels','lower','Wider leg gesture without changing native skin palette or contour language.'],
 ['1028932-421','Bent raised leg with draped fabric','lower','Strong knee flexion, thigh compression and pointed foot; useful for foreshortening.'],
 ['1028933-421','Raised knee beside a ladder','lower','Seated/raised-leg projection and heel contact; prop has independent rigid facets.'],
 ['1028934-421','Crossed knees and strapped heels','lower','Overlapping thighs and calves; occlusion line differs from outer contour.'],
 ['1031454-442','One hand on waist, black blouse','upper','Shoulder-to-arm continuity, elbow flexion and blouse tension at the waist.'],
 ['1031460-421','Long boots with bent knee','lower','Boot and exposed leg transitions; asymmetric shin axes and faceted leather.'],
 ['1032221-421','Bare knees over dark boots','lower','Different knee height and inward stance; warm contour around local flesh planes.'],
 ['1043298-421','Cream jacket, relaxed hanging hand','upper','Volume of sleeve and hand; cuff occlusion and small seam highlights.'],
 ['1043303-421','Grey poncho and exposed shoulders','upper','Soft clavicle and sloped shoulder; diagonal fabric planes and returned edges.'],
];
const hairs=['1000013','1014731','1026875','1026879','1028247'];
async function original(item,layer){const name=`${item}-${layer}`,file=path.join(repo,`qq-show-fashion/fashion/extracted/${name}.swf/frames/1.svg`);return namespace(strip(await fs.readFile(file,'utf8')),name);}
const records=[],tiles=[];
const analysis=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/research/swf-vector-analysis.json'),'utf8')).items;
for(let i=0;i<samples.length;i++){
 const [id,label,coverage,observation]=samples[i],stem=String(i+1).padStart(2,'0')+'-'+id,dir=path.join(out,stem);
 await fs.mkdir(dir,{recursive:true});
 const record=analysis.find(r=>r.id===id),rawSvg=await fs.readFile(path.join(repo,record.svg),'utf8');
 await fs.writeFile(path.join(dir,'raw.svg'),rawSvg);
 await fs.copyFile(path.join(repo,record.source),path.join(dir,id+'.swf'));
 await sharp(Buffer.from(rawSvg),{density:216}).png().toFile(path.join(dir,'raw-3x.png'));
 const hairId=hairs[i%hairs.length],hairLayers=[];
 for(const layer of ['402','482'])try{hairLayers.push([layer,await original(hairId,layer)]);}catch{}
 const rear=hairLayers.find(([layer])=>layer==='402')?.[1]||base['402'];
 const front=hairLayers.find(([layer])=>layer==='482')?.[1]||base['482'];
 const face=base['450']+base['451']+base['465']+base['469']+base['473'];
 const raw=namespace(strip(rawSvg),'sample-'+i);
 // The intact raw part is the review authority. The styled preview is explicitly
 // a local assembly, never described as a recovered original complete outfit.
 let body=raw;
 if(coverage==='default')body=base['406']+base['436']+base['448'];
 if(coverage==='lower')body=base['436']+base['448']+raw;
 if(coverage==='upper')body=base['406']+raw;
 const preview=wrap(rear+body+face+front);
 await fs.writeFile(path.join(dir,'assembly.svg'),preview);
 await sharp(Buffer.from(preview),{density:216}).png().toFile(path.join(dir,'assembly-3x.png'));
 const caption=Buffer.from(`<svg width="420" height="50"><text x="210" y="18" text-anchor="middle" font-size="14">${i+1}. ${id}</text><text x="210" y="38" text-anchor="middle" font-size="11">${label.replaceAll('&','&amp;')}</text></svg>`);
 tiles.push({input:caption,left:(i%5)*440+10,top:Math.floor(i/5)*750+5},{input:await fs.readFile(path.join(dir,'assembly-3x.png')),left:(i%5)*440+10,top:Math.floor(i/5)*750+60});
 records.push({number:i+1,id,label,coverage,observation,raw:stem+'/raw.svg',assembly:stem+'/assembly.svg',hairSource:hairId,source:record.source,sourceSha256:record.sha256,swf:record.swf,vector:record.vector,assemblyNote:'Local assembly of original exported parts, with no geometric retargeting. Raw frame is the authoritative sample; missing body regions cannot be scored from this frame.'});
}
await sharp({create:{width:2200,height:3000,channels:4,background:'#eeebf2'}}).composite(tiles).png().toFile(path.join(out,'all-20.png'));
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify({selection:'20 distinct original female-fashion SWF anchors, visually selected from 80 garment frames; 2 full posed outfits, default body, 1 visible-skin/prop pose frame, and explicitly scoped upper/lower pose or clothing samples. Five original hair families are used for local styling context.',samples:records},null,2)+'\n');
console.log(JSON.stringify({count:records.length,fullPosedOutfits:records.filter(r=>r.coverage==='complete').length,rawSwfPreserved:true}));
