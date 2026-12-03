import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {validateCompatibilityManifest} from '../../../tools/remake/pose-contracts.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url)),out=path.dirname(fileURLToPath(import.meta.url)),w=path.join(root,'ai-workspace/workspace/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const p=(d,fill,stroke='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
const g=(name,s,extra='')=>`<g data-component="${name}" ${extra}>${s}</g>`;
export const selected=/^glm-material-complete-native-mother-fall-(left-upper|left-low|front-left)$/;
export function ranges(s,pattern=selected){const rows=[];for(const m of s.matchAll(/<g\b[^>]*data-component="([^"]+)"[^>]*>/g)){if(!pattern.test(m[1]))continue;let depth=1;const start=m.index,open=start+m[0].length;for(const t of s.slice(open).matchAll(/<\/?g\b[^>]*>/g)){depth+=t[0].startsWith('</')?-1:t[0].endsWith('/>')?0:1;if(!depth){rows.push({name:m[1],start,end:open+t.index+t[0].length,open:m[0]});break;}}}return rows;}
const outer='M61.5 29L65 30L62.8 44L57 58L50.7 70L45.3 83.7L40.6 95.3L38.9 105L40.3 116L44.3 125L47 128L44.8 126L42.1 121L38.2 116.3L35.1 109.2L33.8 101L35 90L38.5 78L43.9 65L49.2 53L53.8 41L57.3 32Z';
const inner='M62 31L64 34L62.1 50L58.7 64L53.6 77L51.8 88.8L52.6 97.9L56.2 109.4L56.4 120L53.8 130.1L48.7 140L41.9 146L45.8 138.3L48.5 128.8L49 118.3L47.5 109.2L44.6 101L44.8 91L47.9 78.5L52.6 64.1L56.3 50.3L57.7 38Z';
const front='M59.5 32L62.2 35L60.4 47L57.4 57L54.6 69L54.2 78.7L56.3 87.3L56.4 97.4L53.8 104.8L54.2 96.1L51.3 87.1L50.5 78L52.7 65.8L55.4 53.4L56.4 42Z';
function rear(id){return g('glm-r29-open-left-back-main',
 `<defs><clipPath id="${id}">${p(outer+' '+inner,'#fff')}</clipPath></defs>`+
 p(outer,'#202631','#151d29')+p(inner,'#222937','#151d29')+
 g('glm-r29-left-open-receiving-planes',
  p('M58.4 35L61 33L57.8 48L52.5 61L47 74L42.4 88L39.1 101L38.8 111L36.7 107.5L36.5 99.4L39.9 85.6L45.4 70.4L50.8 57.7L55.6 44.6Z','#30394b')+
  p('M55.3 45.3L56.8 43L52.4 57L48.1 67.8L45.5 72.2L48.2 63L52 53.4Z','#414c60')+
  p('M40.5 90L42.4 85.2L39.7 98.2L39.5 108.4L42.2 118.6L40 116L37.9 108.5L38.5 99.4Z','#465064')+
  p('M43 113.2L44.9 118L47 123.9L45.5 122.5L42.3 117.5Z','#141d2a')+
  p('M59.4 40L61.6 38.5L59.4 54.7L55.5 68.9L51.7 81.8L49.7 92.2L50.5 103.5L52.9 111.4L53.5 121L51.1 131.1L47.5 137L49.6 128L50.5 119L49.3 108.9L46.5 100.9L47 91L50.4 78L54.2 64.9L57.3 51.9Z','#303b50')+
  p('M55.8 65L57.6 61.8L54.8 75.3L51.7 85.7L50.5 94.4L49.3 91L51 81.4L53.7 72.2Z','#465367')+
  p('M49.8 105.6L51.2 109.1L52.3 117.7L51.8 124.1L50.3 128.1L50.6 120.8L50.8 115.2Z','#3c485d')+
  p('M60.4 48.5L59.2 55.6M47.3 73.4L45.4 78.1M37.1 102.4L37.4 106.2M50 84.5L49.4 88.3M52.9 119L52.4 122.3','none','#5a6679'),`clip-path="url(#${id})"`));}
function anterior(id){return g('glm-r29-left-front-loose-leaf',
 `<defs><clipPath id="${id}">${p(front,'#fff')}</clipPath></defs>`+
 p(front,'#222936','#17202d')+
 g('glm-r29-front-short-lights',
  p('M59 37.3L60.7 37L59.1 47.7L56.5 58L53.5 71.7L52.7 81.1L53.7 86.2L52 82.8L52.2 74L54.7 61L57.4 50.5Z','#354156')+
  p('M56.8 54.2L58.4 49.7L57 58.8L54.8 67.4L53.8 68.7L55.5 61Z','#48566b')+
  p('M53.5 91.3L55.2 95.5L55.1 98.7L54.2 101.8L54.3 96.2Z','#3f4b60')+
  p('M58.9 43.1L58.3 47.5M54.9 63.4L54.1 66.5M54.4 97L54.6 99.4','none','#576579'),`clip-path="url(#${id})"`));}
export function revise(s){for(const r of ranges(s).reverse()){const old=s.slice(r.start,r.end),oldId=old.match(/\bid="([^"]+)"/)?.[1]||'glm-r29-left';let paint='';if(r.name.endsWith('left-upper'))paint=rear(oldId+'-r29');else if(r.name.endsWith('front-left'))paint=anterior(oldId+'-r29');else paint=g('glm-r29-left-low-merged-into-continuous-root','');s=s.slice(0,r.start)+r.open+paint+'</g>'+s.slice(r.end);}return s;}
async function collect(dir=w,rel=''){let rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const r=rel+e.name;if(e.isDirectory()){if(rel||['parts','anatomy-parts','compatibility'].includes(e.name))rows.push(...await collect(path.join(dir,e.name),r+'/'));}else{const b=await fs.readFile(path.join(dir,e.name));rows.push({path:r,sha256:sha(b),bytes:b.length});}}return rows;}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 let base;try{base=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));}catch{
  const m=JSON.parse(await fs.readFile(path.join(w,'compatibility/manifest.json'))),r=JSON.parse(await fs.readFile(path.join(root,'results/R28/glm/review.json'))),receipt=JSON.parse(await fs.readFile(path.join(root,'results/R28/glm/feedback-received.json'))),session=JSON.parse(await fs.readFile(path.join(root,'results/archived/rounds/sessions/round-89.json')));
  if(m.standardSha256!=='cee2b58cd4226f1bf863f92db6eaf908387820beef9c9147f86b1988eb7d98b8'||receipt.status!=='received'||receipt.round!==88||session.seed!=='1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487')throw Error('R29 baseline mismatch');
  base={round:'R29',internalRound:89,characterSha256:m.standardSha256,previousInputHash:r.inputHash,files:await collect(),sessionSha256:sha(await fs.readFile(path.join(root,'results/archived/rounds/sessions/round-89.json'))),sample:session.contexts.map(c=>({id:c.id,sources:c.sources})),reportSha256:receipt.reportSha256,feedbackSha256:receipt.feedbackSha256,catalogSha256:sha(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json')))};await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify(base,null,2)+'\n');
  const targets=['parts/back-hair.svg','parts/front-hair.svg','character.svg','02-hair.svg','03-costume.svg','body-under-costume.svg','analysis.json','compatibility/manifest.json',...Object.keys(m.poses).flatMap(id=>['parts/back-hair.svg','parts/front-hair.svg','full-compatible.svg','top-book-interface.svg'].map(f=>'compatibility/'+id+'/'+f))];
  for(const f of targets){await fs.mkdir(path.dirname(path.join(out,'before',f)),{recursive:true});await fs.copyFile(path.join(w,f),path.join(out,'before',f));}
 }
 if(process.argv.includes('--preview')){const s=revise(await fs.readFile(path.join(out,'before/character.svg'),'utf8'));await fs.writeFile(path.join(out,'candidate.svg'),s);await sharp(Buffer.from(s),{density:216}).png().toFile(path.join(out,'candidate-3x.png'));console.log('R29 preview only');}
 else{
  const m=JSON.parse(await fs.readFile(path.join(out,'before/compatibility/manifest.json'))),targets=['parts/back-hair.svg','parts/front-hair.svg','character.svg','02-hair.svg','03-costume.svg','body-under-costume.svg',...Object.keys(m.poses).flatMap(id=>['parts/back-hair.svg','parts/front-hair.svg','full-compatible.svg','top-book-interface.svg'].map(f=>'compatibility/'+id+'/'+f))];
  for(const f of targets){const before=await fs.readFile(path.join(out,'before',f),'utf8'),next=revise(before);if(next===before)continue;const file=path.join(w,f);await fs.writeFile(file,next);await sharp(Buffer.from(next)).png().toFile(file.replace('.svg','.png'));await sharp(Buffer.from(next),{density:216}).png().toFile(file.replace('.svg','-3x.png'));}
  for(const [id,row] of Object.entries(m.poses))for(const k of ['back-hair','front-hair']){const b=await fs.readFile(path.join(w,'compatibility',row.layers[k]));row.hashes[k]={sha256:sha(b),bytes:b.length};}
  m.standardSha256=sha(await fs.readFile(path.join(w,'character.svg')));m.iteration='R29 / One proven left long-hair group: continuous loose rear mother-locks with open transparent interval and separate front leaf, broad dark/blue-gray receiving faces, short stopped fibres. All R28 garments, body, ears, book/hand contact and twelve pose bindings retained.';m.authorRevision={round:89,previousCharacterSha256:base.characterSha256,script:'results/R29/glm/edit.mjs',sha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),layers:['back-hair','front-hair'],authoredReplacement:['left-upper','left-low merged into left-upper','front-left'],nativeReferenceOnlyForNewGeometry:true};
  m.validation=validateCompatibilityManifest(m,JSON.parse(await fs.readFile(path.join(root,'ai-workspace/workspace/pose-contracts/contracts.json'))));if(!m.validation.valid)throw Error(JSON.stringify(m.validation));await fs.writeFile(path.join(w,'compatibility/manifest.json'),JSON.stringify(m,null,2)+'\n');
  const analysis=JSON.parse(await fs.readFile(path.join(w,'analysis.json')));analysis.sha256=m.standardSha256;analysis.pathCount=(await fs.readFile(path.join(w,'character.svg'),'utf8')).match(/<path\b/g)?.length||0;await fs.writeFile(path.join(w,'analysis.json'),JSON.stringify(analysis,null,2)+'\n');await fs.copyFile(path.join(w,'character.svg'),path.join(out,'after.svg'));
  const rows=await collect(),was=new Map(base.files.map(r=>[r.path,r.sha256]));await fs.writeFile(path.join(out,'changed-files.json'),JSON.stringify(rows.filter(r=>was.get(r.path)!==r.sha256),null,2)+'\n');console.log(JSON.stringify({round:'R29',before:base.characterSha256,after:m.standardSha256,poses:12,validation:m.validation}));
 }
}
