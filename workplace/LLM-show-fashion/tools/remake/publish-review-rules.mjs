import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Publish prose without rebuilding or changing the frozen native asset catalog.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const source=path.join(root,'rating-rules'),output=path.join(root,'ai-workspace/runtime');
const names=['README','SCORING','PROCESS','ITERATION_RULES','POSE_INTERFACE','HUMAN_STRUCTURE','STANDARD_BODY_REVIEW'];
const sourceUrl='http://local.invalid/workplace/LLM-show-fashion/rating-rules/';
const publishedLinks=text=>text.replace(/\]\(([^)\r\n]+)\)/g,(match,href)=>{
 if(href.startsWith('/')||href.startsWith('#')||/^[a-z][a-z0-9+.-]*:/i.test(href))return match;
 const target=new URL(href,sourceUrl),name=path.posix.basename(target.pathname);
 const pathname=target.pathname.startsWith('/workplace/LLM-show-fashion/rating-rules/')&&names.includes(name.replace(/\.md$/,''))?'/rating-rules/'+name:target.pathname;
 return ']('+pathname+target.search+target.hash+')';
});
await fs.mkdir(path.join(output,'rating-rules'),{recursive:true});
const sections=[];
for(const name of names){
 const text=publishedLinks(await fs.readFile(path.join(source,name+'.md'),'utf8'));
 await fs.writeFile(path.join(output,'rating-rules',name+'.md'),text);
 sections.push(text);
}
await fs.writeFile(path.join(output,'review-protocol.md'),'# Current Fashion review rules\n\nCanonical entry: [rating-rules/README.md](/rating-rules/README.md). Sections below mirror the persistent rules. Existing frozen copies keep their original rules and scores; this prose publication does not restore deleted archives.\n\n'+sections.join('\n\n---\n\n'));
console.log(JSON.stringify({publishedRules:names.length,catalogChanged:false,frozenRoundsChanged:false}));
