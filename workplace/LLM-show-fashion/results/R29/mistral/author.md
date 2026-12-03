# R29 Mistral 作者交稿

作者 `/root/garments`，内部89。以R28同一签评实稿原位修订，回应 `ms28-leaf-return` 和 `ms28-st-skirt`：上/低叶向右、中叶向左形成敞开侧返，减掉盾尖式连续深边；橘底改错强错长的局部褶，白长谷与整边反光降低。保留R28红橘主量、挂根和白前开口，以及R27髋双尾、单近M、胸红心。是否关闭仍由独立评委确认。

## 1 起稿和指纹

[R28正式反馈](../../R28/mistral/feedback.md)、[review.json](../../R28/mistral/review.json)、[十二姿态附注](../../R28/mistral/compatibility-visual-note.md) 与其 [签名](../../R28/mistral/compatibility-visual-note-signature.json)、[本人回执](../../R28/mistral/feedback-received.json) 已对照。原结论是宽红叶/橘腹与根成立、旧封顶撤销，余叶口盾尖、白谷和橘块材质需改；十二兼容姿势的正常前遮不当成断腿。本轮据此保量改口，不重置裙装。

实际交稿仍在 `ai-workspace/workspace/mistral/r06-standard`，无派生目录。

- 前全装 SHA-256：`36f90dacb22cdcee103400f7c722c3d7f6d0f4be5b39cc1ea7777a00ff5fcd8e`
- 后全装 SHA-256：`eb891e52ff060671a6d00945b1f8efd123f442af20076ab4390f8fa46b1c91eb`
- 后兼容manifest SHA-256：`15f0c8dfd9731e054ff3140ec4ce45a8e8acc8626f8ab482aa90af71df307e94`

[全装SVG](character.svg) · [语义bottom](bottom.svg) · [原素体](mannequin.svg) · [修改清单](change-manifest.json) · [起稿全部文件指纹](before-tree-hashes.json) · [出图来源](render-provenance.json) · [穿脱来源](undressing-provenance.json) · [校验记录](verification.json)

## 2 本轮实读依据

[标准立绘](../../../../../ai-reference/mistral/standard.jpg)、[A-Pose](../../../../../ai-reference/mistral/a-pose.png)、[01发型](../../../../../ai-reference/mistral/drawing-study/01-hair.png)、[02衣件](../../../../../ai-reference/mistral/drawing-study/02-garment-parts.png)、[03逐层穿着](../../../../../ai-reference/mistral/drawing-study/03-dressing-sequence.png)、[04配饰](../../../../../ai-reference/mistral/drawing-study/04-accessories.png) 均实际重开。标准图红口侧边翻起，叶腹外鼓，内侧暗面占窄区；02下排和03的红层把这种内外面分开。A-Pose较齐的前后裙口只用于解释承接，仍以标准偏转和左右遮挡为准。04用来复核原徽、髋双尾和胸石；01的未修卷腹继续列余项。

