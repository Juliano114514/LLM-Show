# Gemini Classic R16 · 双腕袖腔与裙下回腿的体积

作者 `/root/gemini`。基线为 R15 冻结实际 140×226 PNG，授权仅改 R16/gemini。交付三张既有同名 PNG，协调方负责解算、SVG、合成和正式冻结。作者不签分，不改共享装配器或原生池。

## 已读反馈与逐图依据

已读 R15 `rating/independent.json` 的还原、人体、四例融入、接口/道具审查、全部五条 feedback、unresolved 与最终结论；并读 `wording-supplement.json`。补充只纠正 waist inspection 路径，没有关闭 M3 盖裤腰问题。已读 R10 人评全体衣料/发面意见。

本轮逐张实际打开当前根目录 `ai-reference/gemini/standard.jpg`、`a-pose.png` 及 `drawing-study/01-hair.png`、`02-garment-parts.png`、`03-dressing-sequence.png`、`04-accessories.png`。标准原图是袖内浅衬、外深袖、金边、白裙与深裙压叠、松堆腿套和厚底鞋的主要依据。生成分解图用于理解可见分件，不把隐藏背缝或推定挂点当原作事实。

实际另开 genuine Classic 原始 GIF 第0帧：`qq-show-classic/top/斜肩玫瑰长袖.gif`、`工装夹克叠穿.gif`、`qq-show-classic/bottom/落日蛋糕短裙.gif`、`黑色短裙白靴.gif`。分别看袖腕受力与回衬、不同裙片的短终止边、堆叠白靴的宽窄变化。也看冻结池 top12/top18/bottom11/legs4/legs18；不把派生 legs4 当官方独立裸腿。

![实际原始GIF第0帧3×](evidence/native-original-frame0-3x.png)

## 本轮集中两组修正

1. **双腕与袖口为同一套衣物结构，但倾角不同。** `top-arms.png` 图左扶脸口主要 x51–57/y99–106，用弯折的浅衬上沿、暗腔及短回边围住原腕；图右外托口 x104–111/y111–116，以较平的转口连接掌跟，再向袖内引出不等长的短褶。袖内 x102–109/y119–132 的亮峰/暗谷有终止和转折。肤手指尖、扶脸点、外托星锚、两袖总轮廓及银带主路径保留。没有把两袖画成平行同宽手镯。
2. **髋裙—回抬膝—堆袜的前后与宽窄。** `bottom.png` x68–85/y142–158 在原斜深裙后区分白褶的压影、窄亮折峰和不同高度短下衬，保留深裙前压与金边。`legs.png` 回抬膝 x66–73/y165–171 仅少量既有肤色转面，膝/踝/足位置不移；支撑堆袜 x55–66/y189–203、回抬堆袜 x79–89/y184–194 将褶鼓起外沿与踝前收口分开，配斜短折峰/压谷。支撑袜中段有较宽折簇而 y200–203 收入；回抬袜上中段鼓起，到 y192–194 收回。厚底鞋 y206+（支撑）和 y195+（回抬）保持原像素，没有把鞋改大去掩盖袜筒。

## 实际改动范围与指纹

坐标为0起算，包围框端点均含；框内并非全改。

| 图层 | 变化像素 | [xmin,ymin,xmax,ymax] | alpha变化像素 | SHA-256 |
| --- | ---: | --- | ---: | --- |
| `top-arms.png` | 86 | [48, 99, 111, 132] | 0 | `eacc15843bd4d754e591287ef828d833f38b98374c412ccef148ca5fe8902cfe` |
| `bottom.png` | 76 | [68, 142, 85, 158] | 0 | `07f2b73b49dc33a4357b859d11d7c62ff68b1864bd2f80f7482d3a5f4026a5ef` |
| `legs.png` | 133 | [55, 165, 89, 203] | 20 | `18de5a040517e36e6b5cda9432cf0d2a341e7537b379c2c52fde2fa4d195390d` |

总计295像素变化。top-arms 与 bottom 的 alpha 完全保持；legs 的20个 alpha 变化仅用于堆袜外沿的鼓起/收踝，非移动关节或重画鞋。三图均140×226。

## 已实际看图的作者检查

已打开下面 1× 与4×整套前后，以及三个单件同位8×；均最近邻整数倍。全套作者图按 R15 已记录 F1 实际 z 层顺序，仅替三张PNG，省略 background/aura/back/effect 以看清轮廓；未重抽样，未冒充 R16 正式证据，也未写合成 character/top 到 src。

![F1静态作者前后1×](evidence/f1-before-after-1x.png)

![F1静态作者前后4×](evidence/f1-before-after-4x.png)

![双袖口同位8×前后](evidence/top-arms-before-after-8x.png)

![裙褶同位8×前后](evidence/bottom-before-after-8x.png)

![回抬膝及袜筒同位8×前后](evidence/legs-before-after-8x.png)

原尺寸可看到袖口浅回边仍接原腕，白裙仍在深斜裙后；堆袜折簇和踝前收口不同宽。头、发、猫耳、脸、星、上身、尾与厚底鞋沿用实际R15源；没有将此判断写成独评通过。独立 body.png 没有改，腿层仅少量可见膝转面与其旧几何锚一致，不以改衣层声称独立人体已经提升。

## 保留项、下一问题与复验边界

- 保留 R15 后发次束、R13脸、R14掌跟和内腕、银带、身份星/腿挂件；本轮不重画头发、不迁旧分数。
- **下一优先问题仍是 R15 M3 top-body 露腹肤片在约 x56–84/y124–133 覆盖 lower12 腰带银扣。** 本轮三图没有触及 top-body，未称已修；需协调方在实际 lower12 输入下解决接口/互补遮罩，并用原位绿花100/45/隐藏三态复验，保护own裙腰。
- 本轮新增的袖衬和袜筒需要 R16 正式五套/区域/人体证据独评。外托拇根至掌心、标准更多级回卷与剩余白裙细裁片仍不宣称齐全。没有验证未抽组合、花束专用袖掌或动效。
- 未运行构建、测试、设备操作；未写测试代码。只做作者原尺寸/整数倍图面检查与文件差异/指纹核对。未修改R15、原生素材或共享文件。交稿即停写，等待完整独立报告后再接后轮授权。

## 反馈与参考指纹

- R15 independent.json: `178ddc08c2c721e8f772b3a4a1c1cf0834f298082e57e37096599ad457376d11`
- R15 wording-supplement.json: `007eac24fec504ce6ab39528f70d44642863ccbb524ff123b14b3c2d44790fd2`
- `ai-reference/gemini/standard.jpg`: `1353cf80c62b1841f0b59671a693aef945a297c586c9ad32f1a36efc5e3e15ab`
- `ai-reference/gemini/a-pose.png`: `0d559a6e2cdfd480bb64025297439e01e9f4067049698ef0c683330256e29126`
- `ai-reference/gemini/drawing-study/01-hair.png`: `a0f74bca3e462836d98508afad7daf4578800e8d3653af66a86d2546af4b4bad`
- `ai-reference/gemini/drawing-study/02-garment-parts.png`: `f100ee56fd010cfb377a136913598951a1e58a9f867419667421e3f3d55eaac8`
- `ai-reference/gemini/drawing-study/03-dressing-sequence.png`: `2cd660aafca8638490426f8d25b820430dc5c21de3356f0d4f91590090a67ed7`
- `ai-reference/gemini/drawing-study/04-accessories.png`: `4354179b45fd1ecaed597790e5513db9f3d97beeadc7d20db6896b2b5b6e6970`
