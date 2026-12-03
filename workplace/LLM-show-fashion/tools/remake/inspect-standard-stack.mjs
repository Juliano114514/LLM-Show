import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

// A read-only image diagnostic. Keep its evidence separate from retained grades.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const publicRoot=path.join(root,'ai-workspace/runtime');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const round=Number(process.argv.find(arg=>arg.startsWith('--round='))?.slice(8));
const ids=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
if(!Number.isInteger(round)||!ids.length)throw new Error('Specify --round=N character IDs');
const session=JSON.parse(await fs.readFile(path.join(publicRoot,`review-rounds/round-${round}/session.json`),'utf8'));
const catalog=JSON.parse(await fs.readFile(path.resolve(publicRoot,'.'+session.catalogUrl),'utf8'));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
for(const id of ids){
 const character=catalog.characters.find(item=>item.id===id);
 if(!character?.ready)throw new Error('Non-ready character '+id);
 const studyRoot=path.join(root,'results/archived/rounds',id,'round-'+round,'standard-study');
 const directory=path.join(root,'results/archived/rounds',id,'round-'+round,'stack-audit');
 try{await fs.access(path.join(directory,'comparison.json'));throw new Error('Audit already retained');}catch(error){if(error.code!=='ENOENT')throw error;}
 await fs.mkdir(directory,{recursive:true});
 const entries=[{key:'body',src:character.layers.body},...['face','features'].map(key=>({key,src:character.layers[key]})),{key:'body.hands',src:character.anatomy.hands}];
 const layers=[],metadata=[];
 for(const entry of entries){const bytes=await fs.readFile(path.resolve(publicRoot,'.'+entry.src));metadata.push({...entry,sha256:sha(bytes)});layers.push({input:await sharp(bytes,{density:144}).resize(280,452).png().toBuffer(),left:0,top:0});}
 const authored=await sharp({create:{width:280,height:452,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();
 const retained=await fs.readFile(path.join(studyRoot,'standard-mannequin.png'));
 const [a,b]=await Promise.all([retained,authored].map(bytes=>sharp(bytes).ensureAlpha().raw().toBuffer()));
 let changedPixels=0,maxChannelDifference=0;const bounds={left:280,top:452,right:0,bottom:0};
 for(let i=0;i<a.length;i+=4){let delta=0;for(let c=0;c<4;c++)delta=Math.max(delta,Math.abs(a[i+c]-b[i+c]));if(delta){changedPixels++;const x=i/4%280,y=Math.floor(i/4/280);bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x+1);bounds.bottom=Math.max(bounds.bottom,y+1);maxChannelDifference=Math.max(maxChannelDifference,delta);}}
 const label=text=>Buffer.from(`<svg width="300" height="34"><text x="150" y="23" text-anchor="middle" font-family="Arial" font-size="12">${text}</text></svg>`);
 await fs.writeFile(path.join(directory,'authored-body-mannequin.png'),authored);
 await sharp({create:{width:600,height:500,channels:4,background:'#eeebf2'}}).composite([{input:retained,left:10,top:40},{input:authored,left:310,top:40},{input:label('RETAINED / GENERIC PART ORDER'),left:0,top:2},{input:label('AUTHORED BODY / EXACT PAINT ORDER'),left:300,top:2}]).png().toFile(path.join(directory,'side-by-side.png'));
 const result={character:id,round,inputHash:character.inputHash,retainedSha256:sha(retained),authoredSha256:sha(authored),changedPixels,maxChannelDifference,bounds:changedPixels?bounds:null,authoredLayers:metadata,scope:'Rendering correctness diagnostic only. Channel differences are not artistic scores. Retained study, reports, and artwork are not overwritten.'};
 await fs.writeFile(path.join(directory,'comparison.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
}
