// Save binary data returned by the browser screenshot tool. The .b64 files are
// data-only transfer artifacts; no screenshot data is embedded in executable JS.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {sharp} from './pixel-svg.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../ai-workspace/previews/classic/remake/react-review');
const converted=[];
async function visit(directory){
  for(const entry of await fs.readdir(directory,{withFileTypes:true})){
    const file=path.join(directory,entry.name);
    if(entry.isDirectory())await visit(file);
    else if(entry.isFile()&&entry.name.endsWith('.b64')){
      const data=Buffer.from(await fs.readFile(file,'utf8'),'base64');
      const meta=await sharp(data).metadata();
      if(meta.format!=='png')throw new Error(`Expected browser PNG: ${file}`);
      const destination=file.slice(0,-4)+'.png';
      await fs.writeFile(destination,data);
      converted.push({file:path.relative(root,destination),width:meta.width,height:meta.height,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
      await fs.unlink(file);
    }
  }
}
await visit(root);
if(converted.length)await fs.writeFile(path.join(root,'capture-index-latest.json'),JSON.stringify({source:'Actual browser fullPage PNG screenshots; decoded from tool-returned image data without editing.',converted},null,2));
console.log(JSON.stringify({converted:converted.length,files:converted.map(({file,width,height})=>({file,width,height}))}));
