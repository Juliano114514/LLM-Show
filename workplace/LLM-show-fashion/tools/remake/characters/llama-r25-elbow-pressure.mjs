import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const version='v-50be32c979f59b85';
const source=path.join(root,'ai-workspace/runtime/review-rounds/round-84/assets/ai/llama',version);
const workspace=path.join(root,'ai-workspace/workspace/llama/r06-standard');
const output=path.join(root,'results/R25/llama/author');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(await fs.readFile(path.join(workspace,'compatibility/manifest.json'),'utf8'));
const profiles={
 standard:{component:'r21-rework-raised-elbow-and-forearm',x:50.3,y:60.9,angle:143,scale:1},
 'pose-0':{component:'llama-compatible-right',x:94.6,y:85.5,angle:38,scale:.87},
 'pose-1':{component:'llama-compatible-left',x:42.5,y:80.8,angle:53,scale:.9},
 'pose-3':{component:'llama-compatible-right',x:82.9,y:85.2,angle:53,scale:.8},
};
function componentBounds(svg,name){
 const start=svg.indexOf('<g data-component="'+name+'"');if(start<0)throw new Error('Missing sleeve '+name);
 const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=start;let depth=0,m;
 while((m=tokens.exec(svg))){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return{start,end:m.index};}
 throw new Error('Unclosed sleeve '+name);
}
function addPressure(svg,profile){
 const b=componentBounds(svg,profile.component),segment=svg.slice(b.start,b.end);
 const edge=segment.match(/<path d="([^"]+)"/)?.[1];if(!edge)throw new Error('Missing real sleeve outline');
 const id='r25-llama-soft-elbow-pressure';
 const art=`<g data-component="${id}"><defs><clipPath id="${id}-clip"><path d="${edge}"/></clipPath><linearGradient id="${id}-shadow" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="10.2" y2="2.6"><stop stop-color="#ac8e74" stop-opacity=".74"/><stop offset=".43" stop-color="#c2a58a" stop-opacity=".64"/><stop offset="1" stop-color="#d7bfa4" stop-opacity=".07"/></linearGradient><linearGradient id="${id}-return" gradientUnits="userSpaceOnUse" x1="1" y1="1.6" x2="9" y2="3"><stop stop-color="#faebd5" stop-opacity=".12"/><stop offset=".41" stop-color="#fff2df" stop-opacity=".71"/><stop offset="1" stop-color="#f0ddc2" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#${id}-clip)"><g transform="translate(${profile.x} ${profile.y}) rotate(${profile.angle}) scale(${profile.scale})">
<path d="M0 0C2.1 1.48 3.7 1.95 6.1 1.91Q8.49 1.82 10.53 .91C9.01 2.91 7.11 3.77 4.88 3.39C2.61 3.01 .89 1.94 0 0Z" fill="url(#${id}-shadow)"/>
<path d="M1.3 4.02Q3.49 5.26 5.61 4.81Q7.1 4.55 8.69 3.53Q7.43 5.63 5.09 6.16Q2.73 6.32 1.3 4.02Z" fill="url(#${id}-shadow)" opacity=".78"/>
<path d="M1.12 1.18Q4.25 3.67 8.98 2.02Q7.29 3.46 4.64 3.76Q2.31 3.3 1.12 1.18Z" fill="url(#${id}-return)"/>
<path d="M3.11 5.78Q5.5 6.39 7.34 5.17Q6.19 6.6 4.32 6.68Z" fill="#f9e9d2" opacity=".46"/>
<path d="M.43 .59Q1.18 1.61 2.54 2.07" fill="none" stroke="#9f8069" stroke-width=".18" stroke-linecap="round" opacity=".49"/>
</g></g></g>`;
 return svg.slice(0,b.end)+art+svg.slice(b.end);
}
const files=['parts/top.svg',...Object.keys(manifest.poses).map(k=>'compatibility/'+k+'/parts/top.svg')];
const changed=[];
for(const relative of files){
 const pose=relative.split('/')[1],family=relative==='parts/top.svg'?'standard':manifest.poses[pose].binding.partFamilyMap['right-arm'];
 const profile=profiles[family];if(!profile)throw new Error('Unmapped real sleeve family '+family);
 const baseline=await fs.readFile(path.join(source,relative),'utf8'),next=addPressure(baseline,profile),current=await fs.readFile(path.join(workspace,relative),'utf8');
 if(current!==baseline&&current!==next)throw new Error('Unexpected local sleeve edit '+relative);
 changed.push({relative,family,profile,before:sha(baseline),after:sha(next),next});
}
const preserved={};async function walk(dir=''){
 for(const name of await fs.readdir(path.join(workspace,dir))){const relative=path.posix.join(dir,name),abs=path.join(workspace,relative),stat=await fs.stat(abs);
  if(stat.isDirectory())await walk(relative);else if(!files.includes(relative)&&!['character.svg','compatibility/manifest.json'].includes(relative))preserved[relative]=sha(await fs.readFile(abs));
 }
}
await walk();for(const item of changed)await fs.writeFile(path.join(workspace,item.relative),item.next);
const targets=Object.fromEntries(Object.entries(manifest.poses).map(([k,v])=>[k,v.targetGeometryHash]));
for(const item of changed.filter(x=>x.relative.startsWith('compatibility/')))manifest.poses[item.relative.split('/')[1]].hashes['layers.top']=item.after;
await fs.writeFile(path.join(workspace,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
const assembled=spawnSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','llama','--outfit-only'],{cwd:root,encoding:'utf8'});
if(assembled.status!==0)throw new Error(assembled.stderr||assembled.stdout);
let frozenMatches=0;for(const[relative,hash]of Object.entries(preserved)){
 if(sha(await fs.readFile(path.join(workspace,relative)))!==hash)throw new Error('Changed existing file '+relative);
 try{if(sha(await fs.readFile(path.join(source,relative)))!==hash)throw new Error('Different frozen R24 file '+relative);frozenMatches++;}catch(error){if(error.code!=='ENOENT'||relative!=='integration.json')throw error;}
}
await fs.mkdir(output,{recursive:true});
for(const name of ['before','after']){
 const file=path.join(name==='before'?source:workspace,'character.svg');await sharp(file).png().toFile(path.join(output,name+'-1x.png'));
 await sharp(file,{density:432}).extract({left:25*6,top:40*6,width:35*6,height:40*6}).png().toFile(path.join(output,name+'-sleeve-6x.png'));
}
await sharp(path.join(workspace,'parts/top.svg'),{density:432}).extract({left:25*6,top:40*6,width:35*6,height:40*6}).png().toFile(path.join(output,'top-isolated-6x.png'));
const pair=[];for(let i=0;i<2;i++){const name=i?'after':'before';pair.push({input:await sharp(path.join(output,name+'-1x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:40+i*230,top:32});pair.push({input:await sharp(path.join(output,name+'-sleeve-6x.png')).flatten({background:'#f7f3ea'}).toBuffer(),left:10+i*230,top:285});}
pair.push({input:Buffer.from('<svg width="460" height="30"><text x="70" y="21" font-size="15" fill="#554b3e">R24 / 1x</text><text x="300" y="21" font-size="15" fill="#554b3e">R25 / 1x</text></svg>'),left:0,top:0});
await sharp({create:{width:460,height:535,channels:4,background:'#f7f3ea'}}).composite(pair).png().toFile(path.join(output,'comparison-1x-6x.png'));
const order=['back','back-hair','body','shoes','bottom','top','face','features','front-hair','headwear','hands','prop','fingers','effect'];
const compat=[];let index=0;for(const[pose,v]of Object.entries(manifest.poses)){
 const entries=[];for(const key of order){const file=v.layers[key]?path.join(workspace,'compatibility',v.layers[key]):path.join(workspace,'parts',key+'.svg');entries.push({input:await sharp(file).png().toBuffer(),left:0,top:0});}
 const png=await sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(entries).png().toBuffer();compat.push({input:png,left:index%4*140,top:Math.floor(index/4)*226});index++;
}
await sharp({create:{width:560,height:678,channels:4,background:'#f7f3ea'}}).composite(compat).png().toFile(path.join(output,'compatible-twelve-1x.png'));
const familyProof=[];const views=[{pose:'native-body-1',region:[90,82,18,20]},{pose:'native-body-8',region:[39,78,17,20]},{pose:'native-body-9',region:[79,82,17,20]}];
for(let column=0;column<views.length;column++)for(let row=0;row<2;row++){
 const{pose,region:[x,y,width,height]}=views[column],file=path.join(row?workspace:source,'compatibility',pose,'parts/top.svg');
 familyProof.push({input:await sharp(file,{density:432}).extract({left:x*6,top:y*6,width:width*6,height:height*6}).png().toBuffer(),left:column*120+6,top:row*140+10});
}
await sharp({create:{width:360,height:280,channels:4,background:'#f7f3ea'}}).composite(familyProof).png().toFile(path.join(output,'compatible-three-elbows-6x.png'));
const reference=path.join(root,'../../ai-reference/llama/standard.jpg');
await sharp(reference).resize(140,226,{fit:'contain',background:'#fff'}).png().toFile(path.join(output,'source-1x.png'));
await sharp(reference).resize(840,1356,{fit:'contain',background:'#fff'}).extract({left:25*6,top:40*6,width:35*6,height:40*6}).png().toFile(path.join(output,'source-raised-sleeve-6x.png'));
const native=path.join(root,'../../qq-show-fashion/fashion/extracted/1043298-421.swf/frames/1.svg');
await sharp(native).png().toFile(path.join(output,'native-1043298-1x.png'));
await sharp(native,{density:432}).extract({left:74*6,top:68*6,width:24*6,height:55*6}).png().toFile(path.join(output,'native-1043298-elbow-6x.png'));
const record={round:'R25',role:'llama',baseRound:84,sourceVersion:version,finding:'ll24-r-cloth elbow compression',changedLayers:changed.map(({relative,family,profile,before,after})=>({relative,family,profile,before,after})),preservedHashes:preserved,frozenR24MatchedFiles:frozenMatches,targetGeometryHashes:targets,beforeCharacterSha256:sha(await fs.readFile(path.join(source,'character.svg'))),afterCharacterSha256:sha(await fs.readFile(path.join(workspace,'character.svg'))),scope:'Short soft inner-elbow compression fields only, clipped to real retained sleeve outlines. No pose, contour, hand, face, ear, hood, cuff, waist, skirt, tail, shoe or native target edit.'};
await fs.writeFile(path.join(output,'evidence.json'),JSON.stringify(record,null,2)+'\n');
console.log(JSON.stringify({role:'llama',round:'R25',tops:13,preservedFiles:Object.keys(preserved).length,characterSha256:record.afterCharacterSha256}));
