import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { sharp } from './pixel-svg.mjs';

// Prepare-only source-specific masks; never changes the frozen runtime pool.
// Original visible RGBA pixels are assigned complementarily without repainting.
// Concealed patches are a separate native-pixel assembly: documented nearest-
// neighbour coordinate mappings may repeat donor pixels along each trajectory.
// No new colours or interpolated colour values are introduced by those copies.
const W = 140, H = 226;
const sha = value => createHash('sha256').update(value).digest('hex');
const COMMON_SKIN = ['e09248','fdc68f','fbdabb','fee8cf','fffaf3','fde7cf','df9045','fdc58e','df9146','fdc996','ffc597'];
const SPECS = [
  { name: 'default', type: 'skirt', hem: [142,144], skinBoxes: [[55,145,84,166]], expectedRawHash: '54adcda94bf63202862e0c34f0efb000a8a1b1e29bc2ac82abcd235b85a967f9', reason: '灰裙弧形侧缘在143、144行已露肤；只保留真实灰色衣摆，腰间原生肤色归入腿层。' },
  { name: '经典牛仔短裤', type: 'shorts', hem: [147,148], skinBoxes: [[53,149,85,168]], expectedRawHash: 'c7589b9f0a3605f8cf65ac271986b3e18672510a11e6ca33f988ce65935c5699', reason: '完整保留双侧牛仔卷边至148行，以下裸腿和凉鞋保留原分叉步态；橙色腰带不按肤色近似阈值删除。' },
  { name: '粉色短裙皮靴', type: 'skirt', hem: [155,161], skinBoxes: [[50,162,83,169]], expectedRawHash: '7c1ce5029e3427bb6f8ff264e6a62ae1550962103c2cafa1782c3c12bb7d1281', reason: '紫红伞形裙摆、褶皱、金色长饰链与两侧外扩轮廓全部归衣层，弯曲裸腿与交叠紫靴归腿层。' },
  { name: '黑色短裙白靴', type: 'skirt', hem: [152,153], skinBoxes: [[54,154,83,169]], expectedRawHash: 'c0c32983f152dba930d330af61a3a7fc6861ce44eebc3bf76d9d7c46421cf67f', reason: '逐像素分开153行黑色百褶下沿和初露大腿，粉色蝴蝶结及链饰仍随裙；白靴完整保留。' },
  { name: '红腰带牛仔迷你裙', type: 'skirt', hem: [138,140], skinBoxes: [[56,141,82,165]], expectedRawHash: '7b27301eadffca49f25cdc840cfc7509c7a33aeafcaade0900ba9df684c04c8c', reason: '牛仔裙白色锯齿毛边截止140行；原145切法把5行裸大腿带入裙层，本次归回腿层。红带叠压腰肤处使用原调色板精确区分。' },
  { name: '粉色百褶短裙', type: 'skirt', hem: [153,159], skinBoxes: [[59,158,80,173]], ribbon: [81,125,84,168], expectedRawHash: '8fa39f8917feda72643ce3fdab4d4ae21bffba4a82aa6b2df5e2275c9a780490', reason: '淡粉百褶裙、星纹、锯齿透边和右侧彩虹长绳归衣层，绳尾至167行仍归衣层；围绕小腿的独立星点随腿，不冒称裙布。' },
  { name: '白色低腰裤', type: 'trousers', crotch: [[45,143],[53,144],[61,145],[67,144],[70,142],[75,144],[84,144]], expectedRawHash: 'cb5b42f94690075172d82b0732b73600e31b48cf27bbd2efd7e501c9c9cbc38a', reason: '保留白裤整套，按本源裤裆分叉弧线派生腰胯片与裤腿；不是官方独立裤腿。闪点随其所在腰胯或裤腿区域归属。' },
  { name: '灰牛仔半裙', type: 'skirt', hem: [146,154], skinBoxes: [[55,150,84,172]], legPixelOverrides:[[58,142,'df9045'],[59,142,'fee8cf'],[60,142,'fee8cf'],[61,142,'fee8cf'],[62,142,'df9045'],[82,148,'e29a55']], expectedRawHash: '4a7d86cadab146a6c0cb7eade1c87eba5c01043e968ec2a5e8ddd06157fbc1b2', reason: '保留灰蓝参差流苏、侧缘残线和右侧白色闪光；破洞露肤58..62/142及82/148的皮肤边逐像素归腿，保留破洞灰边而非用暖色阈值删衣。' },
  { name: '黑曜长靴短裙', type: 'skirt', hem: [145,153], skinBoxes: [[52,155,83,166]], legPixelOverrides:[[59,147,'fcd7b3'],[60,147,'fac794'],[58,148,'f5be89'],[59,148,'fed9b5'],[61,148,'fac794'],[58,149,'fdce9e'],[59,149,'fce2ca'],[60,149,'fbddc1'],[58,150,'fbdcbe'],[59,150,'feecd8'],[60,150,'fee9d1'],[58,151,'fee9d1'],[59,151,'feecd8'],[60,151,'fee9d1'],[58,152,'fee9d1'],[59,152,'feead4'],[60,152,'fee9d1'],[58,153,'fee9d1'],[59,153,'feead4'],[60,153,'fee9d1']], expectedRawHash: '140cec241484483baaad3fc5d14a34c9c844f30f130fd8df2bd9a83b3388f3c5', reason: '按不对称衣摆分开裸腿及58..61/147..153的20个混合肤色边缘像素，保留两腿之间延至153行的黑色后裙衬；靴口、绑带、鞋端星光保留在腿层。' },
  { name: '红色半裙棕长靴', type: 'stocking-skirt', hem: [166,168], expectedRawHash: 'c37de6e84fedb5445d9f6b5a4260139849aa76ef7f2a941aa81ef7f64442f704', reason: '整条红裙及白花保留至168行弧形下摆，网袜肤底与深色交叉线共同归腿层，不能仅把网纹中的肤色挖走。' },
  { name: '落日蛋糕短裙', type: 'skirt', hem: [150,152], skinBoxes: [[54,153,84,170]], expectedRawHash: '87d00914f8d48d2ffe89bf8e69d3e3ffab1a358f9450471a2ddce5e054dd7d55', reason: '黄橙红三层蛋糕裙与最后一排深红波浪褶边完整保留；151、152行褶边凹口已露肤，需要颜色与空间同时分开。' },
  { name: '紧身浅蓝牛仔裤', type: 'trousers', crotch: [[56,146],[61,147],[65,146],[68,143],[71,145],[76,147],[83,146]], expectedRawHash: '946b8ba6e69145a4b475286d2dc44d3bdee36fb9ba195c440e901d8afa08baef', reason: '保留紧身交叠裤腿和蓝色高靴；按本源实际裆线派生腰胯片和裤腿，弧线不等同其他白裤或阔腿裤的分界。' },
  { name: '浅蓝牛仔半裙绑带鞋', type: 'skirt', hem: [155,160], skinBoxes: [[60,158,79,168]], expectedRawHash: '14ed2c1c75707b50eac1120194d6e7351c71fc7db1178df3563362146210244c', reason: '蓝裙白色反折边和左侧垂落破边保留至160行，浅肤色相交大腿及下方蓝色绑带整体归腿。' },
  { name: '美式复古黑色短裙', type: 'bent-knee-skirt', hem: [154,164], skinBoxes: [[61,156,80,174]], expectedRawHash: '3d5488580ef728b945dc01b9127eb08e3f30ea23496cd17db47b176495c8fe97', reason: '抬腿膝盖与黑裙后侧弧线分离；161—164行只保留膝盖右侧后裙衬，左侧灰紫鞋口和粉鞋舌从161行起归腿，避免同为黑色而串层。' },
  { name: '紫兰牛仔阔腿裤', type: 'trousers', crotch: [[53,145],[60,145],[65,143],[69,143],[73,145],[78,146],[86,146]], expectedRawHash: 'c646147822c77c6f39cbb82f0993cd06a8d09a3bb1d5187964d3fd51777ad47a', reason: '紫腰带、银链与上胯保留衣层，按本源斜向分叉裆线派生阔腿裤腿和鞋；不删除这一宽大裤型来规避混搭难度。' },
  // 2026-11-10 expansion: real trouser first frames; split on their visible
  // crotch curves. Hidden support duplicates same-source cloth, never skin.
  { name: '经典牛仔裤帆布鞋', type: 'trousers', crotch: [[52,146],[61,146],[67,143],[70,143],[77,146],[85,146]], expectedRawHash: '2c9c9c14b5f7af9fda0362a95226a4595042a493424e4d29aa66464f9ac2ecfd', reason: '沿牛仔裤裆分叉划分腰胯和裤腿，保留卷边、膝磨白和帆布鞋全部原像素；不推测裤内裸腿。' },
  { name: '卡其工装裤', type: 'trousers', crotch: [[48,147],[60,146],[67,143],[71,144],[80,147],[88,148]], expectedRawHash: '6006d0c5f63a69860a2d1bee6d953c69fff9639104fb1a50dc1db903353d5d05', reason: '工装裤髋部斜带和大口袋保留为腰胯衣片，裤裆以下原褶面与双鞋留在腿层；补片只复制同坐标已遮盖裤料。' },
  { name: '修身黑灰牛仔裤', type: 'trousers', crotch: [[53,146],[61,145],[67,142],[71,143],[78,147],[85,148]], expectedRawHash: '88259c0f8c9520de03e6b4c3ba05eb779c9c8ee09aab8d9c7ecd235a77949c6f', reason: '按黑灰牛仔裤实际斜裆区分腰胯和裤腿，橙色腰带、鞋尖不误作裸肤；全源重合成保持零差。' },
  { name: '银链宽松牛仔裤', type: 'trousers', crotch: [[49,147],[60,146],[66,142],[71,143],[80,147],[88,148]], expectedRawHash: '41a2d183946c861d81c777e929f84ceb76d1d378afff29feef684ad455995cd5', reason: '银链在腰胯附近随原衣片分配，交叉宽裤腿、帆布鞋和源图闪点原位保留；不更改交叠姿态。' },
  { name: '灰蓝运动裤', type: 'trousers', crotch: [[52,146],[61,145],[67,141],[71,143],[79,146],[87,147]], expectedRawHash: '8a1c63730cc5185c3f3cf45ecf6d014497d773cf4089a1b2b518d5a5d93367a4', reason: '依运动裤中缝分叉划分腰胯与裤腿，保留宽松布褶、口袋和运动鞋，隐藏支持只用原裤料同坐标复制。' },
];

