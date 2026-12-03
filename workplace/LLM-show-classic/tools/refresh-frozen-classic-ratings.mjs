// Refresh judgements of frozen artwork without changing any frozen art bytes.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {classicAcceptanceStatus} from './classic-acceptance-status.mjs';
import {resultFusionScores,resultScoreTable} from './classic-result-summary.mjs';
import {frozenCaptureScope} from './classic-frozen-capture.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const archiveId=process.argv[2];if(!/^[a-f0-9]{20}$/.test(archiveId||''))throw Error('Expected exact runtime archive ID');
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const write=async(f,b)=>{await fs.writeFile(f+'.next',b);await fs.rename(f+'.next',f);};
const sha=b=>createHash('sha256').update(b).digest('hex');
const archive=path.join(root,'results/archived/runtime',archiveId,'public/assets-classic');
const manifest=await read(path.join(archive,'manifest.json')),nativeReview=await read(path.join(archive,'native-review.json'));
const book=await read(path.join(root,'ai-workspace/runtime/assets-classic/native-review-scores.json'));
const campaign='human-followup-20261110',reports=path.join(root,'ai-workspace/previews/classic/remake/acceptance',campaign);
let count=0;
for(const version of ['newest']){
  const dir=path.join(root,'results',version),v=await read(path.join(dir,'version.json'));
  if(v.archiveId!==archiveId)continue;
  for(const row of v.characters){
    const role=manifest.characters.find(c=>c.id===row.id),meta=manifest.remake.characters.find(c=>c.id===row.id);
    const r=await read(path.join(dir,row.id,'rating.json'));
    if(r.completeHash!==meta.completeHash||r.bodyHash!==meta.bodyHash||sha(await fs.readFile(path.join(dir,row.id,'src/character.png')))!==meta.completeHash)throw Error('Frozen artwork drifted');
    const record=structuredClone(book.characters[row.id]);
    record.reference=[...record.referenceHistory].reverse().find(x=>x.reviewedCompleteHash===meta.completeHash)||null;
    const acceptance=await classicAcceptanceStatus({root,manifest,nativeReview,character:role,record});
    const freshBody=record.body.reviews.filter(x=>x.reviewedBodyHash===meta.bodyHash&&x.sourceReport?.includes('/'+campaign+'/'));
    if(!freshBody.length){acceptance.body.historicalStatus=acceptance.body.status;acceptance.body.status='pending';acceptance.body.note='Fresh human-follow-up default + 20 review still required.';}
    const states=[acceptance.body.status,acceptance.reference.status,...Object.values(acceptance.multi).map(x=>x.status)];
    r.status=states.includes('revision-required')?'revision-required':states.every(s=>s==='passed')?'passed':'pending';
    Object.assign(r,{acceptance,reference:record.reference,bodyReviews:freshBody,ratingsUpdatedAt:new Date().toISOString()});
    for(const name of await fs.readdir(reports))if(name.startsWith(row.id+'-')&&/\.(json|md)$/.test(name)){
      const b=await fs.readFile(path.join(reports,name));await write(path.join(dir,row.id,'rating',name),b);r.evidence[name]={file:'rating/'+name,sha256:sha(b)};
    }
    const captureRoot=path.join(root,'ai-workspace/previews/classic/remake/react-review',campaign);
    const captureDirs=[path.join(captureRoot,row.id),...(await fs.readdir(captureRoot,{withFileTypes:true})).filter(x=>x.isDirectory()&&/^round-\d+$/.test(x.name)).map(x=>path.join(captureRoot,x.name,row.id))];
    r.captures=[];
    for(const captureDir of captureDirs){
    try{
      for(const name of (await fs.readdir(captureDir)).filter(x=>x.endsWith('-evidence.json'))){
      const source=path.join(captureDir,name);
      const e=await read(source);
      const matchingScope=frozenCaptureScope(e,meta,nativeReview);
      if(matchingScope){
        const base=name.replace('-evidence.json','');
        const files=name==='body-evidence.json'?[name,e.capture.defaultScreenshot?.file||'body-default.png',...(e.capture.strips||[]).map(x=>x.file)]:[name,base+'.png',...[...(e.capture.matrixSegments||[]),...(e.capture.fullSegments||[])].map(x=>x.file).filter(file=>file!==base+'.png')];
        const browserDir=path.dirname(captureDir)===captureRoot?'browser':`browser/${path.basename(path.dirname(captureDir))}`;
        for(const name of files){const b=await fs.readFile(path.join(captureDir,name));await fs.mkdir(path.join(dir,row.id,'rating',browserDir),{recursive:true});await write(path.join(dir,row.id,'rating',browserDir,name),b);r.evidence[browserDir+'/'+name]={file:'rating/'+browserDir+'/'+name,sha256:sha(b)};}
        r.captures.push({mode:e.mode,group:e.hybridKey,matchingScope,seed:e.seed,contextSignature:e.contextSignature,file:`rating/${browserDir}/${name}`});
      }
      }
    }catch(e){if(e.code!=='ENOENT')throw e;}
    }
    await write(path.join(dir,row.id,'rating.json'),JSON.stringify(r,null,2));
    await write(path.join(dir,row.id,'rating/summary.md'),'# '+row.id+' · '+r.status+'\n\n当前立绘还原：'+(r.reference?.score??'待评')+'；姿态仅非常显著差异扣分，中等及以下扣0；颜色只核对应色相。\n\n融合/素体仍须98，立绘90。详细逐例、覆盖范围与问题见 [rating.json](../rating.json)。\n');
    const links=Object.values(r.evidence).map(e=>'<li><a href="'+e.file+'">'+e.file+'</a></li>').join('');
    await write(path.join(dir,row.id,'index.html'),'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../../../../frontend/portal.css"><main><a href="../index.html">七人全览</a><h1>'+row.id+' · '+r.status+'</h1><p>当前立绘还原 '+(r.reference?.score??'待评')+'；融合与素体门槛98。原生100。</p><img style="width:280px;image-rendering:pixelated" src="src/character.png"><img style="width:280px;image-rendering:pixelated" src="src/scene.png"><p><a href="rating.json">完整评分与逐部位姿态审计</a> · <a href="rating/summary.md">摘要</a></p><ul>'+links+'</ul></main>');
    const bodyScores=freshBody.map(x=>x.score).filter(Number.isFinite);
    Object.assign(row,{status:r.status,referenceScore:r.reference?.score??null,bodyScore:bodyScores.length?Math.min(...bodyScores):null,fusionScores:resultFusionScores(acceptance)});count++;
  }
  v.ratingsUpdatedAt=new Date().toISOString();await write(path.join(dir,'version.json'),JSON.stringify(v,null,2));
  await write(path.join(dir,'index.html'),'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../../../frontend/portal.css"><main><a href="../index.html">最新结果</a><h1>'+v.label+'</h1><p>候选版本；融合/素体98，立绘90；原生100。姿态中等及以下差异扣0，颜色只核对应色相。</p><img alt="七位AI娘全览" style="width:100%;image-rendering:pixelated" src="overview.png"><p><a href="overview-scenes.png">完整闪图场景全览</a> · <a href="version.json">冻结与当前评分</a></p>'+resultScoreTable(v.characters)+'</main>');
}
console.log(JSON.stringify({archiveId,charactersUpdated:count,artworkChanged:false}));
