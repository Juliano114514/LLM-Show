# R26 · Qwen v2 评审

评委 /root/fashion_judge · 2026-12-02-regional-v2 · seed b27ac400f28ca386c86a5a68903b3f038cedc4d0d3b2e102

规则、成品、素体、分层、原生与图证指纹见 review.json；取证者 /root。

裁定：needs_repair。还原取低值 90.17；人体结构取低值 100。

## 融入

算术分 99.6；最终 99.6；门槛 98；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 蓝白折扇、斜帽、单辫、长裙和手包同框可辨，固定五套均完整。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png) | 保现姿和道具尺度。 |
| 发型单件 | 10 | 96 | 原尺寸高频浅丝抢主发面，接根未断。 [hair](browser/hair.png) · [stage-1x](browser/stage-1x.png) | 减长浅丝、先分宽组。 |
| 上装单件 | 10 | 100 | 白胸领与披袖分件连续，低肩没有升至颈；形制兜量差归设计。 [top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) | 修兜量保裸肩与腕轴。 |
| 下装单件 | 10 | 100 | 裙根在腰下，白片/蓝裙/浅内摆可追，未见衣内透腿。 [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) | 保腰根与各摆。 |
| 头 | 8 | 100 | 双向face/features换入无双脸，帽/发仍贴额，复原一致。 [head](browser/head.png) · [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png) | 保头像分槽。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保扇前置。；补辫/兜时保露肤。 |
| ↳ screenLeft |  | 100 | 扇后肩肤接袖上口，未被扇边误断。 [shoulder](browser/shoulder.png) | 保扇前置。 |
| ↳ screenRight |  | 100 | 右裸肩与低袖上口独立，粗辫贴前。 [shoulder](browser/shoulder.png) | 补辫/兜时保露肤。 |
| 颈 | 6 | 100 | 下颌、短颈、白立领连通，换脸未出现肤缝。 [neck](browser/neck.png) · [avatar-face](browser/avatar-face.png) | 保领内颈影。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保肘至握点。；保袖不吞臂。 |
| ↳ screenLeft |  | 100 | 抬扇臂和长披袖共享屈臂方向，白腕口在前。 [elbow](browser/elbow.png) | 保肘至握点。 |
| ↳ screenRight |  | 100 | 垂臂从低袖向手包延展，手套与袖边分层。 [elbow](browser/elbow.png) | 保袖不吞臂。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保指盖骨。；保指遮链。 |
| ↳ screenLeft |  | 100 | 扇骨汇于握点，前指盖住轴，白口无断。 [wrist](browser/wrist.png) | 保指盖骨。 |
| ↳ screenRight |  | 100 | 两链从指下分向包两端，指群不被金线整条贯穿。 [wrist](browser/wrist.png) | 保指遮链。 |
| 脚踝 | 6 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 保踝口。；保远近。 |
| ↳ screenLeft |  | 100 | 近足露踝进鞋口，鞋在裙下有间隔。 [ankle](browser/ankle.png) | 保踝口。 |
| ↳ screenRight |  | 100 | 远足在后且被裙影遮更多，未镜像近足。 [ankle](browser/ankle.png) | 保远近。 |
| 上半身 | 9 | 100 | 扇/白胸/蓝袖/帽可分，粗辫和胸坠不足是形制问题。 [upper](browser/upper.png) | 保持肤白布和蓝发色差。 |
| 下半身 | 9 | 100 | 手包链、袋、穗与右披袖之间仍各有前后，中央挂串未误画成裙纹。 [lower](browser/lower.png) | 补遗漏挂件时保持独立根。 |

## 设计还原

