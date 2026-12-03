// Export the exact applied Classic runtime, then retain only newest.
// No scores are generated. Missing/currently uncovered reviews remain pending.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
import {resolveClassicLayers} from '../../frontend/classic/src/classic-layers.mjs';
import {resultFusionScores,resultScoreTable} from './classic-result-summary.mjs';
import {frozenCaptureScope} from './classic-frozen-capture.mjs';
import {classicCharacterIds as ids} from './classic-roster.mjs';
import {referenceAuditMatches} from '../../frontend/classic/src/classic-reference-audit.mjs';
import {basicResultTable,basicRoundTable,loadBasicRounds,writeBasicRounds} from './classic-basic-result.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const results=path.join(root,'results'),runtime=path.join(root,'ai-workspace/runtime');
const args=process.argv.slice(2);
const campaign=args.find(arg=>arg.startsWith('--campaign='))?.slice('--campaign='.length)||'human-followup-20261110';
if(!/^(?:human-followup|five-rounds|basic-(?:ten|thirteen|fifteen|twenty)-rounds)-\d{8}$/.test(campaign))throw Error('Invalid Classic review campaign');
const basicCampaign=campaign.startsWith('basic-');
const versionLabel=args.find(arg=>!arg.startsWith('--'))||'Classic · 当前候选';
const sha=b=>createHash('sha256').update(b).digest('hex');
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const exists=async f=>fs.access(f).then(()=>true,()=>false);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const write=async(f,b)=>{await fs.writeFile(f+'.next',b);await fs.rename(f+'.next',f);};
const manifest=await read(path.join(runtime,'assets-classic/manifest.json'));
const native=await read(path.join(runtime,'assets-classic/native-review.json'));
const scores=await read(path.join(runtime,'assets-classic/native-review-scores.json'));
const basicRounds=basicCampaign?await loadBasicRounds(root,campaign,manifest,native,ids):null;
const basicLabel=basicRounds?`${basicRounds[ids[0]].length} 轮基础审阅`:null;
const basicTableStart=campaign.startsWith('basic-twenty-')?16:campaign.startsWith('basic-fifteen-')?13:campaign.startsWith('basic-thirteen-')?11:1;
const archiveId=sha(Buffer.concat([await fs.readFile(path.join(runtime,'assets-classic/manifest.json')),await fs.readFile(path.join(runtime,'assets-classic/native-review.json'))])).slice(0,20);
if(!await exists(path.join(results,'archived/runtime',archiveId,'archive.json')))throw Error('Archive the exact runtime before exporting it');
if((await read(path.join(results,'newest/version.json'))).archiveId===archiveId){console.log('This exact runtime is already newest');process.exit(0);}
const staging=path.join(results,`.freeze-${archiveId}`);
await fs.mkdir(staging,{recursive:true});
const local=src=>path.join(runtime,src);
const overview=[],scenes=[],rows=[];
const columns=Math.min(ids.length,7), overviewWidth=columns*300, overviewHeight=Math.ceil(ids.length/columns)*510;
for(const [i,id]of ids.entries()){
  const character=manifest.characters.find(c=>c.id===id),meta=manifest.remake.characters.find(c=>c.id===id);
  if(!character||!meta)throw Error(`Incomplete Classic freeze: ${id}`);
  const dir=path.join(staging,id),src=path.join(dir,'src'),rating=path.join(dir,'rating');
  await fs.mkdir(src,{recursive:true});await fs.mkdir(rating,{recursive:true});
  const assets={},evidence={};
  for(const name of await fs.readdir(path.join(runtime,'assets-classic',id,'remake'))){
    if(!/\.(png|svg|json)$/.test(name))continue;
    const bytes=await fs.readFile(path.join(runtime,'assets-classic',id,'remake',name));
    await write(path.join(src,name),bytes);assets[`/assets-classic/${id}/remake/${name}`]={file:`src/${name}`,sha256:sha(bytes)};
  }
  const layers=resolveClassicLayers(manifest,character.preset);
  const compose=async layers=>sharp({create:{width:140,height:226,channels:4,background:'#00000000'}}).composite(layers.map(l=>({input:local(l.src)}))).png().toBuffer();
  const plainLayers=layers.filter(l=>!['background','aura','effect'].includes(l.slot));
  const plain=await compose(plainLayers),scene=await compose(layers);
  if(sha(plain)!==meta.completeHash)throw Error('Canonical character does not match applied hash '+id);
  const body=await fs.readFile(local(meta.bodySrc));if(sha(body)!==meta.bodyHash)throw Error('Body hash mismatch '+id);
  for(const [name,b]of [['character.png',plain],['scene.png',scene],['body.png',body]]){await write(path.join(src,name),b);assets[name]={file:`src/${name}`,sha256:sha(b)};}
  const svgParts=await Promise.all(plainLayers.map(async l=>{if(!l.svg)throw Error('Missing exact layer SVG '+l.src);return (await fs.readFile(local(l.svg),'utf8')).replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');}));
  await write(path.join(src,'character.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226">${svgParts.join('')}</svg>`);
  for(const slot of ['background','aura','effect']){const item=manifest.items.find(it=>it.id===character.preset[slot]);for(const key of ['src','svg','animatedSrc'])if(item?.[key]){const name=slot+path.extname(item[key]),bytes=await fs.readFile(local(item[key]));await write(path.join(src,name),bytes);assets[item[key]]={file:`src/${name}`,sha256:sha(bytes)};}}
  const reference=await fs.readFile(local(native.characters[id].reference));await write(path.join(src,'reference.jpg'),reference);
  const captureRoot=path.join(root,'ai-workspace/previews/classic/remake/react-review',campaign);
  const captureDirs=basicCampaign?[]:[path.join(captureRoot,id),...(await fs.readdir(captureRoot,{withFileTypes:true})).filter(x=>x.isDirectory()&&/^round-\d+$/.test(x.name)).map(x=>path.join(captureRoot,x.name,id))];
  const captures=[];
  for(const captureDir of captureDirs)if(await exists(captureDir))for(const name of await fs.readdir(captureDir))if(name.endsWith('-evidence.json')){
    const e=await read(path.join(captureDir,name));
    const matchingScope=frozenCaptureScope(e,meta,native);
    if(!matchingScope&&!campaign.startsWith('five-rounds-'))continue;
    const base=name.replace('-evidence.json','');
    const files=e.capture?.file?[e.capture.file]:base==='body'?[e.capture?.defaultScreenshot?.file||'body-default.png',...(e.capture?.strips||[]).map(s=>s.file)]:[base+'.png',...[...(e.capture?.matrixSegments||[]),...(e.capture?.fullSegments||[])].map(s=>s.file).filter(file=>file!==base+'.png')];
    const browserDir=path.dirname(captureDir)===captureRoot?'browser':`browser/${path.basename(path.dirname(captureDir))}`;
    for(const file of [name,...files])if(await exists(path.join(captureDir,file))){const b=await fs.readFile(path.join(captureDir,file));await fs.mkdir(path.join(rating,browserDir),{recursive:true});await write(path.join(rating,browserDir,file),b);evidence[`${browserDir}/${file}`]={file:`rating/${browserDir}/${file}`,sha256:sha(b)};}
    captures.push({mode:e.mode,group:e.hybridKey,matchingScope:matchingScope??'historical-edition',seed:e.seed,contextSignature:e.contextSignature,file:`rating/${browserDir}/${name}`});
  }
  const reportDir=path.join(root,'ai-workspace/previews/classic/remake/acceptance',campaign);
  const reportFolders=basicCampaign?[]:[{directory:reportDir,relative:''},...(await fs.readdir(reportDir,{withFileTypes:true})).filter(entry=>entry.isDirectory()&&/^round-\d+$/.test(entry.name)).map(({name})=>({directory:path.join(reportDir,name),relative:name}))];
  for(const {directory,relative} of reportFolders)for(const name of await fs.readdir(directory))if(name.startsWith(id+'-')&&/\.(json|md)$/.test(name)){
    const key=relative?`${relative}/${name}`:name;
    const bytes=await fs.readFile(path.join(directory,name));
    await fs.mkdir(path.join(rating,relative),{recursive:true});
    await write(path.join(rating,key),bytes);
    evidence[key]={file:`rating/${key}`,sha256:sha(bytes)};
  }
  const record=scores.characters[id],referenceBundle=native.characters[id].referenceBundle;
  const referenceScore=record.reference?.reviewedCompleteHash===meta.completeHash&&referenceAuditMatches(record.reference,referenceBundle,meta.bodyHash)?record.reference.score:null;
  const freshBody=record.body.reviews.filter(r=>r.reviewedBodyHash===meta.bodyHash&&r.sourceReport?.includes('/'+campaign+'/'));
  const acceptance=structuredClone(record.finalAcceptance);
  if(!freshBody.length){acceptance.body.historicalStatus=acceptance.body.status;acceptance.body.status='pending';acceptance.body.note='Human follow-up requires a fresh independent default + 20 review; old matching body scores are historical.';}
  const statuses=[acceptance.body.status,acceptance.reference.status,...Object.values(acceptance.multi).map(g=>g.status)];
  const status=statuses.includes('revision-required')?'revision-required':statuses.every(s=>s==='passed')?'passed':'pending';
  const output={schema:'classic-organized-rating-v2',character:id,version:'newest',archiveId,freezeCreatedAt:new Date().toISOString(),bodyHash:meta.bodyHash,completeHash:meta.completeHash,poolHash:native.poolHash,nativeCounts:native.nativeCounts,status,acceptance,reference:referenceScore===null?null:record.reference,bodyReviews:freshBody,captures,assets,evidence,note:'Independent scores only. Color fidelity evaluates corresponding hues, not exact RGB/brightness/saturation. Unreviewed scopes remain pending; native parts/combinations remain user-defined 100.'};
  if(basicRounds){
    const rounds=await writeBasicRounds(rating,basicRounds[id],evidence,write);
    const final=rounds.at(-1);
    output.basicReview={scope:'three native and three paired hybrid renders; standard illustration, A-pose and standard body-volume reference',
      ...(final.independent?.bodySpecial?{ratingProfile:'pixel-material-r16-r20',temporaryBodyScope:'independent bare sprite, worn construction and standard geometry/mannequin comparison'}:{}),rounds,final};
  }
  await write(path.join(dir,'rating.json'),JSON.stringify(output,null,2));
  const finalBasic=output.basicReview?.final;
  const finalScore=finalBasic?.independent??finalBasic;
  const summary=finalBasic?`# ${id} · ${basicLabel}\n\n第 ${finalBasic.round} 轮${finalBasic.independent?'独立评审':''}融入度 ${finalScore.fusion}，还原度 ${finalScore.reference}${finalScore.bodySpecial?`，临时素体专项 ${finalScore.bodySpecial.score}`:''}。\n\n[逐轮评分和图证](../index.html)\n`:`# ${id} · ${status}\n\n当前全套还原：${referenceScore??'待评'}；融合/素体门槛98，还原门槛90。只取独立评委与本轮哈希匹配的记录。\n\n逐组五例、default+20、身体历史问题及未覆盖范围见 [rating.json](../rating.json)。颜色只重点核对色相。\n`;
  await write(path.join(rating,'summary.md'),summary);
  const ratingLead=basicCampaign?'':`<p>立绘还原 ${referenceScore??'待评'}，门槛 90。融合与素体门槛 98，原生参照 100。</p>`;
  const ratingDetail=output.basicReview?basicRoundTable(output.basicReview.rounds):`<ul>${Object.values(evidence).map(e=>`<li><a href="${esc(e.file)}">${esc(e.file)}</a></li>`).join('')}</ul>`;
  await write(path.join(dir,'index.html'),`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../../../../frontend/portal.css"><main><a href="../index.html">角色全览</a><h1>${esc(character.name)} · ${basicLabel??status}</h1>${ratingLead}<img style="width:280px;image-rendering:pixelated" src="src/character.png" alt="${esc(character.name)} Classic"><img style="width:280px;image-rendering:pixelated" src="src/scene.png" alt="${esc(character.name)} 场景"><p><a href="rating.json">版本与评分 JSON</a> · <a href="rating/summary.md">审阅摘要</a> · <a href="src/character.svg">分层合成 SVG</a></p>${ratingDetail}</main>`);
  for(const [array,b]of [[overview,plain],[scenes,scene]])array.push({input:await sharp(b).resize(280,452,{kernel:'nearest'}).png().toBuffer(),left:i%columns*300+10,top:Math.floor(i/columns)*510+35});
  const bodyScores=freshBody.map(r=>r.score).filter(Number.isFinite);
  rows.push({id,bodyHash:meta.bodyHash,completeHash:meta.completeHash,status,referenceScore,bodyScore:bodyScores.length?Math.min(...bodyScores):null,fusionScores:resultFusionScores(acceptance),...(output.basicReview?{basicReview:output.basicReview}:{}),rating:`${id}/rating.json`});
}
const captions=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${overviewWidth}" height="${overviewHeight}"><g font-family="sans-serif" font-size="18" fill="#51445e">${ids.map((id,i)=>`<text x="${i%columns*300+18}" y="${Math.floor(i/columns)*510+25}">${id}</text>`).join('')}</g></svg>`);
for(const [name,cells]of [['overview',overview],['overview-scenes',scenes]])await write(path.join(staging,name+'.png'),await sharp({create:{width:overviewWidth,height:overviewHeight,channels:4,background:'#eeeaf3'}}).composite([...cells,{input:captions}]).png().toBuffer());
const version={name:'newest',label:versionLabel,archiveId,campaign,freezeCreatedAt:new Date().toISOString(),nativeCounts:native.nativeCounts,poolHash:native.poolHash,characters:rows};
await write(path.join(staging,'version.json'),JSON.stringify(version,null,2));
const overviewLead=basicCampaign?'':`<p>原生 ${native.items.length} 件，固定 100。融合与素体门槛 98，立绘还原门槛 90。</p>`;
await write(path.join(staging,'index.html'),`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../../../frontend/portal.css"><main><a href="../index.html">最新结果</a><h1>${esc(version.label)}</h1>${overviewLead}<img alt="${ids.length} 位 AI 娘全览" style="width:100%;image-rendering:pixelated" src="overview.png"><p><a href="overview-scenes.png">完整闪图场景全览</a> · <a href="version.json">冻结哈希与状态</a></p>${basicCampaign?basicResultTable(rows,{fromRound:basicTableStart}):resultScoreTable(rows)}</main>`);
// Retire the prior result under the explicitly bounded local cleanup directory.
const retired=path.resolve(root,'../to delete/classic-freezes',archiveId+'-'+Date.now());
const moves=[[path.join(results,'newest'),path.join(retired,'newest')],[staging,path.join(results,'newest')]];
const allowedRoots=[results,path.resolve(root,'../to delete/classic-freezes')];
for(const [from,to]of moves)for(const file of [from,to])if(!allowedRoots.some(base=>path.resolve(file).startsWith(base+path.sep)))throw Error('Result move escaped its allowed directories');
for(const [from,to]of moves){if(!await exists(from))continue;if(await exists(to))throw Error('Refusing to overwrite rotation target '+to);await fs.mkdir(path.dirname(to),{recursive:true});await fs.rename(from,to);}
await write(path.join(root,'preview.png'),await fs.readFile(path.join(results,'newest/overview.png')));
await write(path.join(results,'versions.json'),JSON.stringify([version],null,2));
await write(path.join(results,'index.html'),`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../../frontend/portal.css"><main><h1>Classic · 最新结果与评分</h1><p><a href="../rating-rules/index.html">评分规则</a></p><h2><a href="newest/index.html">newest</a></h2><a href="newest/index.html"><img style="width:100%;image-rendering:pixelated" src="newest/overview.png"></a></main>`);
console.log(JSON.stringify({archiveId,version:version.label,characters:rows,status:'Candidate exported; independent acceptance is not implied'}));
