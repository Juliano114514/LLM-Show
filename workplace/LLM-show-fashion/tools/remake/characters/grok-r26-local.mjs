import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {assertSvgPathCommands} from '../svg-path-commands.mjs';
const base=fileURLToPath(new URL('../../../',import.meta.url)),repo=path.resolve(base,'../..');
const work=path.join(base,'ai-workspace/workspace/grok'),adopted=path.join(base,'ai-workspace/runtime/ai/grok/v-6740e4b5ea7b88cc'),out=path.join(base,'results/R26/grok');
const sharp=createRequire(path.join(base,'../LLM-show-classic/tools/.deps/package.json'))('sharp');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const face=(d,c)=>`<path d="${d}" fill="${c}"/>`;
// Three unequal returned linen faces; the middle gap is a wrist opening.
// Only three short fold-valley marks use an explicit fixed 1 px stroke.
const linen=face('M-.9-5.6C1.4-5.1 2-3.3 1.5-.9L.8 3.6C.1 5.2-.9 6-1.8 6.1L-.9 3.5C.1 1.5.3-2.4-.9-5.6Z','#8d7785')+
face('M-.4-5.1L1.6-6.8L3.2-5.5L2.7-4L4.1-2.8L2.1-1.8L.7-2.8Z','#fff3e8')+
face('M1.6-6.8L1.4-4.7L2.7-4L3.2-5.5Z','#c1aab7')+
face('M-.3-2.5L1.4-2.1L2.7-.5L1.6 1L.3.2Z','#f5e7e1')+
face('M1.4-2.1L1-.4L1.6 1L2.7-.5Z','#b59aa9')+
face('M.2 1.8L2.1 2.3L2.9 4L2.2 5.4L3.5 6.8L1 7.3L-.9 5.4L-.4 3.7Z','#fff3e8')+
face('M2.1 2.3L.9 3.7L1.3 5.1L2.2 5.4L2.9 4Z','#bea3b1')+
face('M-.9 5.4L1 7.3L3.5 6.8L1.7 6.2L.5 4.7Z','#ded0d5')+
'<path d="M1.4-4.7L2.4-4.1M.9-.8L1.6-.2M.6 4L1.3 5.1" fill="none" stroke="#a38b9a" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linecap="butt"/>';
function redraw(s){
 const standard='grok-wardrobe-standard-turned-wrist-lace';
 if(s.includes(`data-component="${standard}"`))return replaceComponent(s,standard,`<g data-component="${standard}" transform="translate(104.2 110.6)"><g data-component="grok-r26-right-three-unequal-linen-returns">${linen}</g></g>`);
 const cuff=s.match(/<g data-component="(grok-wardrobe-pose-\d-right-own-flared-velvet-cuff)" transform="([^"]+)"[^>]*>/);
 if(cuff){
  // Remove only the old flat scallop from the cuff body. Keep all velvet paths.
  const name=cuff[1],start=s.indexOf(cuff[0]);let depth=1,end=start+cuff[0].length;const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=end;let m;while((m=tags.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
  const component=s.slice(start,end).replace(/<path\b[^>]*fill="#fff7ec"[^>]*\/?>/g,'');
  s=s.slice(0,start)+component+s.slice(end);
  const trim=name.replace('own-flared-velvet-cuff','gold-lace-cuff');
  return replaceComponent(s,trim,`<g data-component="${trim}" transform="${cuff[2]} scale(-1 1)"><g data-component="grok-r26-right-three-unequal-linen-returns">${linen}</g></g>`);
 }
 // The upturned bent arm has its own nearly horizontal wrist mouth. White
 // returns stay at its lateral edges, behind the actual native palm.
 const bent=s.match(/<g data-component="(grok-wardrobe-pose-\d-right-bent-velvet-sleeve)"[^>]*>/);
 if(bent){const n=bent[1],start=s.indexOf(bent[0]);let depth=1,end=start+bent[0].length;const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=end;let m;while((m=tags.exec(s))){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
 const component=s.slice(start,end);const insert=`<g data-component="grok-r26-right-three-unequal-linen-returns" transform="translate(98.3 79.6) rotate(-90) scale(.65 .65)">${linen}</g>`;
 return s.slice(0,start)+component.slice(0,-4)+insert+'</g>'+s.slice(end);}
 throw Error('No right wrist registration');
}
await fs.mkdir(out,{recursive:true});
const frozen=path.join(base,'ai-workspace/runtime/review-rounds/round-85/assets/ai/grok/v-6740e4b5ea7b88cc/character.svg');
if(sha(await fs.readFile(frozen))!==sha(await fs.readFile(path.join(adopted,'character.svg'))))throw Error('R25 frozen mismatch');
const files=[];
async function edit(rel,preview=false){const before=await fs.readFile(path.join(preview?work:adopted,rel));if(!preview&&sha(await fs.readFile(path.join(work,rel)))!==sha(before))throw Error('Unexpected starting file '+rel);const after=Buffer.from(redraw(before.toString()));assertSvgPathCommands(after.toString(),rel);await fs.writeFile(path.join(out,'before-'+rel.replaceAll('/','__')),before);await fs.writeFile(path.join(work,rel),after);for(const k of [1,3])await sharp(after,{density:72*k}).png().toFile(path.join(work,rel.slice(0,-4)+(k===1?'':'-3x')+'.png'));files.push({path:rel,before:sha(before),after:sha(after),previewOnly:preview});}
for(const rel of ['parts/top.svg','character.svg'])await edit(rel);
for(let n=1;n<=12;n++)await edit(`compatibility/native-body-${n}/parts/top.svg`);
for(const rel of ['03-costume.svg','body-under-costume.svg'])await edit(rel,true);
for(let n=1;n<=12;n++)for(const rel of ['full-compatible.svg','top-axe-interface.svg'])await edit(`compatibility/native-body-${n}/${rel}`,true);
const manifest=JSON.parse(await fs.readFile(path.join(adopted,'compatibility/manifest.json')));
manifest.standardLayerHashes.top=sha(await fs.readFile(path.join(work,'parts/top.svg')));
for(const p of Object.values(manifest.poses)){const b=await fs.readFile(path.join(work,'compatibility',p.layers.top));p.hashes.top={svgSha256:sha(b),bytes:b.length};}
await fs.writeFile(path.join(work,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.join(out,'source-diff.json'),JSON.stringify({baseline:'v-6740e4b5ea7b88cc',round:86,authorRound:'R26',frozenRound:85,files,manifestChanges:['standardLayerHashes.top','poses.*.hashes.top'],preserved:'All standard and compatibility anatomy/hands/hair/skirts/props/shoes, registrations, left R25 bell cuff and shoulder positions.'},null,2)+'\n');
console.log(JSON.stringify({changedSvgs:files.length,out}));
