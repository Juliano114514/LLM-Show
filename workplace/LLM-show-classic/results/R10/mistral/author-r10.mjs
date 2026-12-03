import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=path.join(dir,'src'),ev=path.join(dir,'evidence');
const old=path.resolve(dir,'../../R09/mistral/src'),base=path.resolve(dir,'../_review-base/assets-classic');
const require=createRequire(new URL('../../../tools/.deps/package.json',import.meta.url));const sharp=require('sharp');
await fs.mkdir(src,{recursive:true});await fs.mkdir(ev,{recursive:true});
const doc=(s,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${t}</title>${s}</svg>`;
const inner=s=>s.replace(/^.*?<title>.*?<\/title>/s,'').replace(/<\/svg>\s*$/,'');
const P=(c,d)=>`<path fill="${c}" d="${d}"/>`;
// Main red panel has its own gravity folds; white overlay and gold trims are
// outside the red-cloth mask and retain their existing exact samples.
const skirt=[
 P('#9c3439','M75 134H77V140H78V147H80V155H82V162H84V170H87V178H90V185H93V191H96V196H92V192H89V187H86V180H83V173H81V165H79V158H77V150H76V142H75Z'),
 P('#c44d40','M76 136H77V142H79V149H81V157H83V164H85V171H88V179H91V185H94V191H95V193H92V189H89V183H86V176H84V169H82V162H80V154H78V146H77V140H76Z'),
 P('#e47c4e','M76 138H77V143H78V148H79V152H80V156H81V159H80V156H79V152H78V148H77V143H76ZM83 166H84V170H86V175H87V178H89V182H90V185H89V183H87V179H86V175H84V170H83ZM92 189H93V192H95V194H94V193H92Z'),
 P('#792c37','M77 145H78V152H80V158H81V165H83V172H85V179H88V185H90V191H93V195H91V193H88V189H86V183H83V177H82V170H80V163H79V157H78V151H77Z'),
 // Two short off-axis folds have different origins and terminate early.
 P('#7b2c38','M80 153H82V158H83V162H84V168H86V173H85V170H83V165H82V160H80ZM88 178H90V183H92V187H94V190H93V189H91V186H89V182H88Z'),
 P('#de6c49','M81 153H82V157H83V160H82V158H81ZM87 174H88V178H90V181H89V180H87V177Z'),
 // Higher red tier: compressed shadow under the cream return, then a broad
 // red plane and thinner orange edge. Facets are not evenly spaced scallops.
 P('#792e38','M29 192H35V194H40V195H45V196H50V195H56V194H61V195H64V197H58V198H53V199H47V198H42V197H37V196H32V195H29ZM84 193H89V195H94V196H99V195H104V194H111V193H114V195H110V197H104V198H99V199H94V198H89V197H85Z'),
 P('#b4423b','M29 195H33V197H37V198H42V199H47V200H52V199H57V198H62V197H63V200H58V201H53V202H47V203H42V202H36V201H32V199H29ZM86 197H90V198H95V199H100V200H105V199H110V197H113V196H115V199H111V201H106V202H100V203H94V202H89V201H86Z'),
 P('#e97547','M30 197H32V199H36V200H40V201H43V202H47V203H51V202H54V201H56V202H53V204H48V205H43V204H38V203H34V201H31ZM89 200H92V201H96V202H100V203H104V202H108V201H110V200H112V201H109V203H105V204H100V205H95V204H91V203H89Z'),
 // Fold bottoms vary in width and pressure; dark cavities are shorter than
 // the adjacent lit return planes.
 P('#702b37','M35 195H37V198H36V201H34V202H33V201H34V198H35ZM48 197H50V200H49V203H47V204H46V203H47V200H48ZM59 195H61V198H60V200H58V201H57V200H59ZM91 196H93V199H94V203H92V204H91V201H90V199H91ZM105 195H107V198H109V201H108V203H106V201H105V198Z'),
 P('#ee9851','M37 198H38V200H40V202H39V203H37V201H36V200ZM50 199H51V202H50V204H49V203H50ZM94 199H95V201H97V203H96V204H94V202ZM108 198H109V200H111V201H110V202H108Z'),
 // Lower orange return is a separate, thinner plane below the red tier.
 P('#8e3d32','M32 202H37V203H42V205H47V206H52V205H56V204H59V205H56V207H51V208H46V207H41V206H36V205H33ZM89 203H94V204H99V206H104V205H109V203H112V204H109V206H104V208H99V209H94V207H91V205H89Z'),
 P('#d87d40','M34 203H37V204H42V206H46V207H49V206H53V205H55V206H52V208H47V209H42V207H37V206H34ZM92 205H95V206H99V207H103V206H107V205H109V206H106V208H101V209H97V208H94V207H92Z'),
].join('');
const bodice=[
 // Under-bust to waist tension follows the fitted red side pieces, leaving
 // the cream center/front lacing and gold border as separate materials.
 P('#6e303d','M59 104H61V106H63V108H65V110H65V114H64V118H63V123H61V126H59V125H60V122H61V118H62V114H63V111H62V109H60V107H59Z'),
 P('#b34d4b','M60 106H62V108H64V110H64V114H63V119H62V123H60V125H59V124H61V121H62V116H63V112H62V110H60Z'),
 P('#da8063','M61 108H62V110H64V111H63V113H62V111H61ZM62 116H63V119H62V122H61V123H60V122H61V119H62Z'),
 P('#71303b','M76 108H78V112H77V116H76V120H77V124H76V126H74V122H75V118H76V114Z'),
 P('#ba5550','M76 110H77V113H76V117H75V120H76V123H75V124H74V121H75V116H76Z'),
 P('#e38a65','M76 112H77V114H76V117H75V118H75V115H76ZM75 122H76V124H75Z'),
].join('');
const changes={};
for(const[name,paint]of [['bottom',skirt],['top-body',bodice]]){
 const source=await fs.readFile(path.join(old,name+'.svg'),'utf8');
 const raw=await sharp(path.join(old,name+'.png')).ensureAlpha().raw().toBuffer();
 const over=await sharp(Buffer.from(doc(paint,'R10 integer cloth facets'))).ensureAlpha().raw().toBuffer();
 const runs=[];const valid=(x,y)=>{const i=(y*140+x)*4;return raw[i+3]===255&&raw[i]>70&&raw[i]>raw[i+1]*1.29&&raw[i]>raw[i+2]*1.03;};
 for(let y=0;y<226;y++){let x=0;while(x<140){if(!valid(x,y)){x++;continue;}const start=x++;while(x<140&&valid(x,y))x++;runs.push(`M${start} ${y}h${x-start}v1h-${x-start}Z`);}}
 const svg=doc(`${inner(source)}<defs><clipPath id="r10-red-cloth-only"><path d="${runs.join('')}"/></clipPath></defs><g clip-path="url(#r10-red-cloth-only)" id="r10-tension-and-tier-facets">${paint}</g>`,'Mistral R10 '+name);
 await fs.writeFile(path.join(src,name+'.svg'),svg);await fs.writeFile(path.join(src,name+'-design.svg'),svg);
 const result=Buffer.from(raw);let count=0;for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if(over[i+3]&&valid(x,y))over.copy(result,i,i,i+4);if(!raw.subarray(i,i+4).equals(result.subarray(i,i+4)))count++;}
 await sharp(result,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,name+'.png'));changes[name]=count;
}
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const rebase=v=>typeof v==='string'?v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;
const manifest=rebase(JSON.parse(await fs.readFile(path.join(base,'manifest.json'),'utf8')));
const nativePool=rebase(JSON.parse(await fs.readFile(path.join(base,'native-review.json'),'utf8')));
const frozen=JSON.parse(await fs.readFile(path.resolve(dir,'../../R09/mistral/frozen.json'),'utf8'));
manifest.items=manifest.items.filter(x=>x.characterId!=='mistral'&&x.characterId!=='native').concat(nativePool.items,frozen.items);
manifest.characters=manifest.characters.map(x=>x.id==='mistral'?frozen.character:x);
const after=structuredClone(manifest);
const update=async v=>{if(Array.isArray(v)){for(const x of v)await update(x);return;}if(!v||typeof v!=='object')return;
 if(v.src?.includes('/mistral/src/')&&['bottom.png','top-body.png'].includes(path.basename(v.src))){const name=path.basename(v.src);v.src='/workplace/LLM-show-classic/results/R10/mistral/src/'+name;v.svg=v.src.replace('.png','.svg');v.artworkHash=await hash(path.join(src,name));}
 for(const x of Object.values(v))await update(x);
};await update(after.items.filter(x=>x.characterId==='mistral'));
const cal=JSON.parse(await fs.readFile(path.resolve(dir,'../native-calibration/browser-evidence.json'),'utf8')).evidence;
const plan=JSON.parse(await fs.readFile(path.resolve(dir,'../formal-sampling.json'),'utf8'));
const disk=s=>path.join('D:/LLM-show',s.replace(/^\//,''));
const layerEvidence={};
async function render(name,layers){const view=layers.filter(x=>!['background','aura','back','effect'].includes(x.slot));await sharp({create:{width:140,height:226,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(view.map(x=>({input:disk(x.src)}))).png().toFile(path.join(ev,name+'-1x.png'));await sharp(path.join(ev,name+'-1x.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-4x.png'));}
for(const[variant,current]of [['before',manifest],['after',after]]){
 for(const c of plan.mixCases){const selection={...cal.cases[c.fixtureIndex].nativeSelection};for(const slot of c.aiSlots)selection[slot]=frozen.character.preset[slot];const layers=resolveIterationLayers(current,selection);layerEvidence[c.id+'-'+variant]={selection,layers};await render(c.id+'-'+variant,layers);if(c.id==='M3')await render('M3-no-prop-'+variant,resolveIterationLayers(current,selection,{excludeSlots:['prop']}));}
 const layers=resolveIterationLayers(current,frozen.character.preset);layerEvidence['F1-'+variant]={selection:frozen.character.preset,layers};await render('F1-'+variant,layers);
 const flowerSelection={...frozen.character.preset,prop:'native-prop-1'};
 const flower=resolveIterationLayers(current,flowerSelection);layerEvidence['flower-'+variant]={selection:flowerSelection,layers:flower};await render('flower-'+variant,flower);
 await render('flower-hidden-'+variant,resolveIterationLayers(current,flowerSelection,{excludeSlots:['prop']}));
 await render('F1-native-face-19-'+variant,resolveIterationLayers(current,{...frozen.character.preset,face:'native-face-19'}));
}
await fs.writeFile(path.join(dir,'actual-layers.json'),JSON.stringify(layerEvidence,null,2));
for(const[name,root]of [['bottom',old],['top-body',old]])for(const variant of ['before','after'])await sharp(path.join(variant==='before'?root:src,name+'.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-'+variant+'-4x.png'));
const audit={canvas:[140,226],changes,resolverSha256:await hash(path.resolve(dir,'../../../../frontend/classic/src/classic-iteration-layers.mjs')),references:[],outputs:{},preserved:{}};
for(const n of ['top-12','top-18','bottom-11'])audit.references.push({id:'native-'+n,sha256:await hash(path.join(base,'native-review',n+'.png'))});
for(const n of await fs.readdir(src))audit.outputs[n]=await hash(path.join(src,n));
for(const n of ['hair-front','hair-back','top-arms','body-no-head','legs','face','prop','top-native-prop-1-skin','top-native-prop-1-arms','top-native-prop-1-fingers'])audit.preserved[n+'.png']=await hash(path.join(old,n+'.png'));
await fs.writeFile(path.join(dir,'author-manifest.json'),JSON.stringify(audit,null,2));console.log(changes);
