import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=path.join(dir,'src'),ev=path.join(dir,'evidence');
const old=path.resolve(dir,'../../R10/mistral/src'),base=path.resolve(dir,'../../R10/_review-base/assets-classic');
const require=createRequire(new URL('../../../tools/.deps/package.json',import.meta.url));const sharp=require('sharp');
await fs.mkdir(src,{recursive:true});await fs.mkdir(ev,{recursive:true});
const doc=(s,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${t}</title>${s}</svg>`;
const inner=s=>s.replace(/^.*?<title>.*?<\/title>/s,'').replace(/<\/svg>\s*$/,'');
const P=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const back=[
 // Behind the image-left inner return, a separate, lower-ending lock.
 P('#914331','M42 109H45V113H43V117H41V122H38V127H36V131H35V135H36V138H39V137H42V134H43V136H41V139H38V141H35V139H33V136H32V132H33V128H35V124H38V119H40V114H42Z'),
 P('#bd6639','M42 111H44V114H42V119H40V123H37V128H35V132H34V135H35V138H37V139H36V140H34V138H33V134H34V130H36V126H38V122H40V117H41V113H42Z'),
 P('#dc8a45','M41 114H42V118H40V122H38V125H37V128H35V132H35V135H34V132H35V129H36V126H38V122H39V119H41ZM35 137H36V138H38V139H36V140H35Z'),
 P('#edac60','M39 121H40V123H38V126H37V129H36V128H37V125H39ZM34 133H35V136H34Z'),
 // Foreground inner curl: broad shadow underside, narrower curved mid-plane,
 // then short peaks which stop at the turn instead of tracing a uniform rim.
 P('#96492f','M42 102H45V105H43V108H40V110H37V113H34V116H32V119H30V120H28V118H27V115H29V112H32V109H36V106H39V104H42Z'),
 P('#c7773b','M42 103H44V105H41V108H38V110H35V113H32V116H31V118H29V117H28V115H30V112H33V110H37V107H40V105H42Z'),
 P('#e59b4b','M40 105H42V106H39V109H36V111H33V114H31V117H30V118H29V116H30V114H32V111H35V109H38V107H40Z'),
 P('#f6c174','M38 108H39V109H36V111H34V113H33V112H35V110H37V109H38ZM30 114H31V116H30V117H29V116H30Z'),
 // Curled return from the front lock is a separate warm-red plane.
 P('#a44c32','M29 117H31V119H34V119H37V117H40V114H42V112H43V115H41V118H38V121H34V122H31V121H29Z'),
 P('#db8242','M30 118H32V120H35V119H38V117H40V116H41V117H39V119H36V121H32V121H30Z'),
 P('#efac5a','M32 119H34V120H36V119H38V118H39V119H37V120H34V121H32Z'),
 // Neck-root and right shoulder are two unequal locks, dark separation
 // follows their overlap and becomes a short crease as the outer one turns.
 P('#93462e','M83 73H85V78H86V83H88V87H90V91H92V95H93V99H92V101H91V98H90V94H88V90H86V86H84V81H83Z'),
 P('#c77a3d','M85 76H86V81H88V85H90V89H92V94H94V99H95V104H94V106H93V102H92V98H90V93H88V89H86V85H85V80Z'),
 P('#e6a14d','M85 78H86V82H88V86H90V90H91V94H92V97H91V95H90V91H88V88H87V85H85ZM93 99H94V103H95V105H94V106H93Z'),
 P('#f7c77d','M86 82H87V84H88V86H89V88H88V87H87V85H86ZM90 91H91V94H90ZM93 101H94V104H93Z'),
 P('#9c4a30','M89 84H91V88H93V92H95V96H97V101H98V106H97V108H96V105H95V101H94V97H92V93H90V89H89Z'),
 P('#cf8240','M91 87H92V90H94V94H95V97H97V102H97V105H96V102H95V99H94V96H92V92H91Z'),
 P('#edb260','M92 90H93V93H94V96H95V98H94V97H93V94H92ZM96 102H97V105H96Z'),
 // Short, unequal lower tips; warm-red shadow keeps orange-to-red identity.
 P('#8f3c32','M33 141H35V145H34V148H33V150H31V149H32V146H33ZM40 139H42V142H41V145H40V147H38V146H39V143H40ZM46 135H47V138H46V141H44V143H43V142H44V139H45V137H46Z'),
 P('#c36537','M32 142H33V145H32V147H31V146H32ZM39 141H40V144H39V146H38V145H39ZM45 137H46V139H44V141H43V140H44V138H45Z'),
 P('#e08b45','M32 142H33V144H32ZM39 142H40V143H39ZM44 138H45V139H44Z'),
].join('');
const front=[
 // Root to image-left temple: an overlapping small lock with a narrow
 // light plane, not evenly spaced engraved lines across the whole forehead.
 P('#ba6e34','M57 52H59V55H57V58H55V61H54V64H53V66H51V65H52V62H53V59H55V56H57Z'),
 P('#e8a34f','M57 54H58V56H56V59H54V62H53V64H52V63H53V60H55V57H57Z'),
 P('#f6ca7f','M56 57H57V58H55V60H54V61H53V60H54V58H56Z'),
 // The temple plane below the foreground bang turns away toward the cheek.
 P('#b46a32','M52 63H54V66H53V68H52V71H51V73H50V72H51V68H52Z'),
 P('#e9a751','M53 64H54V66H53V68H52V70H51V69H52V66H53Z'),
 // Right forehead lock lies in front of the softer shoulder-root lock.
 P('#b16531','M81 55H83V58H85V62H86V66H85V69H83V71H81V71H82V69H84V66H84V63H82V59H81Z'),
 P('#df9445','M82 57H83V60H85V64H85V67H83V69H82V68H83V66H84V64H83V61H82Z'),
 P('#f5bd6e','M83 60H84V62H85V64H84V65H83V63H83ZM82 68H84V69H82Z'),
 // Unequal short fibers follow the existing side locks down to their turns.
 P('#ad6031','M50 79H51V82H53V84H55V86H56V88H55V87H53V85H51V83H50ZM85 79H86V82H87V85H89V87H91V90H90V89H88V87H86V84H85Z'),
 P('#e9a354','M51 80H52V82H54V84H55V85H54V84H52V83H51ZM86 81H87V84H88V86H89V87H88V86H86Z'),
].join('');
const tipCuts='M34 146H35V149H34V151H33V149H34ZM40 144H41V147H40V149H39V147H40Z';
const changes={};
for(const[name,paint]of [['hair-back',back],['hair-front',front]]){
 const original=await sharp(path.join(old,name+'.png')).ensureAlpha().raw().toBuffer();
 const overlay=await sharp(Buffer.from(doc(paint,'native integer hair planes'))).ensureAlpha().raw().toBuffer();
 const cuts=await sharp(Buffer.from(doc(name==='hair-back'?P('#fff',tipCuts):'','tip cuts'))).ensureAlpha().raw().toBuffer();
 const runs=[];for(let y=0;y<226;y++){let x=0;while(x<140){if(original[(y*140+x)*4+3]!==255){x++;continue;}const start=x++;while(x<140&&original[(y*140+x)*4+3]===255)x++;runs.push(`M${start} ${y}h${x-start}v1h-${x-start}Z`);}}
 const originalSvg=inner(await fs.readFile(path.join(old,name+'.svg'),'utf8'));
 const mask=name==='hair-back'?`<mask id="r11-thin-tip-cuts"><rect width="140" height="226" fill="white"/>${P('#000',tipCuts)}</mask>`:'';
 const content=`${originalSvg}<g clip-path="url(#r11-existing-opaque-hair)">${paint}</g>`;
 const svg=doc(`<defs><clipPath id="r11-existing-opaque-hair"><path d="${runs.join('')}"/></clipPath>${mask}</defs>`+(name==='hair-back'?`<g mask="url(#r11-thin-tip-cuts)">${content}</g>`:content),'Mistral R11 '+name);
 await fs.writeFile(path.join(src,name+'.svg'),svg);await fs.writeFile(path.join(src,name+'-design.svg'),svg);
 const result=Buffer.from(original);let changed=0,removed=0;for(let i=0;i<result.length;i+=4){if(original[i+3]===255&&overlay[i+3])overlay.copy(result,i,i,i+4);if(cuts[i+3]){if(original[i+3])removed++;result.fill(0,i,i+4);}if(!original.subarray(i,i+4).equals(result.subarray(i,i+4)))changed++;}
 await sharp(result,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,name+'.png'));changes[name]={changedPixels:changed,tipCutPixels:removed};
 for(const variant of ['before','after'])await sharp(path.join(variant==='before'?old:src,name+'.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-'+variant+'-4x.png'));
}
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const rebase=v=>typeof v==='string'?v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;
const manifest=rebase(JSON.parse(await fs.readFile(path.join(base,'manifest.json'),'utf8'))),pool=rebase(JSON.parse(await fs.readFile(path.join(base,'native-review.json'),'utf8'))),frozen=JSON.parse(await fs.readFile(path.resolve(dir,'../../R10/mistral/frozen.json'),'utf8'));
manifest.items=manifest.items.filter(x=>x.characterId!=='mistral'&&x.characterId!=='native').concat(pool.items,frozen.items);manifest.characters=manifest.characters.map(x=>x.id==='mistral'?frozen.character:x);
const after=structuredClone(manifest);async function update(v){if(Array.isArray(v)){for(const x of v)await update(x);return;}if(!v||typeof v!=='object')return;if(v.src?.includes('/mistral/src/')&&['hair-front.png','hair-back.png'].includes(path.basename(v.src))){const name=path.basename(v.src);v.src='/workplace/LLM-show-classic/results/R11/mistral/src/'+name;v.svg=v.src.replace('.png','.svg');v.artworkHash=await hash(path.join(src,name));}for(const x of Object.values(v))await update(x);}await update(after.items.filter(x=>x.characterId==='mistral'));
const plan=JSON.parse(await fs.readFile(path.resolve(dir,'../formal-sampling.json'),'utf8')),cal=JSON.parse(await fs.readFile(path.resolve(dir,'../native-calibration/browser-evidence.json'),'utf8')).evidence,actual={};
const disk=s=>path.join('D:/LLM-show',s.replace(/^\//,''));async function render(name,layers){const view=layers.filter(x=>!['background','aura','back','effect'].includes(x.slot));await sharp({create:{width:140,height:226,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(view.map(x=>({input:disk(x.src)}))).png().toFile(path.join(ev,name+'-1x.png'));await sharp(path.join(ev,name+'-1x.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-4x.png'));}
for(const[variant,current]of [['before',manifest],['after',after]]){
 for(const c of plan.mixCases){const selection={...cal.cases[c.fixtureIndex].nativeSelection};for(const slot of c.aiSlots)selection[slot]=frozen.character.preset[slot];const layers=resolveIterationLayers(current,selection);actual[c.id+'-'+variant]={selection,layers};await render(c.id+'-'+variant,layers);}
 const layers=resolveIterationLayers(current,frozen.character.preset);actual['F1-'+variant]={selection:frozen.character.preset,layers};await render('F1-'+variant,layers);
 const face=cal.cases[0].nativeSelection.face;await render('F1-native-face-'+variant,resolveIterationLayers(current,{...frozen.character.preset,face}));
 const flowerSelection={...frozen.character.preset,prop:'native-prop-1'};const flower=resolveIterationLayers(current,flowerSelection);actual['flower-'+variant]={selection:flowerSelection,layers:flower};await render('flower-'+variant,flower);
}
await fs.writeFile(path.join(dir,'actual-layers.json'),JSON.stringify(actual,null,2));
const audit={canvas:[140,226],changes,resolverSha256:await hash(path.resolve(dir,'../../../../frontend/classic/src/classic-iteration-layers.mjs')),references:[],outputs:{},preserved:{}};
for(const n of ['hair-3','hair-11','hair-6'])audit.references.push({id:'native-'+n,sha256:await hash(path.join(base,'native-review',n+'.png'))});
for(const n of await fs.readdir(src))audit.outputs[n]=await hash(path.join(src,n));
for(const n of ['bottom','top-body','headwear','top-arms','body-no-head','legs','face','prop','top-native-prop-1-skin','top-native-prop-1-arms','top-native-prop-1-fingers'])audit.preserved[n+'.png']=await hash(path.join(old,n+'.png'));
await fs.writeFile(path.join(dir,'author-manifest.json'),JSON.stringify(audit,null,2));console.log(changes);