// Concealed native-pixel assemblies. Each leg has its own trajectory, matched
// to that source's visible thigh/stocking edge. These are not nude ground truth.
// Donor boxes are inclusive; trajectory entries are [y, left, right].
const PATCHES = {
  default: [
    {donor:[57,145,68,153],trajectory:[[136,57,68],[145,57,68]]},
    {donor:[70,145,81,153],trajectory:[[136,69,81],[145,70,81]]},
  ],
  '经典牛仔短裤': [
    {donor:[55,149,67,157],trajectory:[[136,57,68],[149,56,67]]},
    {donor:[73,149,83,157],trajectory:[[136,70,81],[149,73,83]]},
  ],
  '粉色短裙皮靴': [
    {donor:[47,160,65,175],trajectory:[[136,57,69],[143,56,68],[150,54,66],[155,51,63],[159,49,61],[162,48,60]],sourceRows:[[136,168],[146,171],[148,171],[149,172],[150,172],[151,170],[153,168],[155,166],[157,164],[158,162],[159,161],[160,160],[162,162]],reason:'仅修新增补片151..159行：左腿向外弯的轨迹及其余行不变，真实多行半调从151行开始逐步过渡至原腿深影；不把159末行单独涂暗，也不重建首行常色柱。原可见深色点不改。'},
    {donor:[69,160,81,177],trajectory:[[136,69,82],[143,69,82],[149,70,81],[154,70,81],[158,69,80],[160,69,81],[162,69,80]],sourceRows:[[136,168],[146,173],[148,173],[149,172],[150,172],[151,170],[153,168],[155,166],[157,164],[158,162],[159,161],[160,160],[162,162]],reason:'仅修新增补片151..159行：真实donor行按170→168→166→164→162→161展开多级轴向明暗，保留每行原有法向轮廓/半调/亮面，逐步接原深影；右腿轨迹及其余行与原可见界面不改。'},
  ],
  '黑色短裙白靴': [
    {donor:[56,155,67,163],trajectory:[[136,57,68],[155,57,68]]},
    {donor:[72,154,81,163],trajectory:[[136,70,81],[154,72,81]]},
  ],
  '红腰带牛仔迷你裙': [
    {donor:[58,142,68,149],trajectory:[[136,58,69],[142,58,68]]},
    {donor:[69,142,80,149],trajectory:[[136,70,81],[142,69,80]]},
  ],
  '粉色百褶短裙': [
    {donor:[60,160,68,168],trajectory:[[136,57,69],[151,60,70],[160,60,68]]},
    {donor:[69,160,78,168],trajectory:[[136,70,81],[151,68,79],[160,69,78]]},
  ],
  '灰牛仔半裙': [
    {donor:[56,151,67,159],trajectory:[[136,57,68],[151,56,67]]},
    {donor:[70,151,82,159],trajectory:[[136,70,81],[151,70,82]]},
  ],
  '黑曜长靴短裙': [
    {donor:[56,155,66,163],trajectory:[[136,57,68],[150,56,67],[155,56,66]]},
    {donor:[72,155,82,163],trajectory:[[136,70,81],[155,72,82]]},
  ],
  '红色半裙棕长靴': [
    {donor:[49,169,59,176],trajectory:[[136,57,68],[153,53,63],[169,50,58]],hosiery:true},
    {donor:[79,169,88,176],trajectory:[[136,70,81],[153,75,85],[169,80,88]],hosiery:true},
  ],
  '落日蛋糕短裙': [
    {donor:[55,154,66,163],trajectory:[[136,57,68],[154,55,66]]},
    {donor:[73,154,82,163],trajectory:[[136,70,81],[154,73,82]]},
  ],
  '浅蓝牛仔半裙绑带鞋': [
    {donor:[64,160,71,166],trajectory:[[136,58,69],[151,62,72],[160,64,71]]},
    {donor:[72,160,78,166],trajectory:[[136,70,81],[151,70,80],[160,72,78]]},
  ],
  '美式复古黑色短裙': [
    {donor:[65,157,73,163],trajectory:[[136,58,69],[150,62,73],[157,65,73]]},
    {donor:[74,157,79,164],trajectory:[[136,70,81],[150,72,81],[157,74,79]]},
  ],
};

