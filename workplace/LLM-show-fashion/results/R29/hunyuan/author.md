# 腾讯混元 · R29 作者交稿

本轮选择 **hy28-body-elbow：独立右肘短台**。已在同一姿态下直接顺平既有右臂皮肤包络与外轮描线，没有增加遮盖物或改衣物。本轮源目录为 **ai-workspace/workspace/hunyuan/r29-standard**，从已签评完整 r28-standard 派生；R28 源与回执、原生素材、共享 runtime、其他角色及评分发布均未改，不进入 R30。

## 已签起点与参考

已核本人 R28 review、feedback、回执。R28 signed 输入为 `49aea26dec1c7f218cab0e377b3c773dbef161f03e8645dc7219b1c85ee45672`，完整图和 194 项标准/兼容层与 round-88 冻结资产逐项相符。R28 认可的右宽披/连续深内面、原袖口在前、手指在算盘框前均锁定。

R29 唯一 seed 为 `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`。已读取 `results/archived/rounds/sessions/round-89.json` 并查看两张公用原生校准图；body 顺序为 **5、2、7、1、6**，未重抽。native-calibration SHA256 为 `df35ef27e9856ebdd71014e36c468a10512311d8456ef3173c8760b24bdad2d1`。

实际查看标准立绘、A-Pose、body-standard 和同类原生 **1000017-448** 的真实 PNG。标准图决定左搭框/右空垂的用途，几何/木偶只核肢轴，不能把 A-Pose 空手覆盖到搭框掌。原生一臂垂长、一臂弯抬，只比较肘的单一自然转向、肢段接续和肤线软硬，不复制其关节坐标或手任务。灰披参考 1043303-421 的正确槽号为 top5，本轮不改披风材质。

本人手册依据 `accessories.md` **4.6 左手与算盘提握、4.7 右垂手** 及 `garments.md` **3.11 右蓝内袖**，保护指框遮挡、空垂掌口和蓝袖腕出口；按 HUMAN_STRUCTURE 的独立轮廓、端点重描、同位穿脱与原轴约束检查。出处与哈希见 `reference-evidence.json`。

## 定位与局部修改

独立 `anatomy-parts/right-arm.svg` 的肘外缘存在几段重叠短描线，浅肤底包络在同位有小突回折。该短台在 body、mannequin 和卸 top 中可见，不能因既有袖披遮住而算修好。

- 只改 right-arm 中 **两个既有 path 的 d**：一处浅肤底外包络，一处原 1px 橙肤轮廓线。将肘附近重复短段合并为一段连续、单向渐转的等宽轮廓，并让同位底色边跟随它；不新增遮罩、背景抹边或覆盖色块。
- 新局部仅用 M/L 坐标，线宽仍 1px，原线色、填色、渐变、stroke 属性、mask、clip、层次与全部 transform 原样。内侧臂轮、肩端与腕端、臂长、腕掌出口及原两手位置保持。
- 从这一个右臂修正源同步到 `parts/body.svg`、`adapters/body-dressed.svg`、`mannequin.svg` 和完整 `character.svg`。标准装配仍使用原 `costumeBody: adapters/body-dressed.svg`；没有改原脚部可见裁切。
- hands、fingers 与 prop 全部字节相同，R27 算盘及掌前遮挡不动；top 全部字节相同，R28 新右宽披与袖口遮挡不动。关节/姿态转换和挂点没有另立新值。

`local-contour-verification.json` 实际逐节点核过：右臂树结构相同，恰有两个 path.d 改变，其他属性及 transform/mask/clip 均相同。

## 素体、卸层与带衣的实际差异

独立 right-arm、body 和原 mannequin 各有 **23 个像素**改变，范围仅 **x92–96、y83–94**。卸 top 后同位也有 23 像素改变，最大通道差 99；原肩、内侧轮廓、腕掌与其余部位像素一致。

**带衣全装与 R28 完全同像素，变化为 0。** 这是原 top 在该处的既有遮挡结果；top 没有改，不能用这张带衣相同图单独证明修肘。修复证据是独立右臂、素体及实际卸 top 后的同位变化。

以下最终图均已实际打开查看：

