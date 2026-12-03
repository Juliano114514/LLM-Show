// Keep native 1012245-469 iris, sclera and highlights. Replace only the four
// upper/lower lash colour planes. Same-edition JPG: outer lashes dominate;
// inner and lower lashes taper rather than forming an even radial fringe.
const upper='M.91 2.91C1.44 1.77 2.28 1.4 3.3 1.43C4.56 1.46 5.67 2.3 6.68 3.92L6.24 3.61C5.43 2.47 4.45 1.78 3.33 1.76C2.3 1.69 1.56 2.18 1.12 3.16ZM1.93 1.86C1.1 1.69 .68 1.11 .64 .74C1.16 1.27 1.67 1.48 2.34 1.51ZM2.79 1.56C2.12 1.2 1.82 .71 1.81 .39C2.18 .96 2.57 1.23 3.26 1.45ZM4.44 1.65Q4.61 1.19 4.63 .99L4.88 1.81Z';
const lower='M1.4 4.25Q2.06 4.94 3.54 5.14Q4.59 5.33 5.78 4.71C5.4 5.17 4.86 5.4 4.2 5.47L4.02 5.8L3.87 5.42L3.39 5.36L3.12 5.69L3.03 5.31L2.48 5.16L2.11 5.49L2.19 5.04L1.75 4.79L1.36 4.94L1.6 4.56Z';
function mirrored(d){let axis=0;return d.match(/[A-Za-z]|-?(?:\d*\.)?\d+/g).map(v=>{if(/[A-Za-z]/.test(v)){axis=0;return v;}const n=axis++%2===0?18.6-Number(v):Number(v);return Number(n.toFixed(4));}).join(' ');}
export function refineDeepseekLashes(features){
 for(const [id,d,right] of [[7,upper,false],[8,lower,false],[17,upper,true],[18,lower,true]]){
  const re=new RegExp('<path\\b[^>]*fill="url\\(#[^)]*-gradient'+id+'\\)"[^>]*/>','g');let count=0;
  features=features.replace(re,m=>{count++;const fill=m.match(/fill="([^"]+)"/)[1];return `<path data-r12-lash-plane="${id}" d="${right?mirrored(d):d}" fill="${fill}"/>`;});
  if(count!==1)throw new Error('Expected one original DeepSeek lash plane '+id+', found '+count);
 }
 return features;
}
