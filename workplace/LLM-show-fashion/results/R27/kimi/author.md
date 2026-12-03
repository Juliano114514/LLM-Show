# Kimi · Fashion R27（内部 87）作者交稿

本轮继续使用实际接入目录 `ai-workspace/workspace/kimi/r06-standard`，没有派生新标准目录。开工前确认 R26 `scoring/feedback-delivery.json` 为 13 人签收、`nextRound:87`，本角色正式 review、feedback 和回执哈希均与签收记录相符。R26 的 14 条意见逐项保留，不以作者自检替代正式签发。

## 切入与同版依据

主改 `ki26-main-skirt`，同时处理它直接涉及的 `ki26-style-bottom`。R26 只补转面、保留旧轮廓，实际仍是中央短白片加几圈短波层和两条长深片。正式评审指出连续斜白荷叶、宽紫内翻及不等长深紫回折没有建立；因此本轮直接重画下装主层，停止沿错误轮廓加阴影。

实际重新看过 `standard.jpg`、A-pose、body-standard、全部四张 drawing-study；重点核对 02 的裙单件/翻边截面和 03 的第 2/4 步。回看 R26 正式 `bottom`、`revision`、`lower` 与 `ref-drawing-study-03` 图证，确认问题属于形制还原，现有身体、垂手及腰挂银笛接触不需更动。

分册位置：`ai-reference/kimi/fashion-design/garments.md` 3.10 白色内裙、3.11 斜白褶边、3.12 左深长外裙、3.13 右紫内翻长片、3.14 下摆多层回折；布面乐谱归 `accessories.md` 4.27。原图是外观权威；A-pose 与 study 只帮助理解层序，没有据生成背面凑层数或补背扣。

## 已阅原生与方法

使用已固定的 R27 五套，seed `b768eb20fffe1ebd9975600bf793c02b2226d355c54bb48d`，没有再次抽样。已看共享 `scoring/native-calibration.png`、本目录 [五套下装与候选 1×](fixed-five-and-bottom-1x.png)，并实际看 N2、N5 的 4×：

| 固定套 | 下装 | 原生 ID | 本轮参考的画面事实 |
| --- | --- | --- | --- |
| N1 / N3 | native-bottom-2 | 1015358-421 | 深布先读整体容量，窄亮谷围绕主面而非等宽描满。 |
| N2 | native-bottom-8 | 1018572-421 | 多片翻出各有根、暗腹和下垂方向，层与层不只靠一根边线区分。 |
| N4 | native-bottom-7 | 1018144-421 | 白薄层在深浅罩片下有独立露量，接触边局部停笔。 |
| N5 | native-bottom-13 | 1017384-430 | 上层压下层，宽褶从腰出发，短谷收在所属层。 |

相近裙件同时参考 `1018252-421` 紫斜层、`1018139-421` 白接触边及 `1017290-421` 白长褶。准确原生来源、SWF/SVG 哈希、固定 seed 与原作文件哈希见 [native-evidence.json](native-evidence.json)。全部新几何在 `paint-r27.py` 中原创；没有提取、描摹或拼入原生部件。

## 主层、位置与原姿受力

只改 `parts/bottom.svg`。保留原腰注册组及 `translate(-1.6 0)`，上口仍在 `(60–80, 99)`。身体、人体拆件、头发、上装、鞋、双手、K 牌、腰链和笛均保持原字节。

- 白内裙是一片由原腰点向下展开的宽面，下缘从画左约 `(46,148)` 斜落到画右约 `(95,174)`；另有独立薄翻边，取代原三圈近横向短波层。长折宽窄、长度不同，在本片下缘前停止。
- 左白荷叶由 `(63,102)` 连续斜落到 `(23,190)`。连续白根在深外片后，少数大小不同的翻面露在开口外；不把隐藏上缘全描一圈。深左外片盖其根，星谱留在深布上。
- 左深长尾是独立的后垂片，最低至约 `(53,208)`；正面斜罩片与后尾分开，腰部悬挂向下落，前开口仍露原腿。
- 右宽紫面从原右腰展开，外边随侧面几次转折，底下另有深外片和浅紫回折。第一遍成图中下回折有过大深夹面，已将其收成短暗谷，让两片紫里分别翻出。最远浅紫下垂片与正面宽紫片不共用一条外轮廓。
- 彩边只在右紫片前缘露一小段，银笛仍在它前方，由原腰根悬挂；手不改成握笛。新的谱线沿各自主面走，到翻片前停止，没有把纹样画到腿或当作新挂件。