算术分 90.17；最终 90.17；门槛 95；needs_repair

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| A-Pose 三视图 | 10 | 100 | 前侧背可校白身、蓝裙、深披布和帽侧归属；不据背面生成纹添加隐藏背绣或改中性站姿。 [ref-a-pose](browser/ref-a-pose.png) | 保标准动作与已见范围。 |
| 标准人体参考 | 5 | 100 | 抬扇、垂手提链及交错腿意图保留，自然角度微差不扣。 [ref-body-standard](browser/ref-body-standard.png) · [structure](browser/structure.png) | 保两手用途。 |
| 发型分解 | 15 | 80 | 胸辫过细、双侧大松卷展开不足，额前束改成长斜帘。 [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) · [hair](browser/hair.png) · [head](browser/head.png) | 先主轮廓和粗辫，再短额尖。 |
| 服装单件与节点 | 17 | 81 | 白身/蓝裙/低肩披片仍在；兜垂布量、宽内摆和高跟形差有直接证据。 [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [ankle](browser/ankle.png) | 不恢复阶梯，重建兜腹与实际已见内摆/鞋跟。 |
| 逐层叠穿 | 18 | 100 | 当前实际各步可见身体→裙→上装→鞋→发饰，白中心在蓝裙前，披袖在外，不把辅助白长袖盖原露肩。 [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) · [clothing-fit](browser/clothing-fit.png) | 保真实叠穿。 |
| 配饰细节 | 15 | 76 | 帽、扇、包与中前四瓣串存在；腰独立组、白片菱串/前踝链、胸主坠不足，均只在本图记一次。 [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) · [upper](browser/upper.png) · [lower](browser/lower.png) · [ankle](browser/ankle.png) | 逐挂点补形，章内三块白形以原作而非生成白星为准。 |
| 标准立绘 | 20 | 100 | 斜帽持扇提包与蓝白长裙身份保留；粗辫/松卷、兜褶和遗漏挂件均按最直接分解图扣，整图不重复。 [ref-standard](browser/ref-standard.png) · [overall](browser/overall.png) | 保动作，修已列主组。 |

## 画风与细节接近

算术分 96.64；最终 96.64；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 蓝发、深织物、白内衣与金硬件有基本区分，具体面差在对应区域计。 [overall](browser/overall.png) · [stage-1x](browser/stage-1x.png) | 保全套色面主次。 |
| 发型单件 | 10 | 86 | 长浅丝连续，卷面体积不足。 [hair](browser/hair.png) | 缩丝改宽腹/暗返面。 |
| 上装单件 | 10 | 94 | 两袖长尖楔有硬板感。 [top](browser/top.png) | 减长硬谷。 |
| 下装单件 | 10 | 90 | 白蓝主裙长亮谷偏齐且贯幅。 [bottom](browser/bottom.png) | 宽主面配短谷。 |
| 头 | 8 | 100 | 紫膜、暖肤与短鼻口分色，眼白没被亮点吃满。 [head](browser/head.png) | 保眼口短信息。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保小暖影。；保短接触影。 |
| ↳ screenLeft |  | 100 | 暖肩和浅金袖口区别于白胸，未粗黑绕肩。 [shoulder](browser/shoulder.png) | 保小暖影。 |
| ↳ screenRight |  | 100 | 右裸肩上口金条短硬亮，肤面与布暗分离。 [shoulder](browser/shoulder.png) | 保短接触影。 |
| 颈 | 6 | 100 | 白领弱蓝影与肤颈不同，金链硬边短，未把领全描黑。 [neck](browser/neck.png) | 保领前层次。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保持肘内短边。；修面时保臂轴。 |
| ↳ screenLeft |  | 100 | 长楔已在top计，局部肘内遮边未穿白腕。 [elbow](browser/elbow.png) | 保持肘内短边。 |
| ↳ screenRight |  | 100 | 右肘方向可辨，长袖硬折统一在top扣。 [elbow](browser/elbow.png) | 修面时保臂轴。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保白手套非肤手。；保软布/金属差。 |
| ↳ screenLeft |  | 100 | 白指短紫影区分扇金骨，线在遮点断。 [wrist](browser/wrist.png) | 保白手套非肤手。 |
| ↳ screenRight |  | 100 | 下垂白手套掌/指用短影，金链不吞指。 [wrist](browser/wrist.png) | 保软布/金属差。 |
| 脚踝 | 6 | 94 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 修近鞋短光。；保已见暗面。 |
| ↳ screenLeft |  | 94 | 近鞋蓝亮条整，脚背中间面少。 [ankle](browser/ankle.png) | 修近鞋短光。 |
| ↳ screenRight |  | 100 | 远鞋受裙影，亮少且没有另画隐藏鞋底。 [ankle](browser/ankle.png) | 保已见暗面。 |
| 上半身 | 9 | 100 | 扇面径向分区与白骨不同，金属小环独立；发衣问题各归本区。 [upper](browser/upper.png) | 保扇面分色，避免加密花。 |
| 下半身 | 9 | 100 | 包白壳与金框/链节有硬软分工，裙/鞋问题已分别计。 [lower](browser/lower.png) | 保白壳浅影。 |

## 独立素体

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 原生比例与几何体面 | 20 | 100 | 默认素体的胸腰髋与N1/N4交错投影对照，角色躯干/臂腿段无可证失衡。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保自然适配。 |
| 双侧关节与肢段连续 | 25 | 100 | 独立躯干、双臂、双手、前后腿的肩肘腕髋膝踝首尾相连，未见重复关节。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保真实接点。 |
| 重心、动作自然度与接触 | 20 | 100 | 近腿承重、远足后退可成立；抬掌夹扇与垂指提链的掌轴各自明确。 [structure](browser/structure.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保足底与手用途。 |
| 原生轮廓、线条和肤面 | 20 | 100 | 臂腿暖浅面与短膝影随轴，肘窝没有整横粗线切断臂。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保短影不添肌理。 |
| 标准立绘姿态还原 | 15 | 100 | 抬扇在胸旁、另一手下垂与交错腿均符合原作动作，不拿木偶精确角度扣自然适配。 [structure](browser/structure.png) · [ref-body-standard](browser/ref-body-standard.png) | 保原动作。 |

## 带衣结构

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 轮廓、比例与几何体面 | 20 | 100 | 白身围胸腰、裙根接腰带、披袖绕两臂，卸加后无额外身体尺度跳变。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) | 修兜量/鞋形时锁人体。 |
| 关节层次与转折 | 20 | 100 | 裸肩到袖口、肘到白腕、露踝到鞋口连续；未出现衣边制造断腕或多肘。 [clothing-fit](browser/clothing-fit.png) · [shoulder](browser/shoulder.png) · [elbow](browser/elbow.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保接口。 |
| 承重、重心与肢体接触 | 20 | 100 | 扇有指夹点、包链分别挂指/包梁，两鞋支持交错腿，挂串接腰。 [wrist](browser/wrist.png) · [lower](browser/lower.png) · [ankle](browser/ankle.png) · [clothing-fit](browser/clothing-fit.png) | 补饰件各有真实根。 |
| 衣物层叠、受力与褶向 | 25 | 100 | 现长披片和裙可各追腰/肩根，虽原作兜形不足但不等于当前拓扑不成立；无第二个已证受力矛盾。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) | 按设计改兜而非复制扣分。 |
| 轮廓收笔、明暗与材质转面 | 15 | 100 | 衣裙主要明暗仍对应前后面，表面硬谷归style，未另证实照明让躯干反折。 [top](browser/top.png) · [bottom](browser/bottom.png) · [lower](browser/lower.png) | 保持几何与接触遮挡。 |

## 必审装配与接口

- nativeCalibration：complete。固定N1–N5正式组完整，未用替换旧预览。 保同一标尺。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png)
- faceOnAI：complete。角色face换为N1后脸框确变而眼口/发衣锁定；颊领无双缘，复原原脸。 保分槽。 [avatar-face](browser/avatar-face.png)
- faceOnNative：complete。N1换角色face时发/原生眼口保持，首末恢复原脸与耳。 保相容同姿态。 [avatar-face](browser/avatar-face.png)
- expressionOnAI：complete。角色换N1 features后眼口变化，帽发和脸外轮锁定，复原紫瞳微笑。 保眼口锚点。 [avatar-features](browser/avatar-features.png)
- expressionOnNative：complete。原生换入紫瞳小口后脸外轮/发未变，复原原生眼口。 保表情独立。 [avatar-features](browser/avatar-features.png)
- restoration：complete。两方向两槽首末目视一致，plan0/2与3/5各层列表相同。 保图与层复核。 [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png)
- layering：complete。卸上装保手套/扇/包与身体，卸下装露交错腿，上下装还原；卸饰件后帽/扇/包消失而衣体留。 修形不改槽所属。 [clothing-fit](browser/clothing-fit.png)
- bodyComparators：complete。默认校躯干，N1/N4与角色同类交错腿投影校膝踝，独立臂手层校两侧动作。 不由长裙遮住段虚构关节缺陷。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png)

