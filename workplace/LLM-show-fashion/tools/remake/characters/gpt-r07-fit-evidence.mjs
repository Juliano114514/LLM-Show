import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(root,'ai-workspace/workspace/gpt');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const native=id=>path.join(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg');
const reportFile=path.join(root,'results/R06/gpt/review.json');
const report=JSON.parse(await fs.readFile(reportFile,'utf8'));
const delivery=JSON.parse(await fs.readFile(path.join(root,'results/R06/scoring/feedback-delivery.json'),'utf8'));
const current=JSON.parse(await fs.readFile(path.join(out,'r07-author-metadata.json'),'utf8'));
const reportSha=sha(await fs.readFile(reportFile));
if(delivery.verified!==13||!delivery.authors.some(x=>x.role==='gpt'&&x.reportSha256===reportSha))throw new Error('Team release receipt does not match signed GPT R06');
const evidence={role:'gpt',round:'R07',status:'post_release_author_candidate_unscored',release:{verifiedAuthors:delivery.verified,reportSha256:reportSha,judge:report.signature.by},nativeFitSources:[],sourceHashes:[],artifacts:[],changedStandard:current.standard.filter(x=>x.changed),changedAnatomy:current.anatomy.filter(x=>x.changed),protection:current.protection,visualObservations:[],unresolved:current.unresolved};
evidence.visualObservations=[
 'Opened the current exact feet/costume comparison, shoulder comparison, lower-curl comparison and original native fit board after team release. The R07 near forefoot no longer exposes its skin silhouette outside the retained pump edge; the lifted ankle and heel turn remain behind the existing gown/pump.',
 'Original 436 gives a short curved clavicle/shoulder reference; current R07 only rounds the presenting-side local shoulder and adds narrow turning surfaces. This is a partial repair, not a claim that the entire thorax has acquired full native volume.',
 'The actual 1001072 white shirt turns compression folds into a gathered waist; current GPT retains its fitted chest, collar, cuff and waist registration, while the wide polygonal garment planes remain a known R06 issue. The 1017384 red sleeve has unequal compressed returns; GPT sleeve tails remain more schematic and unchanged.',
 'The two edited lower front falls have subdued broad bright planes, interrupted peaks and curved valley/fibre layers; upper/rear repeated bands remain outside the edit. Head/horn and collar anchors are unchanged.',
 'No newly confirmed broken neck, sleeve, waist or shoe contact was found inside the current R07 edit. No additional artwork was changed after the release comparison. Existing outstanding R06 issues remain explicit for the independent judge.'
];
const cells=[
 {label:'NATIVE 436 / NECK-SHOULDER',file:native('1000016-436'),id:'1000016-436',purpose:'Original short neck, clavicle and shoulder surface; no garment surface inferred from this body-only piece.'},
 {label:'NATIVE WHITE SHIRT / CHEST-WAIST',file:native('1001072-442'),id:'1001072-442',purpose:'Actual white fabric chest pressure and side-waist turn, used as the body-following fitted-cloth comparison.'},
 {label:'NATIVE RED SLEEVE / BEND-RETURN',file:path.join(root,'ai-workspace/workspace/research/native-material-units/sources/1017384-448/original-frame.svg'),id:'1017384-448',purpose:'Original native frame retained in the material research source bank; actual sleeve root, elbow compression and returned edge. Material differs from GPT pearl silk.'},
 {label:'R07 / BODY UNDER COSTUME',file:path.join(out,'body-under-costume.svg')},
 {label:'R07 / ACTUAL COSTUME',file:path.join(out,'character.svg')},
];
const board=[];
for(const [i,c]of cells.entries()){
 const bytes=await fs.readFile(c.file);
 if(c.id)evidence.nativeFitSources.push({id:c.id,file:c.file,sha256:sha(bytes),purpose:c.purpose,cropStage:[37,48,72,68]});
 const label=Buffer.from(`<svg width="288" height="32"><text x="144" y="19" text-anchor="middle" font-family="Arial" font-size="10" fill="#564760">${c.label}</text></svg>`);
 board.push({input:label,left:i*288,top:0},{input:await sharp(bytes,{density:288}).extract({left:37*4,top:48*4,width:72*4,height:68*4}).png().toBuffer(),left:i*288,top:32});
}
await sharp({create:{width:1440,height:304,channels:4,background:'#eeebf2'}}).composite(board).png().toFile(path.join(out,'r07-native-fit-comparison-4x.png'));
const redProof=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/research/native-material-units/units/cloth-red-sleeve-return/metadata.json'),'utf8'));
evidence.nativeFitSources.find(x=>x.id==='1017384-448').originalSourceRecord=redProof.source;
evidence.nativeFitSources.find(x=>x.id==='1017384-448').matchesOriginalSvgSha256=evidence.nativeFitSources.find(x=>x.id==='1017384-448').sha256===redProof.source.svgSha256;
const frozenHair=path.join(root,'ai-workspace/runtime/review-rounds/round-66/assets/ai/gpt/v-3e501d3429415684/parts/front-hair.svg');
const beforeAlpha=await sharp(frozenHair,{density:432}).ensureAlpha().raw().toBuffer();
const afterAlpha=await sharp(path.join(out,'parts/front-hair.svg'),{density:432}).ensureAlpha().raw().toBuffer();
let newExteriorPixels=0,newOpaqueExteriorPixels=0;
for(let i=3;i<afterAlpha.length;i+=4)if(beforeAlpha[i]===0&&afterAlpha[i]>0){newExteriorPixels++;if(afterAlpha[i]>=128)newOpaqueExteriorPixels++;}
evidence.hairSilhouetteCheck={scale:6,newExteriorPixels,newOpaqueExteriorPixels,scope:'Pixel alpha footprint only; not an artistic quality judgment.'};
for(const name of ['gpt.mjs','gpt-standard-load.mjs','gpt-standard-feet.mjs','gpt-shoulder-root.mjs','gpt-footwear.mjs','gpt-native-hair.mjs','gpt-r07-curl-surfaces.mjs','gpt-compatibility.mjs','gpt-r07-author-evidence.mjs','gpt-r07-fit-evidence.mjs']){
 const file=path.join(root,'tools/remake/characters',name);evidence.sourceHashes.push({file,sha256:sha(await fs.readFile(file))});
}
for(const name of ['character.svg','mannequin.svg','parts/body.svg','parts/front-hair.svg','parts/top.svg','parts/bottom.svg','parts/shoes.svg','r07-full-before-after.png','r07-feet-contact-before-after-8x.png','r07-shoulder-before-after-6x.png','r07-hair-before-after-6x.png','r07-native-hair-source-crops.png','r07-native-fit-comparison-4x.png','r07-author-metadata.json']){
 const file=path.join(out,name);evidence.artifacts.push({file,sha256:sha(await fs.readFile(file))});
}
await fs.writeFile(path.join(out,'r07-post-release-handoff.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({role:'gpt',releaseVerified:delivery.verified,reportSha256:reportSha,sourceHashes:evidence.sourceHashes.length,artifacts:evidence.artifacts.length,out}));
