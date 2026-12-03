import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {replaceComponent} from '../../fashion-brushwork.mjs';
import {order,namespace,strip,wrap} from '../../fashion-character.mjs';
const root=fileURLToPath(new URL('../../..',import.meta.url)),w=path.join(root,'ai-workspace/workspace/glm'),out=path.join(root,'results/R26/glm');
const sharp=createRequire(path.join(root,'../LLM-show-classic/tools/.deps/package.json'))('sharp');sharp.cache(false);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const catalog=JSON.parse(await fs.readFile(path.join(root,'ai-workspace/runtime/catalog.json'))),role=catalog.characters.find(c=>c.id==='glm');
const old=path.join(root,'ai-workspace/runtime/ai/glm/v-'+role.inputHash.slice(0,16));
const m=JSON.parse(await fs.readFile(path.join(w,'compatibility/manifest.json'))),checks=[];
const baseline=JSON.parse(await fs.readFile(path.join(out,'baseline.json')));
const normal=(s,pose)=>replaceComponent(replaceComponent(s,'glm-remake-z-neck-bow','<g data-component="neck-bow"/>'),pose?'glm-compatible-black-arm-bow-z-insignia':'glm-remake-right-arm-gothic-insignia','<g data-component="arm-insignia"/>');
function component(s,name){const start=s.lastIndexOf('<g',s.indexOf(`data-component="${name}"`));if(start<0)throw Error(name);let depth=0;for(const m of s.slice(start).matchAll(/<\/?g\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return s.slice(start,start+m.index+m[0].length);}throw Error(name);}
checks.push({id:'standard-top-outside-edit',valid:normal(await fs.readFile(path.join(old,'parts/top.svg'),'utf8'),false)===normal(await fs.readFile(path.join(w,'parts/top.svg'),'utf8'),false)});
for(const [id,p] of Object.entries(m.poses)){
 const topText=await fs.readFile(path.join(w,'compatibility',p.layers.top),'utf8');
 const piece=async key=>unprefix(strip(await fs.readFile(path.join(old,'compatibility',p.layers[key]),'utf8')),'glm-compat-'+id+'-'+key);
 const body=await piece('body'),neutral=strip(await fs.readFile(path.join(w,'compatibility',id,'native-reference.svg'),'utf8'));
 const bodyNeutral=namespace(body,'glm-compat-neutral-body');
 if(!neutral.startsWith(bodyNeutral))throw Error('Native interface body recipe changed '+id);
 const oldInterface=wrap(namespace(body,'glm-compat-interface-body')+namespace(await piece('shoes'),'glm-compat-interface-shoes')+namespace(await piece('top'),'glm-compat-interface-top')+neutral.slice(bodyNeutral.length)+namespace(await piece('prop'),'glm-compat-interface-book')+namespace(await piece('fingers'),'glm-compat-interface-fingers'));
 const oldInterfaceHash=baseline.files.find(r=>r.path==='compatibility/'+id+'/top-book-interface.svg').sha256;
 checks.push({id:id+'-recovered-original-interface-hash',valid:sha(oldInterface)===oldInterfaceHash});
 if(sha(oldInterface)!==oldInterfaceHash)throw Error('Original interface reconstruction differs '+id);
 let currentInterface=oldInterface;
 for(const name of ['glm-remake-z-neck-bow','glm-compatible-black-arm-bow-z-insignia'])currentInterface=replaceComponent(currentInterface,name,component(topText,name));
 checks.push({id:id+'-interface-outside-edit',valid:normal(oldInterface,true)===normal(currentInterface,true)});
 const interfaceFile=path.join(w,'compatibility',id,'top-book-interface.svg');await fs.writeFile(interfaceFile,currentInterface);await sharp(Buffer.from(currentInterface)).png().toFile(interfaceFile.replace('.svg','.png'));await sharp(Buffer.from(currentInterface),{density:216}).png().toFile(interfaceFile.replace('.svg','-3x.png'));
 checks.push({id:id+'-top-outside-edit',valid:normal(await fs.readFile(path.join(old,'compatibility',p.layers.top),'utf8'),true)===normal(await fs.readFile(path.join(w,'compatibility',p.layers.top),'utf8'),true)});
 for(const [key,item] of Object.entries(p.hashes)){
  const f=key.startsWith('anatomy.')?p.anatomy[key.slice(8)]:p.layers[key];
  const b=await fs.readFile(path.join(w,'compatibility',f));checks.push({id:id+'-'+key,valid:item.sha256===sha(b)&&item.bytes===b.length});
 }
}
// Re-compose the frozen original top with all unchanged semantic layers.
for(const [name,keys] of [['character',order]]){
 let s='';for(const key of keys)s+=namespace(strip(await fs.readFile(path.join(old,'parts',key+'.svg'),'utf8')),'check-'+key);
 const a=await sharp(Buffer.from(wrap(s))).raw().toBuffer(),b=await sharp(path.join(old,name+'.svg')).raw().toBuffer();
 checks.push({id:name+'-aggregate-baseline-equivalent',valid:a.equals(b)});
}
function unprefix(s,prefix){for(const id of new Set([...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))){if(!id.startsWith(prefix+'-'))continue;const next=id.slice(prefix.length+1);s=s.replaceAll(`id="${id}"`,`id="${next}"`).replaceAll(`url(#${id})`,`url(#${next})`).replaceAll(`href="#${id}"`,`href="#${next}"`);}return s;}
async function originalComposite(dir,exclude=[]){let s='';for(const key of order){const p=exclude.includes(key)?'':unprefix(strip(await fs.readFile(path.join(dir,'parts',key+'.svg'),'utf8')),'glm-part-'+key);s+=`<g id="layer-${key}">${namespace(p,'remake-'+key)}</g>`;}return s;}
for(const name of ['03-costume','body-under-costume']){
 const build=async dir=>name==='03-costume'?wrap(await originalComposite(dir,['prop','fingers','effect'])):wrap(`<g opacity=".3">${await originalComposite(dir,['body','hands','fingers','features','face'])}</g><g opacity=".78">${namespace(unprefix(strip(await fs.readFile(path.join(dir,'mannequin.svg'),'utf8')),'glm-mannequin'),'glm-under-costume')}</g>`);
 const frozen=await build(old),baselineHash=baseline.files.find(r=>r.path===name+'.svg').sha256,exact=sha(frozen)===baselineHash;
 checks.push({id:name+'-recovered-original-exact-hash',valid:exact});
 if(!exact)throw Error('Cannot restore '+name+' original display recipe');
 const current=await build(w);await fs.writeFile(path.join(w,name+'.svg'),current);await sharp(Buffer.from(current)).png().toFile(path.join(w,name+'.png'));await sharp(Buffer.from(current),{density:216}).png().toFile(path.join(w,name+'-3x.png'));
}
const sources=JSON.parse(await fs.readFile(path.join(out,'native-sources.json')));
for(const n of sources){const file=path.resolve(root,'../..',n.file),b=await fs.readFile(file),meta=await sharp(b).metadata();await sharp(b).flatten({background:'#eeeaf2'}).resize(meta.width*4,meta.height*4,{kernel:'nearest'}).png().toFile(path.join(out,'native-'+n.id+'-4x.png'));n.width=meta.width;n.height=meta.height;}
await fs.writeFile(path.join(out,'native-sources.json'),JSON.stringify(sources,null,2)+'\n');
const analysis=JSON.parse(await fs.readFile(path.join(w,'analysis.json')));analysis.sha256=m.standardSha256;await fs.writeFile(path.join(w,'analysis.json'),JSON.stringify(analysis,null,2)+'\n');
m.codeHashes['glm-r26-garments.mjs']=sha(await fs.readFile(path.join(root,'tools/remake/characters/glm-r26-garments.mjs')));
m.codeHashes['glm-r26-verify.mjs']=sha(await fs.readFile(fileURLToPath(import.meta.url)));
await fs.writeFile(path.join(w,'compatibility/manifest.json'),JSON.stringify(m,null,2)+'\n');
async function collect(dir=w,rel=''){let rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const r=rel+e.name;if(e.isDirectory()){if(rel||['parts','compatibility','anatomy-parts'].includes(e.name))rows.push(...await collect(path.join(dir,e.name),r+'/'));}else{const b=await fs.readFile(path.join(dir,e.name));rows.push({path:r,sha256:sha(b),bytes:b.length});}}return rows;}
const beforeMap=new Map(baseline.files.map(r=>[r.path,r.sha256]));const finalRows=await collect(),changed=finalRows.filter(r=>beforeMap.get(r.path)!==r.sha256);
const verification=JSON.parse(await fs.readFile(path.join(out,'verification.json')));verification.changed=changed;verification.finalScriptHashes=m.codeHashes;await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(verification,null,2)+'\n');
const result={round:'R26',checks:checks.length,passed:checks.filter(c=>c.valid).length,failures:checks.filter(c=>!c.valid),standardSha256Valid:sha(await fs.readFile(path.join(w,'character.svg')))===m.standardSha256};
await fs.writeFile(path.join(out,'integrity.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
if(result.failures.length||!result.standardSha256Valid)process.exitCode=1;
