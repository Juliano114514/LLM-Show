import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

// R27 Mistral only: patch the signed R26 surface, never regenerate the role.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const target = path.join(root, 'ai-workspace/workspace/mistral/r06-standard');
const base = path.join(root, 'ai-workspace/runtime/review-rounds/round-86/assets/ai/mistral/v-899570c670c60269');
const output = path.join(root, 'results/R27/mistral');
const read = p => fs.readFileSync(p, 'utf8');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const num = n => Number(n.toFixed(4));
const points = ps => ps.map(p => p.map(num).join(',')).join(' ');
const poly = (ps, color, opacity = 1) => `<polygon points="${points(ps)}" fill="${color}" opacity="${opacity}"/>`;
const line = (ps, color, opacity = 1) => `<polyline points="${points(ps)}" fill="none" stroke="${color}" stroke-width="0.24" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
const group = (name, art, transform = '') => `<g data-component="r27-${name}"${transform ? ` transform="${transform}"` : ''}>${art}</g>`;
function bounds(s, name) {
  const a = s.indexOf(`<g data-component="${name}"`);
  if (a < 0) throw new Error(`Missing signed component ${name}`);
  const re = /<g\b[^>]*>|<\/g>/g; re.lastIndex = a;
  let depth = 0, m;
  while ((m = re.exec(s))) { depth += m[0].startsWith('</') ? -1 : 1; if (!depth) return [a, re.lastIndex]; }
  throw new Error(`Unclosed ${name}`);
}
const part = (s, name) => {const [a,b] = bounds(s,name); return s.slice(a,b);};
const replacePart = (s,name,fn) => {const [a,b] = bounds(s,name); return s.slice(0,a)+fn(s.slice(a,b))+s.slice(b);};

// Two unequal tails: broad near ribbon turns over at its lower third; narrow
// far ribbon has its own root and reverse. All outlines use the same .24 pen.
function hipBow() {
  const far = poly([[86.1,106.0],[88.0,106.4],[90.0,111.0],[90.0,116.1],[92.4,124.1],[94.2,129.0],[92.4,128.1],[91.5,130.0],[89.5,122.7],[88.2,116.6],[88.1,112.2]], '#87273b')
    + poly([[87.2,108.2],[88.4,110.4],[88.9,116.2],[91.0,123.0],[92.6,126.9],[91.4,126.1],[89.2,119.0],[88.3,114.7]], '#c64345')
    + line([[88.0,109.0],[89.1,115.9],[91.4,123.6]], '#d8a65d', .9)
    + line([[89.3,121.2],[91.5,129.2],[92.3,127.8],[93.8,128.7]], '#bf8b4d', .9);
  const near = poly([[84.9,106.1],[87.1,106.4],[87.7,112.0],[86.7,117.8],[88.3,122.2],[90.7,128.2],[91.4,132.7],[88.9,130.9],[87.4,132.0],[85.5,125.7],[84.1,121.5],[84.2,117.0],[85.3,112.0]], '#b02e3b')
    + poly([[85.8,108.2],[86.8,111.9],[85.9,117.8],[86.6,120.8],[88.9,126.8],[89.9,130.6],[88.6,129.8],[86.4,124.5],[85.0,120.8],[85.2,116.7],[86.0,112.1]], '#d75b4b')
    + poly([[84.3,117.2],[85.5,116.9],[86.8,119.1],[86.3,121.6],[84.2,121.0]], '#71283a')
    + poly([[85.5,121.7],[87.0,121.0],[88.2,123.8],[86.5,124.9]], '#a72b3b')
    + line([[85.15,108.0],[85.6,112.0],[84.7,117.2]], '#edb96d', .93)
    + line([[84.7,121.7],[86.0,125.3],[87.5,131.5],[88.9,130.3],[90.8,131.9]], '#e0ac64', .94)
    + line([[87.1,121.5],[88.5,124.7]], '#efb36b', .84);
  const wings = poly([[85.2,105.4],[81.5,103.3],[81.0,105.5],[82.2,107.8],[85.4,106.4]], '#972a3c')
    + poly([[82.0,103.9],[84.7,105.5],[82.4,105.5]], '#d25a4a')
    + poly([[86.5,105.5],[88.6,103.9],[90.2,105.0],[89.5,107.4],[86.3,106.4]], '#b93942')
    + poly([[86.9,105.5],[89.4,104.7],[89.0,106.3]], '#df6d56')
    + line([[81.5,103.8],[81.7,105.8],[82.5,107.2],[84.5,106.3]], '#d5a15b', .9)
    + line([[87.7,104.8],[89.6,104.6],[89.3,106.9]], '#e9b56e', .9);
  return group('right-hip-two-returned-ribbon-tails', far + near + wings);
}

function skirtBadge(before, tag) {
  const outside = part(before, 'r19-outer-left-outside');
  const silhouette = outside.match(/<path\b[^>]*\bd="([^"]+)"/)[1];
  const hem = part(before,'r19-outer-left-inside-return').match(/<path\b[^>]*\bd="([^"]+)"/)[1];
  const values = [...hem.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>Number(m[0]));
  // Three own hem cubics run from the raised inner corner to the outside edge.
  const inner = values.slice(0,2), outer = values.slice(18,20);
  if (!Number.isFinite(outer[0])) throw new Error(`Missing own hem registration ${tag}`);
  const x = inner[0]*.73+outer[0]*.27, y = inner[1]*.73+outer[1]*.27-4.7;
  const angle = Math.atan2(inner[1]-outer[1],inner[0]-outer[0])*180/Math.PI*.45;
  const frame = poly([[-3.1,-2.7],[3.1,-2.7],[3.1,2.7],[-3.1,2.7]], '#bf8a4b')
    + poly([[-2.65,-2.25],[2.65,-2.25],[2.65,2.25],[-2.65,2.25]], '#f18b38')
    + line([[-2.75,-2.35],[2.75,-2.35],[2.75,2.35],[-2.75,2.35],[-2.75,-2.35]], '#f8d391')
    + poly([[-1.85,1.15],[-1.85,-1.25],[-1,-1.25],[-1,-.5],[-.4,-.5],[-.4,.15],[.4,.15],[.4,-.5],[1,-.5],[1,-1.25],[1.85,-1.25],[1.85,1.15],[1,1.15],[1,.45],[.45,.45],[.45,1.15],[-.45,1.15],[-.45,.45],[-1,.45],[-1,1.15]], '#fff5de');
  const ornament = line([[-3.4,2.3],[-4.7,.9],[-4.8,-.5],[-3.9,-1.3],[-3.4,-.6]], '#c18a48', .88)
    + line([[3.4,2.2],[4.5,1.1],[4.7,-.4],[3.9,-1.4],[3.5,-.9]], '#c18a48', .86)
    + line([[-3.4,3.1],[-1.7,4.3],[0,4.7],[1.8,4.0],[3.3,2.9]], '#d3a25f', .9)
    + poly([[0,-6.8],[-.7,-5.0],[0,-4.0],[.7,-5.0]], '#d9aa64')
    + line([[0,-4.2],[0,-3.1]], '#b88447', .9);
  const id=`r27-${tag}-near-badge-own-cloth-clip`;
  return `<defs><clipPath id="${id}"><path d="${silhouette}"/></clipPath></defs><g clip-path="url(#${id})">${group('near-white-panel-single-m-badge',ornament+frame,`translate(${num(x)} ${num(y)}) rotate(${num(angle)})`)}</g>`;
}

function redGem() {
  return group('chest-red-heart-in-gold-seat',
    poly([[0,-2.0],[1.1,-1.7],[1.85,-.7],[1.5,.8],[0,1.9],[-1.5,.8],[-1.85,-.7],[-1.1,-1.7]], '#ca9349')
    + line([[0,-1.9],[1.1,-1.6],[1.75,-.7],[1.4,.8],[0,1.8],[-1.4,.8],[-1.75,-.7],[-1.1,-1.6],[0,-1.9]], '#f7d58b')
    + poly([[0,-.85],[.65,-1.35],[1.2,-1.0],[1.35,-.35],[0,1.2],[-1.35,-.35],[-1.2,-1.0],[-.65,-1.35]], '#a42639')
    + poly([[0,-.8],[.65,-1.2],[1.1,-.85],[.8,-.1],[0,1.05],[-.45,-.2]], '#d94f43')
    + poly([[-.65,-1.1],[-1.05,-.85],[-1.1,-.4],[-.65,-.55],[-.3,-.9]], '#f6a16b')
    + line([[0,.0],[.0,.75]], '#ef8b5c', .75), 'translate(71.6 61.35) rotate(-8)');
}

fs.mkdirSync(output,{recursive:true});
const expected='1f2826283f642311aec83f9b7c8ab009d271a4a74223030274fb84498d88dc51';
if(sha(fs.readFileSync(path.join(base,'character.svg')))!==expected) throw new Error('Signed R26 source changed');
// Frozen image bundles carry the individual layers; retain the signed current
// semantic manifest separately before the first author mutation.
const retainedManifest=path.join(output,'before-compatibility-manifest.json');
if(!fs.existsSync(retainedManifest)) {
  const liveManifest=path.join(target,'compatibility/manifest.json');
  if(sha(fs.readFileSync(liveManifest))!=='8ec1087cdb7f214ce8c1495caf72f9946ccbc2ad381589dc96bc4a9a7c2e3e86') throw new Error('R26 current manifest drifted');
  fs.copyFileSync(liveManifest,retainedManifest);
}
const manifest=JSON.parse(read(retainedManifest));
const records=[];
for(const pose of ['standard',...Object.keys(manifest.poses)]) {
  const dir=pose==='standard'?'parts':`compatibility/${pose}/parts`;
  for(const slot of ['bottom','top']) {
    const relative=`${dir}/${slot}.svg`, before=read(path.join(base,relative));
    let after;
    if(slot==='bottom') {
      after=replacePart(before,'mistral-folded-red-rose',old=>skirtBadge(before,pose)+hipBow()+old);
    } else after=replacePart(before,'mistral-pixel-m-clasp',()=>redGem());
    fs.writeFileSync(path.join(target,relative),after);
    records.push({pose,path:relative,before:sha(before),after:sha(after)});
    if(pose!=='standard') manifest.poses[pose].hashes[`layers.${slot}`]=sha(after);
  }
  if(pose!=='standard') manifest.poses[pose].provenance.push({part:'bottom/top',method:'R27 own polygon right-hip bow with two unequal returned tails, single near-panel M badge registered/clipped to this target own white hem; chest red heart and gold seat replace misplaced M. R26 cloth geometry, anatomy, adapters, hands/prop/fingers and binding retained.'});
}
manifest.authorSurfaceRevision='R27 Mistral own right-hip red-gold ribbon tails, one near skirt M badge and chest red gem; R26 linen and R25 hair retained';
manifest.retainedInputHash='899570c670c60269f5080e65537b63d45db11919067e6ba726ce00c1086f663e';
manifest.authorPatchSha256=sha(fs.readFileSync(fileURLToPath(import.meta.url)));
fs.writeFileSync(path.join(target,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
execFileSync(process.execPath,['tools/remake/assemble-standard-layers.mjs','mistral','--outfit-only'],{cwd:root,stdio:'inherit'});
fs.writeFileSync(path.join(output,'change-manifest.json'),JSON.stringify({round:87,publicRound:'R27',role:'mistral',base:path.relative(root,base),baselineCharacterSha256:expected,afterCharacterSha256:sha(fs.readFileSync(path.join(target,'character.svg'))),records,newPenWidth:.24,newCommands:['polygon','polyline'],addressed:['ms26-hip-bow','ms26-skirt-badge','ms26-neck-gem'],protected:['body','anatomy','hands','fingers','prop','back-hair','front-hair','headwear','shoes','adapters','integration','pose binding','existing white/red/orange skirt geometry']},null,2)+'\n');
console.log(JSON.stringify({role:'mistral',round:'R27',patchedLayers:records.length,runtimeWritten:false}));
