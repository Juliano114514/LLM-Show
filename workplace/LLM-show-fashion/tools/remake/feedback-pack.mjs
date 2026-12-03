import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const id=process.argv[2],round=Number(process.argv.find(a=>a.startsWith('--round='))?.slice(8)||1);
if(!['gpt','deepseek','claude','grok','qwen','gemini','glm'].includes(id)||!Number.isInteger(round)||round<1)throw new Error('Specify character and --round=N');
const dir=path.join(root,'results/archived/rounds',id,'round-'+round),reviewPath=path.join(root,'ai-workspace/workspace/reviews',`${id}-mix-round-${round}.json`);
const review=JSON.parse(await fs.readFile(reviewPath,'utf8')),cases=JSON.parse(await fs.readFile(path.join(dir,'cases.json'),'utf8'));
if(review.inputHash!==cases.inputHash||review.nativeHash!==cases.nativeHash||review.renderModelHash!==cases.renderModelHash)throw new Error('Review inputs do not match retained round evidence');
await fs.copyFile(reviewPath,path.join(dir,'independent-review.json'));
const lines=[`# ${id} · 第${round}轮完整反馈包`,'',`融合度：${review.integration?.score??'未完成'} / 门槛98。立绘还原：${review.identity?.score??'未完成'} / 门槛90。`, '', '须同时实际查看下面原生与AI图，再按独立评审返修；不能只看分数。', '', '## 原生100校准组合','',...Array.from({length:5},(_,i)=>`- [原生组合${i+1}](native-${i+1}.png)`),'','## 对照、标准图与设定','','- [完整案例、来源、哈希、随机种子](cases.json)','- [独立评分与具体反对理由](independent-review.json)','- [全套AI / 标准立绘](identity.png)','- [角色Markdown设定](reference-notes.md)','- `components/`：21组原生/单AI与孤立组件对照。','- `pairs/`：10组相邻AI组件接合。','- `multi/`：18组原生+若干AI组件，每组五种上下文。','','## 具体失败与修改意见',''];
for(const issue of review.issues||[])lines.push(`### ${issue.component||issue.caseId||'待修组件'}`,'',`案例：${issue.caseId||'见独立JSON'}。`,'',typeof issue.reason==='string'?issue.reason:JSON.stringify(issue.reason??issue.finding??issue),'',`修改意见：${typeof issue.fix==='string'?issue.fix:JSON.stringify(issue.fix??issue.recommendation??'详见独立JSON及其原生/AI图证据。')}`,'');
for(const feedback of review.feedback||[])lines.push(`- ${typeof feedback==='string'?feedback:JSON.stringify(feedback)}`,'');
// Copy the judge's actual observations; this renderer never assigns new scores.
const observations=new Map();
for(const item of [
  ...(review.integration?.sweepCaseScores||[]),
  ...['componentScores','adjacentPairScores','multiScores'].flatMap(key=>(review.integration?.[key]||[]).flatMap(group=>group.contexts||[])),
  review.integration?.fullSet
].filter(Boolean))if(item.caseId&&Number.isFinite(item.score)&&item.score<98&&!observations.has(item.caseId))observations.set(item.caseId,item);
if(observations.size){
  lines.push('### 已审未达98案例（独立报告原文）','');
  for(const item of observations.values())lines.push(`- **${item.caseId}：${item.score}**。${item.reason||'详见独立JSON。'}`,'');
}
try{
  await fs.access(path.join(dir,'standard-study/study.json'));
  lines.push('## 标准姿态完整素体（另审，不被兼容件100替代）','','- [标准完整素体与5原生](standard-study/standard-body-contexts.png)','- [标准立绘与素体动作](standard-study/standard-vs-reference.png)',...Array.from({length:4},(_,i)=>`- [原SWF对照第${i+1}页](standard-study/standard-vs-20-${i+1}.png)`),'- [固定输入/原始覆盖/全部图SHA](standard-study/study.json)','');
  try{await fs.access(path.join(dir,'standard-study/standard-mannequin-6x.png'));lines.push('- [标准素体6倍原矢量细节：逐处核对关节接面](standard-study/standard-mannequin-6x.png)','');}catch(error){if(error.code!=='ENOENT')throw error;}
  try{const reportPath=path.join(root,'ai-workspace/workspace/reviews',`${id}-standard-body-round-${round}.json`),body=JSON.parse(await fs.readFile(reportPath,'utf8'));if(body.inputHash!==cases.inputHash||body.nativeHash!==cases.nativeHash||body.renderModelHash!==cases.renderModelHash)throw new Error('Standard-body report input mismatch');await fs.copyFile(reportPath,path.join(dir,'standard-study/review.json'));lines.push(`独立标准素体融合：${body.integrationScore} / 98；姿势神似：${body.poseConsistent}。`,'','- [素体独立评分与修改意见](standard-study/review.json)','');}catch(error){if(error.code!=='ENOENT')throw error;lines.push('素体补充独立评分尚待完成；不能将混搭body分数沿用。','');}
}catch(error){if(error.code!=='ENOENT')throw error;}
lines.push('## 输入版本','',`- protocol: ${review.protocol}`,`- inputHash: ${cases.inputHash}`,`- nativeHash: ${cases.nativeHash}`,`- renderModelHash: ${cases.renderModelHash}`,`- seed: ${cases.seed}`,'','本轮图与源输入保留。下轮新随机抽样，同时复查本轮明确失败接口；不得降低门槛或用别的原生服装替换AI设计掩盖问题。');
await fs.writeFile(path.join(dir,'FEEDBACK.md'),lines.join('\n')+'\n');
console.log(path.join(dir,'FEEDBACK.md'));