手册对应 [2.7白外裙](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#27-白外裙分襟与暖金百合纹)、[2.8红叶与橘底](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#28-红中心襟叠裙翻叶及橘金底)、[4.3近远裙片](../../../../../ai-reference/mistral/fashion-design/04-details.md#43-胯片近远裙襟和金纹的落点)。本轮只补可见卷口和表面，不推断裙内完整纸样、背扣或隐藏远侧绣章。

R29唯一抽样 [round-89.json](../../archived/rounds/sessions/round-89.json) seed为 `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`，未重抽。已打开当前 [五套原生板](../scoring/native-calibration.png) 和 [饰件板](../scoring/native-accessories.png)。五套为：N1 1023351-421/1015358-421；N2 1001072-442/1018252-421；N3 1043299-421/1015358-421；N4 1001072-442/1018768-421；N5 1001072-442/1018139-421。五列编号排版重导后的校准板SHA为 `df35ef27e9856ebdd71014e36c468a10512311d8456ef3173c8760b24bdad2d1`，不是另换样本。

实际读1018252、1018139原PNG与两者及1015358的原SVG，并保存 [原生卷口/布面4×](native-rolled-cloth-4x.png)。1018252的侧口呈短深内壁、较宽外腹，宽面与压边强度不同；1018139白短裙只用少量灰块交代错高褶口，给白面留空；1015358黑泡裙的暗夹缝贴着卷入处，亮面不沿每边同强绕一圈。借这些面/边主次，未复制其任何游戏路径、轮廓、图案或渐变。耳饰1001634/1001004不作为红裙同构件。

## 3 部件改绘

全部新增面使用自绘普通多边形，描笔为固定 **0.24个1× SVG px** 的折线，4×对应 **0.96 px**。1×画布140×226。多边形用两次短直边切角柔化口沿，无新增 Bézier、渐变、压力线或可变线宽；旧稿曲线/渐变只在保留组中继续存在。

### 3.1 上叶右卷口

上叶保持腰下原根及宽面，名义控制点由 `(72,103)`—`(80,104)` 向下过 `(82.2,125)`，在右侧 `(85,130.4)` 至 `(86,133.2)` 提起，口腹落到约 `(76.4,142)`。原中央盾尖改为不齐软弧，右侧返片接回这段口腹。

顺序是主红面 `#BF3D3E`、宽向光面 `#D55D48`、局部侧影 `#A4343C`，再叠敞向裙面的半月夹缝 `#99363E` 与红返面 `#C65348`。初稿深环闭合曾像圆孔，最终改为开口夹缝；不把整圈描黑，也不放棕色圆芯。0.24 px暖金短笔从 `(67.6,138)` 经下口到 `(76.3,140.4)` 停，右翻端另起一笔，避免绕成完整硬框。

1×查宽红腹仍先读，侧卷只是口边信号；4×查内壁与外腹相接、阴影敞开，不能读成穿孔或扣钮。上根在既有髋瓣后，未改变挂点。

### 3.2 中叶左返与低叶右返

中叶仍从 `(69,106)`—`(82,105)` 承下，左端约 `(62,157.7)` 外鼓、 `(66.7,163)` 回到宽口，右口较高。暗内壁只在左端下托，返面为 `#C85849`，主面 `#BD3D3E`、宽中面 `#D75D49`，右侧只给较弱转影；下缘两段金短笔不连成整条。

低叶继续覆盖橘底，右侧约 `(94,173)` 提起，至 `(85,180)`、 `(74,178.5)`、 `(65,180.3)` 的口高不同。主面 `#AD353E`、宽面 `#CF5547`，右返暗 `#97363E` 配 `#C55C4D` 暖红面。上/低向右、中向左，各口的宽、侧向和暗面长度不同。名义控制点均随每套已有下摆注册变换，不把标准口位置平贴到所有姿势。

1×查三段仍为长挂红布而非薄横带；4×查局部卷入有面宽、短暗不贯穿整层。原两枚红裙金百合原字节保留，未在隐藏处添纹。

### 3.3 橘褶错强错长

橘底的首个轮廓多边形在13套中逐字保留，腰根、整体宽腹、低点和前开口不变。只重画原轮廓内的色面：较宽浅面 `#EFB766` / `#F3BF6E`，少量暖亮 `#F7CC87`，短内谷 `#BF8847`、`#BC8242` 等。可见褶的上端从约y190、y195或y202错开，强度和宽度不等；口内暗笔仅落数段0.24 px短线，保留大片橘中间面。

1×查橘腹未退为窄金边，亮暗不再都是等高竖块；4×查深谷接在部分口根，短亮随翻面收，不新增整圈齿或规则砖格。新色面仍有平涂感，不能据此宣称已完成全部橘布软度。

### 3.4 白长谷与边反光

旧白裙长谷保留原几何，画左显影组降为0.52、画右0.57；下摆厚边/长反光组降为0.72。再以 `#CBBBA8`、`#E6D9C6` 等低对比短面在腰压、局部垂折和少数下口补过渡，受每片原白剪影裁切，R28前开口遮罩保留。

没有挪动白襟、徽章、髋带或白褶出口。1×白仍为最大浅形，4×主谷可追、次谷从属，不能因减影把裙面说成已完全有软体积；其余原白面问题交独评继续判断。

## 4 标准与十二兼容姿势实看

[标准前1×](before-full-1x.png) · [后1×](after-full-1x.png) · [前4×](before-full-4x.png) · [后4×](after-full-4x.png) · [橘→红→白实际卸层4×](layer-roots-and-occlusion-4x.png)

上述均实际打开。新口不再三枚盾尖，左右侧返可见；红叶/橘腹仍从原腰下挂，白压红、红压橘的职责不变。髋双尾、单近M、胸红心仍在，叉腰手与持棍手位置及接触未改。

[12套前1×](compatibility-12-before-1x.png) · [12套后1×](compatibility-12-after-1x.png)

[1–4下身4×](compatibility-lower-01-04-4x.png) · [5–8下身4×](compatibility-lower-05-08-4x.png) · [9–12下身4×](compatibility-lower-09-12-4x.png)

[1–4上身4×](compatibility-upper-01-04-4x.png) · [5–8上身4×](compatibility-upper-05-08-4x.png) · [9–12上身4×](compatibility-upper-09-12-4x.png)

全12格前后1×及六张4×板已逐格读。1/2/5/8/9/10较展开的裙下，新口沿自身侧展；3/4/6/7/11/12近足/交足组保留前开口位置和袜袢关系。6远鞋口多遮、7/12外侧跟露较少仍是R28已有衣量，鞋尖/跟底落点不移。8/10/12反向持物及9/11近胸持物未受白谷处理影响。

## 5 真实卸裙和加回

[标准卸bottom 1×](standard-without-bottom-1x.png) · [4×](standard-without-bottom-4x.png) · [标准加回1×](standard-restored-1x.png) · [4×](standard-restored-4x.png)

[12套卸bottom 1×](compatibility-12-without-bottom-1x.png) · [1–4卸裙4×](compatibility-without-bottom-01-04-4x.png) · [5–8卸裙4×](compatibility-without-bottom-05-08-4x.png) · [9–12卸裙4×](compatibility-without-bottom-09-12-4x.png)

这些均实际打开。按冻结 `standard-outfit` 规则，标准全套用body-dressed，卸bottom切回原parts/body；十二兼容套直接从同manifest层栈移除bottom。13套卸裙的R28/R29 SVG逐字相同，兼容加回再次组成的SVG等于各自本轮after；标准加回1×/4×实际RGBA像素均与交稿全装完全一致。十二兼容卸裙可完整追各自膝—胫—袜—鞋轴，未用裙补腿或挪落脚。记录见 [undressing-provenance.json](undressing-provenance.json)。

**既有边界**：标准卸裙切回原body后，自绘红鞋之外仍会露出少量原裸脚边。R28正式clothing-fit板已存在，该状态R28/R29实际卸裙SVG相同；本轮未改人体/鞋或装配规则，也未遮掩这个现象。因此只确认标准全装/加回一致和兼容十二姿势的真实腿鞋，不声称标准卸裙已修好所有裸脚残边。

## 6 校验、回应和余项

213个起稿文件只改15个：标准bottom、12兼容bottom、character.svg和compatibility/manifest.json；198个原字节不变，无角色树新增文件。body/adapters/anatomy/top/hands/prop/fingers/shoes、发帽耳尾、mannequin都未改。180条层/解剖哈希吻合，12套bindings、layers映射、targetGeometryHash保留。65项关闭件/整层/橘底轮廓检查全真；14个修改SVG XML可解析、ID无重、内部引用无缺。

本轮已回应两项：`ms28-leaf-return` 的中央盾尖和侧返形，以及 `ms28-st-skirt` 的局部暗口、橘竖块、白长谷。是否达到关闭条件留待独评；口返仍是平涂多边形近似、少数面较平，后续不得因此退回窄条/齐横带。卷腹/长亮丝、腕白口/小红结、左露耳、单尾毛腹与绒感、白胸袖、近鞋头光、法棍壳割口，以及上段标准卸裙残脚边均未在本轮修复。

作者源 [mistral-r29-soft-returns.mjs](../../../tools/remake/characters/mistral-r29-soft-returns.mjs)、[mistral-r29-evidence.mjs](../../../tools/remake/characters/mistral-r29-evidence.mjs)。只写本角色当前稿、专属作者源和R29作者证据；无共享runtime/catalog、原生素材、他人文件、正式审批/发布操作，未抽样评分、未写测试或运行项目构建、未用GitNexus/Git，停在R29。
