import fs from 'node:fs/promises';
import path from 'node:path';
import {assertSvgPathCommands} from './svg-path-commands.mjs';

// Read-only validation of actual exported artwork. Does not write tests/art.
const inputs=process.argv.slice(2);if(!inputs.length)throw new Error('Specify SVG files or directories');
let files=0,paths=0,segments=0;const failures=[];
async function inspect(target){
 const stat=await fs.lstat(target);
 if(stat.isSymbolicLink())return;
 if(stat.isDirectory()){for(const entry of await fs.readdir(target))await inspect(path.join(target,entry));return;}
 if(!target.endsWith('.svg'))return;
 files++;
 try{const result=assertSvgPathCommands(await fs.readFile(target,'utf8'),target);paths+=result.paths;segments+=result.segments;}catch(error){failures.push({file:target,error:error.message});}
}
for(const input of inputs)await inspect(path.resolve(input));
console.log(JSON.stringify({files,paths,segments,failures,artScore:false},null,2));
if(failures.length)process.exitCode=1;
