import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','results');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const link=s=>s.split('/').map(encodeURIComponent).join('/');
async function walk(dir,prefix=''){const files=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){if(entry.name==='index.html')continue;const relative=prefix+entry.name;if(entry.isDirectory())files.push(...await walk(path.join(dir,entry.name),relative+'/'));else if(entry.isFile())files.push(relative);}return files;}
const style='<style>body{font:16px system-ui;color:#44334f;background:#eeebf2;max-width:1100px;margin:32px auto}a{color:#655080}li{margin:8px}input{font:inherit;padding:10px;width:80%}summary{font-weight:bold;cursor:pointer;margin:14px}img{max-height:500px}</style>';
let pages=0,files=0;
for(const version of ['newest']){
 const manifest=JSON.parse(await fs.readFile(path.join(root,version,'manifest.json'),'utf8'));
 for(const role of manifest.characters){
  const directory=path.join(root,version,role.character);
  for(const category of ['src','rating']){
   const list=await walk(path.join(directory,category)),groups=new Map();
   for(const file of list){const key=file.includes('/')?file.split('/')[0]:'主要文件';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(file);}
   const body=[...groups].map(([group,items])=>`<details open><summary>${esc(group)} · ${items.length}</summary><ul>${items.map(file=>`<li><a href="${link(file)}">${esc(file)}</a></li>`).join('')}</ul></details>`).join('');
   await fs.writeFile(path.join(directory,category,'index.html'),`<!doctype html><meta charset="utf-8"><title>${role.character} ${category}</title>${style}<h1>${role.character} · ${version} · ${category}</h1><p><a href="../index.html">返回角色</a> · <a href="../rating.json">评分摘要</a></p><input aria-label="查找文件" placeholder="输入文件名或部件名筛选" oninput="for(const item of document.querySelectorAll('li'))item.hidden=!item.textContent.toLowerCase().includes(this.value.toLowerCase())"><main>${body}</main>`);
   pages++;files+=list.length;
  }
  await fs.writeFile(path.join(directory,'index.html'),`<!doctype html><meta charset="utf-8"><title>${role.character} · ${version}</title>${style}<h1>${role.character} · ${version} · R${role.round}</h1><p>${role.status==='pending'?'待正式独立评审':`融合 ${role.integration} / 立绘 ${role.identity} / 素体 ${role.standardBody} · ${role.accepted?'通过':'未通过'}`}</p><p><a href="../index.html">返回七人总览</a> · <a href="src/index.html">素材目录</a> · <a href="rating/index.html">评分依据与回包</a> · <a href="rating.json">评分JSON</a> · <a href="${role.reviewUrl}">React复查</a></p><a href="src/character.svg"><img src="src/character.png" alt="${role.character}"></a>`);pages++;
 }
}
console.log(JSON.stringify({indexedPages:pages,searchableFiles:files}));