## Fashion 分册逐件核对

| 章节与部件 | 侧别 | 结论与图证 | 修改或保留意见 |
| --- | --- | --- | --- |
| ai-reference/qwen/fashion-design/01-face.md#2.1 脸形与肤面 | 脸 | fits：暖肤尖圆颏与蓝发分开，外轮完整。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保颊发单缘。 |
| ai-reference/qwen/fashion-design/01-face.md#2.2 画面左眼 | 画左眼 | fits：左紫瞳在睑内，发边未透眼白。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保受发露量。 |
| ai-reference/qwen/fashion-design/01-face.md#2.3 画面右眼 | 画右眼 | fits：右紫瞳与耳前发留隙，视线与左相同。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保近远差。 |
| ai-reference/qwen/fashion-design/01-face.md#2.4 细眉与鼻 | 眉鼻 | fits：细眉在发下断，鼻短暖记未接眼口。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保轻信息。 |
| ai-reference/qwen/fashion-design/01-face.md#2.5 嘴与腮红 | 嘴颊 | fits：小笑口与淡颊独立，无大牙排。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保柔和小笑。 |
| ai-reference/qwen/fashion-design/01-face.md#2.6 颈、露耳与画面右露肩 | 颈耳肩 | fits：白立领含颈，右耳/裸肩在蓝发和低袖间可见。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保露肤。 |
| ai-reference/qwen/fashion-design/01-face.md#2.7 画面左持扇手套 | 画左手 | fits：白手套前指盖扇轴，袖口在后。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保握点。 |
| ai-reference/qwen/fashion-design/01-face.md#2.8 画面右提包手套 | 画右手 | fits：白手套下垂提两链，指后金线断开。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保链的遮段。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.1 发冠与偏分 | 冠顶 | fits：偏冠压于斜帽后，分缝不穿帽。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保冠体。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.2 刘海 | 额前 | defect：数束下落额尖被长斜帘读法取代。 [head](browser/head.png) · [ref-standard](browser/ref-standard.png) | 按原作重分叶尖。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.3 画面左包脸短发 | 画左鬓 | fits：鬓与帽带/耳挂能分，扇遮住下段。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补扇后整束。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.4 画面右鬓发与后束侧编 | 画右耳后 | fits：侧编与胸辫邻接方向可追，后环隐藏部分不强加。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保露耳和横编方向。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.5 画面右垂胸粗辫 | 右胸辫 | defect：细扭绳远小于原粗节组。 [hair](browser/hair.png) · [upper](browser/upper.png) · [ref-standard](browser/ref-standard.png) | 加粗并逐节交错。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.6 长后发与两侧卷尾 | 后发双侧 | defect：外轮廓缺原宽松环展开，现细长束偏直。 [hair](browser/hair.png) · [ref-standard](browser/ref-standard.png) | 先大卷负形再短丝。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.1 白立领与斜领片 | 领 | fits：白立领/斜片与金链分开，背领隐藏不补。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保领外低袖。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.2 白胸身与长中心裙片 | 白身白片 | fits：白胸到白中心片连续，腰带遮中接点，无额外围裙荷叶。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保白片在蓝裙前。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.3 蓝色长裙两侧片 | 蓝裙 | fits：两侧蓝裙腰起，右露量更大；表面谷硬已在style记录。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保裙片量，改面。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.4 内裙上层浅荷叶 | 浅内摆 | defect：浅层太薄成横波条，宽回折量不足。 [bottom](browser/bottom.png) · [ref-standard](browser/ref-standard.png) | 扩大已见宽褶。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.5 内裙下层紫灰摆 | 紫灰内摆 | defect：下层色深和高低不足，与上浅层近同白。 [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) | 露出后下紫灰面。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.6 画面左垂披袖 | 左披袖 | fits：扇后长深袖外尖、白腕口分别成立。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保左袖非翼。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.7 画面右低肩披袖 | 右披袖 | defect：低肩还在，阶梯已去；原兜腹和回拢布量仍不足。 [top](browser/top.png) · [revision](browser/revision.png) · [ref-standard](browser/ref-standard.png) | 由臂/腰之间做软兜。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.8 裙与披袖的金色边纹 | 裙袖金纹 | fits：裙底几何与披边各有少量不同金纹，未穿手包；精确细纹简化不扣。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保纹依布面断。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.9 露踝与袜面判定 | 露踝 | fits：裸踝暖色与远足裙影区分，无无据高袜。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不强添袜口。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.10 画面左饰章蓝高跟鞋 | 近鞋 | defect：鞋头偏圆平、后粗跟识别不足。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 重建头/背/跟。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.11 画面右饰章蓝高跟鞋 | 远鞋 | defect：与近鞋同族但高跟前后层不够，未另画隐藏底纹。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 依远足轴改，勿镜像。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.1 斜戴深蓝小帽与白褶边 | 帽 | fits：斜蓝小帽和后白褶边可分，非冠环。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保帽发压边。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.2 帽前蓝白徽章与金框 | 帽章 | fits：蓝白小章有金角，白形可概括，不采辅助白星。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保三块标形概念。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.3 帽侧绸结与下垂带 | 帽带 | fits：浅结与两垂带在帽下、耳侧，色浅于发。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保非长发。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.4 帽侧菱珠长穗 | 帽穗 | fits：帽带下蓝菱/穗与耳坠位置不同。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保挂带不挂耳。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.5 画面左耳坠 | 左耳坠 | fits：小分叉金滴在帽带旁，未与右长滴镜像。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保被鬓遮挂点。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.6 画面右耳坠 | 右耳坠 | fits：耳钉下细金长滴在露耳侧，发遮部分不透出。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保短链与肤隙。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.7 领口三组盘扣 | 盘扣 | fits：多组横扣沿白襟，领下蓝点与链独立。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保扣压白衣。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.8 项链链条与蓝菱主坠 | 胸主坠 | defect：蓝菱主面偏小，难与小扣点拉开主次。 [neck](browser/neck.png) · [ref-standard](browser/ref-standard.png) | 落实大蓝菱金座。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.9 蓝腰带与画面左花形结 | 腰左 | defect：蓝腰带在但左花/斜带缺少独立形。 [upper](browser/upper.png) · [ref-standard](browser/ref-standard.png) | 补左花带根。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.10 画面右辫尾大蓝结 | 辫尾结 | fits：双翼结在末节前，尾带可见且未压包前。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 补粗辫时保结压根。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.11 画面右腰圆章 | 腰右章 | defect：结附近未形成独立蓝白金框腰章。 [upper](browser/upper.png) · [ref-standard](browser/ref-standard.png) | 在结下落实露章。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.12 画面左斜系带菱坠长穗 | 左腰斜串 | defect：缺从左花斜落的蓝金带和菱穗，现中前串不能替代。 [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) | 补独立根与斜带。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.13 中前四瓣结长挂饰 | 中前串 | fits：镂空四瓣金结/蓝菱/长穗可见，孔透白底。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保独立挂串。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.14 画面右披袖近腰带端穗 | 右披片串 | defect：原右披布上的独立金结蓝穗未落实。 [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) | 补已见四瓣与穗。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.15 画面左披袖最下角穗 | 左袖角 | fits：左尖角穗小而有根，没有落出画框。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保角点。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.16 画面右披袖最下角穗 | 右袖角 | fits：右长角下小穗比包低，链根接角。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保两角高低。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.17 白蓝手包袋身与金包口 | 包壳 | fits：白钟形袋/金梁/细竖框可分，包后未知不补。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保包底厚度。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.18 手包双链提手 | 包链 | fits：两链分别连梁两端并受重斜落，夹指遮段断。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保各端。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.19 手包蓝白圆章 | 包章 | fits：浅紫蓝章在白包中央，金角不穿下结。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不采生成星标替换原三白形。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.20 手包下菱珠、蓝结与长穗 | 包穗 | fits：蓝结压长穗根，底穗超袋底且非裙纹。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保两层。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.21 折扇扇面与金边 | 扇面 | fits：展开扇角与宽浅亮区可见，少花不成噪声。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保扇非圆盾。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.22 折扇浅骨与轴端长穗 | 扇骨穗 | fits：放射骨共轴入握点，柄下穗与腰串分开。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保骨止指遮点。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.23 画面左踝蓝珠链 | 近踝链 | defect：前裸踝未读到原独立蓝珠链。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 补蓝珠金连点，不强补远踝。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.24 中心白裙底菱串装饰 | 白片底串 | defect：下部仅淡花，原纵蓝金菱串缺。 [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) | 在白片内补串及细尾。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.25 帽侧浅紫花状圆瓣 | 帽侧花瓣 | fits：浅紫圆瓣根在章旁，和长带不同形；不按生成图凑瓣数。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保短叠瓣不穿章。 |