- `body-before-after-1x.png`、`body-after-4x.png`、`body-elbow-before-after-4x.png`；原身段/承重保留，局部外缘减少重复短折，正常肘转仍保留。
- `right-elbow-before-after-8x.png` 辅助追细部，左 R28、右 R29；正式口径仍以同位 1×/4×为准。
- `mannequin-before-after-1x.png`、`mannequin-after-4x.png`、`unload-top-before-after-1x.png`、`unload-top-after-4x.png`、`unload-top-elbow-before-after-4x.png`；真实底层确有变化，原掌前框后和空垂掌用途不变。
- `clothed-before-after-1x.png` 与 `clothed-after-4x.png`；全装未因修底层发生可见改变，不以带衣遮住关闭人体项。

本轮是作者局部检查，没有代替独立评委关闭 hy28-body-elbow。

## 现行标准装配入口验证

实际运行现有、未改动的 `tools/remake/assemble-standard-layers.mjs hunyuan --outfit-only`。该工具仍使用历史相对目录名 r06-standard；为避免写共享或错误源目录，把选定的 R28 / R29 parts、adapters 和 integration 分别复制到本作者 `standard-entry/before`、`standard-entry/after` 的隔离工作目录，再从对应工作目录执行原入口。没有改工具逻辑，没有将真实 r06 稿当作本轮起点。

原入口按 integration 实际选择 body-dressed，并按当前 order 装配。前后两次产物在 **1×和4×分别与相应交稿逐像素相同**，包含 R29 交稿。标准入口证据为 `standard-entry-evidence.json` 与 `standard-entry-*-1x/4x.png`。隔离目录中的重复素材只用于作者装配验证，不是待接入源目录。

## 十二套兼容与静态核验

十二套是各自的原生姿态，未把标准垂臂的修肘坐标套进它们。每套 body/anatomy/hand 资产、binding、目标几何哈希、targetSvgSha256、路径引用及原 provenance 全部保持 R28。前后分别真实装配，十二套 SVG 字节相同；`compatibility-12-1x.png`、`compatibility-12-right-arm-4x.png` 已实看，左至右、上至下为 native-body-1～12。

204 SVG 实际 XML 解析、现有路径命令、重复 ID、悬空引用和外部载荷检查通过；兼容契约检查通过。199 个非目标 SVG 与 R28 字节相同。相对 R28 恰有 **7 文件变化**：上述 5 个身体/合成 SVG，外加 integration 和 compatibility/manifest。清单补记当前标准 body、anatomy、mannequin、适配及全装哈希，原十二套指向哈希逐项核对不变。详见 `evidence.json`。

## 指纹

| 对象 | R28 SHA256 | R29 SHA256 |
| --- | --- | --- |
| 独立 body | `214d19b981769b1f0a1ca8da241187adec9beeb7239561861b1e67c7c444f8ec` | `a0870f4f625a7b9d501476005d9885726032171326b57ef3f1d3533b110f4a4e` |
| mannequin | `14dc17b78033afac874c14cc14d5244466376bd16f2edb4004f0978d5bed12c5` | `2c6c5ae8287a11b4ff12b99dc45ae5a459322381c074d5ae90ff92cb3a161bb8` |
| 带衣 character | `06c6f69858019b524d8a62a0b187d0cd13c9b959ff68b4d950a9838882bf6224` | `22839b21ebae043ce9339e2ba4ae90e86a96b502be133c666968509a8d370a5f` |

成衣 SVG 哈希因所含身体路径改变而变，但其实际带衣像素与 R28 相同；不能把字节哈希变化说成外罩视觉改变。

## 正式复验与余项

正式复验应先卸 top/查看独立 right-arm，在原肘轴与同一倍率核外缘是否为自然单一转折、肤面连续且没有额外短台；再核腕、掌、指在算盘前和肩/腕出口未动。穿回原 top 后应完全恢复 R28 带衣像素，不能靠移袖或加披料遮肘。

本轮明确只修独立肘外轮。短靴露量、前侧裙错高、第三裙角结、耳双蓝珠、发梢疏扫、长光带、红巾硬光、肩袖/左片披纹主次、白裙谷面和近鞋壳光均仍为余项。已确认的新右宽披/深内面与新算盘保持；没有顺带改装饰或声称其他意见关闭。

待接入目录为 **r29-standard**，由整轮负责人执行 `node tools/remake/refresh-ai-catalog.mjs hunyuan --standard-dir=r29-standard`。作者未运行共享刷新、正式抽样、签评或发布，交稿后停止并保持混元唯一作者身份，不进入 R30。
