import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {wrap,strip,namespace,order} from './fashion-character.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
const result=path.join(root,'results');
const publicRoot=path.join(root,'ai-workspace/runtime');
const ids=['gpt','deepseek','claude','grok','qwen','gemini','glm'];
const read=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const exists=async file=>fs.access(file).then(()=>true,()=>false);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const refresh=process.argv.includes('--refresh');
const ratingsOnly=process.argv.includes('--ratings-only');
await fs.mkdir(result,{recursive:true});
const versions={newest:[]};
for(const id of ids){
 const history=path.join(root,'results/archived/rounds',id);
 const rounds=[];
 for(const dir of await fs.readdir(history,{withFileTypes:true}).catch(error=>{if(error.code==='ENOENT')return [];throw error;}))if(dir.isDirectory()&&/^round-\d+$/.test(dir.name)&&await exists(path.join(history,dir.name,'cases.json')))rounds.push(Number(dir.name.slice(6)));
 rounds.sort((a,b)=>b-a);
 if(!rounds.length){
  // Cleanup retains each current frozen result even when its old archive is absent.
  const retained=await read(path.join(result,'newest',id,'rating.json'));
  versions.newest.push(retained);continue;
 }
 for(const [i,version] of ['newest'].entries()){
  const round=rounds[i],evidence=path.join(history,'round-'+round),cases=await read(path.join(evidence,'cases.json'));
  const catalog=await read(path.join(publicRoot,'review-rounds','round-'+round,'catalog.json'));
  const character=catalog.characters.find(item=>item.id===id);
  if(character.inputHash!==cases.inputHash)throw new Error('Frozen input mismatch '+id);
  const destination=path.join(result,version,id);
  if(await exists(path.join(destination,'rating.json'))){
   const retained=await read(path.join(destination,'rating.json'));
   if(retained.inputHash!==cases.inputHash||retained.round!==round||retained.nativeHash!==cases.nativeHash){
    if(ratingsOnly)throw new Error('New artwork requires a full --refresh before --ratings-only: '+destination);
    if(!refresh)throw new Error('Different snapshot already organized '+destination+'; use --refresh to retain it in the archive before replacing.');
    const archive=path.resolve(root,'../to delete/fashion-freezes',`${id}-r${retained.round}-${retained.inputHash.slice(0,16)}-${Date.now()}`);
    if(await exists(archive))throw new Error('Organized archive already exists; refusing to overwrite '+archive);
    await fs.mkdir(path.dirname(archive),{recursive:true});await fs.rename(destination,archive);
   }
  }else if(ratingsOnly)throw new Error('Missing organized snapshot for --ratings-only: '+destination);
  await fs.mkdir(destination,{recursive:true});
  const source=path.dirname(path.dirname(path.resolve(publicRoot,'.'+character.layers.body)));
  if(!ratingsOnly){
   await fs.cp(source,path.join(destination,'src'),{recursive:true});
   await fs.cp(evidence,path.join(destination,'rating'),{recursive:true});
  }else{
   for(const file of ['independent-review.json','FEEDBACK.md','standard-study/review.json'])if(await exists(path.join(evidence,file))){
    await fs.mkdir(path.dirname(path.join(destination,'rating',file)),{recursive:true});
    await fs.copyFile(path.join(evidence,file),path.join(destination,'rating',file));
   }
  }
  for(const type of ['mix','standard-body']){
   const report=path.join(root,'ai-workspace/workspace/reviews',`${id}-${type}-round-${round}.json`);
   if(await exists(report))await fs.copyFile(report,path.join(destination,'rating',type+'-review.json'));
  }
  let published;const publication=path.join(publicRoot,'review-rounds','round-'+round,'reviews.json');
  if(await exists(publication))published=(await read(publication)).characters?.[id];
  if(published&&(published.inputHash!==cases.inputHash||published.renderModelHash!==cases.renderModelHash))throw new Error('Published rating mismatch '+id);
  const rating={character:id,version,round,inputHash:cases.inputHash,renderModelHash:cases.renderModelHash,nativeHash:cases.nativeHash,seed:cases.seed,status:published?'reviewed': 'pending',accepted:published?.accepted===true,integration:published?.integrationScore??null,identity:published?.identityScore??null,standardBody:published?.standardBody?.integrationScore??null,reviewedCases:published?.scoredCaseCount??0,plannedCases:cases.caseCount??cases.cases.length,scope:'Published independent scores only. Pending or unpublished reports do not imply acceptance.',sourceSnapshot:`archived/rounds/${id}/round-${round}`,reviewUrl:`http://127.0.0.1:6187/?round=${round}&character=${id}`};
  await fs.writeFile(path.join(destination,'rating.json'),JSON.stringify(rating,null,2)+'\n');
  if(!ratingsOnly){
   const whole=wrap((await Promise.all(order.map(async key=>namespace(strip(await fs.readFile(path.join(destination,'src/parts',key+'.svg'),'utf8')),'export-'+key)))).join(''));
   await fs.writeFile(path.join(destination,'src/character.svg'),whole);
   await sharp(Buffer.from(whole),{density:216}).resize(420,678).png().toFile(path.join(destination,'src/character.png'));
   const mannequin=path.join(evidence,'standard-study/standard-mannequin.png');if(await exists(mannequin))await fs.copyFile(mannequin,path.join(destination,'src/mannequin.png'));
  }
  versions[version].push(rating);
 }
}
for(const [version,roles] of Object.entries(versions)){
 const panels=[];
 for(let i=0;i<roles.length;i++){
  const role=roles[i],x=i%4*300,y=Math.floor(i/4)*530;
  const title=Buffer.from(`<svg width="300" height="60"><text x="150" y="22" text-anchor="middle" font-family="Arial" font-size="15" fill="#44334f">${esc(role.character.toUpperCase())} / R${role.round}</text><text x="150" y="44" text-anchor="middle" font-family="Arial" font-size="11" fill="#65556e">${role.status==='pending'?'PENDING REVIEW':`MIX ${role.integration} / ID ${role.identity} / ${role.accepted?'ACCEPTED':'REVISE'}`}</text></svg>`);
  const png=await sharp(path.join(result,version,role.character,'src/character.png')).resize(280,452).png().toBuffer();
  panels.push({input:title,left:x,top:y},{input:png,left:x+10,top:y+65});
 }
 await sharp({create:{width:1200,height:1060,channels:4,background:'#eeebf2'}}).composite(panels).png().toFile(path.join(result,version,'overview.png'));
 await fs.writeFile(path.join(result,version,'manifest.json'),JSON.stringify({version,definition:'Each character’s own retained frozen version; rounds differ across characters.',characters:roles},null,2)+'\n');
 const cards=roles.map(r=>`<article><a href="${r.character}/src/character.svg"><img src="${r.character}/src/character.png" alt="${r.character}"></a><h2>${r.character} · R${r.round}</h2><p>${r.status==='pending'?'待独立评审':`融合 ${r.integration} / 立绘 ${r.identity} / 素体 ${r.standardBody} · ${r.accepted?'已通过':'未通过'}`}</p><a href="${r.character}/src/index.html">素材</a> · <a href="${r.character}/rating/index.html">评分依据</a> · <a href="${r.character}/rating.json">评分 JSON</a> · <a href="${r.reviewUrl}">React 复查</a></article>`).join('');
 await fs.writeFile(path.join(result,version,'index.html'),`<!doctype html><meta charset="utf-8"><title>${version} · Fashion QQ Show</title><style>body{font:15px system-ui;background:#eeebf2;color:#44334f;margin:30px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px}article{background:#fff9;padding:20px;border-radius:12px}img{height:340px;max-width:100%;object-fit:contain}a{color:#655080}</style><h1>${version} · 七位角色</h1><p>按每位各自的冻结历史取版本。未评不补分；只有正式发布记录才计入评分。<a href="../index.html">返回版本入口</a> · <a href="overview.png">全览 PNG</a></p><main>${cards}</main>`);
}
await fs.writeFile(path.join(result,'index.html'),'<!doctype html><meta charset="utf-8"><title>Fashion 结果与评分</title><style>body{font:18px system-ui;background:#eeebf2;color:#44334f;max-width:1000px;margin:40px auto}img{width:100%}section{margin:30px 0}a{color:#655080}</style><h1>Fashion · 结果与评分</h1><p>每版包含七位角色，按各角色自己的最新冻结稿排序。尚未冻结的进行中工作稿不作为本版已评结果；仅展示 newest；被替换版本移至根目录 to delete。</p>'+Object.keys(versions).map(v=>`<section><h2><a href="${v}/index.html">${v}</a></h2><a href="${v}/index.html"><img src="${v}/overview.png"></a></section>`).join(''));
await fs.writeFile(path.join(result,'versions.json'),JSON.stringify(versions,null,2)+'\n');
console.log(JSON.stringify({versions:Object.fromEntries(Object.entries(versions).map(([v,rs])=>[v,rs.map(r=>`${r.character}:R${r.round}`)])),retained:versions.newest.length,artScoresGenerated:false}));

await fs.copyFile(path.join(result,'newest/overview.png'),path.join(root,'preview.png'));