新增色面使用原创闭合多边形与简单连续外形；各独立笔画保持固定线宽。布厚用面/反面及短接触暗谷表达，没有渐变、滤镜、模糊或变宽笔刷。主要语义组为白内裙、白斜下缘、连续左荷叶、左夜色罩片/后尾、右宽紫翻面、右深外片/反面、右后紫垂片，能单独导出。

## 1× / 4× 与分层图证

已实际看全装 1×/4×、下装 4×、原画等高对照、身体+下装 4×、穿着阶段 4×和 12 姿态 1×。正常尺寸已能区分斜白边、中央白主面和右宽紫片；这只是作者观察，是否达到正式还原门槛由统一评委判断。

![R26 与 R27 全装 1×](character-before-after-1x.png)

![R26 与 R27 全装 4×](character-before-after-4x.png)

![下装前后 4×](bottom-before-after-4x.png)

[下装前后 1×](bottom-before-after-1x.png) · [原画与候选 1×](original-and-current-1x.png) · [身体与下装 4×](after-body-and-bottom-4x.png) · [脱上装 4×](after-no-top-4x.png)

[穿着阶段 1×](dressing-stages-1x.png) · [穿着阶段 4×](dressing-stages-4x.png)：白内裙与斜下缘 → 加连续左荷叶 → 左深罩片/后尾压根 → 加右深紫外片与反面。阶段图保留同一画布和注册点。

[白层独立 4×](white-layers-only-4x.png) · [左深片独立 4×](left-night-only-4x.png) · [右反面独立 4×](right-return-only-4x.png)

![12 个既有兼容姿态 1×](compatibility-12-1x.png)

## 兼容同步与实际检查

现有 5 套 bottom 覆盖件（native-body-3/6/7/11/12）修改前均与标准下装一致，本轮逐套同步；其余 7 套继续按既有 fallback 解析标准 bottom，没有新增或删除适配器。12 个解析后的下装哈希相同。兼容 manifest 只更新对应的 5 项 `hashes.layers.bottom`，人体映射、targetGeometryHash、targetSvgSha256、binding 和 provenance 均不变。

仅用现有 `assemble-standard-layers.mjs kimi --outfit-only` 重组本角色全装，没有全量重建、刷新 catalog 或写共享 runtime。标准目录精确改变 8 文件：标准 bottom、5 套既有 bottom、compatibility manifest 和 character；其余 226 个基线文件原字节未变。

XML、ID、引用、manifest 内容哈希及旧轮正式反馈指纹核对无错误；实际运行现有路径审计，232 个 SVG、23,968 paths、819,631 segments，零失败。详情见 [verification.json](verification.json)、[svg-path-audit.json](svg-path-audit.json)。未写测试代码、未评分或修改评分。

| 交稿 | character.svg SHA256 |
| --- | --- |
| R26 起稿 | `c6437d65f921e35ce379b9fb4ef8f889dd600f886845fd1c17bae437a66fb24a` |
| R27 当前 | `2ff62f1691492e912c2ccfaa85ecd9eac829adb2f119fc363d4f6b2f620e0323` |

下装 SHA256：`a78eaaa5d54ac4b1e52337653b39d8fcc351fc7c9a2b174bd66edf6bde66454d`。可重复渲染脚本为本目录 `render-r27.mjs`；它只读取既有固定五套生成作者图证，不抽样。

## 余项与正式复验

本轮主裙是结构性候选改稿，未自行关闭 `ki26-main-skirt` 或 `ki26-style-bottom`。左斜荷叶的翻面仍有几何化概括，白长折与右紫片的细褶、低对比谱纹密度仍可核；没有声称完整复刻原作全部裙细节。

其余 R26 意见未改：中央长交叠刘海与银发并行亮丝（bangs/int-hair/style-hair）、双腕荷叶、束腰前尖、白胸袖表面、耳小坠、胸短彩条、腰左谱号/蓝件/小月串、鞋银件及鞋面长亮。裸左肘阶梯保持既有人体件，仅在未来获得人体修改授权时处理，不以衣裙改稿掩盖。

正式复验优先对同位 `revision / bottom / lower / ref-standard / ref-drawing-study-03`：1×先读连续左斜边及深/白/紫主层；4×从原腰点追每片根、连续斜线和短反面，确认白根藏深片后、谱线在各自面上。装卸 top/bottom/prop 时，腿开口、两垂手、K 牌与腰挂笛仍各守本槽；再看 12 既有姿态的腰、腿、手与裙接触。本轮停在 R27，未进入 R28。
