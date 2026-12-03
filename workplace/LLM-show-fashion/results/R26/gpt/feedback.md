# R26 · GPT v2 评审

评委 /root/fashion_judge · 2026-12-02-regional-v2 · seed b27ac400f28ca386c86a5a68903b3f038cedc4d0d3b2e102

规则、成品、素体、分层、原生与图证指纹见 review.json；取证者 /root。

裁定：needs_repair。还原取低值 92.52；人体结构取低值 100。

## 融入

算术分 99.6；最终 99.6；门槛 98；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | N1–N5与本套同舞台，头身/站位完整，翼尾、腿窗和云团有阅读顺序。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png) | 保原姿与单尾，不因长礼服区别于短裙样本而扣。 |
| 发型单件 | 10 | 96 | 浅卷与白衣同位时细亮团偏碎，根部和发洞接口仍接续。 [stage-1x](browser/stage-1x.png) · [hair](browser/hair.png) | 依阅读问题减重复亮丝。 |
| 上装单件 | 10 | 100 | 裸肩、领颈、袖套及胸衣接合，卸加上装未带掉手/脸。 [top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) | 保真实上装分件。 |
| 下装单件 | 10 | 100 | 开衩腿与裙根接合，尾在裙后；外罩的设计缺口不直接当作穿模。 [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) | 补罩层时保腿窗和层位。 |
| 头 | 8 | 100 | face切换让耳形随face换入，features保持；表情切换眼口有变，发际和颈未见双层错位。 [head](browser/head.png) · [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png) | 保脸/表情两槽及耳随脸的实际单位。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保肩肤负形。；保离肩套口坐标。 |
| ↳ screenLeft |  | 100 | 收腕侧裸肩接臂，鬓发/垂片在相应前后。 [shoulder](browser/shoulder.png) | 保肩肤负形。 |
| ↳ screenRight |  | 100 | 托云侧肩到上臂连续，套口不漂浮。 [shoulder](browser/shoulder.png) | 保离肩套口坐标。 |
| 颈 | 6 | 100 | 下颌至立领肤面连通，换face后领内不漏缝。 [neck](browser/neck.png) · [avatar-face](browser/avatar-face.png) | 保颈宽和高领前遮边。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保肘腕轴。；保臂翼分层。 |
| ↳ screenLeft |  | 100 | 收腕弯肘与胸前手为同臂，发袖遮住合理段。 [elbow](browser/elbow.png) | 保肘腕轴。 |
| ↳ screenRight |  | 100 | 外展臂弯肘到腕连续，没有翼骨误作手臂。 [elbow](browser/elbow.png) | 保臂翼分层。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保肤手在衣前。；保手云间隔。 |
| ↳ screenLeft |  | 100 | 胸前松弯指与腕箍可分，衣袢未穿掌。 [wrist](browser/wrist.png) | 保肤手在衣前。 |
| ↳ screenRight |  | 100 | 掌心朝上且云下留透明空气，没有云边粘指。 [wrist](browser/wrist.png) | 保手云间隔。 |
| 脚踝 | 6 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 保近鞋落点。；保远鞋合理露量。 |
| ↳ screenLeft |  | 100 | 近脚从露腿轴进入鞋袢，底面支撑成立。 [ankle](browser/ankle.png) | 保近鞋落点。 |
| ↳ screenRight |  | 100 | 远鞋仅露裙后跟及少量鞋面，未多画同款前鞋。 [ankle](browser/ankle.png) | 保远鞋合理露量。 |
| 上半身 | 9 | 100 | 角、耳、双翼与手云各有独立轮廓，发团问题只在hair计。 [upper](browser/upper.png) | 保主次和配件间空隙。 |
| 下半身 | 9 | 100 | 近腿、衣边、厚尾段及左下钩为可分层物，未出现第二尾根。 [lower](browser/lower.png) · [clothing-fit](browser/clothing-fit.png) | 保单尾与左右足。 |

## 设计还原

