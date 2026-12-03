// Repair exported document navigation and verify actual organized artifacts.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const app=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),root=app,results=path.join(root,'results');
const sha=b=>createHash('sha256').update(b).digest('hex'),rel=(a,b)=>path.relative(a,b).replaceAll('\\','/');
const verify=[];
for(const version of['newest'])for(const id of['gpt','deepseek','claude','grok','qwen','gemini','glm']){
 const dir=path.join(results,version,id),file=path.join(dir,'rating.json'),r=JSON.parse(await fs.readFile(file,'utf8'));
 for(const[source,record]of Object.entries(r.evidence))if(source.endsWith('.md')){
  const sourcePath=path.join(app,source.replace(/^previews\//,'ai-workspace/previews/').replace(/^public\//,'ai-workspace/runtime/')),text=await fs.readFile(sourcePath,'utf8');
  const matches=[...text.matchAll(/\]\(([^)\n]+)\)/g)],replacements=new Map();
  for(const m of matches){let link=m[1];if(/^(?:https?:|#|data:)/.test(link))continue;link=link.replace(/^<|>$/g,'');try{const target=await fs.realpath(path.resolve(path.dirname(sourcePath),decodeURI(link)));replacements.set(m[1],'<'+rel(path.dirname(path.join(dir,record.file)),target)+'>');}catch{}}
  const fixed=text.replace(/\]\(([^)\n]+)\)/g,(all,link)=>']('+(replacements.get(link)||link)+')');
  await fs.writeFile(path.join(dir,record.file),fixed);record.originalSha256=sha(Buffer.from(text));record.sha256=sha(Buffer.from(fixed));
 }
 const rows=Object.entries(r.acceptance.multi).map(([key,g])=>{const nums=g.reviews.map(e=>e.score).filter(Number.isFinite);return{key,status:g.status,score:nums.length?Math.min(...nums):null};});
 const summary='# '+id+' / '+version+' 评分摘要\n\n总体：**'+r.status+'**。未取整门槛：融合98、素体98、立绘90。\n\n|多件组|当前匹配分数|状态|\n|---|---:|---|\n'+rows.map(e=>'|'+e.key+'|'+(e.score??'待评')+'|'+e.status+'|').join('\n')+'\n\n完整判定、素体20例、尺寸问题与未覆盖项见 [rating.json](../rating.json)。报告只作为匹配版本中被引用维度的证据，原报告内其他角色/旧部件的分数不继承。原始报告保持在 archived，复制Markdown仅修复链接，不改分数或评语。\n';
 await fs.writeFile(path.join(dir,'rating/summary.md'),summary);
 let html=await fs.readFile(path.join(dir,'index.html'),'utf8');
 html=html.replace('<ul>','<h2>多件融合</h2><table><tr><th>组合</th><th>当前分数</th><th>状态</th></tr>'+rows.map(e=>'<tr><td>'+e.key+'</td><td>'+(e.score??'待评')+'</td><td>'+e.status+'</td></tr>').join('')+'</table><p><a href="rating/summary.md">评分摘要</a> · 报告中的其他旧版本维度不继承</p><details><summary>展开全部评分依据、截图与回包</summary><ul>').replace('</ul></main>','</ul></details></main>');
 await fs.writeFile(path.join(dir,'index.html'),html);
 await fs.writeFile(file,JSON.stringify(r,null,2));
 for(const record of [...Object.values(r.assets),...Object.values(r.evidence)]){const actual=sha(await fs.readFile(path.join(dir,record.file)));if(actual!==record.sha256)throw Error('Copied artifact hash changed: '+record.file);}
 const complete=sha(await fs.readFile(path.join(dir,'src/character.png'))),body=sha(await fs.readFile(path.join(dir,'src/body.png')));
 if(complete!==r.completeHash||body!==r.bodyHash)throw Error('Version image mismatch '+id);
 verify.push({version,id,canonicalAndBodyMatch:true,assetAndEvidenceFiles:Object.keys(r.assets).length+Object.keys(r.evidence).length,status:r.status});
}
await fs.writeFile(path.join(results,'verification.json'),JSON.stringify({characters:verify.length,overviews:1,verified:verify},null,2));
console.log(JSON.stringify({verifiedCharacters:verify.length,exactCanonicalAndBodyHashes:true,copiedAssetsAndEvidenceChecked:true,markdownLinksRebased:true}));

await fs.copyFile(path.join(results,'newest/overview.png'),path.join(app,'preview.png'));
