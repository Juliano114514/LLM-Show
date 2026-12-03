// R28 GLM local repaint. Reads immutable R27 copies and writes only this role.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),out=path.dirname(fileURLToPath(import.meta.url)),w=path.join(root,'ai-workspace/workspace/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,fill,stroke='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`;
const g=(name,s,extra='')=>`<g data-component="${name}" ${extra}>${s}</g>`;
export const sleevePattern=/^glm-r4-cotton-whole-sewn-sleeve-source-chin-puff$|^glm-r3-standard-cloth-book-cotton-elbow-and-forearm$|^glm-r4-cotton-compatible-whole-volume-/;
export function ranges(s,pattern){const rows=[];for(const m of s.matchAll(/<g\b[^>]*data-component="([^"]+)"[^>]*>/g)){if(!pattern.test(m[1]))continue;let depth=1;const start=m.index,endStart=start+m[0].length;for(const t of s.slice(endStart).matchAll(/<\/?g\b[^>]*>/g)){depth+=t[0].startsWith('</')?-1:t[0].endsWith('/>')?0:1;if(!depth){rows.push({name:m[1],start,end:endStart+t.index+t[0].length,open:m[0]});break;}}}return rows;}
const shade='#d7cede',mid='#e8e0ee',light='#fffafd',crease='#b9acc7';
const f=(shadow,secondary,highlight,lines)=>p(shadow,shade)+p(secondary,mid)+p(highlight,light)+p(lines,'none',crease);
const chin=f('M80 65L82.8 72L85.1 85L87.8 92.5L91.4 96L94.5 94L96.4 88L97.4 82L99 86L97 96L92.4 99L87 97L83.4 89L80.5 75Z','M82 65L84.7 70L86 80L88.8 89L91 92L93.4 91L94.4 85L94 77L96 78L96.1 86L94.9 92.8L91.2 94.5L87.6 91L84.8 81Z','M82.7 64L84.8 65.7L86.5 72L87.5 82L88.3 86L87 84L84.6 75L83.8 68Z','M88.6 92L91.3 94L93.7 92.8M89 89.5L90.6 91.5');
const book=f('M79.6 63L82.4 69L85.3 76L88.9 81L92.6 83.4L94.7 87L92.6 90L88.5 91.5L82 91L75 92L70.1 90.4L68.4 87.1L72 88.2L79.9 89L86.2 87.9L90 86L89.1 83.2L85.3 80L82.1 74Z','M81 61L84.2 63L87.8 73.5L90.8 79.2L92.1 81.4L91.8 84.3L89.4 84.9L88.5 81.7L85.3 78.6L83 71.4Z M69.8 84.3L75 84.8L82.2 84.1L87.9 82.4L89 84.2L86.1 86L80.6 87.3L74.1 87.6L70 86.6Z','M81.4 60L83.4 60.2L85.1 63.7L86.5 69.7L88.2 73.6L87 73L84.2 67.6Z M70.6 82.7L77 83.4L83.2 82.4L86.1 82.8L83 84.3L76.8 85.2L72.1 84.7Z','M90.8 85.5L92.1 87.5L89.7 88.7M71.2 86.7L73.2 88.1');
const fields={
 'low-left-puff':f('M51 58L49 69L44 82L40.6 91L41.6 96.3L46.8 104L49.4 107.4L53.2 107L49 101L46 96L45.1 91L49.1 80L53.5 66Z','M53 60L54.2 66L51.9 76.5L48.2 86L47 91L48.5 96L51.3 99.9L49.8 100L46.8 95.8L45.8 91.5L48.3 82.6L51.2 72Z','M54.4 59L55.8 62.7L54.8 69L52.7 76.7L51.1 78.6L53 69.2Z','M42.8 92.4L44 96L46 97.8M47.8 100L50.8 102.7'),
 'raised-right-puff':f('M80 64L82 74L89.2 89.2L94.5 99.3L98.9 103.9L102.9 102.3L105.3 97L105.4 89L102.8 81L100.6 80.5L102.3 88.6L102 95.8L100.3 99L97.7 98.4L94.3 92L89.2 81.7L86.3 72.4L84.7 63Z','M82.3 64L85 67.5L88.3 76L94 89L97 94.8L99.5 96.7L100.7 94.7L101 90.8L102.1 93.6L101.3 98.3L98.5 100L95.8 97.5L91 88.8L86.7 78.1Z','M82.4 63L84.7 63.4L86.7 67.4L89 74.6L88.7 77.2L85 69.8Z','M96.3 98.5L98.7 100.7L101 99M95.2 95.5L97 97.4'),
 'open-left-puff':f('M51.4 58L48.8 68.5L45.7 79.9L43 86.4L40 88.4L36.6 85.9L32.2 79.6L30.8 82.3L35.7 89.3L40.5 93L44.6 92.5L48.5 87.1L51.2 79.2L54.8 66Z','M52.7 59.3L54.1 62.2L52.6 69.5L49 80.5L46 87.4L42.9 90.1L40.1 89.1L38 87L41.3 88L43.6 86.4L46 80L49.2 70Z','M55 58.4L56.3 60.3L55.8 64L52.7 72.5L51.8 73.6L54.1 64Z','M39.2 89.5L42.2 90.8L44.3 89.5M36.5 86.3L38 88.2'),
 'open-right-puff':f('M80 64L82 74L85.8 86L90.4 99.5L96.4 109L103.9 116.7L106.1 113.5L98.8 106L94 98.5L90.2 87.3L86.3 74.2L85.1 63Z','M82.4 64.1L85.5 67.4L87.4 76.3L92.8 94.6L97.4 103.1L103.6 109.8L104 112.1L97.2 105.6L92.6 97.5L88.2 84.4L85.6 74Z','M83 62.2L85.8 63.8L87.9 69.4L89.3 78.4L88.1 76.7L85.1 68.1Z','M94.1 101.6L96.7 105L99.1 106.4M100.3 110.7L102.4 112.4'),
 'straight-left-puff':f('M50.5 57L48.8 69L47.2 83.5L46.3 96L48.1 106.9L45.2 108L43.7 101.4L43.9 93.7L45.9 74L47.7 61Z','M52.6 58.5L54.2 61.6L53 73.4L51 87L50.4 96.5L51.8 103.1L50.2 102.3L48.6 96.4L49.3 84.9L51 73.4Z','M54.7 58.2L56.6 61.4L55.4 69.5L53.7 76.8L54 69.7Z','M46.2 97L47.4 100L49.4 101.3M49.3 104L52 104.8'),
 'folded-right-puff':chin,
};
export function repaintSleeve(old,name){
 const afterDefs=old.indexOf('</defs>')+7,base=old.slice(afterDefs).match(/<path\b[^>]*\/>/)?.[0],clipId=old.match(/<clipPath id="([^"]+)"/)?.[1];if(!base||!clipId)throw Error('Missing sleeve pattern '+name);
 const defs=[...old.matchAll(/<defs>[\s\S]*?<\/defs>/g)].map(m=>m[0]).join('');
 const paint=name.includes('source-chin')?chin:name.includes('book-cotton')?book:fields[name.split('whole-volume-')[1]];if(!paint)throw Error(name);
 return old.slice(0,old.indexOf('>')+1)+defs+base.replace(/fill="[^"]*"/,'fill="#f5f0f8"')+g('glm-r28-soft-cotton-'+name,paint,`clip-path="url(#${clipId})"`)+'</g>';
}
export function repaintDrape(old){
 const body=old.match(/<clipPath id="[^"]*glm-r25-drape-inside"><path d="([^"]+)"/)?.[1];if(!body)throw Error('Missing drape bind');const tip=Number(body.match(/L(-?[\d.]+) 177\.5/)?.[1]),dx=tip-113.3;
 const shift=d=>d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,(_,a,b)=>{const y=Number(b),t=Math.max(0,Math.min(1,(y-112)/60));return `${Number((Number(a)+dx*t*t*(3-2*t)).toFixed(3))} ${y}`;});
 const q=(d,c,stroke='none')=>p(shift(d),c,stroke);
 const face='M76.3 107.7L82.8 106.2L87.8 115L94.2 125L102.2 136L109.7 145.8L111.4 150L109.7 154.5L106.6 157L108.1 162.2L111.7 169L110 173.1L108.8 176.8L103.7 175.1L98.8 171.7L94.6 165.5L90.8 155.8L86.7 143.4L82.3 127.2L79.8 116Z';
 const id=old.match(/<clipPath id="([^"]*glm-r25-drape-inside)"/)?.[1]+'-r28';
 const inner=q(face,'#f1eaf6','#b2a2bf')+
  q('M78.7 111L82.3 115.1L86.5 127.7L91.3 138.2L98.8 145.4L105 147.8L110 146.4L111.4 150L107.7 151.8L101.7 151.2L93.7 146.8L86.7 139.4L82.6 128.6Z','#e2d7eb')+
  q('M82.8 109.1L87 116.1L92.5 124.6L100 134.6L105.3 140.7L108 145.7L102.6 143.7L95 136.1L89.2 127.4L85.1 117.6Z','#fffafd')+
  q('M86.7 138.7L93.5 144.4L101.5 148.5L107.4 149.5L111.4 148.4L109.7 154.5L104.1 158.9L98.8 157.9L93.1 154.1L89.4 147.2Z','#c3b4d0')+
  q('M89.2 143.2L94.3 147.2L101.6 150.6L106.6 151.2L109.8 150.3L106.5 155L102.2 155.9L97 153.9L92.8 150.1Z','#ddd2e7')+
  q('M90.1 150.8L94.4 155.1L99.2 158.6L104.2 159.3L106.6 157L108.1 162.2L111.7 169L108.1 171.9L103 171.5L98 168.6L94.6 163.2Z','#f8f2fb')+
  q('M92.8 156.3L97.4 161.8L102.2 164.8L107.6 166.4L110.5 169.8L107.8 170L102.1 168.3L97.2 164.5L94.8 160.4Z','#e1d6eb')+
  q('M96.2 165.3L101.3 169.2L106.6 171.5L110.6 170.9L108.8 176.8L103.7 175.1L99.2 171.9Z','#c7b8d5')+
  q('M99.6 169.6L104.4 172.4L108.5 173L108.8 176.8L105.1 175.1L101.2 172.7Z','#e6dced')+
  q('M87.7 139.8L94.3 145.4L101.7 149L107.3 150L110.1 149.2','none','#b9a7c8')+
  q('M96.8 166.7L101.4 170L106.7 172.3L109.8 172','none','#b3a0c3');
 return old.slice(0,old.indexOf('>')+1)+`<defs><clipPath id="${id}">${p(shift(face),'#fff')}</clipPath></defs>`+g('glm-r28-wide-continuous-side-return',inner,`clip-path="url(#${id})"`)+'</g>';
}
export function revise(s){const work=ranges(s,new RegExp(sleevePattern.source+'|^glm-r25-thin-side-drape$'));for(const r of work.reverse()){const old=s.slice(r.start,r.end),next=r.name==='glm-r25-thin-side-drape'?repaintDrape(old):repaintSleeve(old,r.name);s=s.slice(0,r.start)+next+s.slice(r.end);}return s;}
async function collect(dir=w,rel=''){let rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const r=rel+e.name;if(e.isDirectory()){if(rel||['parts','anatomy-parts','compatibility'].includes(e.name))rows.push(...await collect(path.join(dir,e.name),r+'/'));}else{const b=await fs.readFile(path.join(dir,e.name));rows.push({path:r,sha256:sha(b),bytes:b.length});}}return rows;}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)&&!process.argv.includes('--library')){
 let baseline;try{baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));}catch{
  const delivery=JSON.parse(await fs.readFile(path.join(root,'results/R27/scoring/feedback-delivery.json')));if(delivery.verified!==13||delivery.nextRound!==88)throw Error('R27 handoff not complete');
  const manifest=JSON.parse(await fs.readFile(path.join(w,'compatibility/manifest.json'))),review=JSON.parse(await fs.readFile(path.join(root,'results/R27/glm/review.json'))),receipt=JSON.parse(await fs.readFile(path.join(root,'results/R27/glm/feedback-received.json')));
  if(receipt.reportSha256!==sha(await fs.readFile(path.join(root,'results/R27/glm/review.json')))||manifest.standardSha256!=='5d9b1a1047fe25dac1c0fe8489f02466eb4bd629d97f907bf47988d2e48331ed')throw Error('Not signed R27');
  baseline={round:'R28',internalRound:88,characterSha256:manifest.standardSha256,previousInputHash:review.inputHash,files:await collect(),delivery,seed:JSON.parse(await fs.readFile(path.join(root,'results/R28/scoring/regional-seed.json'))),reportSha256:receipt.reportSha256,feedbackSha256:receipt.feedbackSha256,catalogSha256:sha(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json')))};
  await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify(baseline,null,2)+'\n');
  const targets=['parts/top.svg','parts/fingers.svg','parts/bottom.svg','character.svg','03-costume.svg','body-under-costume.svg','analysis.json','compatibility/manifest.json',...Object.keys(manifest.poses).flatMap(id=>['parts/top.svg','parts/fingers.svg','parts/bottom.svg','full-compatible.svg','top-book-interface.svg'].map(f=>'compatibility/'+id+'/'+f))];
  for(const f of targets){await fs.mkdir(path.dirname(path.join(out,'before',f)),{recursive:true});await fs.copyFile(path.join(w,f),path.join(out,'before',f));}
 }
 const manifest=JSON.parse(await fs.readFile(path.join(out,'before/compatibility/manifest.json'))),targets=['parts/top.svg','parts/fingers.svg','parts/bottom.svg','character.svg','03-costume.svg','body-under-costume.svg',...Object.keys(manifest.poses).flatMap(id=>['parts/top.svg','parts/fingers.svg','parts/bottom.svg','full-compatible.svg','top-book-interface.svg'].map(f=>'compatibility/'+id+'/'+f))];
 for(const f of targets){const old=await fs.readFile(path.join(out,'before',f),'utf8'),next=revise(old);if(next===old)continue;const file=path.join(w,f);await fs.writeFile(file,next);await sharp(Buffer.from(next)).png().toFile(file.replace('.svg','.png'));await sharp(Buffer.from(next),{density:216}).png().toFile(file.replace('.svg','-3x.png'));}
 for(const [id,row] of Object.entries(manifest.poses))for(const key of ['top','bottom','fingers']){const b=await fs.readFile(path.join(w,'compatibility',row.layers[key]));row.hashes[key]={sha256:sha(b),bytes:b.length};}
 manifest.standardSha256=sha(await fs.readFile(path.join(w,'character.svg')));manifest.iteration='R28 / Soft broad sleeve planes in true top/fingers assembly and wider unequal continuous white side returns; signed R27 waist accessories, body and all twelve bindings retained.';
 manifest.authorRevision={round:88,previousCharacterSha256:baseline.characterSha256,script:'results/R28/glm/edit.mjs',sha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),layers:['top','fingers','bottom']};
 manifest.validation=validateCompatibilityManifest(manifest,JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))));if(!manifest.validation.valid)throw Error(JSON.stringify(manifest.validation));await fs.writeFile(path.join(w,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const analysis=JSON.parse(await fs.readFile(path.join(w,'analysis.json')));analysis.sha256=manifest.standardSha256;await fs.writeFile(path.join(w,'analysis.json'),JSON.stringify(analysis,null,2)+'\n');
 await fs.copyFile(path.join(w,'character.svg'),path.join(out,'after.svg'));
 const rows=await collect(),was=new Map(baseline.files.map(r=>[r.path,r.sha256]));await fs.writeFile(path.join(out,'changed-files.json'),JSON.stringify(rows.filter(r=>was.get(r.path)!==r.sha256),null,2)+'\n');console.log(JSON.stringify({round:'R28',before:baseline.characterSha256,after:manifest.standardSha256,poses:12,validation:manifest.validation}));
}