算术分 92.52；最终 92.52；门槛 95；needs_repair；封顶依据 gp26-design-outer-layer

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| A-Pose 三视图 | 10 | 100 | 前侧背提供角、翼、单尾及套口的依附线索，当前可见前侧归属成立；隐藏翼根/尾根不由生成背面扣分。 [ref-a-pose](browser/ref-a-pose.png) | 不改成中性空垂双臂。 |
| 标准人体参考 | 5 | 100 | 胸前收腕与右托掌、前足支撑和轻退远足可读；自然中度内角度差扣零。 [ref-body-standard](browser/ref-body-standard.png) · [structure](browser/structure.png) | 保原动作意图。 |
| 发型分解 | 15 | 90 | 鬓束/后发较原作松甩主束更集中为扭卷垂束。 [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) · [hair](browser/hair.png) | 先恢复主组与负形，再修细丝。 |
| 服装单件与节点 | 17 | 92 | 胸衣/领/裙衩和独立袖存在；袖外翻幅度及侧腰短带弱，外罩主层问题留到叠穿图计。 [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) · [top](browser/top.png) | 修可见袖布及腰窗短带。 |
| 逐层叠穿 | 18 | 86 | 原作及叠穿图的长外罩独立翻边，在当前平顺长裙面上没有足够对应；本轮地边小返面只关闭该局部。 [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) | 先建立基础裙/罩层/反面的可见独立边，保腿窗。 |
| 配饰细节 | 15 | 86 | 单尾双翼云团和胯链大位置可辨；交织盘结退成圆花形，踝冠及链穗不足。 [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) · [head](browser/head.png) · [ankle](browser/ankle.png) | 按结形与踝饰两个根因分别修，不逐实例重复扣。 |
| 标准立绘 | 20 | 100 | 白龙角耳翼尾、抬云/收腕、前衩与冷白礼服保留，具体发组/外罩/结形差距归其最直接参考项。 [ref-standard](browser/ref-standard.png) · [overall](browser/overall.png) | 保主姿态，先修已列结构与识别件。 |

## 画风与细节接近

算术分 96.04；最终 96.04；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 原尺寸浅发/白衣/紫翼仍有基本层级；各局部材质问题分别归单件，不在全套再扣。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png) | 保设定色相与全套可辨。 |
| 发型单件 | 10 | 88 | 浅发仍有贯长亮丝，主面与短内谷不足。 [hair](browser/hair.png) | 按卷腹/回折停止亮带。 |
| 上装单件 | 10 | 94 | 胸衣和袖片连续亮条偏硬壳，实际肩肤窗与衣口仍清楚。 [top](browser/top.png) | 宽面解释转向，接触处短硬边。 |
| 下装单件 | 10 | 88 | 新短地折有改善，长裙主体仍窄长尖谷过齐。 [bottom](browser/bottom.png) · [revision](browser/revision.png) | 保新返面，压短接地折。 |
| 头 | 8 | 100 | 浅紫眼瞳、短鼻影和小闭口保留原设神态；不强行照原生笑唇，细发差距归hair。 [head](browser/head.png) | 保眼睑与肤面分层。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保单遮边。；保套边不跨肤面。 |
| ↳ screenLeft |  | 100 | 裸肤短边与后方发/袖面可分，没有整圈重肩线。 [shoulder](browser/shoulder.png) | 保单遮边。 |
| ↳ screenRight |  | 100 | 裸肩的宽浅面与套口窄边各有角色。 [shoulder](browser/shoulder.png) | 保套边不跨肤面。 |
| 颈 | 6 | 100 | 立领前浅压纹、颈肤和下颏分三层，内暗未围颈成粗圈。 [neck](browser/neck.png) | 保短接触影。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保肘轴并按上装意见修面。；保臂/翼边界。 |
| ↳ screenLeft |  | 100 | 弯臂在发后留短肤面，长袖亮条同一根因已记top。 [elbow](browser/elbow.png) | 保肘轴并按上装意见修面。 |
| ↳ screenRight |  | 100 | 外展袖片材质差距已入top，肘肤线不跨翼。 [elbow](browser/elbow.png) | 保臂/翼边界。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保拇指缺口。；保松展手形。 |
| ↳ screenLeft |  | 100 | 指根短线有停点，未把并指切成等宽栅格。 [wrist](browser/wrist.png) | 保拇指缺口。 |
| ↳ screenRight |  | 100 | 托云指群不同长度，肤面与云的硬亮边分开。 [wrist](browser/wrist.png) | 保松展手形。 |
| 脚踝 | 6 | 96 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 缩亮沿为短体面光。；保远鞋底跟。 |
| ↳ screenLeft |  | 96 | 近鞋宽亮沿偏整，脚背转折短亮不足。 [ankle](browser/ankle.png) | 缩亮沿为短体面光。 |
| ↳ screenRight |  | 100 | 远鞋色深且只画真实露段，不虚构被裙遮的全反光。 [ankle](browser/ankle.png) | 保远鞋底跟。 |
| 上半身 | 9 | 100 | 云团圆面、翼膜大面及金属小件有不同线色，已列胸衣/发差距不重扣。 [upper](browser/upper.png) | 保不同材质边。 |
| 下半身 | 9 | 92 | 尾鳞等密亮网仍弱化圆体与鳞压叠；裙面问题另归bottom。 [lower](browser/lower.png) | 先尾主面后错排鳞列。 |

