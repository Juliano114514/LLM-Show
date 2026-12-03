import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=path.join(dir,'src'),ev=path.join(dir,'evidence');
const old=path.resolve(dir,'../../R13/mistral/src'),base=path.resolve(dir,'../../R10/_review-base/assets-classic');
const require=createRequire(new URL('../../../tools/.deps/package.json',import.meta.url));const sharp=require('sharp');
await fs.mkdir(src,{recursive:true});await fs.mkdir(ev,{recursive:true});
const doc=(s,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${t}</title>${s}</svg>`;
const inner=s=>s.replace(/^.*?<title>.*?<\/title>/s,'').replace(/<\/svg>\s*$/,'');const P=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const feather=[
 P('#8b707a','M35 17H41V18H46V19H49V20H51V22H54V24H56V26H58V28H57V29H55V28H53V26H50V25H47V24H43V23H39V24H35V26H32V29H31V33H32V36H30V37H28V35H26V32H25V28H25V25H26V22H28V20H31V18H35Z'),
 P('#e9cfc1','M35 18H41V19H46V20H49V21H50V23H53V25H55V27H56V28H55V27H52V25H48V24H44V23H40V23H36V25H33V27H31V30H30V34H31V35H29V34H27V31H26V27H27V24H28V22H31V20H35Z'),
 P('#fff1df','M35 19H41V20H45V21H48V22H49V24H51V25H50V24H47V23H43V22H39V23H35V25H32V28H30V31H29V34H28V32H27V28H28V25H29V23H32V21H35Z'),
 P('#fff9e9','M35 19H40V20H36V21H33V23H31V25H30V27H29V29H28V27H29V24H31V22H34V20H35Z'),
 // A short shaft and unequal barbs retain feather grain at native scale.
 P('#c7a9a5','M29 31H30V28H32V26H35V24H39V23H43V24H46V25H49V27H51V28H50V27H47V26H44V25H40V25H36V26H33V28H31V31H30V34H29Z'),
 P('#e1c1b4','M32 23H33V25H32V26H31V25H32ZM36 21H37V24H36ZM41 21H42V24H41ZM46 23H47V25H46ZM52 26H53V28H52Z'),
 // Secondary curling plume is shorter, darker beneath and has its own tip.
 P('#8c717b','M45 28H49V29H52V30H54V32H55V34H53V33H50V32H47V33H44V35H42V38H41V41H38V40H37V37H38V34H40V31H43V29H45Z'),
 P('#ead3c8','M45 29H49V30H51V31H53V33H52V32H49V32H46V34H43V36H41V39H39V40H38V37H39V34H41V32H44V30H45Z'),
 P('#fff3e1','M45 30H49V31H50V32H47V33H44V35H42V37H40V39H39V37H40V34H42V32H45Z'),
 P('#c7aaa6','M40 35H41V37H40V40H39V39H39V37H40ZM44 31H46V32H44V34H43V33H44Z'),
].join('');
const brim=[];const bottomY=x=>x<35?55:x<37?57:x<45?59:x<54?60:x<60?61:x<66?60:x<72?59:x<75?58:x<78?57:56;
for(let x=34;x<=80;x++){const y=bottomY(x);brim.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#743440"/>`);brim.push(`<rect x="${x}" y="${y-1}" width="1" height="1" fill="${x>=45&&x<=51||x>=67&&x<=72?'#dfb476':'#b88659'}"/>`);}
const hatRaw=await sharp(path.join(old,'headwear.png')).ensureAlpha().raw().toBuffer();
const featherOver=await sharp(Buffer.from(doc(feather,'native-scale feather'))).ensureAlpha().raw().toBuffer(),brimOver=await sharp(Buffer.from(doc(brim.join(''),'native brim short steps'))).ensureAlpha().raw().toBuffer();
const featherZone=(x,y)=>x>=22&&x<=59&&y>=15&&y<=41&&(y<=34||x<=47);
const featherPixel=i=>hatRaw[i+3]>0&&(hatRaw[i+3]<=8||(hatRaw[i+1]>65&&hatRaw[i]-hatRaw[i+1]<75&&hatRaw[i+1]-hatRaw[i+2]<28));
const hatResult=Buffer.from(hatRaw),hatClear=[],featherAllow=[];
for(let y=0;y<226;y++)for(let x=0;x<140;x++){
 const i=(y*140+x)*4,zone=featherZone(x,y),isFeather=zone&&featherPixel(i),allow=zone&&(!hatRaw[i+3]||isFeather);
 if(allow)featherAllow.push(P('#fff',`M${x} ${y}h1v1h-1Z`));
 if(isFeather){hatResult.fill(0,i,i+4);hatClear.push(`M${x} ${y}h1v1h-1Z`);}
 if(allow&&featherOver[i+3])featherOver.copy(hatResult,i,i,i+4);
 if(x>=34&&x<=80&&y>bottomY(x)&&y<=63){hatResult.fill(0,i,i+4);hatClear.push(`M${x} ${y}h1v1h-1Z`);}
 if(brimOver[i+3])brimOver.copy(hatResult,i,i,i+4);
}
const hatSvg=doc(`<defs><mask id="r14-old-feather-brim-cut"><rect width="140" height="226" fill="white"/><path fill="black" d="${hatClear.join('')}"/></mask><clipPath id="r14-feather-allowed">${featherAllow.join('')}</clipPath></defs><g mask="url(#r14-old-feather-brim-cut)">${inner(await fs.readFile(path.join(old,'headwear.svg'),'utf8'))}</g><g clip-path="url(#r14-feather-allowed)">${feather}</g>${brim.join('')}`,'Mistral R14 feather and brim');
await fs.writeFile(path.join(src,'headwear.svg'),hatSvg);await fs.writeFile(path.join(src,'headwear-design.svg'),hatSvg);await sharp(hatResult,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,'headwear.png'));
const hairPaint=[
 P('#9e4c33','M23 124H25V127H23V130H22V134H23V137H25V139H27V140H25V141H23V139H21V136H20V132H21V128H23Z'),
 P('#cb743b','M23 126H24V128H22V132H22V135H23V138H25V139H24V140H22V138H21V134H21V130H22V128H23Z'),
 P('#e89d4e','M22 130H23V133H22V135H23V137H22V138H21V135H21V133H22Z'),
 P('#f5bd72','M22 131H23V133H22ZM23 137H24V138H23Z'),
 P('#98422f','M96 122H98V125H97V128H97V131H99V133H102V133H105V131H107V128H109V129H108V132H106V134H103V136H99V135H96V133H95V130H95V126H96Z'),
 P('#ce773d','M97 124H98V126H97V129H98V131H100V133H103V132H106V130H107V132H105V134H102V135H99V133H97V131H96V128H97Z'),
 P('#efac5b','M97 127H98V129H99V131H101V132H103V133H100V133H98V131H97ZM104 131H106V130H107V131H105V133H104Z'),
].join('');
const hairRaw=await sharp(path.join(old,'hair-back.png')).ensureAlpha().raw().toBuffer(),hairOver=await sharp(Buffer.from(doc(hairPaint,'R14 directional curl fibers'))).ensureAlpha().raw().toBuffer();
const h10=await sharp(path.resolve(dir,'../../R10/mistral/src/hair-back.png')).ensureAlpha().raw().toBuffer(),h11=await sharp(path.resolve(dir,'../../R11/mistral/src/hair-back.png')).ensureAlpha().raw().toBuffer();
const protect=new Set();for(let i=0;i<hairRaw.length;i+=4)if(!h10.subarray(i,i+4).equals(h11.subarray(i,i+4)))protect.add(i/4);
const edgeProfile=new Map([[108,17],[109,15],[110,14],[111,14],[112,13],[113,13],[114,13],[115,13],[116,13],[117,13],[118,14],[130,12],[131,12],[132,12],[133,12],[134,13],[135,13],[136,14],[137,15],[138,18],[139,19],[140,19],[141,19],[142,19],[143,20]]);
const hairResult=Buffer.from(hairRaw),hairClear=[],hairMask=[],edgePaint=[];
for(let y=0;y<226;y++)for(let x=0;x<140;x++){
 const i=(y*140+x)*4;
 if(hairRaw[i+3]===255&&!protect.has(i/4)){hairMask.push(`M${x} ${y}h1v1h-1Z`);if(hairOver[i+3])hairOver.copy(hairResult,i,i,i+4);}
 const edge=edgeProfile.get(y);if(edge!==undefined&&x>=9&&x<edge&&!protect.has(i/4)){hairResult.fill(0,i,i+4);hairClear.push(`M${x} ${y}h1v1h-1Z`);}
 if(edge!==undefined&&x===edge&&!protect.has(i/4)){const c=y<120?'#984d34':'#974434';hairResult[i]=parseInt(c.slice(1,3),16);hairResult[i+1]=parseInt(c.slice(3,5),16);hairResult[i+2]=parseInt(c.slice(5,7),16);hairResult[i+3]=255;edgePaint.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`);}
}
const hairSvg=doc(`<defs><mask id="r14-old-hair-fringe-cut"><rect width="140" height="226" fill="white"/><path fill="black" d="${hairClear.join('')}"/></mask><clipPath id="r14-opaque-unprotected-hair"><path d="${hairMask.join('')}"/></clipPath></defs><g mask="url(#r14-old-hair-fringe-cut)">${inner(await fs.readFile(path.join(old,'hair-back.svg'),'utf8'))}</g><g clip-path="url(#r14-opaque-unprotected-hair)">${hairPaint}</g>${edgePaint.join('')}`,'Mistral R14 outer curl steps and fibers');
await fs.writeFile(path.join(src,'hair-back.svg'),hairSvg);await fs.writeFile(path.join(src,'hair-back-design.svg'),hairSvg);await sharp(hairResult,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,'hair-back.png'));
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');const rebase=v=>typeof v==='string'?v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;
const manifest=rebase(JSON.parse(await fs.readFile(path.join(base,'manifest.json'),'utf8'))),pool=rebase(JSON.parse(await fs.readFile(path.join(base,'native-review.json'),'utf8'))),frozen=JSON.parse(await fs.readFile(path.resolve(dir,'../../R13/mistral/frozen.json'),'utf8'));
manifest.items=manifest.items.filter(x=>x.characterId!=='mistral'&&x.characterId!=='native').concat(pool.items,frozen.items);manifest.characters=manifest.characters.map(x=>x.id==='mistral'?frozen.character:x);
const after=structuredClone(manifest);async function update(v){if(Array.isArray(v)){for(const x of v)await update(x);return;}if(!v||typeof v!=='object')return;if(v.src?.includes('/mistral/src/')&&['headwear.png','hair-back.png'].includes(path.basename(v.src))){const name=path.basename(v.src);v.src='/workplace/LLM-show-classic/results/R14/mistral/src/'+name;v.svg=v.src.replace('.png','.svg');v.artworkHash=await hash(path.join(src,name));}for(const x of Object.values(v))await update(x);}await update(after.items.filter(x=>x.characterId==='mistral'));
const plan=JSON.parse(await fs.readFile(path.resolve(dir,'../formal-sampling.json'),'utf8')),cal=JSON.parse(await fs.readFile(path.resolve(dir,'../native-calibration/browser-evidence.json'),'utf8')).evidence,actual={};
const disk=s=>path.join('D:/LLM-show',s.replace(/^\//,''));async function render(name,layers){const view=layers.filter(x=>!['background','aura','back','effect'].includes(x.slot));await sharp({create:{width:140,height:226,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(view.map(x=>({input:disk(x.src)}))).png().toFile(path.join(ev,name+'-1x.png'));await sharp(path.join(ev,name+'-1x.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-4x.png'));}
for(const[variant,current]of [['before',manifest],['after',after]]){
 for(const c of plan.mixCases){const selection={...cal.cases[c.fixtureIndex].nativeSelection};for(const slot of c.aiSlots)selection[slot]=frozen.character.preset[slot];const layers=resolveIterationLayers(current,selection);actual[c.id+'-'+variant]={selection,layers};await render(c.id+'-'+variant,layers);if(c.id==='M2')await render('M2-no-prop-'+variant,resolveIterationLayers(current,selection,{excludeSlots:['prop']}));}
 const layers=resolveIterationLayers(current,frozen.character.preset);actual['F1-'+variant]={selection:frozen.character.preset,layers};await render('F1-'+variant,layers);await render('F1-native-face-9-'+variant,resolveIterationLayers(current,{...frozen.character.preset,face:'native-face-9'}));
 const flowerSelection={...frozen.character.preset,prop:'native-prop-1'};await render('flower-'+variant,resolveIterationLayers(current,flowerSelection));
 for(const name of ['headwear','hair-back'])await sharp(path.join(variant==='before'?old:src,name+'.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-'+variant+'-4x.png'));
}
await fs.writeFile(path.join(dir,'actual-layers.json'),JSON.stringify(actual,null,2));const changes={};for(const[name,result,original]of [['headwear',hatResult,hatRaw],['hair-back',hairResult,hairRaw]]){let n=0;for(let i=0;i<result.length;i+=4)if(!result.subarray(i,i+4).equals(original.subarray(i,i+4)))n++;changes[name]=n;}
const audit={canvas:[140,226],changes,protectedR11HairPixels:protect.size,hatBrimProfile:[...Array(47)].map((_,i)=>[i+34,bottomY(i+34)]),hairOuterProfile:[...edgeProfile],references:[],outputs:{},preserved:{}};
for(const n of ['hair-3','hair-6','hair-11'])audit.references.push({id:'native-'+n,sha256:await hash(path.join(base,'native-review',n+'.png'))});for(const n of await fs.readdir(src))audit.outputs[n]=await hash(path.join(src,n));
for(const n of ['bottom','top-body','top-arms','hair-front','body-no-head','legs','face','prop','top-native-prop-1-skin','top-native-prop-1-arms','top-native-prop-1-fingers'])audit.preserved[n+'.png']=await hash(path.join(old,n+'.png'));
await fs.writeFile(path.join(dir,'author-manifest.json'),JSON.stringify(audit,null,2));console.log(changes);
