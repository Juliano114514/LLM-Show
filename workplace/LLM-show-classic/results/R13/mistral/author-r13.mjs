import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=path.join(dir,'src'),ev=path.join(dir,'evidence');
const old=path.resolve(dir,'../../R12/mistral/src'),base=path.resolve(dir,'../../R10/_review-base/assets-classic');
const require=createRequire(new URL('../../../tools/.deps/package.json',import.meta.url));const sharp=require('sharp');
await fs.mkdir(src,{recursive:true});await fs.mkdir(ev,{recursive:true});
const doc=(s,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${t}</title>${s}</svg>`;
const inner=s=>s.replace(/^.*?<title>.*?<\/title>/s,'').replace(/<\/svg>\s*$/,'');const P=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const cloth=[
 // Left main fold fans from the gather, grows toward the falling plane and
 // returns before the hem. The darker crease is shorter than its mid-plane.
 P('#dbc0b4','M62 135H64V139H62V145H60V151H58V157H57V163H55V169H53V175H51V181H49V185H46V188H44V186H46V182H48V176H50V170H52V163H54V157H56V151H58V145H60V139H62Z'),
 P('#caa8a0','M60 145H61V150H59V155H58V160H56V163H55V161H56V157H57V153H59V148H60ZM52 173H53V178H51V182H49V185H47V186H46V185H48V182H50V177H52Z'),
 P('#f3e3d1','M63 137H64V140H63V146H61V152H59V159H57V165H55V172H53V178H51V183H49V185H47V187H45V186H47V183H49V178H51V172H53V165H55V159H57V152H59V146H61V140H63Z'),
 P('#fff4df','M60 149H61V153H60V158H58V162H57V165H56V163H57V159H59V154H60ZM52 176H53V179H51V182H50V184H48V185H47V184H49V182H51V178H52Z'),
 // A shorter secondary fold has a separate pull and a softer termination.
 P('#e1c8bb','M55 147H57V151H55V155H53V159H51V164H49V168H47V172H45V173H44V172H46V168H48V163H50V159H52V154H54V150H55Z'),
 P('#cfaea5','M54 154H55V157H53V161H51V165H50V167H49V165H50V161H52V157H54Z'),
 P('#f8ebd7','M56 151H57V154H55V158H53V163H51V167H49V170H47V172H46V171H48V168H50V163H52V158H54V154H56Z'),
 // Right white panel is a different fan from the red front slit. A broad
 // turning face is interrupted by a short oblique side crease.
 P('#dec2b5','M81 140H83V145H85V151H87V157H90V164H93V171H97V178H101V183H105V186H104V188H101V186H98V182H95V177H92V171H89V165H86V159H84V153H83V147H81Z'),
 P('#c9a69e','M84 149H85V153H87V158H89V163H90V166H89V165H87V161H85V156H84ZM94 173H96V177H99V181H102V184H104V185H103V187H101V185H98V182H96V178H94Z'),
 P('#f4e5d0','M83 142H84V147H86V153H88V159H91V165H94V172H98V178H102V183H106V186H105V187H102V185H99V182H96V178H93V172H90V166H87V160H85V154H84V149H83Z'),
 P('#fff4df','M86 153H87V157H89V161H90V164H89V163H87V159H86ZM95 173H96V176H99V180H101V182H100V183H98V180H96V176H95Z'),
 P('#e6cdbf','M93 163H95V166H97V169H99V172H102V176H104V180H103V181H101V178H99V175H97V171H95V167H93Z'),
 P('#f9edd9','M94 163H95V165H97V168H99V172H102V176H103V178H102V177H100V174H98V170H96V167H94Z'),
 // Ivory lining is darker and cooler than the outer white fabric. Its thin
 // return lip lies above the cavity; the two sides use unequal segment widths.
 P('#bda7a9','M31 192H35V193H40V194H45V195H50V196H54V195H58V194H62V193H67V194H64V195H59V196H54V198H49V198H43V197H38V196H34V194H31Z'),
 P('#ded0c8','M32 191H35V192H40V193H45V194H50V195H54V194H58V193H62V192H66V193H63V194H59V195H54V197H49V197H44V196H39V195H35V193H32Z'),
 P('#fff1dc','M32 191H35V192H39V193H43V194H46V195H44V194H40V194H36V193H33ZM49 194H52V195H55V194H58V193H60V194H57V195H53V196H50Z'),
 P('#b6a0a5','M37 193H38V195H37V196H36V195H37ZM48 195H49V197H48V198H47V197H48Z'),
 P('#c4adb0','M96 191H100V192H104V191H108V190H111V192H109V194H105V195H101V196H97V195H94V194H93V192H96Z'),
 P('#e4d4c9','M95 191H98V192H102V193H106V192H110V191H111V192H108V194H104V195H100V194H96V193H94V192H95Z'),
 P('#fff2dd','M96 191H98V192H102V193H104V192H107V191H109V192H106V193H103V194H100V193H97Z'),
 P('#b69ea5','M98 192H99V194H98V195H97V194H98ZM107 191H108V193H107V194H106V193H107Z'),
].join('');
const raw=await sharp(path.join(old,'bottom.png')).ensureAlpha().raw().toBuffer();
const historical=[];for(const r of ['R07','R08','R09','R10'])historical.push(await sharp(path.resolve(dir,'../../'+r+'/mistral/src/bottom.png')).ensureAlpha().raw().toBuffer());
const protect=new Set();for(let i=0;i<raw.length;i+=4)if(!historical[0].subarray(i,i+4).equals(historical[1].subarray(i,i+4))||!historical[2].subarray(i,i+4).equals(historical[3].subarray(i,i+4)))protect.add(i/4);
const valid=(x,y)=>{const i=(y*140+x)*4;return !protect.has(i/4)&&raw[i+3]===255&&raw[i]>170&&raw[i+1]>135&&raw[i+2]>130&&raw[i]-raw[i+1]<55&&raw[i+1]-raw[i+2]<30;};
const runs=[];for(let y=0;y<226;y++){let x=0;while(x<140){if(!valid(x,y)){x++;continue;}const start=x++;while(x<140&&valid(x,y))x++;runs.push(`M${start} ${y}h${x-start}v1h-${x-start}Z`);}}
const svg=doc(`${inner(await fs.readFile(path.join(old,'bottom.svg'),'utf8'))}<defs><clipPath id="r13-white-panel-only"><path d="${runs.join('')}"/></clipPath></defs><g clip-path="url(#r13-white-panel-only)" id="r13-gathered-white-and-ivory-lining">${cloth}</g>`,'Mistral R13 white skirt');
await fs.writeFile(path.join(src,'bottom.svg'),svg);await fs.writeFile(path.join(src,'bottom-design.svg'),svg);
const over=await sharp(Buffer.from(doc(cloth,'R13 native-size white cloth facets'))).ensureAlpha().raw().toBuffer(),result=Buffer.from(raw);let changed=0;
for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if(over[i+3]&&valid(x,y))over.copy(result,i,i,i+4);if(!raw.subarray(i,i+4).equals(result.subarray(i,i+4)))changed++;}
await sharp(result,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,'bottom.png'));
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const rebase=v=>typeof v==='string'?v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;
const manifest=rebase(JSON.parse(await fs.readFile(path.join(base,'manifest.json'),'utf8'))),pool=rebase(JSON.parse(await fs.readFile(path.join(base,'native-review.json'),'utf8'))),frozen=JSON.parse(await fs.readFile(path.resolve(dir,'../../R12/mistral/frozen.json'),'utf8'));
manifest.items=manifest.items.filter(x=>x.characterId!=='mistral'&&x.characterId!=='native').concat(pool.items,frozen.items);manifest.characters=manifest.characters.map(x=>x.id==='mistral'?frozen.character:x);
const after=structuredClone(manifest);async function update(v){if(Array.isArray(v)){for(const x of v)await update(x);return;}if(!v||typeof v!=='object')return;if(v.src?.includes('/mistral/src/')&&path.basename(v.src)==='bottom.png'){v.src='/workplace/LLM-show-classic/results/R13/mistral/src/bottom.png';v.svg=v.src.replace('.png','.svg');v.artworkHash=await hash(path.join(src,'bottom.png'));}for(const x of Object.values(v))await update(x);}await update(after.items.filter(x=>x.characterId==='mistral'));
const plan=JSON.parse(await fs.readFile(path.resolve(dir,'../formal-sampling.json'),'utf8')),cal=JSON.parse(await fs.readFile(path.resolve(dir,'../native-calibration/browser-evidence.json'),'utf8')).evidence,actual={};
const disk=s=>path.join('D:/LLM-show',s.replace(/^\//,''));async function render(name,layers){const view=layers.filter(x=>!['background','aura','back','effect'].includes(x.slot));await sharp({create:{width:140,height:226,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(view.map(x=>({input:disk(x.src)}))).png().toFile(path.join(ev,name+'-1x.png'));await sharp(path.join(ev,name+'-1x.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-4x.png'));}
for(const[variant,current]of [['before',manifest],['after',after]]){
 for(const c of plan.mixCases){const selection={...cal.cases[c.fixtureIndex].nativeSelection};for(const slot of c.aiSlots)selection[slot]=frozen.character.preset[slot];const layers=resolveIterationLayers(current,selection);actual[c.id+'-'+variant]={selection,layers};await render(c.id+'-'+variant,layers);if(c.id==='M2'){await render('M2-no-prop-'+variant,resolveIterationLayers(current,selection,{excludeSlots:['prop']}));const hidden=resolveIterationLayers(current,selection,{excludeSlots:['legs']});actual['M2-no-legs-'+variant]={selection,layers:hidden};await render('M2-no-legs-'+variant,hidden);}}
 const layers=resolveIterationLayers(current,frozen.character.preset);actual['F1-'+variant]={selection:frozen.character.preset,layers};await render('F1-'+variant,layers);
 await render('F1-native-face-13-'+variant,resolveIterationLayers(current,{...frozen.character.preset,face:'native-face-13'}));
 const flowerSelection={...frozen.character.preset,prop:'native-prop-1'};const flower=resolveIterationLayers(current,flowerSelection);actual['flower-'+variant]={selection:flowerSelection,layers:flower};await render('flower-'+variant,flower);
 await sharp(path.join(variant==='before'?old:src,'bottom.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,'bottom-'+variant+'-4x.png'));
}
await fs.writeFile(path.join(dir,'actual-layers.json'),JSON.stringify(actual,null,2));
const audit={canvas:[140,226],changedPixels:changed,historicalProtectedPixelCount:protect.size,resolverSha256:await hash(path.resolve(dir,'../../../../frontend/classic/src/classic-iteration-layers.mjs')),references:[],outputs:{},preserved:{}};
for(const n of ['bottom-11','bottom-14','top-18'])audit.references.push({id:'native-'+n,sha256:await hash(path.join(base,'native-review',n+'.png'))});for(const n of await fs.readdir(src))audit.outputs[n]=await hash(path.join(src,n));
for(const n of ['top-body','top-arms','hair-back','hair-front','headwear','body-no-head','legs','face','prop','top-native-prop-1-skin','top-native-prop-1-arms','top-native-prop-1-fingers'])audit.preserved[n+'.png']=await hash(path.join(old,n+'.png'));
await fs.writeFile(path.join(dir,'author-manifest.json'),JSON.stringify(audit,null,2));console.log({changedPixels:changed,protectedPixelCount:protect.size});