## 独立素体

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 原生比例与几何体面 | 20 | 100 | 默认原生校准头身与胸腰髋，近远腿的长度/截面及两臂缩短可成立。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保原生身段，不拿大翼/裙量当躯干。 |
| 双侧关节与肢段连续 | 25 | 100 | 分层能追两肩肘腕掌、颈与躯干及两髋膝踝，未见脱接、重复段或严重反折。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保独立手/臂/前后腿。 |
| 重心、动作自然度与接触 | 20 | 100 | 近足有完整承重，远足后退；收腕与托掌自然，浮云和掌间空气符合原作悬浮语义。 [structure](browser/structure.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 不把浮云误判需实握重物。 |
| 原生轮廓、线条和肤面 | 20 | 100 | 肤面沿肩臂和腿轴连通，关节短线没有穿断肢体；原生边缘规则可对应。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保轮廓与短折影。 |
| 标准立绘姿态还原 | 15 | 100 | 头向、肩髋、收腕/外托与前后脚对应原图，未换承重脚或把抬掌改握拳。 [ref-body-standard](browser/ref-body-standard.png) · [structure](browser/structure.png) | 保原姿。 |

## 带衣结构

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 轮廓、比例与几何体面 | 20 | 100 | 胸衣贴胸腰，裙根挂胯，套口落在实际臂上，袖与裙仍有合理离体量。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) | 补罩层时不移人体。 |
| 关节层次与转折 | 20 | 100 | 领颈、肩套、腕口和腿窗在卸加前后连通，翼不冒充臂段。 [clothing-fit](browser/clothing-fit.png) · [shoulder](browser/shoulder.png) · [elbow](browser/elbow.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保所有肤衣接口。 |
| 承重、重心与肢体接触 | 20 | 100 | 裙从胯垂地、腕箍包腕、云保持悬浮，未证实无挂点的负重衣件。 [clothing-fit](browser/clothing-fit.png) · [lower](browser/lower.png) | 保套口/胯根及支撑足。 |
| 衣物层叠、受力与褶向 | 25 | 100 | 当前已画的裙袖能沿实际挂点解释垂势；缺少原设计外罩是设计域问题，并不据此断言现有简单长裙物理失效。 [clothing-fit](browser/clothing-fit.png) · [bottom](browser/bottom.png) | 补原设层时重新核每片自身挂点。 |
| 轮廓收笔、明暗与材质转面 | 15 | 100 | 现有衣片与身体的明暗层级可解释其截面；独立的材料接近和鳞片表面差距已在style逐处写，不机械复扣。 [top](browser/top.png) · [bottom](browser/bottom.png) · [lower](browser/lower.png) | 表面返修保接触/受力界限。 |

## 必审装配与接口

- nativeCalibration：complete。固定正式五套与已目视确认的实际ID相同，五原生有效，旧预览不参与。 保同seed顺序。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png)
- faceOnAI：complete。角色原face→原生face→还原，features锁定，尖耳随实际face单位切换，未见双脸断颈。 记录耳属于face的范围，不误要求耳保持。 [avatar-face](browser/avatar-face.png)
- faceOnNative：complete。N1原体发上换角色face，尖耳显出但脸颊/颈皮仍接连；回原生face恢复首态。 保原生发体及实际face范围。 [avatar-face](browser/avatar-face.png)
- expressionOnAI：complete。仅换features后角色出现原生眼口，脸框及角耳发保留，复原浅紫眼/小闭口。 保face锁定。 [avatar-features](browser/avatar-features.png)
- expressionOnNative：complete。N1换角色浅紫眼/小口，外轮未误动，复原原生笑唇。 保眼口锚点。 [avatar-features](browser/avatar-features.png)
- restoration：complete。两板首末可见一致，plan四组对应首末层列表逐项相同。 同位图与指纹共同复核。 [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png)
- layering：complete。卸/加上装和下装及卸饰件状态齐；身体、腿和手保留，饰件/翼尾可从实际层追踪。 补罩片后复看同套穿脱，避免烘入身体。 [clothing-fit](browser/clothing-fit.png)
- bodyComparators：complete。默认校躯干，N2/N3立腿与N1/N4屈/交腿给下肢投影；原生抬臂和独立两臂/手层核上肢，未把衣下体积当实见。 保可见对照边界。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png)

