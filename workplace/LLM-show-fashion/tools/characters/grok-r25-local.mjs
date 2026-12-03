import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent,path as p,line as l} from '../fashion-brushwork.mjs';
import {assertSvgPathCommands} from '../remake/svg-path-commands.mjs';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const base=path.join(repo,'workplace/LLM-show-fashion'),work=path.join(base,'ai-workspace/workspace/grok');
const adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-d5ff2113af720ded');
const frozen=path.join(base,'ai-workspace/runtime/review-rounds/round-84/assets/ai/grok/v-d5ff2113af720ded');
const out=path.join(base,'results/R25/grok/author');
const sharp=createRequire(path.join(repo,'workplace/LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const bell='<g data-component="grok-r25-left-bell-mouth-and-return">'+
 p('M0-7C3.2-5.6 7.1-3.9 12-3.2L12 3.1C7.6 3.8 3.1 5.8 0 7C-1.6 3.6-1.5-3.7 0-7Z','#2c2030','#29232f',.3)+
 p('M1.4-5.4C4.6-3.8 7.2-2.7 10.5-2.4C7.6-1.5 4-2.8 1.4-5.4Z','#654557')+
 p('M2.2-3.9C4.1-2.4 6.1-2.2 7.6-2.2C5.9-1.6 4.1-2.3 2.2-3.9Z','#8b6678')+
 p('M.6 4.8C3.3 3.5 6.2 3.1 9 2.8C6.7 4.1 3.3 5.6.6 5.9Z','#17131f')+
 p('M.2-6.6C-1.4-4.6-1.6 3.7.1 6.5C2.6 5.2 2.5-5.1.2-6.6Z','#18131f')+
 p('M.8-5.6C2-3.7 2.1 3.7.8 5.6L1.6 4.9C2.8 2.5 2.7-2.9 1.6-4.9Z','#bca7b0')+
 l('M.25-6.4C1.8-4.7 2.1 3.8.35 6.4','#bc9b68',.25)+
 l('M2.1-4.9C3.5-4.2 4.7-3.7 5.7-3.6M2 5C3.5 4.5 4.5 4.1 5.6 3.8','#8e6a7b',.16)+'</g>';
const lace='<g data-component="grok-r25-left-two-turned-linen-fans">'+
 // Upper fan folds away from the wrist opening. The gap between fans stays open.
 p('M.2-6.1C-.6-6.4-1.5-8.5-2.8-8.1L-4.6-6.4C-4-5.7-3.7-5.1-4.5-4.3L-2.5-2.9C-1.9-3.9-.7-4.2.6-3.8C1-4.7.7-5.5.2-6.1Z','#fff5e9','#9f8b96',.16)+
 p('M-2.8-8.1C-2.4-6.9-1.7-6.2-.5-6C-1.4-5.5-2.2-5.3-2.8-5.5C-3.4-6.2-3.2-7.2-2.8-8.1Z','#c8b2bd')+
 p('M-4.6-6.4C-3.9-5.7-3.7-5.2-4.5-4.3L-2.5-2.9C-2.8-4.3-3.3-4.8-3.3-5.6Z','#e4d5d8')+
 p('M-2.5-2.9C-1.9-3.9-.7-4.2.6-3.8L.4-4.6C-1-5-2-4.3-2.5-2.9Z','#b6a0ad')+
 l('M-2.6-7.5C-2.5-6.7-2-6.2-1.4-6M-4-5.8L-3.8-5.3','#fefaf3',.19)+
 // Lower fan hangs farther and has unequal pockets, rather than a ribbed wristband.
 p('M.6 3.2C-.8 3.5-1.8 3.1-2.6 2.8L-4.5 4.7C-3.6 5.6-3.2 6.5-3.9 7.5L-1.3 9C.1 7.8.6 7.3.8 6C2.1 5.2 1.9 4.2.6 3.2Z','#fff5e9','#9f8b96',.16)+
 p('M-2.6 2.8C-1.5 4-1 5.3-1.7 6.8C-.5 6.3-.3 4.9-1 3.4Z','#c6b0bb')+
 p('M-4.5 4.7C-3.6 5.6-3.2 6.5-3.9 7.5L-1.3 9C-1.6 7.4-2.8 6.2-3.2 5.1Z','#e5d5d9')+
 p('M-1.3 9C.1 7.8.6 7.3.8 6L.1 6.4C-.1 7.5-.6 8.1-1.3 9Z','#b7a0ae')+
 p('M.6 3.9C1.8 4.8 1.2 5.6.4 6C.9 5.1.4 4.6-.2 4.4Z','#e5d7d8')+
 l('M-3.8 5C-3.1 5.9-2.7 6.7-2.7 7.3M-1.6 4.4C-1.2 5.1-1.2 5.7-1.4 6.2','#fffdf4',.19)+
 // Small stitched eyelets sit in the folded fabric, not on the hand.
 '<ellipse cx="-3.55" cy="-6.6" rx=".18" ry=".25" fill="#b49eab"/><ellipse cx="-3.55" cy="-4.55" rx=".18" ry=".26" fill="#b49eab"/><ellipse cx="-3.35" cy="4.7" rx=".18" ry=".25" fill="#b49eab"/><ellipse cx="-2.8" cy="7.5" rx=".18" ry=".25" fill="#b49eab"/>'+
 '</g>';
function redraw(s){
 const m=s.match(/<g data-component="(grok-wardrobe-(?:pose-\d-left-own-flared-velvet-cuff|r12-native-body5-axis-cuff-cavity))" transform="([^"]+)"[^>]*>/);
 if(!m)throw Error('No registered left cuff');
 const special=m[1].includes('body5'),tf=m[2]+(special&&!m[2].includes('scale(-1 1)')?' scale(-1 1)':'');
 const trimName=special?'grok-wardrobe-r12-native-body5-curved-cuff-lace':m[1].replace('left-own-flared-velvet-cuff','left-gold-lace-cuff');
 s=replaceComponent(s,m[1],`<g data-component="${m[1]}" transform="${tf}">${bell}</g>`);
 return replaceComponent(s,trimName,`<g data-component="${trimName}" transform="${tf}">${lace}</g>`);
}
await fs.mkdir(out,{recursive:true});
if(sha(await fs.readFile(path.join(adopted,'character.svg')))!==sha(await fs.readFile(path.join(frozen,'character.svg'))))throw Error('Adopted/frozen84 differ');
let prior=[];try{prior=JSON.parse(await fs.readFile(path.join(out,'source-diff.json'))).files;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=[];
async function edit(relative,preview=false){
 const old=await fs.readFile(path.join(work,relative)),source=await fs.readFile(path.join(preview?work:adopted,relative));
 const after=Buffer.from(redraw(source.toString()));
 if(!preview&&sha(old)!==sha(source)&&sha(old)!==sha(after)&&sha(old)!==prior.find(x=>x.path===relative)?.after)throw Error('Unexpected role source '+relative);
 assertSvgPathCommands(after.toString(),relative);await fs.writeFile(path.join(work,relative),after);
 files.push({path:relative,before:prior.find(x=>x.path===relative)?.before??sha(source),after:sha(after),previewOnly:preview});
 for(const scale of [1,3])await sharp(after,{density:72*scale}).png().toFile(path.join(work,relative.slice(0,-4)+(scale===1?'':'-3x')+'.png'));
}
for(const f of ['parts/top.svg','character.svg'])await edit(f);
for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/top.svg`);
for(const f of ['03-costume.svg','body-under-costume.svg'])await edit(f,true);
for(let n=1;n<=12;n++)for(const f of ['full-compatible.svg','top-axe-interface.svg'])await edit(`compatibility/native-body-${n}/${f}`,true);
const manifest=JSON.parse(await fs.readFile(path.join(adopted,'compatibility/manifest.json')));
manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));
for(const pose of Object.values(manifest.poses)){const b=await fs.readFile(path.join(work,'compatibility',pose.layers.top));pose.hashes.top={svgSha256:sha(b),bytes:b.length};}
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-d5ff2113af720ded',frozenRound:84,files,manifestChanges:['standardLayerHashes.top','12 poses.*.hashes.top'],preserved:'Registered left cuff origin/axis; all right sleeve and hand art; high collar, moon crown, body, bottom, hair, shoes and prop.'},null,2)+'\n');
console.log(JSON.stringify({changed:files.length,authorDirectory:out}));
