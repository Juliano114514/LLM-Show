const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sharp=require('D:/LLM-show/workplace/LLM-show-classic/tools/.deps/node_modules/sharp');
const ROOT=path.resolve(__dirname,'..'),BASE=path.resolve(ROOT,'../../../runtime/review-rounds/round-82/assets/ai/mistral/v-7bdf9b1c1bdf6769'),OUT=path.resolve(ROOT,'../../../../results/R23/mistral');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFileSync(f,'utf8');
const contracts=JSON.parse(read(path.resolve(ROOT,'../../pose-contracts/contracts.json'))),manifest=JSON.parse(read(path.join(ROOT,'compatibility/manifest.json')));
// Translate the existing native material values to the adopted standard glove's
// ivory high, warm-grey return and restrained seam family. All geometry remains.
const palette={
 '#2b1a1a':'#786668','#332120':'#826e70','#643e3e':'#998080','#835252':'#a78a87','#a26f6f':'#b89b96',
 '#efb087':'#d9c0b7','#f0d8cb':'#eee2da','#f3bfb5':'#e5d3cd','#f3d5be':'#eee0d6','#f5e3d5':'#f7eee5','#f5e7da':'#faf3e9',
 '#f7b991':'#dec8bf','#f8a48f':'#c4a6a0','#f9a886':'#c9acaa','#f9d2b9':'#eee0d8','#faad8d':'#cfb4ad','#fba784':'#b79a94',
 '#fbad8c':'#d4bab1','#fbb99d':'#e0cbc3','#fc8963':'#a88a86','#fc9774':'#b89a94','#fcb394':'#dbc3ba','#fcc5ad':'#e9dcd3',
 '#fccab6':'#eee0d9','#fccdb7':'#f0e3db','#fd9e66':'#ae8d87','#fdc19b':'#e6d5ca','#fdcab5':'#eee1da','#fdceae':'#eee1de',
 '#fdceba':'#f1e5dd','#fdd2b9':'#f3e7df','#fdd6c6':'#f5eae2','#fdd7bd':'#f5e9e2','#fdd7c0':'#f5eae2','#fdd7c4':'#f5ebe4',
 '#fdd8bb':'#f5e9df','#fed8c2':'#f5ebe3','#fedcbc':'#f7eee5','#fedec1':'#f8efe6','#fedfc6':'#faf2e8','#fee7da':'#fff8ef',
 '#ff966b':'#ae8d87','#ffbda2':'#dfc9c1','#ffdfbf':'#f9f0e6','#ffe1c4':'#faf2e8','#ffe6cc':'#fff8ef','#ffead5':'#fff9ef',
 '#ffecd9':'#fffaf0','#fff2e6':'#fffdf5',
};
const strip=s=>s.replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const geometry=s=>[...s.matchAll(/\b(?:d|transform|points|viewBox)="[^"]*"/g)].map(m=>m[0]);
function seams(pose,alpha){return ['screenLeft','screenRight'].map(side=>{
 const a=contracts.poses[pose].anchors.upper[side],w=a.anatomicalWrist.point,p=a.palmDirectionPoint.point;
 const length=Math.hypot(p[0]-w[0],p[1]-w[1]),dx=(p[0]-w[0])/length,dy=(p[1]-w[1])/length,cx=w[0]-dx*1.15,cy=w[1]-dy*1.15;
 // Anatomical landmarks establish seam direction; the actual native alpha
 // establishes the inset cross-section so the short seam never grows a cuff.
 let run=[],longest=[];for(let n=-72;n<=72;n++){const t=n/8,x=Math.floor((cx-dy*t)*8),y=Math.floor((cy+dx*t)*8),a=alpha[(y*1120+x)*4+3];if(a===255){run.push(t);if(run.length>longest.length)longest=[...run];}else run=[];}
 if(longest.length<8)throw Error('No opaque native wrist cross-section '+pose+'/'+side);
 const mid=(longest[0]+longest.at(-1))/2,half=Math.min(1.35,(longest.at(-1)-longest[0])*.25),x1=cx-dy*(mid-half),y1=cy+dx*(mid-half),x2=cx-dy*(mid+half),y2=cy+dx*(mid+half),mx=cx-dy*mid,my=cy+dx*mid;
 const f=n=>Number(n.toFixed(4));return `<path d="M${f(x1)} ${f(y1)}Q${f(mx+dx*.15)} ${f(my+dy*.15)} ${f(x2)} ${f(y2)}" fill="none" stroke="#a88a86" stroke-width=".16" stroke-linecap="round"/>`;
}).join('');}
fs.mkdirSync(OUT,{recursive:true});const changes=[];
(async()=>{
for(const pose of Object.keys(manifest.poses)){
 const rel=`compatibility/${pose}/parts/hands.svg`,before=read(path.join(BASE,rel));
 const alpha=await sharp(Buffer.from(before),{density:576}).raw().toBuffer();
 const material=before.replace(/\b(fill|stroke|stop-color)="(#[a-fA-F0-9]{6})"/g,(s,k,c)=>{if(!palette[c.toLowerCase()])throw Error('Unreviewed native hand pigment '+c);return `${k}="${palette[c.toLowerCase()]}"`;});
 if(JSON.stringify(geometry(material))!==JSON.stringify(geometry(before)))throw Error('Native geometry moved '+pose);
 const id=`r23-${pose}-native-glove-paint`,mask=`r23-${pose}-glove-only`;
 const after=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ffdec="https://www.free-decompiler.com/flash" width="140" height="226" viewBox="0 0 140 226"><g id="${id}" data-component="r23-compatible-white-gloves">${strip(material)}</g><defs><mask id="${mask}" x="0" y="0" width="140" height="226" maskUnits="userSpaceOnUse" mask-type="alpha" style="mask-type:alpha"><use href="#${id}"/></mask></defs><g data-component="r23-short-wrist-seams" mask="url(#${mask})">${seams(pose,alpha)}</g></svg>`;
 fs.writeFileSync(path.join(ROOT,rel),after);
 manifest.poses[pose].hashes['layers.hands']=sha(after);
 manifest.poses[pose].provenance=manifest.poses[pose].provenance.filter(p=>!p.method?.startsWith('R23 '));
 manifest.poses[pose].provenance.push({part:'hands',method:'R23 white glove material and short inset wrist seam travel with compatible hands. Exact round-82 native path data, transforms, clip and wrist geometry retained; anatomical bare hands unchanged.'});
 changes.push({pose,path:rel,before:sha(before),after:sha(after),nativeGeometryUnchanged:true});
}
manifest.authorSurfaceRevision='R23 compatible white gloves with exact native palm registration';manifest.retainedInputHash='7bdf9b1c1bdf6769595c2f4f476881750c549709840ef290c843e53e7b3575cd';manifest.authorPatchSha256=sha(fs.readFileSync(__filename));
fs.writeFileSync(path.join(ROOT,'compatibility/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(OUT,'change-manifest.json'),JSON.stringify({base:'round-82 adopted v-7bdf9b1c1bdf6769',standardCharacterSha256:sha(fs.readFileSync(path.join(ROOT,'character.svg'))),changes},null,2)+'\n');
console.log(JSON.stringify({compatibleHands:changes.length,standardOutfit:'unchanged',anatomy:'unchanged'}));
})();