## 逐项返修与复验

### qw26-braid · 右胸粗辫

design/ref-drawing-study-01-hair；画右；右肩前到腰结；实际层 front-hair。

依据：standard；3.5；01-06。原作胸辫有饱满交错的大节，现稿是很细的长扭绳，1×粗辫这一主要发组明显弱化。

扣分：design/ref-drawing-study-01-hair/whole 扣 7。

修改：保单辫起落点，重建宽窄错落的三股大节，腰结盖末节。

复验：1×先读粗辫，4×每节短遮边只到下一节。

[hair](browser/hair.png) · [upper](browser/upper.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### qw26-outer-curls · 两侧松卷外轮廓

design/ref-drawing-study-01-hair；双侧；扇后画左和右肩外至腰；实际层 back-hair。

依据：standard；3.6；01-05。原作双侧大松环外飘、右侧有多层宽卷；现稿左侧偏直且窄，右外侧多是细长条线束，缺少主要宽卷与孔洞的展开。只核原作已见外轮廓，不要求生成背图全部层数。

扣分：design/ref-drawing-study-01-hair/whole 扣 8。

修改：先做宽松卷剪影及大负形，再压身体/披袖，保左右不同飘势。

复验：1×能分松卷与粗辫，4×孔洞真正透底。

[hair](browser/hair.png) · [overall](browser/overall.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### qw26-bangs · 额前下落束

design/ref-drawing-study-01-hair；前额；额中及画右斜额发；实际层 front-hair。

依据：standard；3.2；01-03。当前额发以大斜长帘为主，原作左密右空的数束下落叶尖与中尖束读法不足；自然头角调整不扣。

扣分：design/ref-drawing-study-01-hair/whole 扣 5。

修改：保左密右空，分出几片不等宽叶尖，勿把整片从冠斜盖到右耳。

复验：1×额空和束尖同时可见，4×发不穿眼。

[head](browser/head.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### qw26-drape · 右低肩披袖大兜褶

design/ref-drawing-study-02-garment-parts；画右；右肘至髋下、手包后；实际层 top。

依据：standard；4.7；02肩口与披片。本轮已去掉旧三段阶梯金边，这是明确改善；现稿改为长直垂片，原作在前臂附近向腰回拢的深兜褶/布量仍不足，披布动作从兜垂变成直挂。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 9。

修改：保持低肩上口，围真实前臂与腰侧定大兜腹和回折口，下面再接长尖角，不恢复硬台阶。

复验：1×有低肩和柔软兜垂，4×每条回折归同一披片并在遮边止。

[revision](browser/revision.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### qw26-inner-hem · 浅与紫灰两层内摆

design/ref-drawing-study-02-garment-parts；下摆；蓝裙下沿；实际层 bottom。

依据：standard；4.4/4.5；02摆口剖面。当前内摆主要读为两圈很薄的近白横波浪；原作露出的宽浅褶与更低紫灰褶有较明显高低和色面，尤其画左。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 5。

修改：保蓝裙前压，增加原作已露出的宽浅回折与后下紫灰面，勿凭辅助图新增隐藏层数。

复验：1×蓝主裙/浅内摆/后紫灰摆三类可分，4×层间不双描。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### qw26-shoe-shape · 双蓝高跟鞋形

design/ref-drawing-study-02-garment-parts；双足；两鞋头与跟；实际层 shoes。

依据：standard；4.10/4.11；04鞋多视仅辅助。现稿鞋头短圆、底面较整，粗跟的前后高低不够明确，原作尖圆鞋头与后跟关系弱化。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 5。

修改：在现足轴上分别重建鞋头、脚背口与后粗跟，不镜像远脚。

复验：1×能读高跟而非圆平鞋，4×跟根与足后连续。

[ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### qw26-waist-ornaments · 腰部独立饰件组

design/ref-drawing-study-04-accessories；腰两侧；左腰斜带、右腰章与披片挂串；实际层 accessories。

依据：standard；5.9/5.11/5.12/5.14。现稿宽腰带主要是直线与中菱，左花结/斜蓝金带、右腰蓝白章、右披片上独立金结蓝穗都未形成原作可见的独立物件；中央四瓣长挂串仍在，不能用它替代其余多处。

扣分：design/ref-drawing-study-04-accessories/whole 扣 14。

修改：分别按原作已见挂点补左花斜带、结下蓝白腰章、右披片金结穗；先分物件再画少量纹。

复验：1×上述位置各自能辨，4×链/带起点各有所属，不共接中央串。

[upper](browser/upper.png) · [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### qw26-small-ornaments · 裙底菱串和前踝珠链

design/ref-drawing-study-04-accessories；画左下部；白前片下段及前踝；实际层 accessories。

依据：standard；5.23/5.24。白前片下段缺独立纵列蓝金菱串，前踝也未读出原作的蓝珠链；淡花和鞋头一小亮记不能替代两件。

扣分：design/ref-drawing-study-04-accessories/whole 扣 6。

修改：补白片内纵菱与前踝蓝珠/金连点，后踝未见处不强加链。

复验：1×定位可辨且不抢脸，4×菱尾不出白片、珠后链止腿侧。

[lower](browser/lower.png) · [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### qw26-chest-jewel · 胸前大蓝菱主坠

design/ref-drawing-study-04-accessories；胸前；领下白胸；实际层 accessories。

依据：standard；5.8；02领胸特写。现稿领下以小蓝菱/细金轮廓和短穗为主，原作较大的蓝菱主坠与盘扣蓝点的大小分工不够明确。

扣分：design/ref-drawing-study-04-accessories/whole 扣 4。

修改：保盘扣另件，把主坠蓝面与金四角座单独落实在链下，不把两蓝点合一。

复验：1×大主坠与小扣点分明，4×链到领点止。

[neck](browser/neck.png) · [upper](browser/upper.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### qw26-int-hair · 蓝发细亮线密度

integration/hair；双侧；额发及右外卷；实际层 front-hair/back-hair。

依据：同轮N4卷发10、1014731-482/402。原尺寸的多条长浅丝压过主发面，发与深披片靠细线堆叠分开，同轮原生大束与内孔先读的层次更稳定。

扣分：integration/hair/whole 扣 4。

修改：先分宽主面，减少并排长浅丝。

复验：1×主卷先于细丝，发/布不混成亮网。

[hair](browser/hair.png) · [stage-1x](browser/stage-1x.png)

### qw26-style-hair · 长发表面转折

style/hair；双侧；前斜发和右长发；实际层 front-hair/back-hair。

依据：N4同轮卷发与1014731-402。连续平行亮线多且长，卷腹/内返宽面不足，发束呈条丝纹；原生短亮在弯折处中止、暗孔和宽中间面更明确。

扣分：style/hair/whole 扣 14。

修改：减贯长线，用宽亮腹/窄暗返面转折，细丝只在分叉后出。

复验：4×亮不贯穿整卷，1×有松软体积。

[hair](browser/hair.png) · [head](browser/head.png)

### qw26-style-top · 披袖硬折表面

style/top；双侧；双肘下与袖长边；实际层 top。

依据：N1白衣面、N3/N5深裙与1043298-421衣面。披袖下半多条尖长浅楔，局部明暗边同强，布面较硬；原生宽面与短谷错开。

扣分：style/top/whole 扣 6。

修改：主兜与大垂片先铺宽面，内弯短谷减长。

复验：1×是软披布，4×短谷有受力起止。

[top](browser/top.png) · [elbow](browser/elbow.png)

### qw26-style-bottom · 蓝白裙长亮谷

style/bottom；下身；裙前片及蓝侧片；实际层 bottom。

依据：N1 top1、N3/N5 bottom2；1017290-421长白裙。长白窄亮谷和蓝侧的直楔贯幅较多，均匀硬条强于腰起的宽主折；本轮右披片改善不等于裙面材质已接近。

扣分：style/bottom/whole 扣 10。

修改：主裙用几组宽主面，长谷错长停，白面保轻影而非满幅刀条。

复验：1×白布先读宽面，4×折谷止于自己的片。

[bottom](browser/bottom.png) · [lower](browser/lower.png)

### qw26-style-shoe · 蓝鞋亮面

style/ankle；画左前足；近鞋头与脚背；实际层 shoes。

依据：N3 shoes1、N5 shoes15。近鞋以整片亮短弧/硬条切暗蓝，脚背中间面少，原生深鞋的弧面与短硬反光分工更清楚。

扣分：style/ankle/screenLeft 扣 6。

修改：保持鞋章位置，补随脚背转的中间面，缩硬光。

复验：1×鞋面圆转，4×亮不跨鞋口。

[ankle](browser/ankle.png)