function interpolateSpan(points,y) {
  if(y<=points[0][0])return points[0].slice(1);
  for(let i=1;i<points.length;i++)if(y<=points[i][0]) {
    const [y0,l0,r0]=points[i-1], [y1,l1,r1]=points[i],t=(y-y0)/(y1-y0);
    return [Math.round(l0+(l1-l0)*t),Math.round(r0+(r1-r0)*t)];
  }
  return points.at(-1).slice(1);
}
function longestRun(xs) {
  let best=[],run=[];
  for(const x of xs){if(run.length && x!==run.at(-1)+1)run=[];run.push(x);if(run.length>best.length)best=[...run];}
  return best;
}
function donorRowAt(item,y) {
  const [,y0,,y1]=item.donor;
  if(item.hosiery)return y0+((y-y0)%4+4)%4;
  if(item.sourceRows) {
    const rows=item.sourceRows;
    if(y<=rows[0][0])return rows[0][1];
    for(let i=1;i<rows.length;i++)if(y<=rows[i][0]) {
      const [a,s0]=rows[i-1],[b,s1]=rows[i];
      return Math.round(s0+(s1-s0)*(y-a)/(b-a));
    }
    return rows.at(-1)[1];
  }
  const start=item.trajectory[0][0],end=item.trajectory.at(-1)[0];
  // Map a real strip of axial shading, not a single clamped hem-contact row.
  return Math.round(y1-(y1-y0)*(y-start)/Math.max(1,end-start));
}
function addConcealedPatches(spec,data,bottom,legs,skin) {
  const patch=Buffer.alloc(data.length), placements=[], maps=[];
  const place=(x,y,sourceX,sourceY,kind)=>{
    const p=(y*W+x)*4,q=(sourceY*W+sourceX)*4;
    // Nothing originally visible can change; only fully opaque original cloth
    // may conceal a duplicate native donor pixel. Never replace native legs.
    if(bottom[p+3]!==255 || legs[p+3] || !data[q+3])return false;
    data.copy(patch,p,q,q+4);data.copy(legs,p,q,q+4);
    placements.push([x,y,sourceX,sourceY,kind]);return true;
  };
  if(spec.type==='trousers') {
    for(let y=136;y<=148;y++)for(let x=50;x<=86;x++)place(x,y,x,y,'same-source-pants');
    maps.push({donor:'same source original opaque trouser upper-leg pixels',sourceRegion:[50,136,86,148],transform:'identity; duplicate only behind original hip panel',reason:'保留已知真实裤料，不为裤装推测或添加裸肤。'});
  } else for(let i=0;i<(PATCHES[spec.name]||[]).length;i++) {
    const item=PATCHES[spec.name][i], [x0,y0,x1,y1]=item.donor;
    const donorSkin=new Set([...skin,...sourceSkinPalette(data,[item.donor])]);
    const rowMaps=[];
    for(let y=item.trajectory[0][0];y<=item.trajectory.at(-1)[0];y++) {
      const sy=donorRowAt(item,y);
      const eligible=[];
      for(let x=x0;x<=x1;x++){const p=(sy*W+x)*4;if(data[p+3] && (item.hosiery || donorSkin.has(hexAt(data,p))))eligible.push(x);}
      const run=longestRun(eligible);
      if(!run.length)throw new Error(`${spec.name}: no native donor row ${sy} for leg ${i}`);
      const [left,right]=interpolateSpan(item.trajectory,y),a=run[0],b=run.at(-1);
      let count=0;
      for(let x=left;x<=right;x++) {
        const sx=Math.round(a+(b-a)*(x-left)/Math.max(1,right-left));
        if(place(x,y,sx,sy,item.hosiery?'same-source-hosiery':'same-source-skin'))count++;
      }
      rowMaps.push({targetY:y,targetSpan:[left,right],sourceY:sy,sourceSpan:[a,b],placedPixels:count});
    }
    maps.push({leg:i,donor:'same-source visible '+(item.hosiery?'fishnet stocking':'thigh')+' pixels',donorBox:item.donor,trajectory:item.trajectory,sourceRowControlPoints:item.sourceRows||null,sourceRowMapping:item.hosiery?'native four-row hosiery tile':item.sourceRows?'explicit piecewise axial donor-row mapping':'full donor-strip axial mapping from lower visible thigh toward original join',reason:item.reason||'逐行取真实色面与轮廓，不重复整条旧裙接触暗影。',transform:item.hosiery?'nearest-neighbor rowwise affine width mapping + native 4-row hosiery tile':'nearest-neighbor rowwise affine width mapping with explicitly varying donor rows; no colour interpolation',rowMaps});
  }
  return {patch,metadata:{enabled:true,nativeDerivedAssembly:true,notAnatomicalGroundTruth:true,independentQC:{status:'pending; candidate-03 is not a 100-point native baseline',score:null,eligibleAsNativeBaseline:false},defaultDonorUsed:false,donorSources:[`qq-show-classic/bottom/${spec.name}.gif`],noRecolouring:true,noColourInterpolation:true,nearestNeighbourCoordinateRemapping:true,allPlacementPixelsOpaqueClothCovered:true,visibleSourcePixelsModified:0,placedPixels:placements.length,placementHash:sha(JSON.stringify(placements)),patchRawHash:sha(patch),maps,limitation:'补片是可否决的原生像素派生体块，不继承原生100分；新露区域仍需独立QC。原源可见阴影不能在同源0差约束下擦掉，须与新增过渡区别审查。'}};
}

export const NATIVE_LOWER_SOURCES = SPECS.map(({ name, type, reason }) => ({ name, type, reason }));

const hexAt = (data, p) => data.subarray(p, p + 3).toString('hex');
function fleshHue(r, g, b) {
  const hi = Math.max(r,g,b), lo = Math.min(r,g,b), d = hi-lo;
  if (!d || hi !== r || g < b) return false;
  const hue = 60 * (g-b)/d;
  return hue >= 18 && hue <= 46 && r >= 90 && g >= 30;
}
function sourceSkinPalette(data, boxes = []) {
  const palette = new Set(COMMON_SKIN);
  for (const [x0,y0,x1,y1] of boxes) for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
    const p=(y*W+x)*4;
    if(data[p+3] && fleshHue(data[p],data[p+1],data[p+2])) palette.add(hexAt(data,p));
  }
  return palette;
}
function boundaryAt(points, x) {
  if(x<=points[0][0]) return points[0][1];
  for(let i=1;i<points.length;i++) if(x<=points[i][0]) {
    const [x0,y0]=points[i-1], [x1,y1]=points[i];
    return Math.round(y0+(y1-y0)*(x-x0)/(x1-x0));
  }
  return points.at(-1)[1];
}
function normaliseName(name) {
  const bare=String(name).replaceAll('\\','/').split('/').at(-1).replace(/\.(gif|png)$/i,'');
  return bare==='原生 default 灰裙' ? 'default' : bare;
}

/**
 * Split one of the 15 audited native first-frame sources. Both buffers retain
 * the full transparent 140×226 coordinate system. Compose legs, then bottom.
 * Unknown names, changed source pixels or unexpected dimensions fail closed.
 * Concealed fills use audited native donor pixels with explicit provenance;
 * no new skin colour or visible source pixel is painted or changed.
 */