## Fashion 分册逐件核对

| 章节与部件 | 侧别 | 结论与图证 | 修改或保留意见 |
| --- | --- | --- | --- |
| ai-reference/gpt/fashion-design/01-head.md#1.1 脸型、眼妆、眉与唇 | 脸 | fits：两浅紫瞳与短口保持，眉睑间有肤面。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保原设神态。 |
| ai-reference/gpt/fashion-design/01-head.md#1.2 顶发帽片与回钩呆毛 | 发顶 | fits：单呆毛回钩与角尖间留空，顶冠连续。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保根位及孔。 |
| ai-reference/gpt/fashion-design/01-head.md#1.3 前额刘海 | 额前 | fits：中央斜片与两侧片可分，右眼窗仍露。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保前片不吞眼。 |
| ai-reference/gpt/fashion-design/01-head.md#1.4 鬓发与胸前细束 | 双鬓胸前 | defect：松长束收成较密扭卷，原不同甩向弱。 [hair](browser/hair.png) · [ref-standard](browser/ref-standard.png) | 恢复袖前/臂后松束。 |
| ai-reference/gpt/fashion-design/01-head.md#1.5 后发长卷与发洞 | 后发双侧 | defect：发洞有保留，但主发组集中为两条垂卷。 [hair](browser/hair.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) | 先主面与大孔。 |
| ai-reference/gpt/fashion-design/01-head.md#1.6 双角、角节与角尖 | 双角 | fits：后弯双角、错列节片和较高右尖可辨。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保角根藏发后。 |
| ai-reference/gpt/fashion-design/01-head.md#1.7 尖耳与耳后发口 | 画右尖耳 | fits：尖耳在细发前露，耳根接脸侧。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保耳/发断点。 |
| ai-reference/gpt/fashion-design/01-head.md#1.8 角根盘结 | 画右角根 | defect：盘结近圆花螺旋，交替压接不足。 [head](browser/head.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 恢复交织环结负形。 |
| ai-reference/gpt/fashion-design/01-head.md#1.9 耳环、链节与银紫流苏 | 画右耳下 | fits：链下银紫穗有独立浅暗面，与发丝分开。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保挂点及双股可见线索。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.1 高领护颈和斜向胸袢 | 领颈 | fits：高领、斜胸袢与下颏分层，肤肩窗留出。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保领前压纹。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.2 无袖礼服胸衣、前中交扣与双坠 | 胸衣 | defect：交扣中轴与末坠可追，衣身随胸腰，表面偏硬亮。 [top](browser/top.png) · [upper](browser/upper.png) | 按上装画风问题修面。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.3 侧腰镂口与交叉系带 | 侧腰 | defect：肤窗有留但可见交叉短带线索不足。 [top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) | 补短带并嵌衣边。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.4 白色主裙、前开衩与落地拖尾 | 主裙/腿窗 | fits：开衩及右拖地都存在，本轮地折改善；大罩层差距归叠穿。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保腿窗及新地折。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.5 裙边薄纱、褶缘双线与纹带 | 双侧悬片 | defect：独立外罩长边及多次浅紫翻面不足。 [bottom](browser/bottom.png) · [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) | 先恢复独立悬片/罩边。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.6 独立垂袖、臂圈和内翻口 | 双臂垂袖 | defect：套口存在，自由布片较窄，外翻幅度不足。 [top](browser/top.png) · [ref-standard](browser/ref-standard.png) | 保套口扩大已见翻面。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.7 双腕箍、近腕滴坠与远腕短穗 | 双腕 | fits：腕箍在肤手后有前后沿，两侧可见短坠线索不与袖边混。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保各归属，不补被发遮全坠。 |
| ai-reference/gpt/fashion-design/02-clothing.md#2.8 尖头鞋、鞋花与远侧跟 | 近远鞋 | defect：近白远紫与短跟成立，近鞋亮沿偏整。 [ankle](browser/ankle.png) | 保鞋型修短反光。 |
| ai-reference/gpt/fashion-design/03-accessories.md#3.1 双胯盘结、短金属链与坠饰 | 双胯 | defect：胯链挂在两圆结下，盘结交织形制不足。 [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 修环结时保链根。 |
| ai-reference/gpt/fashion-design/03-accessories.md#3.2 露腿上环、膝侧菱坠与脚踝环 | 露腿近踝 | defect：腿带和小菱有，踝冠/外侧链穗较弱。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 分三个高度补可见踝件。 |
| ai-reference/gpt/fashion-design/03-accessories.md#3.3 成对龙翼、翼骨和翼膜 | 双翼 | fits：翼在肩背后，骨从根扇出，尖与凹口可分。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保独立翼根不补未知插入线。 |
| ai-reference/gpt/fashion-design/03-accessories.md#3.4 单条龙尾、鳞片与背棘 | 单尾 | defect：右厚段和左下钩同材同根，鳞面近等密亮网。 [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 先尾圆体再错排鳞。 |
| ai-reference/gpt/fashion-design/03-accessories.md#3.5 蓝色云团、眼点和浮动短迹 | 画右手上方 | fits：云团两眼与手下空气间隔明确。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保悬浮短迹不接云底。 |
| ai-reference/gpt/fashion-design/04-details.md#4.1 面部小结构和侧别 | 双眼/耳侧 | fits：两眼读向一致，发压左眼内上缘，不复制对称眉。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保近远眼窗。 |
| ai-reference/gpt/fashion-design/04-details.md#4.2 领口小压纹与近远臂扣 | 领中/臂扣 | fits：立领短纹止在衣面，上臂小扣归套口而非肤面。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保不同衣件短线终点。 |
| ai-reference/gpt/fashion-design/04-details.md#4.3 裙边盘结的重复与错位 | 裙面多处 | defect：重复结近花瓣环，原交织母题不清。 [bottom](browser/bottom.png) · [ref-standard](browser/ref-standard.png) | 按同一结形根因修各实例，不再复制扣分。 |
| ai-reference/gpt/fashion-design/04-details.md#4.4 踝链、鞋面结和鞋后跟 | 近踝/近远鞋 | defect：鞋跟和鞋面结各有位置，踝侧冠链穗不足。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 先修可证踝节点。 |
| ai-reference/gpt/fashion-design/04-details.md#4.5 翼尖、尾钩与足部遮挡 | 双翼尖/左下尾钩 | fits：三类尖端有独立缺口，尾钩没连进翼尖。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保裙/翼/尾相遮。 |
| ai-reference/gpt/fashion-design/04-details.md#4.6 画面左收腕手 | 画左收腕 | fits：窄腕接松弯指，指缝不穿衣袢。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保拇指与并指差。 |
| ai-reference/gpt/fashion-design/04-details.md#4.7 画面右托云手 | 画右托云 | fits：掌上斜，拇指与长指有负形，指尖不碰云。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保空气隔。 |
| ai-reference/gpt/fashion-design/04-details.md#4.8 双臂与开衩腿的露肤 | 露肤三处 | fits：两臂和前衩腿能各自追真实肢轴。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保肤面端点被衣边遮。 |
| ai-reference/gpt/fashion-design/04-details.md#4.8.1 画面左臂 | 画左臂 | fits：肩到弯肘再收腕连通，前发遮合理段。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保腕肘轴不动。 |
| ai-reference/gpt/fashion-design/04-details.md#4.8.2 画面右臂 | 画右臂 | fits：圆肩到托掌连续，上臂套在肩下。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保离肩肤窗。 |
| ai-reference/gpt/fashion-design/04-details.md#4.8.3 画面左开衩腿 | 画左前衩腿 | fits：腿轴从胯到踝可追，膝侧带归腿，另一腿未加相同开衩。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保近远脚。 |

