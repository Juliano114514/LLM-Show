import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const output=path.join(root,'ai-workspace/workspace/reviews/20261110');
const ids=['gpt','deepseek','claude','grok','qwen','gemini','glm'];
const sharp=createRequire(path.join(path.dirname(root),'LLM-show-classic/tools/.deps/package.json'))('sharp');
// Display-sized derivatives avoid loading seventy megabytes of original JPGs
// just to compare poses in the side panel. Originals remain available by link.
for(const id of ids)await sharp(path.join(output,'pose-audit-inputs',id,id+'.jpg')).resize({width:420,withoutEnlargement:true}).png().toFile(path.join(output,'pose-audit-inputs',id,'reference-preview.png'));
const base='/LLM-show-fashion/ai-workspace/workspace/';
const cards=ids.map(id=>`<section id="${id}"><h2>${id.toUpperCase()} · 标准姿态审计</h2><p>肩肘腕与掌心、躯干与重心、髋膝踝及持物接触分别核对。遮挡部位保留未知；本页不自动评分。</p><div class="comparison"><figure><figcaption>标准比例立绘 · <a href="/LLM-show-fashion/ai-workspace/workspace/reviews/20261110/pose-audit-inputs/${id}/${id}.jpg">原始JPG</a></figcaption><img src="/LLM-show-fashion/ai-workspace/workspace/reviews/20261110/pose-audit-inputs/${id}/reference-preview.png" alt="${id} 标准立绘"></figure><figure><figcaption>审计时完整素体（已冻结证据）</figcaption><img src="${base}reviews/20261110/pose-audit-inputs/${id}/mannequin-3x.png" alt="${id} 标准素体"></figure><figure><figcaption>当前素体（返修中）</figcaption><img src="${base}${id}/mannequin-3x.png" alt="${id} 当前素体"></figure><figure><figcaption>当前工作稿（返修中）</figcaption><img src="${base}${id}/character-3x.png" alt="${id} 本轮成装"></figure></div><p><a href="${base}${id}/ITERATION_20261110.md">角色返修记录</a> · <a href="/LLM-show-fashion/rating-rules/SCORING.md">评分规则（含显著姿态差异扣分）</a></p></section>`).join('');
await fs.mkdir(output,{recursive:true});
await fs.writeFile(path.join(output,'index.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fashion · 人评与姿态审计</title><style>body{font:16px/1.6 system-ui;background:#eeebf2;color:#44334f;margin:20px auto;padding:0 18px;max-width:1160px}nav{display:flex;flex-wrap:wrap;gap:12px;position:sticky;top:0;background:#eeebf2;padding:8px}a{color:#655080}section{border-top:1px solid #d3c7dd;margin-top:32px;padding-top:16px}.comparison{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:16px}figure{margin:0;background:#fff9;padding:12px;text-align:center}figcaption{margin-bottom:12px}img{width:100%;max-width:280px;height:auto;vertical-align:top}p{max-width:900px}</style><h1>Fashion · 人评与姿态审计</h1><p>2026-11-10 · 工作稿对照。只以绑定哈希的独立报告判断通过；原生组件与搭配恒为100。显著素体/四肢动作差异必须扣分，不沿用旧98。</p><nav>${ids.map(id=>`<a href="#${id}">${id.toUpperCase()}</a>`).join('')}</nav>${cards}</html>`);
console.log(path.join(output,'index.html'));