export async function partitionNativeLower(name, png) {
  const canonical=normaliseName(name), spec=SPECS.find(s=>s.name===canonical);
  if(!spec) throw new Error(`No audited native lower mask for ${canonical}`);
  const {data,info}=await sharp(png,{animated:false,page:0,pages:1}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  if(info.width!==W || info.height!==H) throw new Error(`${canonical}: expected 140x226 source, got ${info.width}x${info.height}`);
  const rawHash=sha(data);
  if(rawHash!==spec.expectedRawHash) throw new Error(`${canonical}: source pixels differ from audited GIF first frame (${rawHash})`);
  const bottom=Buffer.alloc(data.length), legs=Buffer.alloc(data.length), mask=Buffer.alloc(W*H);
  const skin=sourceSkinPalette(data,spec.skinBoxes), waistSkin=new Set(COMMON_SKIN);
  const legOverrides=new Set();
  for(const [x,y,expected]of spec.legPixelOverrides||[]) {
    const p=(y*W+x)*4;
    if(!data[p+3] || hexAt(data,p)!==expected)throw new Error(`${canonical}: audited leg override changed at ${x},${y}`);
    legOverrides.add(y*W+x);
  }
  let bottomCount=0, legsCount=0, movedToBottom=0, movedToLegs=0, waistCount=0;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
    const p=(y*W+x)*4;
    if(!data[p+3]) continue;
    const color=hexAt(data,p), waist=y<=126 && waistSkin.has(color);
    let isBottom;
    if(spec.type==='trousers') isBottom=y<=boundaryAt(spec.crotch,x);
    else {
      const [start,end]=spec.hem;
      isBottom=y<start || (y<=end && !skin.has(color));
      if(spec.type==='stocking-skirt' && y>=start && y<=end) {
        // Every fishnet pixel, including its dark grid, belongs with the legs.
        // The final hem is red, orange-red or the pure-white floral print.
        isBottom=(data[p]>140 && data[p+1]<125 && data[p+2]<50) || color==='ffffff';
      }
      if(spec.type==='bent-knee-skirt' && y>=161) isBottom=y<=164 && x>=75 && !skin.has(color);
      if(spec.ribbon) {
        const [x0,y0,x1,y1]=spec.ribbon;
        if(x>=x0 && x<=x1 && y>=y0 && y<y1) isBottom=true;
      }
    }
    if(waist) { isBottom=false; waistCount++; }
    if(legOverrides.has(y*W+x))isBottom=false;
    const dst=isBottom?bottom:legs;
    data.copy(dst,p,p,p+4);
    mask[y*W+x]=isBottom?255:0;
    if(isBottom) { bottomCount++; if(y>=145)movedToBottom++; }
    else { legsCount++; if(y<145)movedToLegs++; }
  }
  // An asset-authoring measurement, not a substitute for visual review.
  let changedVisiblePixels=0, maxChannelError=0, overlapPixels=0, missingPixels=0;
  const recomposed=Buffer.alloc(data.length);
  for(let p=0;p<data.length;p+=4) {
    if(bottom[p+3] && legs[p+3]) overlapPixels++;
    if(data[p+3] && !bottom[p+3] && !legs[p+3]) missingPixels++;
    const src=bottom[p+3]?bottom:legs;
    src.copy(recomposed,p,p,p+4);
    if(data[p+3] || src[p+3]) {
      let changed=false;
      for(let c=0;c<4;c++) {const d=Math.abs(data[p+c]-src[p+c]);maxChannelError=Math.max(maxChannelError,d);if(d)changed=true;}
      if(changed)changedVisiblePixels++;
    }
  }
  if(changedVisiblePixels || overlapPixels || missingPixels) throw new Error(`${canonical}: non-lossless semantic split`);
  const encode=data=>sharp(data,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
  const unfilledLegs=Buffer.from(legs);
  // Genuine source waist pixels remain separate context when AI legs replace
  // the native legs. This adds an export; it changes none of the QC-frozen art.
  const waistContext=Buffer.alloc(data.length);
  for(let y=0;y<=126;y++)for(let x=0;x<W;x++) {
    const p=(y*W+x)*4;
    if(unfilledLegs[p+3] && waistSkin.has(hexAt(unfilledLegs,p)))unfilledLegs.copy(waistContext,p,p,p+4);
  }
  const preservedOriginalDeepInterface=[];
  if(canonical==='粉色短裙皮靴')for(let y=158;y<=163;y++)for(let x=47;x<=81;x++) {
    const p=(y*W+x)*4;
    if(unfilledLegs[p+3] && ['983d00','d77409','b55305'].includes(hexAt(unfilledLegs,p)))preservedOriginalDeepInterface.push({x,y,rgba:[...unfilledLegs.subarray(p,p+4)]});
  }
  const concealed=addConcealedPatches(spec,data,bottom,legs,skin);
  const [bottomPng,legsPng,unfilledLegsPng,hiddenPatchPng,waistContextPng]=await Promise.all([encode(bottom),encode(legs),encode(unfilledLegs),encode(concealed.patch),encode(waistContext)]);
  const composedRaw=await sharp(legsPng).composite([{input:bottomPng}]).ensureAlpha().raw().toBuffer();
  let filledCompositeChangedPixels=0;
  for(let p=0;p<data.length;p+=4)if(data[p+3] || composedRaw[p+3]) {
    if(!data.subarray(p,p+4).equals(composedRaw.subarray(p,p+4)))filledCompositeChangedPixels++;
  }
  if(filledCompositeChangedPixels)throw new Error(`${canonical}: hidden assembly changes original visible source pixels`);
  return {bottomPng,legsPng,unfilledLegsPng,hiddenPatchPng,waistContextPng,metadata:{
    schema:'classic-native-lower-semantic-v3-candidate', revision:'candidate-03-awaiting-independent-QC', sourceName:canonical,
    source:`qq-show-classic/bottom/${canonical}.gif`, sourceFrame:0, sourceRawHash:rawHash,
    sourcePngHash:sha(await sharp(png).png().toBuffer()), dimensions:[W,H],
    classification:spec.type, reason:spec.reason,
    method:'source-specific spatial mask + exact source skin palette; original RGBA pixels assigned once, followed by explicitly concealed native-pixel duplicates',
    mask:{hemBand:spec.hem||null,crotchBoundary:spec.crotch||null,attachedRibbon:spec.ribbon||null,skinSampleBoxes:spec.skinBoxes||[],skinColors:[...skin].sort(),explicitLegPixels:spec.legPixelOverrides||[],waistMaxY:126,waistColors:COMMON_SKIN,maskHash:sha(mask),specHash:sha(JSON.stringify(spec))},
    semantics:{bottom:'complete visible garment / waistband and hip panel for trousers',legs:'visible native waist skin, thighs, calves, hosiery, shoes and trouser legs; source-specific pose, plus explicitly concealed native-pixel assemblies',officialIndependentParts:false,nativeDerivedPartition:true,hiddenFill:true,hiddenSkinFill:spec.type!=='trousers'&&spec.type!=='stocking-skirt',externalPixelSources:[],limitations:['原件为同源下装合成图，本切分为原生像素派生，不是官方独立裙/腿/鞋。','不可见解剖没有真值；隐藏补片为同源原生肤色/网袜/裤料像素组装，按各自腿姿衔接，不宣称官方裸模。','不同源的胯宽、腿姿和裤裆并不自动兼容；同源0差不代表任意交叉混搭无接缝。','腰间可见肤色因当前11槽没有独立腰肤槽，保留在腿层；不冒充完整素体。']},
    concealedAssembly:concealed.metadata,
    waistContext:{method:'exact original unfilled-leg waist pixels at y<=126; no generated fill',source:`qq-show-classic/bottom/${canonical}.gif`,pixels:waistCount,artworkHash:sha(waistContextPng),generatedInterface:false},
    preservedOriginalDeepInterface:canonical==='粉色短裙皮靴'?{meaning:'原源可见的旧衣接触暗影及深色皮肤轮廓，非本次新增复制柱；严格0差约束下未擦除。是否仍妨碍短裙搭配由独立QC决定，不以100分豁免。',bounds:[47,158,81,163],pixels:preservedOriginalDeepInterface}:null,
    measurement:{bottomPixels:bottomCount,legsPixelsBeforeFill:legsCount,legsPixelsAfterFill:legsCount+concealed.metadata.placedPixels,waistSkinPixels:waistCount,movedFromLegacyLegsToBottom:movedToBottom,movedFromLegacyBottomToLegs:movedToLegs,changedVisiblePixels,maxChannelError,assignmentOverlapPixelsBeforeFill:overlapPixels,fullyConcealedOverlapPixelsAfterFill:concealed.metadata.placedPixels,missingPixels,filledCompositeChangedPixels,bottomHash:sha(bottomPng),legsHash:sha(legsPng),unfilledLegsHash:sha(unfilledLegsPng),hiddenPatchHash:sha(hiddenPatchPng),recomposedVisibleHash:sha(recomposed)},
  }};
}

function escapeXml(s) {return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}
async function audit(outputArgument) {
  const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  const auditRoot=path.join(project,'ai-workspace/previews/native-lower-audit');
  const baselineRoot=path.join(auditRoot,'revision-02');
  const permittedOutput=path.join(auditRoot,'revision-03');
  const output=outputArgument?path.resolve(project,outputArgument):permittedOutput;
  if(output!==permittedOutput)throw new Error('Candidate-03 output is restricted to previews/native-lower-audit/revision-03; candidate-02 is frozen');
  try {
    await fs.access(path.join(output,'independent-review.json'));
    throw new Error('Candidate-03 has an independent QC record and is frozen; create a new revision before regenerating audit artifacts');
  } catch(error) { if(error.code!=='ENOENT')throw error; }
  const frozenCandidateFiles=['audit.json','README.md','index.html','candidate-02-source.mjs','independent-review.md','independent-review.json','gemini-bottom-probe.png'];
  for(let i=1;i<=15;i++) {
    const id=String(i).padStart(2,'0');
    for(const name of await fs.readdir(path.join(baselineRoot,id)))frozenCandidateFiles.push(path.join(id,name));
  }
  const previousCandidateHashes=new Map(await Promise.all(frozenCandidateFiles.map(async file=>[file,sha(await fs.readFile(path.join(baselineRoot,file)))])));
  const previousQcFile=await fs.readFile(path.join(baselineRoot,'independent-review.json'));
  const previousQc=JSON.parse(previousQcFile);
  const previousQcMdHash=sha(await fs.readFile(path.join(baselineRoot,'independent-review.md')));
  const frozenPath=path.join(project,'ai-workspace/runtime/assets-classic/native-review.json');
  const frozenBefore=await fs.readFile(frozenPath);
  const frozenPool=JSON.parse(frozenBefore).poolHash;
  const mainManifest=JSON.parse(await fs.readFile(path.join(project,'ai-workspace/runtime/assets-classic/manifest.json'),'utf8'));
  const geminiItem=mainManifest.items.find(item=>item.characterId==='gemini' && item.slot==='bottom');
  const geminiSrc=geminiItem?.poseVariants?.gemini?.src || geminiItem?.src;
  if(!geminiSrc?.startsWith('/assets-classic/'))throw new Error('Missing current Gemini bottom probe');
  const geminiPng=await fs.readFile(path.join(project,'ai-workspace/runtime',geminiSrc));
  const geminiHash=sha(geminiPng);
  const appliedGeminiHash=geminiItem.poseVariants?.gemini?.artworkHash || geminiItem.artworkHash;
  if(geminiHash!==appliedGeminiHash)throw new Error('Gemini short-skirt probe hash differs from current applied part');
  await fs.mkdir(output,{recursive:true});
  const generatorSource=await fs.readFile(fileURLToPath(import.meta.url));
  await fs.writeFile(path.join(output,'candidate-03-source.mjs'),generatorSource);
  await fs.writeFile(path.join(output,'gemini-bottom-probe.png'),geminiPng);
  const oldProbe=await fs.readFile(path.join(baselineRoot,'gemini-bottom-probe.png'));
  const oldProbeHash=sha(oldProbe);
  await fs.writeFile(path.join(output,'old02-gemini-probe-replay.png'),oldProbe);
  const records=[];
  // This historical candidate-03 audit owns the original fifteen only.
  for(let i=0;i<15;i++) {
    const spec=SPECS[i], id=String(i+1).padStart(2,'0'), dir=path.join(output,id);
    await fs.mkdir(dir,{recursive:true});
    const sourcePath=path.resolve(project,'../../qq-show-classic/bottom',spec.name+'.gif');
    const sourceFile=await fs.readFile(sourcePath);
    const source=await sharp(sourceFile,{animated:false,page:0,pages:1}).png().toBuffer();
    const {bottomPng,legsPng,unfilledLegsPng,hiddenPatchPng,metadata}=await partitionNativeLower(spec.name,source);
    metadata.sourceFileHash=sha(sourceFile);
    const priorSource=previousQc.perSource.find(s=>s.id===id);
    metadata.priorIndependentQC={reviewer:previousQc.reviewer,report:'ai-workspace/previews/native-lower-audit/revision-02/independent-review.json',reportHash:sha(previousQcFile),markdownReportHash:previousQcMdHash,candidate:'02',sourceFinding:priorSource,findings:previousQc.findings.filter(f=>f.sample===id || f.sample==='all'),response:{status:id==='03'?'new interface transition candidate; pending independent re-review':'native-derived layer PNGs unchanged from candidate-02; current-R3 probe repeated',action:id==='03'?'只改新增补片侧NP-03-JOIN-02：从151至159逐行取本源170→168→166→164→162→161的半调过渡，沿既有两腿轨迹接原可见深影；不改60点、不改任何bottom像素。':id==='08'?'保留已关闭的六点语义修正；PNG与02逐字节相同。':id==='09'?'保留已关闭的二十点语义修正；PNG与02逐字节相同。':'维持02派生件PNG，重新用当前Gemini R3探针显示；不扩大原审阅覆盖范围。',notAnAutomatic100Baseline:true,evidence:['revision-comparison.png','interface-comparison.png','gemini-filled.png','gemini-filled-4x.png','old02-probe-replay.png','metadata.json']}};
    const {data}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const legacyBottom=Buffer.from(data), legacyLegs=Buffer.from(data), semantic=Buffer.alloc(data.length);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
      const p=(y*W+x)*4;
      (y>=145?legacyBottom:legacyLegs).fill(0,p,p+4);
    }
    const bottomRaw=await sharp(bottomPng).raw().toBuffer(), legsRaw=await sharp(legsPng).raw().toBuffer();
    for(let p=0;p<data.length;p+=4) if(data[p+3]) {
      semantic[p]=bottomRaw[p+3]?214:40;semantic[p+1]=bottomRaw[p+3]?50:132;semantic[p+2]=bottomRaw[p+3]?144:224;semantic[p+3]=255;
    }
    const toPng=d=>sharp(d,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
    const oldBottom=await toPng(legacyBottom),oldLegs=await toPng(legacyLegs);
    const recomposed=await sharp(legsPng).composite([{input:bottomPng}]).png().toBuffer();
    // Verify the real PNG alpha compositor as well as the disjoint raw union.
    const recomposedRaw=await sharp(recomposed).ensureAlpha().raw().toBuffer();
    let actualCompositeChangedPixels=0;
    for(let p=0;p<data.length;p+=4) if(data[p+3] || recomposedRaw[p+3]) {
      if(!data.subarray(p,p+4).equals(recomposedRaw.subarray(p,p+4)))actualCompositeChangedPixels++;
    }
    if(actualCompositeChangedPixels)throw new Error(spec.name+': actual PNG compositor changed source pixels');
    metadata.measurement.actualCompositeChangedPixels=actualCompositeChangedPixels;
    const mixedUnfilled=await sharp(unfilledLegsPng).composite([{input:geminiPng}]).png().toBuffer();
    const mixedFilled=await sharp(legsPng).composite([{input:geminiPng}]).png().toBuffer();
    const geminiRaw=await sharp(geminiPng).ensureAlpha().raw().toBuffer();
    const patchRaw=await sharp(hiddenPatchPng).ensureAlpha().raw().toBuffer();
    const unfilledMixedRaw=await sharp(mixedUnfilled).ensureAlpha().raw().toBuffer();
    const filledMixedRaw=await sharp(mixedFilled).ensureAlpha().raw().toBuffer();
    const exposed=[], restoredGaps=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const p=(y*W+x)*4;
      if(patchRaw[p+3] && geminiRaw[p+3]!==255)exposed.push([x,y]);
      if(unfilledMixedRaw[p+3]===0 && filledMixedRaw[p+3]===255)restoredGaps.push([x,y]);
    }
    metadata.interfaceProbe={character:'gemini',probeRole:'actual-current-applied-Gemini-R3',itemId:geminiItem.id,src:geminiSrc,artworkHash:geminiHash,staticFrame:0,substitution:'current AI bottom only + this native legs source',hiddenAssemblyExposedPixels:exposed.length,restoredFullyTransparentGapPixels:restoredGaps.length,exposedPixelBounds:exposed.length?[Math.min(...exposed.map(p=>p[0])),Math.min(...exposed.map(p=>p[1])),Math.max(...exposed.map(p=>p[0])),Math.max(...exposed.map(p=>p[1]))]:null,exposedCoordinates:exposed,restoredGapCoordinates:restoredGaps,meaning:'实际当前R3图核验hash；exposed含AI半透明边缘下可见补片，restoredGap仅计原alpha0变255缺口。不是独立agent的98分验收结果。'};
    const images={source,bottom:bottomPng,legs:legsPng,'legs-unfilled':unfilledLegsPng,'hidden-patch':hiddenPatchPng,'gemini-unfilled':mixedUnfilled,'gemini-filled':mixedFilled,'legacy-bottom':oldBottom,'legacy-legs':oldLegs,recomposed,'semantic-mask':await toPng(semantic),difference:await toPng(Buffer.alloc(data.length))};
    for(const [key,value]of Object.entries(images))await fs.writeFile(path.join(dir,key+'.png'),value);
    await sharp(source).resize(W*4,H*4,{kernel:'nearest'}).png().toFile(path.join(dir,'source-4x.png'));
    for(const key of ['bottom','legs','hidden-patch','gemini-unfilled','gemini-filled'])await sharp(images[key]).resize(W*4,H*4,{kernel:'nearest'}).png().toFile(path.join(dir,key+'-4x.png'));
    const previousMixed=await fs.readFile(path.join(baselineRoot,id,'gemini-filled.png'));
    const previousLegs=await fs.readFile(path.join(baselineRoot,id,'legs.png'));
    const previousLegsCurrent=await sharp(previousLegs).composite([{input:geminiPng}]).png().toBuffer();
    const replayOld02=await sharp(legsPng).composite([{input:oldProbe}]).png().toBuffer();
    await fs.writeFile(path.join(dir,'previous-legs-current-r3.png'),previousLegsCurrent);
    await fs.writeFile(path.join(dir,'old02-probe-replay.png'),replayOld02);
    await sharp(replayOld02).resize(W*4,H*4,{kernel:'nearest'}).png().toFile(path.join(dir,'old02-probe-replay-4x.png'));
    const previousLayerFiles={'bottom':bottomPng,'legs':legsPng,'legs-unfilled':unfilledLegsPng,'hidden-patch':hiddenPatchPng};
    const unchangedLayerPngs={};
    for(const [key,value]of Object.entries(previousLayerFiles)) {
      unchangedLayerPngs[key]=sha(await fs.readFile(path.join(baselineRoot,id,key+'.png')))===sha(value);
      if(id!=='03' && !unchangedLayerPngs[key])throw new Error(`${id}: candidate-03 must not change other native-derived layer PNGs`);
      if(id==='03' && ['bottom','legs-unfilled'].includes(key) && !unchangedLayerPngs[key])throw new Error('03: original semantic assignment must remain byte-identical to candidate-02');
    }
    metadata.previousCandidate={revision:'candidate-02',frozenLegsHash:sha(previousLegs),frozenOld02ProbeMixedHash:sha(previousMixed),currentR3ProbeWithPreviousLegsHash:sha(previousLegsCurrent),unchangedLayerPngs,comparison:'revision-comparison.png'};
    metadata.oldProbeReplay={probeRole:'historical-candidate02-probe-replay; not actual-current',source:'ai-workspace/previews/native-lower-audit/revision-02/gemini-bottom-probe.png',artworkHash:oldProbeHash,mixedHash:sha(replayOld02),src:'old02-probe-replay.png'};
    const previousBottom=await sharp(await fs.readFile(path.join(baselineRoot,id,'bottom.png'))).ensureAlpha().raw().toBuffer();
    const semanticBottom=await sharp(bottomPng).ensureAlpha().raw().toBuffer();
    const changedAssignments=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
      const p=(y*W+x)*4;
      if(previousBottom[p+3]!==semanticBottom[p+3])changedAssignments.push({x,y,rgba:[...data.subarray(p,p+4)],oldLayer:previousBottom[p+3]?'bottom':'legs',newLayer:semanticBottom[p+3]?'bottom':'legs'});
    }
    metadata.previousCandidate.changedVisibleAssignments=changedAssignments;
    if(id==='03') {
      const priorRaw=await sharp(previousLegs).ensureAlpha().raw().toBuffer();
      const finalRaw=await sharp(legsPng).ensureAlpha().raw().toBuffer();
      const unfilledRaw=await sharp(unfilledLegsPng).ensureAlpha().raw().toBuffer();
      const changedNewPixels=[];
      for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
        const p=(y*W+x)*4;
        if(!priorRaw.subarray(p,p+4).equals(finalRaw.subarray(p,p+4))) {
          if(semanticBottom[p+3]!==255 || unfilledRaw[p+3])throw new Error('03 changed pixels must all be concealed new-patch pixels');
          if(y<151 || y>159)throw new Error('03 join revision is restricted to new patch rows151..159');
          changedNewPixels.push({x,y,previousRGBA:[...priorRaw.subarray(p,p+4)],newRGBA:[...finalRaw.subarray(p,p+4)]});
        }
      }
      metadata.newPatchJoinRevision={issue:'NP-03-JOIN-02',changedNewPixelCount:changedNewPixels.length,changedNewPixels,changedOriginalVisiblePixels:0,originalDeepInterfacePixelsUnchanged:metadata.preservedOriginalDeepInterface.pixels.length,method:'Only new patch donor-row mapping changed. Multiple source half-tone rows approach the original shadow; original legs and all semantic bottom pixels remain byte-identical.',QC:{status:'pending',score:null,eligibleAsCleanBareBodyBaseline:false}};
      const detailPanels=[previousLegsCurrent,mixedFilled,previousMixed,replayOld02];
      const detailLabels=['02 legs / CURRENT Gemini R3','03 legs / CURRENT Gemini R3','02 legs / OLD02 frozen probe','03 legs / OLD02 replay'];
      const detailLayers=[];
      let detailSvg='<svg xmlns="http://www.w3.org/2000/svg" width="2040" height="540">';
      for(let j=0;j<detailPanels.length;j++) {
        detailLayers.push({input:await sharp(detailPanels[j]).extract({left:45,top:145,width:42,height:40}).resize(504,480,{kernel:'nearest'}).png().toBuffer(),left:j*510+3,top:28});
        detailSvg+=`<text x="${j*510+5}" y="20" font-size="13">${detailLabels[j]}</text>`;
      }
      detailSvg+='<text x="5" y="529" font-size="13">12x detail; original 60 deep source pixels preserved. Only concealed new-patch adjacency changed. Independent QC pending.</text></svg>';
      detailLayers.push({input:Buffer.from(detailSvg),left:0,top:0});
      await sharp({create:{width:2040,height:540,channels:4,background:'#ece9f1'}}).composite(detailLayers).png().toFile(path.join(dir,'join-detail-12x.png'));
      const nativeShorts=[];
      for(const [key,sourceId,label]of[['default','01','Original native default grey skirt'],['mini','05','Original native red-belt denim mini']]) {
        const garment=await fs.readFile(path.join(baselineRoot,sourceId,'bottom.png'));
        const mixed=await sharp(legsPng).composite([{input:garment}]).png().toBuffer();
        await fs.writeFile(path.join(dir,'native-short-'+key+'.png'),mixed);
        await sharp(mixed).resize(W*4,H*4,{kernel:'nearest'}).png().toFile(path.join(dir,'native-short-'+key+'-4x.png'));
        nativeShorts.push({name:label,garmentSource:`ai-workspace/previews/native-lower-audit/revision-02/${sourceId}/bottom.png`,garmentHash:sha(garment),mixedHash:sha(mixed),probeRole:'original native short garment + derived candidate03 legs; QC pending, not automatic 100',png:'native-short-'+key+'.png'});
      }
      metadata.nativeShortProbes=nativeShorts;
    }
    const revisionPanels=[previousLegsCurrent,mixedFilled,previousMixed,replayOld02];
    const revisionLabels=['Cand02 legs + current Gemini R3','Cand03 legs + current Gemini R3','Cand02 frozen old02 probe','Cand03 replay old02 probe'];
    const revisionLayers=[];
    let revisionSvg='<svg xmlns="http://www.w3.org/2000/svg" width="2280" height="950">';
    for(let j=0;j<revisionPanels.length;j++) {
      revisionLayers.push({input:await sharp(revisionPanels[j]).resize(W*4,H*4,{kernel:'nearest'}).png().toBuffer(),left:j*570+5,top:28});
      revisionSvg+=`<text x="${j*570+6}" y="20" font-family="Arial" font-size="15">${revisionLabels[j]}</text>`;
    }
    revisionSvg+='</svg>';revisionLayers.push({input:Buffer.from(revisionSvg),left:0,top:0});
    await sharp({create:{width:2280,height:950,channels:4,background:'#ece9f1'}}).composite(revisionLayers).png().toFile(path.join(dir,'revision-comparison.png'));
    const labels=['Source 1x','Source 4x','Old bottom','Old legs','Semantic bottom','Semantic legs','Recomposed','Mask: pink=bottom, blue=legs'];
    const panels=[source,source,oldBottom,oldLegs,bottomPng,legsPng,recomposed,images['semantic-mask']];
    const panelW=284, panelH=500, sheetW=panelW*4, sheetH=panelH*2;
    const layers=[];
    for(let j=0;j<panels.length;j++) {
      const scale=j===0?1:2;
      const input=await sharp(panels[j]).resize(W*scale,H*scale,{kernel:'nearest'}).png().toBuffer();
      layers.push({input,left:(j%4)*panelW+Math.floor((panelW-W*scale)/2),top:Math.floor(j/4)*panelH+32});
    }
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${sheetW}" height="${sheetH}">`;
    for(let j=0;j<labels.length;j++)svg+=`<text x="${(j%4)*panelW+8}" y="${Math.floor(j/4)*panelH+21}" font-family="Arial" font-size="13" fill="#292633">${escapeXml(labels[j].replace('4x','2x (4x file supplied)'))}</text>`;
    svg+=`<text x="8" y="${sheetH-10}" font-family="Arial" font-size="13">${i+1}. ${escapeXml(spec.name)} | same-source changed pixels: 0 | NOT a style acceptance score</text></svg>`;
    layers.push({input:Buffer.from(svg),left:0,top:0});
    await sharp({create:{width:sheetW,height:sheetH,channels:4,background:'#ece9f1'}}).composite(layers).png().toFile(path.join(dir,'comparison.png'));
    const probePanels=[unfilledLegsPng,hiddenPatchPng,legsPng,mixedUnfilled,mixedFilled];
    const probeLabels=['Native legs: no hidden fill','Concealed native pixel assembly','Native legs: filled','Gemini bottom + no fill','Gemini bottom + filled'];
    const probeLayers=[];
    for(let j=0;j<probePanels.length;j++)probeLayers.push({input:await sharp(probePanels[j]).resize(W*2,H*2,{kernel:'nearest'}).png().toBuffer(),left:j*284+2,top:32});
    let probeSvg='<svg xmlns="http://www.w3.org/2000/svg" width="1420" height="510">';
    for(let j=0;j<probeLabels.length;j++)probeSvg+=`<text x="${j*284+5}" y="21" font-family="Arial" font-size="12">${escapeXml(probeLabels[j])}</text>`;
    probeSvg+=`<text x="5" y="502" font-size="12">${escapeXml(spec.name)} | ${exposed.length} formerly missing interface pixels restored by source-traceable concealed native assembly; not an acceptance score</text></svg>`;
    probeLayers.push({input:Buffer.from(probeSvg),left:0,top:0});
    await sharp({create:{width:1420,height:510,channels:4,background:'#ece9f1'}}).composite(probeLayers).png().toFile(path.join(dir,'interface-comparison.png'));
    await fs.writeFile(path.join(dir,'metadata.json'),JSON.stringify(metadata,null,2)+'\n');
    records.push({id,name:spec.name,...metadata});
  }
  const frozenAfter=await fs.readFile(frozenPath);
  if(!frozenBefore.equals(frozenAfter))throw new Error('Frozen manifest changed during prepare-only audit');
  for(const [file,expected]of previousCandidateHashes)if(sha(await fs.readFile(path.join(baselineRoot,file)))!==expected)throw new Error('Frozen candidate-02 changed: '+file);
  const report={schema:'classic-native-lower-audit-v3',revision:'candidate-03',status:'prepared-only; only sample03 new-patch join changed; awaiting independent QC; not automatic native100; not applied',output,generator:{source:'tools/classic-native-partitions.mjs',snapshot:'candidate-03-source.mjs',sourceHash:sha(generatorSource)},previousCandidatePreserved:{revision:'candidate-02',filesChecked:previousCandidateHashes.size,digest:sha(JSON.stringify([...previousCandidateHashes])),changedFiles:0},priorIndependentQC:{report:'../revision-02/independent-review.json',reportHash:sha(previousQcFile),markdownReport:'../revision-02/independent-review.md',markdownReportHash:previousQcMdHash,reviewer:previousQc.reviewer,status:previousQc.status,findings:previousQc.findings},independentQC:{status:'pending',score:null,eligibleAsNativeBaseline:false},frozenPoolHash:frozenPool,frozenManifestHash:sha(frozenBefore),count:records.length,geminiProbe:{probeRole:'actual-current-applied-Gemini-R3',src:geminiSrc,artworkHash:geminiHash,currentPartHashVerified:true},old02ProbeReplay:{probeRole:'historical-only; not actual-current',artworkHash:oldProbeHash,source:'../revision-02/gemini-bottom-probe.png',copy:'old02-gemini-probe-replay.png'},totalConcealedAssemblyPixels:records.reduce((n,r)=>n+r.concealedAssembly.placedPixels,0),totalGeminiExposedAssemblyPixels:records.reduce((n,r)=>n+r.interfaceProbe.hiddenAssemblyExposedPixels,0),totalGeminiRestoredTransparentGapPixels:records.reduce((n,r)=>n+r.interfaceProbe.restoredFullyTransparentGapPixels,0),totalChangedVisiblePixels:records.reduce((n,r)=>n+r.measurement.changedVisiblePixels,0),totalActualCompositeChangedPixels:records.reduce((n,r)=>n+r.measurement.actualCompositeChangedPixels,0),records};
  await fs.writeFile(path.join(output,'audit.json'),JSON.stringify(report,null,2)+'\n');
  const sourceContact=[];
  let sourceLabels='<svg xmlns="http://www.w3.org/2000/svg" width="760" height="750">';
  for(let i=0;i<records.length;i++) {
    sourceContact.push({input:await fs.readFile(path.join(output,records[i].id,'source.png')),left:(i%5)*152+6,top:Math.floor(i/5)*250+22});
    sourceLabels+=`<text x="${(i%5)*152+6}" y="${Math.floor(i/5)*250+15}" font-size="11">${records[i].id} ${escapeXml(records[i].name)}</text>`;
  }
  sourceLabels+='</svg>';sourceContact.push({input:Buffer.from(sourceLabels),left:0,top:0});
  await sharp({create:{width:760,height:750,channels:4,background:'#ece9f1'}}).composite(sourceContact).png().toFile(path.join(output,'native-sources-1x.png'));
  const mixedContact=[];
  for(let i=0;i<records.length;i++)mixedContact.push({input:await fs.readFile(path.join(output,records[i].id,'gemini-filled.png')),left:(i%5)*152+6,top:Math.floor(i/5)*250+22});
  mixedContact.push({input:Buffer.from(sourceLabels),left:0,top:0});
  await sharp({create:{width:760,height:750,channels:4,background:'#ece9f1'}}).composite(mixedContact).png().toFile(path.join(output,'gemini-mixed-1x.png'));
  const md=[
    '# 原生下装语义切分候选03审计','',
    '仅准备候选；未修改React、公用池或manifest。冻结池：'+frozenPool+'。候选02的'+previousCandidateHashes.size+'个冻结文件逐一hash复核不变。','',
    '本轮只处理独立QC的NP-03-JOIN-02：03新增补片与原60个深色原像素之间的连接。03底图与未补腿PNG、其他14件全部派生层PNG均与02逐字节相同。08六点、09二十点的已关闭语义修正保持。','',
    '03不改原60点、不把肤色放回衣层。只在新增补片中沿151..159行展开多个真实donor半调行，保留每行法向亮面/半调/暗缘，逐步接原深影；不是末行染暗或整条复制一行。每个RGBA仍可追溯原源坐标，新增复制体块仍需独立QC，不能继承完整原生组合按用户规则的100分。','',
    '实际当前诊断图为Gemini R3：'+geminiSrc+'，SHA256 '+geminiHash+'，已与当前manifest的own-pose artworkHash核对。gemini-filled.png和四倍图全部使用此current R3。','',
    '旧02短裙仅用于历史问题回放：SHA256 '+oldProbeHash+'，保存为old02-gemini-probe-replay.png；逐件old02-probe-replay.png不得标成actual-current。revision-comparison.png同时列02/03腿配当前R3，以及02冻结/03回放配旧探针，可在同一探针内比较腿的改动。','',
    '15组完整140×226透明坐标均保留原生1x/4x、分件、未补/有补和短裙1x/4x；03另给join-detail-12x.png局部以及原生default灰裙、红腰带牛仔迷你裙两种更高开口对照。后者使用派生腿，仍为待QC，不冒充无条件100分基准。','',
    '| # | 原件 | 同源PNG重合成差 | 与02的派生层关系 |','|---|---|---|---|'
  ];
  for(const r of records)md.push('| '+r.id+' | ['+r.name+']('+r.id+'/revision-comparison.png) | '+r.measurement.actualCompositeChangedPixels+' | '+(r.id==='03'?'只改新增补片RGBA，bottom/unfilled完全相同':'全部bottom/legs/unfilled/patch PNG完全相同')+' |');
  md.push('','## 独立意见与来源','',
    '上一轮正式[候选02独立报告](../revision-02/independent-review.md)和[JSON](../revision-02/independent-review.json)的SHA256：'+sha(previousQcFile)+'。逐件metadata.priorIndependentQC对应原意见、建议、证据hash和本轮应对；未把修改记为通过。','',
    '03/metadata.json的newPatchJoinRevision列所有变化像素及前后RGBA；变化只能发生在原衣料alpha255遮住的新增补片。preservedOriginalDeepInterface另列原60点及RGBA，不能用同源0差豁免当前露出后的接缝审查。','',
    '实际解剖被原衣料遮挡，没有官裸真值。当前Gemini R3、旧探针、两种原生短下装若仍显旧影分段，必须记录可用覆盖范围；不删这件原生动态姿态，也不把它当任意裸净基准。原同源着装组合保持原像素100基准，新派生露体块不自动100/98。','',
    '## 复现','',
    'node tools/classic-native-partitions.mjs --audit --output previews/native-lower-audit/revision-03','',
    '输出严格限定revision-03。模块提供partitionNativeLower(name,png)，返回bottomPng、legsPng、metadata，另附unfilledLegsPng和hiddenPatchPng；仅接受15个已审计源的精确RGBA hash。只用真实源RGBA最近邻坐标映射，不引入插值色或新绘皮肤。所有原生可见像素及合成0差和自然体块独立判断。'
  );
  await fs.writeFile(path.join(output,'README.md'),md.join('\n')+'\n');
  const cards=records.map(r=>`<article id="s${r.id}"><h2>${r.id} ${escapeXml(r.name)}</h2><p>${escapeXml(r.reason)}</p><p>派生体块独立QC待评，不能当作100分原生基准。同源真实PNG重合成差：${r.measurement.actualCompositeChangedPixels}像素；隐藏原生组装${r.concealedAssembly.placedPixels}像素，Gemini短裙实际露出${r.interfaceProbe.hiddenAssemblyExposedPixels}像素；非官方独立腿/鞋。</p><a href="${r.id}/revision-comparison.png"><img class="comparison" src="${r.id}/revision-comparison.png" alt="候选02/03与当前R3及旧探针对照"/></a><a href="${r.id}/comparison.png"><img class="comparison" src="${r.id}/comparison.png" alt="旧切分和候选对照"/></a><a href="${r.id}/interface-comparison.png"><img class="comparison" src="${r.id}/interface-comparison.png" alt="无补/有补/Gemini短裙接口对照"/></a><details><summary>原生1x / 4x完整画布与来源</summary><div class="sources"><img width="140" height="226" src="${r.id}/source.png"/><img width="560" height="904" src="${r.id}/source-4x.png"/></div><a href="${r.id}/metadata.json">逐件来源、mask、hash与量测</a></details></article>`).join('');
  await fs.writeFile(path.join(output,'index.html'),`<!doctype html><meta charset="utf-8"><title>原生下装语义切分候选03</title><style>body{font:16px system-ui;background:#f7f5f9;color:#26222f;max-width:1200px;margin:24px auto}article{border-top:1px solid #ccc;padding:20px 0}.comparison{width:100%;image-rendering:pixelated}.sources{display:flex;gap:30px;align-items:flex-start;background:#ece9f1}img{image-rendering:pixelated}p{line-height:1.7}a{color:#65509b}</style><h1>15件原生下装语义切分候选03</h1><p>prepare-only；冻结池 ${frozenPool} 未变。原可见源像素互补分配，隐藏补片单独复制/重复原生donor像素。新增露体块等待独立QC，不能继承原生完整组合的100分。原生1x/4x、02/03分件、短裙对照、同源重合成与归属mask逐件可查。</p><p><a href="README.md">审计说明</a> · <a href="audit.json">完整hash和量测</a> · <a href="../revision-02/independent-review.md">候选02独立反对意见</a></p>${cards}`);
  console.log(JSON.stringify({prepared:records.length,output,frozenPoolHash:frozenPool,changedPixels:report.totalActualCompositeChangedPixels}));
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const outputIndex=process.argv.indexOf('--output');
  const outputArgument=outputIndex>=0?process.argv[outputIndex+1]:process.argv.find(a=>a.startsWith('--output='))?.slice('--output='.length);
  if(outputIndex>=0 && (!outputArgument || outputArgument.startsWith('--')))throw new Error('--output needs the permitted revision-03 path');
  if(process.argv.includes('--audit')) await audit(outputArgument);
  else console.log('Prepare-only audit: node tools/classic-native-partitions.mjs --audit --output previews/native-lower-audit/revision-03');
}
