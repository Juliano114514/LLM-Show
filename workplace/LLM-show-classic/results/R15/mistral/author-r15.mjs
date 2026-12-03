import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolveIterationLayers} from '../../../../frontend/classic/src/classic-iteration-layers.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=path.join(dir,'src'),ev=path.join(dir,'evidence');
const old=path.resolve(dir,'../../R14/mistral/src'),base=path.resolve(dir,'../../R10/_review-base/assets-classic');
const require=createRequire(new URL('../../../tools/.deps/package.json',import.meta.url));const sharp=require('sharp');
await fs.mkdir(src,{recursive:true});await fs.mkdir(ev,{recursive:true});
const doc=(s,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" shape-rendering="crispEdges"><title>${t}</title>${s}</svg>`;
const inner=s=>s.replace(/^.*?<title>.*?<\/title>/s,'').replace(/<\/svg>\s*$/,'');const P=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const left=[
 // Broad inside plane is fitted around shoulder/elbow, not a new line on a
 // flat white sleeve. Its outer reflection is a separate, longer plane.
 P('#d6b8af','M48 103H50V105H48V107H46V109H44V112H43V114H45V116H47V118H50V120H53V122H51V123H48V121H45V119H42V116H40V113H40V110H43V107H46V105H48Z'),
 P('#e8d0bf','M47 104H49V105H47V108H45V110H43V112H42V114H44V116H47V117H49V119H51V121H50V122H48V120H45V118H42V116H41V113H42V110H44V108H46V106H47Z'),
 P('#fff0d8','M46 106H47V108H45V110H43V113H43V115H45V117H48V119H49V121H47V120H44V118H42V116H41V113H42V110H44V108H46Z'),
 P('#b38e93','M43 108H45V110H44V112H45V113H47V114H46V115H44V114H42V112H42V110H43ZM48 119H50V120H52V121H51V122H49V121H48Z'),
 P('#edd8c4','M44 108H45V109H44V111H43V112H44V114H43V113H42V111H43V109H44ZM46 116H47V117H49V118H48V119H46Z'),
 // Cuff lining wraps underneath the forearm; it stops before the glove root.
 P('#c2a0a0','M49 122H51V123H53V124H52V125H50V124H49Z'),
 P('#f4e4d0','M48 122H49V123H51V124H50V125H48Z'),
].join('');
const right=[
 P('#d6b9b0','M85 102H87V104H89V107H90V110H92V112H95V113H98V112H100V113H99V116H96V118H92V117H89V114H87V111H86V107H85Z'),
 P('#e7cfbe','M85 103H86V105H88V108H89V111H91V113H94V115H97V114H99V115H97V117H94V117H91V115H89V113H87V109H86V106H85Z'),
 P('#fff1da','M85 104H86V107H88V110H89V112H91V114H94V115H96V114H97V115H96V116H93V116H90V114H88V112H86V108H85Z'),
 P('#b58e95','M88 108H90V110H91V112H93V113H92V114H90V113H88V111ZM97 112H99V113H100V114H99V115H97Z'),
 P('#ecd6c2','M89 108H90V110H91V112H90V113H89V111H88V110H89ZM93 114H95V115H97V114H98V115H96V116H94Z'),
].join('');
const chest=[
 // Shadow and reflection follow the gathered collar into the fitted breast
 // and waist planes. The bow, gold lacing and red side pieces remain separate.
 P('#dcc1b5','M60 96H63V98H64V100H66V102H69V104H71V106H68V107H64V106H61V104H60V101H59V98H60Z'),
 P('#ecd6c2','M61 97H63V99H65V102H68V104H70V105H67V106H64V104H62V102H61Z'),
 P('#fff1d9','M62 98H63V100H65V102H67V104H69V105H66V105H64V103H62V101Z'),
 P('#bb969b','M63 97H64V99H65V101H66V103H65V104H64V102H63ZM65 105H68V106H70V107H67V108H64V107H63V106H65Z'),
 P('#d2afa9','M73 98H75V100H77V102H79V104H78V106H75V107H73V105H72V102H73Z'),
 P('#e8cebc','M74 99H75V101H77V103H78V104H76V106H74V105H73V102H74Z'),
 P('#fff1d9','M74 99H75V102H76V104H75V105H74V103Z'),
 P('#b89399','M77 101H78V103H79V104H78V105H76V106H75V105H77Z'),
 // Center-front taper is a continuous fabric face, with one short pressure fold.
 P('#ddc3b4','M67 112H69V116H68V120H68V124H67V126H65V125H66V122H66V118H67Z'),
 P('#f8ead2','M68 113H69V116H68V120H69V123H68V125H67V123H67V119H68Z'),
 P('#c2a09d','M67 119H68V122H67V124H66V123H67Z'),
].join('');
const skirt=[
 // Central unworked cloth becomes a longer, gently widening turned plane.
 P('#dfc5b6','M69 137H70V146H71V155H72V165H74V175H75V184H73V188H70V187H71V183H71V176H70V168H69V159H68V150H68V141H69Z'),
 P('#ccb0a6','M69 148H70V154H71V159H70V160H69V156H68V151H69ZM71 169H72V175H73V181H72V184H71V183H72V179H71Z'),
 P('#f4e3cc','M70 139H71V146H72V154H73V163H74V171H76V180H75V185H74V186H73V183H74V179H73V173H72V165H71V157H70V148Z'),
 P('#fff3db','M71 155H72V161H73V166H72V168H71V164H70V159H71ZM74 177H75V182H74V185H73V183H74Z'),
 // Shorter fold beside the right panel shares its pull, not its exact length.
 P('#d8bcb1','M92 151H94V155H96V159H98V164H100V169H101V173H99V175H98V172H97V168H95V164H94V160H92V156Z'),
 P('#eddbc4','M93 152H94V155H96V159H98V163H99V167H100V170H99V172H98V169H97V165H95V161H94V157H93Z'),
 P('#fff3da','M94 155H95V158H97V161H98V165H99V168H98V167H96V163H95V160H94Z'),
 // Tapered turn on the old diagonal seam; only white cloth, not gold trim.
 P('#bd9c97','M51 174H52V178H50V181H49V184H47V186H46V185H48V182H49V179H51Z'),
 P('#efddc6','M52 174H53V177H51V180H50V183H48V185H47V184H49V181H50V178H52Z'),
].join('');
const hair=[
 // Rear sub-lock separates the remaining broad orange wedge from the
 // established foreground inner curl; it reddens and narrows toward its tip.
 P('#934430','M53 113H55V119H53V124H51V129H49V134H47V139H44V143H40V145H38V144H40V142H43V139H45V134H47V129H49V124H51V118H53Z'),
 P('#bf6237','M53 115H54V119H52V124H50V130H48V135H46V139H43V142H40V143H39V142H42V140H44V136H46V131H48V126H50V121H52Z'),
 P('#de8b45','M51 121H52V125H50V130H48V135H46V138H44V140H42V141H41V140H43V138H45V134H47V129H49V125H51Z'),
 P('#f1b565','M49 127H50V130H48V134H47V135H46V134H47V131H49ZM44 138H45V139H43V141H42V140H44Z'),
 // Neck-adjacent root turns away behind the outer shoulder lock.
 P('#91462f','M79 82H81V87H82V92H84V98H83V101H82V98H81V94H79V90H78V86H79Z'),
 P('#c4773c','M80 84H81V88H82V92H83V96H82V98H81V94H80V91H79V87H80Z'),
 P('#e8a253','M80 87H81V90H82V93H81V95H80V92H79V90H80Z'),
].join('');
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const loadRaw=async(round,name)=>sharp(path.resolve(dir,'../../'+round+'/mistral/src/'+name+'.png')).ensureAlpha().raw().toBuffer();
const b07=await loadRaw('R07','bottom'),b08=await loadRaw('R08','bottom'),b09=await loadRaw('R09','bottom'),b10=await loadRaw('R10','bottom'),b12=await loadRaw('R12','bottom'),b13=await loadRaw('R13','bottom');
const skirtProtect=new Set();for(let i=0;i<b07.length;i+=4)if(!b07.subarray(i,i+4).equals(b08.subarray(i,i+4))||!b09.subarray(i,i+4).equals(b10.subarray(i,i+4))||!b12.subarray(i,i+4).equals(b13.subarray(i,i+4)))skirtProtect.add(i/4);
const h10=await loadRaw('R10','hair-back'),h11=await loadRaw('R11','hair-back'),h13=await loadRaw('R13','hair-back'),h14=await loadRaw('R14','hair-back'),hairProtect=new Set();for(let i=0;i<h10.length;i+=4)if(!h10.subarray(i,i+4).equals(h11.subarray(i,i+4))||!h13.subarray(i,i+4).equals(h14.subarray(i,i+4)))hairProtect.add(i/4);
const changes={};
for(const[name,paint]of [['top-body',chest],['top-arms',left+right],['top-native-prop-1-arms',left],['bottom',skirt],['hair-back',hair]]){
 const raw=await sharp(path.join(old,name+'.png')).ensureAlpha().raw().toBuffer(),overlay=await sharp(Buffer.from(doc(paint,'R15 continuous original-size material planes'))).ensureAlpha().raw().toBuffer();
 const hand=(x,y)=>name.includes('arms')&&((x>=54&&x<=71&&y>=124&&y<=135)||(x>=102&&x<=116&&y>=103&&y<=122)||(name==='top-native-prop-1-arms'&&x>=73&&x<=86&&y>=144&&y<=158));
 const valid=(x,y)=>{const i=(y*140+x)*4;if(raw[i+3]!==255||hand(x,y))return false;if(name==='hair-back')return !hairProtect.has(i/4);if(name==='bottom'&&skirtProtect.has(i/4))return false;return raw[i]>175&&raw[i+1]>140&&raw[i+2]>130&&raw[i]-raw[i+1]<60&&raw[i+1]-raw[i+2]<30;};
 const runs=[];for(let y=0;y<226;y++){let x=0;while(x<140){if(!valid(x,y)){x++;continue;}const start=x++;while(x<140&&valid(x,y))x++;runs.push(`M${start} ${y}h${x-start}v1h-${x-start}Z`);}}
 const svg=doc(`${inner(await fs.readFile(path.join(old,name+'.svg'),'utf8'))}<defs><clipPath id="r15-material-and-protected-contact"><path d="${runs.join('')}"/></clipPath></defs><g clip-path="url(#r15-material-and-protected-contact)">${paint}</g>`,'Mistral R15 '+name);
 await fs.writeFile(path.join(src,name+'.svg'),svg);await fs.writeFile(path.join(src,name+'-design.svg'),svg);const result=Buffer.from(raw);let count=0;for(let y=0;y<226;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;if(overlay[i+3]&&valid(x,y))overlay.copy(result,i,i,i+4);if(!raw.subarray(i,i+4).equals(result.subarray(i,i+4)))count++;}await sharp(result,{raw:{width:140,height:226,channels:4}}).png().toFile(path.join(src,name+'.png'));changes[name]=count;
 for(const variant of ['before','after'])await sharp(path.join(variant==='before'?old:src,name+'.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-'+variant+'-4x.png'));
}
const rebase=v=>typeof v==='string'?v.startsWith('/assets-classic/')?'/workplace/LLM-show-classic/results/R10/_review-base'+v:v:Array.isArray(v)?v.map(rebase):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,rebase(x)])):v;
const manifest=rebase(JSON.parse(await fs.readFile(path.join(base,'manifest.json'),'utf8'))),pool=rebase(JSON.parse(await fs.readFile(path.join(base,'native-review.json'),'utf8'))),frozen=JSON.parse(await fs.readFile(path.resolve(dir,'../../R14/mistral/frozen.json'),'utf8'));
manifest.items=manifest.items.filter(x=>x.characterId!=='mistral'&&x.characterId!=='native').concat(pool.items,frozen.items);manifest.characters=manifest.characters.map(x=>x.id==='mistral'?frozen.character:x);
const after=structuredClone(manifest);async function update(v){if(Array.isArray(v)){for(const x of v)await update(x);return;}if(!v||typeof v!=='object')return;if(v.src?.includes('/mistral/src/')&&Object.keys(changes).map(x=>x+'.png').includes(path.basename(v.src))){const name=path.basename(v.src);v.src='/workplace/LLM-show-classic/results/R15/mistral/src/'+name;v.svg=v.src.replace('.png','.svg');v.artworkHash=await hash(path.join(src,name));}for(const x of Object.values(v))await update(x);}await update(after.items.filter(x=>x.characterId==='mistral'));
const plan=JSON.parse(await fs.readFile(path.resolve(dir,'../formal-sampling.json'),'utf8')),cal=JSON.parse(await fs.readFile(path.resolve(dir,'../native-calibration/browser-evidence.json'),'utf8')).evidence,actual={};
const disk=s=>path.join('D:/LLM-show',s.replace(/^\//,''));async function render(name,layers){const view=layers.filter(x=>!['background','aura','back','effect'].includes(x.slot));await sharp({create:{width:140,height:226,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(view.map(x=>({input:disk(x.src)}))).png().toFile(path.join(ev,name+'-1x.png'));await sharp(path.join(ev,name+'-1x.png')).resize(560,904,{kernel:'nearest'}).png().toFile(path.join(ev,name+'-4x.png'));}
for(const[variant,current]of [['before',manifest],['after',after]]){
 for(const c of plan.mixCases){const nativeSelection=cal.cases[c.fixtureIndex].nativeSelection,selection={...nativeSelection};for(const slot of c.aiSlots)selection[slot]=frozen.character.preset[slot];const layers=resolveIterationLayers(current,selection);actual[c.id+'-'+variant]={selection,layers};await render(c.id+'-'+variant,layers);
 if(['M1','M2'].includes(c.id)){const n=resolveIterationLayers(current,nativeSelection,{excludeSlots:['legs']}),m=resolveIterationLayers(current,selection,{excludeSlots:['legs']});actual[c.id+'-native-no-legs-'+variant]={selection:nativeSelection,layers:n};actual[c.id+'-no-legs-'+variant]={selection,layers:m};await render(c.id+'-native-no-legs-'+variant,n);await render(c.id+'-no-legs-'+variant,m);}
 if(c.id==='M3')await render('M3-no-prop-'+variant,resolveIterationLayers(current,selection,{excludeSlots:['prop']}));}
 const full=resolveIterationLayers(current,frozen.character.preset);actual['F1-'+variant]={selection:frozen.character.preset,layers:full};actual['R14-F1-regression-'+variant]={fromRound:'R14',selection:frozen.character.preset,layers:full};await render('F1-'+variant,full);await render('R14-F1-regression-'+variant,full);
 await render('F1-native-face-17-'+variant,resolveIterationLayers(current,{...frozen.character.preset,face:'native-face-17'}));
 const flowerSelection={...frozen.character.preset,prop:'native-prop-1'};await render('flower-'+variant,resolveIterationLayers(current,flowerSelection));
}
await fs.writeFile(path.join(dir,'actual-layers.json'),JSON.stringify(actual,null,2));const audit={canvas:[140,226],changes,protectedOldSkirtPixels:skirtProtect.size,protectedR11R14HairPixels:hairProtect.size,references:[],outputs:{},preserved:{}};
for(const n of ['top-12','top-18','bottom-11','hair-3','hair-6'])audit.references.push({id:'native-'+n,sha256:await hash(path.join(base,'native-review',n+'.png'))});for(const n of await fs.readdir(src))audit.outputs[n]=await hash(path.join(src,n));
for(const n of ['headwear','hair-front','body','body-no-head','legs','face','prop','top-native-prop-1-skin','top-native-prop-1-fingers'])audit.preserved[n+'.png']=await hash(path.join(old,n+'.png'));
await fs.writeFile(path.join(dir,'author-manifest.json'),JSON.stringify(audit,null,2));console.log(changes);
