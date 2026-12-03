import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=path.join(dir,'src'),ev=path.join(dir,'evidence');
const old=path.resolve(dir,'../../R11/mistral/src'),base=path.resolve(dir,'../../R10/_review-base/assets-classic');
const require=createRequire(new URL('../../../tools/.deps/package.json',import.meta.url));const sharp=require('sharp');
await fs.mkdir(src,{recursive:true});await fs.mkdir(ev,{recursive:true});
const doc=(s,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${t}</title>${s}</svg>`;
const inner=s=>s.replace(/^.*?<title>.*?<\/title>/s,'').replace(/<\/svg>\s*$/,'');const P=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const left=[
 // Shoulder seam shadow turns into a short stress fold below the red cap.
 P('#bd979c','M47 101H49V103H48V105H46V107H44V108H43V107H45V105H46V103H47Z'),
 P('#e1c3bb','M48 102H49V104H47V106H45V108H44V107H46V105H47V103H48Z'),
 P('#fff2dd','M46 104H47V105H45V107H44V108H43V107H44V105H46Z'),
 // Compression on the elbow's inner side, separate from the outer reflection.
 P('#af8791','M41 108H43V110H44V112H46V113H45V114H43V112H42V111H40V110H41Z'),
 P('#d7b5b2','M40 110H42V112H44V113H46V114H45V115H43V114H41V112H40Z'),
 P('#efdbca','M39 112H40V114H42V116H45V118H47V119H46V120H44V118H41V116H39Z'),
 P('#fff3df','M40 114H41V115H43V117H45V118H44V119H42V117H40Z'),
 // Forearm fabric narrows into the cuff: short inner valley plus a turn plane.
 P('#bd989c','M46 117H48V119H50V120H52V121H53V123H51V122H49V121H47V119H46Z'),
 P('#e1c3b9','M46 118H47V120H49V121H51V122H52V123H51V124H49V122H47V121H46Z'),
 P('#fff0dc','M45 119H46V120H48V122H50V123H49V124H47V122H45Z'),
 // Sleeve mouth has a compact dark cavity and a thicker return, not a wrist ring.
 P('#a98290','M50 122H52V123H54V124H53V125H51V124H50Z'),
 P('#d7b5b5','M49 123H51V124H53V125H52V126H50V125H49Z'),
 P('#fff1dd','M49 122H50V123H52V124H51V125H49Z'),
].join('');
const right=[
 P('#c09b9f','M86 102H88V104H89V106H90V108H89V109H88V107H87V105H86Z'),
 P('#e4c9bf','M85 103H86V105H88V107H89V109H88V110H86V107H85Z'),
 P('#fff2dd','M85 104H86V106H87V108H86V109H85V107Z'),
 // Fold is oblique and short around the inside elbow, not a horizontal band.
 P('#ad8690','M88 109H90V111H92V112H94V113H93V114H91V113H89V112H88Z'),
 P('#d7b5b3','M88 111H89V113H91V114H94V115H95V116H92V115H90V114H88Z'),
 P('#f1dfce','M89 114H91V115H94V116H96V115H98V116H97V117H93V118H91V117H89Z'),
 P('#fff3de','M91 114H92V115H95V114H97V115H96V116H93V117H91Z'),
 // Cuff return near the wrist stops before the protected gripping glove.
 P('#b18b95','M97 112H99V113H101V114H100V115H98V114H97Z'),
 P('#dec1bc','M97 113H98V115H100V116H99V117H97V115H96V114H97Z'),
 P('#fff3df','M96 112H97V113H99V114H98V115H96Z'),
].join('');
const chest=[
 // Collar/bow pressure generates unequal folds into the chest plane.
 P('#c5a0a0','M62 96H64V98H65V101H66V104H65V103H64V100H63V98H62Z'),
 P('#e6cfc1','M63 97H64V99H65V102H66V104H65V105H64V102H63Z'),
 P('#fff5df','M61 98H62V100H63V102H64V104H63V105H62V102H61Z'),
 P('#bc969c','M72 98H73V101H74V104H73V105H72V103H71V101H72Z'),
 P('#e2c8bd','M73 99H74V102H75V104H74V105H73V103Z'),
 P('#fff2dc','M74 99H75V102H76V104H75V105H74V103Z'),
 P('#d1b0ac','M77 98H78V100H79V102H80V103H79V104H78V102H77Z'),
 // Under-chest cloth turn is interrupted at the center panel/gold edge.
 P('#b79199','M64 105H66V106H69V107H68V108H65V107H63V106H64ZM74 105H77V104H79V105H78V106H75V107H74Z'),
 P('#dfc3b9','M65 104H67V105H70V106H69V107H66V106H64V105H65ZM75 104H77V103H78V104H76V105H74V106H73V105H75Z'),
 // Small center-front cloth creases beside, not over, the lacing ornament.
 P('#d7b6ae','M68 112H69V115H68V118H67V119H66V118H67V115H68ZM72 118H73V121H72V124H71V123H72Z'),
 P('#f8ead4','M67 112H68V115H67V117H66V118H65V117H66V115H67ZM71 119H72V122H71V124H70V123H71Z'),
].join('');
const changes={};
for(const[name,paint]of [['top-body',chest],['top-arms',left+right],['top-native-prop-1-arms',left]]){
 const raw=await sharp(path.join(old,name+'.png')).ensureAlpha().raw().toBuffer(),overlay=await sharp(Buffer.from(doc(paint,'R12 original-size cloth folds'))).ensureAlpha().raw().toBuffer();
 const protectedHand=(x,y)=>name!=='top-body'&&((x>=54&&x<=71&&y>=124&&y<=135)||(x>=102&&x<=116&&y>=103&&y<=122)||(name==='top-native-prop-1-arms'&&x>=73&&x<=86&&y>=144&&y<=158));
 const valid=(x,y)=>{const i=(y*140+x)*4;return !protectedHand(x,y)&&raw[i+3]===255&&raw[i]>185&&raw[i+1]>150&&raw[i+2]>140&&raw[i]-raw[i+1]<60;};
 const runs=[];for(let y=0;y<226;y++){let x=0;while(x<140){if(!valid(x,y)){x++;continue;}const start=x++;while(x<140&&valid(x,y))x++;runs.push(`M${start} ${y}h${x-start}v1h-${x-start}Z`);}}
 const source=inner(await fs.readFile(path.join(old,name+'.svg'),'utf8'));
 const svg=doc(`${source}<defs><clipPath id="r12-white-cloth-only"><path d="${runs.join('')}"/></clipPath></defs><g clip-path="url(#r12-white-cloth-only)" id="r12-stress-cavity-and-return">${paint}</g>`,'Mistral R12 '+name);
 await fs.writeFile(path.join(src,name+'.svg'),svg);await fs.writeFile(path.join(src,name+'-design.svg'),svg);
 const result=Buffer.from(raw);let count=0;for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if(overlay[i+3]&&valid(x,y))overlay.copy(result,i,i,i+4);if(!raw.subarray(i,i+4).equals(result.subarray(i,i+4)))count++;}
 await sharp(result,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,name+'.png'));changes[name]=count;
 for(const variant of ['before','after'])await sharp(path.join(variant==='before'?old:src,name+'.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-'+variant+'-4x.png'));
}
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const rebase=v=>typeof v==='string'?v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;
const manifest=rebase(JSON.parse(await fs.readFile(path.join(base,'manifest.json'),'utf8'))),pool=rebase(JSON.parse(await fs.readFile(path.join(base,'native-review.json'),'utf8'))),frozen=JSON.parse(await fs.readFile(path.resolve(dir,'../../R11/mistral/frozen.json'),'utf8'));
manifest.items=manifest.items.filter(x=>x.characterId!=='mistral'&&x.characterId!=='native').concat(pool.items,frozen.items);manifest.characters=manifest.characters.map(x=>x.id==='mistral'?frozen.character:x);
const names=['top-body.png','top-arms.png','top-native-prop-1-arms.png'],after=structuredClone(manifest);async function update(v){if(Array.isArray(v)){for(const x of v)await update(x);return;}if(!v||typeof v!=='object')return;if(v.src?.includes('/mistral/src/')&&names.includes(path.basename(v.src))){const name=path.basename(v.src);v.src='/workplace/LLM-show-classic/results/R12/mistral/src/'+name;v.svg=v.src.replace('.png','.svg');v.artworkHash=await hash(path.join(src,name));}for(const x of Object.values(v))await update(x);}await update(after.items.filter(x=>x.characterId==='mistral'));
const plan=JSON.parse(await fs.readFile(path.resolve(dir,'../formal-sampling.json'),'utf8')),cal=JSON.parse(await fs.readFile(path.resolve(dir,'../native-calibration/browser-evidence.json'),'utf8')).evidence,actual={};
const disk=s=>path.join('D:/LLM-show',s.replace(/^\//,''));async function render(name,layers){const view=layers.filter(x=>!['background','aura','back','effect'].includes(x.slot));await sharp({create:{width:140,height:226,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(view.map(x=>({input:disk(x.src)}))).png().toFile(path.join(ev,name+'-1x.png'));await sharp(path.join(ev,name+'-1x.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-4x.png'));}
for(const[variant,current]of [['before',manifest],['after',after]]){
 for(const c of plan.mixCases){const selection={...cal.cases[c.fixtureIndex].nativeSelection};for(const slot of c.aiSlots)selection[slot]=frozen.character.preset[slot];const layers=resolveIterationLayers(current,selection);actual[c.id+'-'+variant]={selection,layers};await render(c.id+'-'+variant,layers);if(['M2','M3'].includes(c.id))await render(c.id+'-no-prop-'+variant,resolveIterationLayers(current,selection,{excludeSlots:['prop']}));}
 const layers=resolveIterationLayers(current,frozen.character.preset);actual['F1-'+variant]={selection:frozen.character.preset,layers};await render('F1-'+variant,layers);
 await render('F1-native-face-11-'+variant,resolveIterationLayers(current,{...frozen.character.preset,face:'native-face-11'}));
 const flowerSelection={...frozen.character.preset,prop:'native-prop-1'};const flower=resolveIterationLayers(current,flowerSelection);actual['flower-'+variant]={selection:flowerSelection,layers:flower};await render('flower-'+variant,flower);await render('flower-hidden-'+variant,resolveIterationLayers(current,flowerSelection,{excludeSlots:['prop']}));
}
await fs.writeFile(path.join(dir,'actual-layers.json'),JSON.stringify(actual,null,2));
const audit={canvas:[140,226],changes,resolverSha256:await hash(path.resolve(dir,'../../../../frontend/classic/src/classic-iteration-layers.mjs')),references:[],outputs:{},preserved:{}};
for(const n of ['top-12','top-18','bottom-11'])audit.references.push({id:'native-'+n,sha256:await hash(path.join(base,'native-review',n+'.png'))});
for(const n of await fs.readdir(src))audit.outputs[n]=await hash(path.join(src,n));
for(const n of ['bottom','hair-back','hair-front','headwear','body-no-head','legs','face','prop','top-native-prop-1-skin','top-native-prop-1-fingers'])audit.preserved[n+'.png']=await hash(path.join(old,n+'.png'));
await fs.writeFile(path.join(dir,'author-manifest.json'),JSON.stringify(audit,null,2));console.log(changes);
