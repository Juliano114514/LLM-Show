import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {classicCharacterIds} from './classic-roster.mjs';
import {sharp} from './pixel-svg.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const campaign='five-rounds-20261125';
const reviewRoot=path.join(root,'ai-workspace/previews/classic/remake/react-review',campaign);
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');

for(const source of process.argv.slice(2)){
  const match=/^classic-([a-z]+)-r([1-5])-([a-z0-9]+)(?:-([1-9][0-9]*))?\.json$/.exec(path.basename(source));
  if(!match||!classicCharacterIds.includes(match[1]))throw new Error(`Invalid capture filename ${source}`);
  const [,id,round,group,segment]=match;
  const {evidence,screenshotBase64}=JSON.parse(await fs.readFile(source,'utf8'));
  if(evidence?.character!==id||!evidence.artworkApplied||evidence.capture?.failedImages?.length!==0)throw new Error(`Missing loaded React evidence for ${id}`);
  const mode=['full','turnaround'].includes(group)?'full':group==='body'?'body':'component';
  if(evidence.mode!==mode||mode==='component'&&evidence.hybridKey!==group)throw new Error(`Wrong capture mode for ${group}`);
  const screenshot=Buffer.from(screenshotBase64,'base64');
  const {format,width,height}=await sharp(screenshot).metadata();
  if(!['jpeg','png'].includes(format)||!width||!height)throw new Error('Invalid IAB screenshot');
  const stem=group+(segment?`-${segment}`:'');
  const imageName=`${stem}.${format==='jpeg'?'jpg':'png'}`;
  const directory=path.join(reviewRoot,`round-0${round}`,id);
  await fs.mkdir(directory,{recursive:true});
  await fs.writeFile(path.join(directory,imageName),screenshot);
  Object.assign(evidence.capture,{file:imageName,sha256:hash(screenshot),imageSize:[width,height]});
  await fs.writeFile(path.join(directory,`${stem}-evidence.json`),JSON.stringify(evidence,null,2));
  console.log(JSON.stringify({id,round:Number(round),group,segment:segment??null,bodyHash:evidence.bodyHash,completeHash:evidence.reviewedCompleteHash,sha256:evidence.capture.sha256,directory}));
}
