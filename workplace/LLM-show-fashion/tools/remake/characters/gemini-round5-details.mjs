import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {strip,wrap,namespace} from '../../fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const base=path.join(root,'ai-workspace/workspace/gemini');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const baseline=JSON.parse(await fs.readFile(path.join(base,'ROUND5_PROTECTED_R36.json')));
const frozen=path.dirname(path.resolve(path.dirname(root),baseline.mutableFiles.body.frozenPath));
const label=(s,w)=>Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="21" text-anchor="middle" font-family="Arial" font-size="14">${s}</text></svg>`);
const read=async p=>strip(await fs.readFile(p,'utf8'));
async function crop(svg,box,scale){return sharp(Buffer.from(wrap(svg)),{density:72*scale}).extract(Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v*scale]))).png().toBuffer();}
const oldBody=namespace(await read(path.join(frozen,'body.svg')),'r5-old-body')+namespace(await read(path.join(frozen,'hands.svg')),'r5-old-hands');
const newBody=namespace(await read(path.join(base,'parts/body.svg')),'r5-new-body')+namespace(await read(path.join(base,'parts/hands.svg')),'r5-new-hands');
const source=await read(path.join(root,'results/archived/rounds/gemini/round-36/standard-study/sources/1023350-421.svg'));
const box={left:100,top:62,width:32,height:25};
const wrists=[`<g transform="translate(140 0) scale(-1 1)">${source}</g>`,oldBody,newBody];
const wristCells=[];
for(let i=0;i<3;i++)wristCells.push({input:await crop(wrists[i],box,12),left:i*400+8,top:42},{input:label(['Complete native source','Frozen R36 joint','New unscored joint'][i],400),left:i*400,top:3});
await sharp({create:{width:1200,height:350,channels:4,background:'#eeebf2'}}).composite(wristCells).png().toFile(path.join(base,'round5-wrist-source-before-after-12x.png'));
for(const [name,key,cropBox,scale] of [
 ['front','front-hair',{left:42,top:14,width:58,height:65},8],
 ['rear','back-hair',{left:8,top:52,width:124,height:118},6],
 ['tail','back',{left:28,top:137,width:54,height:57},9]
]){
 const width=cropBox.width*scale+24,height=cropBox.height*scale+50,cells=[];
 for(const [i,dir] of [frozen,path.join(base,'parts')].entries())cells.push({input:await crop(await read(path.join(dir,key+'.svg')),cropBox,scale),left:i*width+12,top:42},{input:label(i?'New unscored':'Frozen R36',width),left:i*width,top:3});
 await sharp({create:{width:width*2,height,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(base,'round5-'+name+'-before-after.png'));
}
// Fresh private study uses the CURRENT standard vector layers against the
// exact five native bodies and twenty complete/partial source views from R36.
const studyRoot=path.join(root,'results/archived/rounds/gemini/round-36/standard-study');
const study=JSON.parse(await fs.readFile(path.join(studyRoot,'study.json'))),out=path.join(base,'round5-standard-study');
await fs.mkdir(out,{recursive:true});
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const entries=[['body','parts/body.svg'],['face','parts/face.svg'],['features','parts/features.svg'],['body.hands','anatomy-parts/hands.svg']];
const provenance=[];
async function currentMannequin(scale){
 const layers=[];
 for(const [key,file] of entries){const bytes=await fs.readFile(path.join(base,file));layers.push({input:await sharp(bytes,{density:72*scale}).png().toBuffer(),left:0,top:0});if(scale===2)provenance.push({key,file,sha256:sha(bytes)});}
 return sharp({create:{width:140*scale,height:226*scale,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();
}
const mannequin=await currentMannequin(2);await fs.writeFile(path.join(out,'standard-mannequin.png'),mannequin);await fs.writeFile(path.join(out,'standard-mannequin-6x.png'),await currentMannequin(6));
async function studyBoard(file,pairs){
 const cells=[];for(let i=0;i<pairs.length;i++){const x=i%3*600,y=Math.floor(i/3)*520;cells.push({input:label(pairs[i].label,280),left:x+10,top:y+2},{input:label('Current unscored standard',280),left:x+310,top:y+2},{input:pairs[i].png,left:x+10,top:y+40},{input:mannequin,left:x+310,top:y+40});}
 await sharp({create:{width:1800,height:Math.ceil(pairs.length/3)*520,channels:4,background:'#eeebf2'}}).composite(cells).png().toFile(path.join(out,file));
}
const nativePairs=[];for(let n=1;n<=5;n++){const bytes=await fs.readFile(path.join(studyRoot,'native-body-'+n+'.png'));if(sha(bytes)!==study.nativeContexts[n-1].pngSha256)throw new Error('Frozen native study PNG changed');nativePairs.push({label:'N'+n+' / native100',png:bytes});}
await studyBoard('standard-body-contexts.png',nativePairs);
for(let page=0;page<4;page++){
 const pairs=[];for(const sample of study.references.slice(page*5,page*5+5)){const bytes=await fs.readFile(path.join(studyRoot,sample.svg));if(sha(bytes)!==sample.svgSha256)throw new Error('Frozen20 source changed');pairs.push({label:sample.id+' / '+sample.coverage,png:await sharp(bytes,{density:144}).resize(280,452).png().toBuffer()});}
 await studyBoard('standard-vs-20-'+(page+1)+'.png',pairs);
}
const ref=await sharp(path.join(root,'ai-workspace/resources/references/gemini.jpg')).resize(280,452,{fit:'contain',background:'#fff'}).png().toBuffer();
await studyBoard('standard-vs-reference.png',[{label:'Standard JPG / gesture',png:ref}]);
const files=[];for(const name of ['standard-mannequin.png','standard-body-contexts.png','standard-vs-reference.png','standard-vs-20-1.png','standard-vs-20-2.png','standard-vs-20-3.png','standard-vs-20-4.png','standard-mannequin-6x.png'])files.push({file:name,sha256:sha(await fs.readFile(path.join(out,name)))});
await fs.writeFile(path.join(out,'study.json'),JSON.stringify({character:'gemini',sourceRound:36,sourceInputHash:study.inputHash,currentUnscored:true,standardLayers:provenance,frozenNativeContexts:study.nativeContexts,frozenReferences:study.references,files,meaning:'Artist local current-vector study, not a formal review or an art score.'},null,2)+'\n');
console.log('Current wrist12x/front/rear/tail and fresh seven-view/twenty-source standard study rendered');