## 逐项返修与复验

### gp26-design-hair · 胸前与后发主束

design/ref-drawing-study-01-hair；双侧；双颈侧至翼前/腰下；实际层 front-hair/back-hair。

依据：standard.jpg；01发型04/05；01-head1.4/1.5。原作脸旁与肩后以较松的长束甩出，现稿胸前长段变为连续扭卷、腰旁多处密回圈，原松散主发组的方向和空隙被收成两条垂束；不是因细丝数量减少扣分。

扣分：design/ref-drawing-study-01-hair/whole 扣 10。

修改：保发顶和脸窗，按原可见主束先拆松长面，分别恢复袖前/臂后/翼前的长束走向及大孔。

复验：1×各主束有不同甩向，4×孔中可见翼或背景，交叠线在前束边停止。

[hair](browser/hair.png) · [head](browser/head.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### gp26-design-sleeves · 离肩垂袖的外张与内翻

design/ref-drawing-study-02-garment-parts；双侧，画右外翻；两上臂套口至自由端；实际层 top。

依据：standard.jpg；02图袖单件/节点2；02-clothing2.6。套口和独立袖存在，但自由布片被收成较窄长带，原作画右外翻白面和多处长紫内面分开的幅度不够。按可见原作判断，不照辅助图隐藏袖背计层。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 6。

修改：保套口与手轴，先扩大各自可见外翻面，分白外面/紫里，短片根藏套内，手臂前肤窗保留。

复验：正常尺寸读离肩布量及左右不同外摆；放大每次内翻有自己的反面。

[top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### gp26-design-waist · 侧腰窗系带

design/ref-drawing-study-02-garment-parts；画右为主；可见侧腰肤窗内；实际层 top。

依据：standard.jpg侧腰窗；02-clothing2.3。现稿侧腰留窄肤窗，但可见窗内的交叉浅带线索很弱，主要呈一块空三角；原图有连接胸衣/胯口的浅带。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 2。

修改：在可见窗内补已证实的短斜带，各端嵌衣边；不跨到被发遮区虚构整套背绑。

复验：1×仍读肤窗，4×短带确实归衣边，非游离画在皮肤上的细丝。

[top](browser/top.png) · [upper](browser/upper.png) · [clothing-fit](browser/clothing-fit.png) · [ref-standard](browser/ref-standard.png)

### gp26-design-outer-layer · 长外罩片的反复翻边层

design/ref-drawing-study-03-dressing-sequence；双侧，画左及右衩边；胯下两侧长白悬片至近地处；实际层 bottom。

依据：standard.jpg可见悬片/多级翻边；03步骤2/3；02-clothing2.4/2.5。原作在基础长裙之外有由胯垂下、沿长边多次翻出淡紫反面的罩片；现稿下装隔离主要读作两块平顺大长面，外罩的独立边和连续数处翻返量明显缺失。右底本轮三处短返面改善了接地末段，不能代替这组从上而下的主层。

扣分：design/ref-drawing-study-03-dressing-sequence/whole 扣 14。

修改：先按原可见边补出独立长罩片与反面，分清基础长裙、罩层、薄边；由胯挂点决定每个翻折的宽窄与终点，保开衩腿窗和新接地短折。

复验：1×能读基础裙/外罩的层次和不齐长翻边；4×每段反面归同一罩片，后缘不穿腿、翼或尾。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [clothing-fit](browser/clothing-fit.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) · [revision](browser/revision.png)

### gp26-design-knots · 重复盘结母题

design/ref-drawing-study-04-accessories；多个已见节点；角根、双胯及裙/鞋可见结形；实际层 headwear/prop/bottom/shoes。

依据：standard.jpg交织环结；04盘结图；01-head1.8/03-accessories3.1/04-details4.3。多个节点在现稿近似圆花/螺旋叠瓣，原作交替穿压的环结与中心负形不清；结仍存在，按同一母题形制根因合记，不逐个节点再复制扣分。

扣分：design/ref-drawing-study-04-accessories/whole 扣 10。

修改：先定一枚可辨交织环结母形，短带在前后压接处换明暗并留暗孔，再按各节点透视分别画；不只在圆边内加同心线。

复验：1×仍读环结而非玫瑰，4×至少可见关键交替压接和中心空隙，各挂链从结根出。

[head](browser/head.png) · [lower](browser/lower.png) · [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### gp26-design-ankle · 露腿踝箍与侧链穗

design/ref-drawing-study-04-accessories；画左近足；近侧脚踝至鞋袢；实际层 shoes/prop。

依据：standard.jpg踝饰已见；03-accessories3.2/04-details4.4。当前近踝主要是细平环及小菱，原作尖冠形箍和外侧链/长穗的可辨线索不足；不要求辅助图完整背扣。

扣分：design/ref-drawing-study-04-accessories/whole 扣 4。

修改：保踝位和鞋口，补可见尖瓣轮廓、外侧短链与独立穗，和鞋面结分开。

复验：1×踝箍/链穗/鞋面饰分三个高度，4×各自从真实根连接，不穿裙边。

[ankle](browser/ankle.png) · [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### gp26-int-hair · 浅发在白衣上的原尺寸层次

integration/hair；双侧；两鬓及胸前密卷；实际层 front-hair。

依据：N4同轮卷发10、1012245-482浅发实际对照。细亮线和白色卷边在同样浅的衣面前汇成碎亮带，主发体/布面分界比原生同尺度主束更乱。这里只判并排阅读，不重扣发型设计。

扣分：integration/hair/whole 扣 4。

修改：保脸窗与发洞，压掉相邻贯长亮丝，主束接触边短留。

复验：1×先辨主发组与衣型，细丝从属。

[stage-1x](browser/stage-1x.png) · [hair](browser/hair.png) · [upper](browser/upper.png)

### gp26-style-hair · 浅发亮丝与卷谷

style/hair；双侧；额后及两侧长卷；实际层 front-hair/back-hair。

依据：N4卷发；1012245-482浅发/1014731-482卷发。主卷表面仍靠多条长而近等宽的浅线贯穿，宽中间面与短内谷不足，回折处亮丝常不中止。不能用发色明度或饱和度差异当此扣分。

扣分：style/hair/whole 扣 12。

修改：按实际卷腹分宽面，回折处停亮，少量根梢丝不同长度，保本轮已有负形。

复验：1×卷体清楚；4×内谷是面、细丝有分叉与终止。

[hair](browser/hair.png) · [head](browser/head.png)

### gp26-style-bodice · 浅色胸衣及垂袖的硬亮条

style/top；双侧；胸腰转面与袖布长折；实际层 top。

依据：N1/N2浅衣、1043298-421浅布；02-clothing2.2/2.6。胸腰与袖片多条连续锐亮边较整，布面容易读为硬壳；原生浅衣宽主明面和接触处的短硬边分工更清楚。

扣分：style/top/whole 扣 6。

修改：保贴身轮廓，用较宽低反差面解释胸腰转向，尖亮只留明确折脊/接触边；袖布按挂点缩短暗谷。

复验：原尺寸仍是布衣，4×不是每道内折都同样硬亮。

[top](browser/top.png) · [upper](browser/upper.png) · [elbow](browser/elbow.png)

### gp26-style-skirt · 长裙明暗及接地褶

style/bottom；双侧；腰胯至接地长白面；实际层 bottom。

依据：1017290-421白长裙；1018570-421浅翻层。本轮右下短返面可见，但主体仍有若干从高处贯至低处的尖亮/深谷，节奏偏整且接地前仍保持窄长；原生大面会在受压处转为短而错长的折。

扣分：style/bottom/whole 扣 12。

修改：保新接地返面，逐组从胯挂点分宽主褶；到地面压短、错位回折，亮带在反面前止。

复验：1×裙有重量，4×长垂褶与短接地折能分，不是一束贯长硬条。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [revision](browser/revision.png)

### gp26-style-shoe · 近鞋皮面反光

style/ankle；画左；近足鞋尖至脚背；实际层 shoes。

依据：N2 shoes12浅鞋；同轮N5靴面。近鞋以较整段的白边围脚背，短反光与脚背中间面分工弱；鞋头与底跟几何本身成立。

扣分：style/ankle/screenLeft 扣 4。

修改：让亮沿在转面处停，补短脚背亮片而保鞋袢和白面。

复验：4×亮不围整鞋，鞋带、底与皮面分开。

[ankle](browser/ankle.png)

### gp26-style-tail · 尾鳞体面与覆盖节奏

style/lower；画右；画右宽尾露段；实际层 back。

依据：原作鳞片顺尾轴叠压；04尾鳞分解；原生硬件短亮边标尺。可见尾鳞多为等密亮网/多边面，各片前后覆盖和随圆体转向的明暗差较弱，尾腹与侧面未充分分开。

扣分：style/lower/whole 扣 8。

修改：先分尾体主明暗，再沿轴错排鳞列，只在前缘短亮，暗侧减密度；保单尾连接及裙后遮挡。

复验：1×尾有圆厚体积，4×鳞前压后而非均匀蜂窝线网。

[lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

