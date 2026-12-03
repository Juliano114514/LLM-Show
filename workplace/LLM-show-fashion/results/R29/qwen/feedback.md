# R29 · Qwen v2 评审

评委 /root/fashion_judge · 2026-12-02-regional-v2 · seed 1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487

规则、成品、素体、分层、原生与图证指纹见 review.json；取证者 /root。

裁定：passed。还原取低值 95.62；人体结构取低值 100。

## 融入

算术分 99.8；最终 99.8；门槛 98；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 斜帽、蓝卷单辫、白蓝长裙、扇与包在1×成组，新兜不移手。 [overall](browser/overall.png) · [stage-1x](browser/stage-1x.png) | 保身份任务。 |
| 发型单件 | 10 | 98 | 粗节大孔在，冠密丝/右卷硬返略抢主面。 [hair](browser/hair.png) | 减次丝。 |
| 上装单件 | 10 | 100 | 白立领胸与低肩口、白套及长披袖分，新兜另属bottom。 [top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) | 保top锚点。 |
| 下装单件 | 10 | 100 | 新腰→前臂短回兜和自由垂片可读，白片压蓝裙、两内摆在后。 [bottom](browser/bottom.png) · [revision](browser/revision.png) | 关闭旧长直披缺兜，保新层。 |
| 头 | 8 | 100 | 帽发/肤耳/紫眼口分，双向换槽可用。 [head](browser/head.png) · [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png) | 保头槽。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 不补隐肩。；保肤窗。 |
| ↳ screenLeft |  | 100 | 扇后低肩根受遮，暖肤与白领/金口连续。 [shoulder](browser/shoulder.png) | 不补隐肩。 |
| ↳ screenRight |  | 100 | 肩肤窗在金低口上，粗辫压前。 [shoulder](browser/shoulder.png) | 保肤窗。 |
| 颈 | 6 | 100 | 短暖颈入冷白领，领扣与胸坠分。 [neck](browser/neck.png) | 保肤领缝。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保肘轴。；保锚不移手。 |
| ↳ screenLeft |  | 100 | 屈肘到持扇腕连续，披返非肤臂。 [elbow](browser/elbow.png) | 保肘轴。 |
| ↳ screenRight |  | 100 | 低肩到垂腕连续，新兜在臂后/下。 [elbow](browser/elbow.png) | 保锚不移手。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保握点。；保两根。 |
| ↳ screenLeft |  | 100 | 套指夹轴，浅骨遇指断。 [wrist](browser/wrist.png) | 保握点。 |
| ↳ screenRight |  | 100 | 长套指提双链，链各落金梁端。 [wrist](browser/wrist.png) | 保两根。 |
| 脚踝 | 6 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 保足根。；不添无据袜口。 |
| ↳ screenLeft |  | 100 | 前踝真肤入蓝鞋，缺珠仅设计记。 [ankle](browser/ankle.png) | 保足根。 |
| ↳ screenRight |  | 100 | 远踝裙遮少露，鞋头/跟仍完整可追。 [ankle](browser/ankle.png) | 不添无据袜口。 |
| 上半身 | 9 | 100 | 扇骨/白手套/胸辫/低袖口与包链各有前后。 [upper](browser/upper.png) | 保抓提点。 |
| 下半身 | 9 | 100 | 三腰串/包穗/披角穗异根异高，新内摆不吞鞋尖跟。 [lower](browser/lower.png) · [clothing-fit](browser/clothing-fit.png) | 保挂根。 |

## 设计还原

算术分 95.62；最终 95.62；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| A-Pose 三视图 | 10 | 100 | 生成背编/白袖仅辅助，标准低肩、手套、偏额优先。 [ref-a-pose](browser/ref-a-pose.png) | 不补未知背装。 |
| 标准人体参考 | 5 | 100 | 持扇与提包双腕任务、胸髋偏转、近承后退可追。 [ref-body-standard](browser/ref-body-standard.png) | 自然差零扣。 |
| 发型分解 | 15 | 94 | 粗辫/松孔在，额数叶中尖仍弱。 [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) | 只修额叶不退粗辫。 |
| 服装单件与节点 | 17 | 91 | 新bottom软兜回腰、短根折与自由垂段成立；两内摆错宽改进但总厚量仍窄，鞋头跟分段不足。 [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) · [bottom](browser/bottom.png) · [revision](browser/revision.png) · [clothing-fit](browser/clothing-fit.png) | 关闭旧兜缺形，保新兜增已露内摆/修鞋形。 |
| 逐层叠穿 | 18 | 100 | top上口/前臂为锚，bottom兜与裙真实同层；卸件分开。补证12姿证接边和脚不脱。 [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) | 见compatibility-visual-note.md绑定本轮12补板；不把补板冒作标准26板。 |
| 配饰细节 | 15 | 87 | 腰花斜带/章/中串/披低结仍异根，原三白章不改生成星；前底菱/踝珠及胸主菱仍弱。 [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保腰组修实际缺件。 |
| 标准立绘 | 20 | 100 | 身份/扇包任务齐，新深短回兜可读，不再用旧直返形评分。 [ref-standard](browser/ref-standard.png) | 保原动作。 |

## 画风与细节接近

算术分 96.04；最终 96.04；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 暖肤、白套布、蓝发披布与哑金有不同反光尺度。 [overall](browser/overall.png) | 保材料分工。 |
| 发型单件 | 10 | 88 | 冠长线/松卷硬返余项在，粗节可读。 [hair](browser/hair.png) | 宽面短谷。 |
| 上装单件 | 10 | 86 | 披袖密尖长楔仍强。 [top](browser/top.png) | 减次折。 |
| 下装单件 | 10 | 90 | 兜静面与内摆有改善，白片/蓝侧长硬谷仍多。 [bottom](browser/bottom.png) | 保新兜修余谷。 |
| 头 | 8 | 100 | 紫膜深睫/浅鼻短口与暖颊分，小帽硬章只局部亮。 [head](browser/head.png) | 保眼窗。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保暖面。；保软肤。 |
| ↳ screenLeft |  | 100 | 肤短暖影区别白领和金口。 [shoulder](browser/shoulder.png) | 保暖面。 |
| ↳ screenRight |  | 100 | 裸肩宽浅面不画黑筋。 [shoulder](browser/shoulder.png) | 保软肤。 |
| 颈 | 6 | 100 | 白领内短冷暗、细金边与暖颏影各分。 [neck](browser/neck.png) | 保短影。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 不重扣。；保材料。 |
| ↳ screenLeft |  | 100 | 白内口冷短影、深布硬谷仅top记。 [elbow](browser/elbow.png) | 不重扣。 |
| ↳ screenRight |  | 100 | 套冷白与肤暖面分，兜静面不描骨。 [elbow](browser/elbow.png) | 保材料。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保白套。；保提点。 |
| ↳ screenLeft |  | 100 | 手套短紫缝/浅掌影与浅金骨分。 [wrist](browser/wrist.png) | 保白套。 |
| ↳ screenRight |  | 100 | 长套宽面短缝、双链小亮分，不满掌金线。 [wrist](browser/wrist.png) | 保提点。 |
| 脚踝 | 6 | 94 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 扩大中蓝。；保少露光。 |
| ↳ screenLeft |  | 94 | 前鞋整亮弧偏强。 [ankle](browser/ankle.png) | 扩大中蓝。 |
| ↳ screenRight |  | 100 | 远鞋暗蓝少量浅边，未补整圈强亮。 [ankle](browser/ankle.png) | 保少露光。 |
| 上半身 | 9 | 100 | 蓝扇宽浅面和稀花/细骨分，肩金口为局部硬边。 [upper](browser/upper.png) | 保扇宽面。 |
| 下半身 | 9 | 100 | 金结孔透实际布底，蓝穗两面与白包金梁不同；裙谷仅bottom计。 [lower](browser/lower.png) | 保小件材差。 |

## 独立素体

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 原生比例与几何体面 | 20 | 100 | 默认体与N1/2/5校胸腰髋、长肢投影，自然头身。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png) | 保固定体。 |
| 双侧关节与肢段连续 | 25 | 100 | 屈持扇肘/垂提包腕与膝胫踝足连续，裸关节不由衣代。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png) | 保轴。 |
| 重心、动作自然度与接触 | 20 | 100 | 近足承、后足退，扇提包和胸髋偏互相平衡。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png) | 保落点。 |
| 原生轮廓、线条和肤面 | 20 | 100 | 暖肤宽面/短内肘膝影，未见断带或反关节。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png) | 保肤。 |
| 标准立绘姿态还原 | 15 | 100 | 双手任务不同、交错足自然，A中立不覆盖标准。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png) | 自然差零扣。 |

## 带衣结构

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 轮廓、比例与几何体面 | 20 | 100 | 白胸贴体、蓝披袖外量/套分，裙不代腿，内摆厚量只design记。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 锁身体修衣。 |
| 关节层次与转折 | 20 | 100 | 套腕出袖，鞋踝顺实际腿轴；补证12姿裙底不截足。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 保出口。 |
| 承重、重心与肢体接触 | 20 | 100 | 扇夹轴、两包链与腰披串各有根，新bottom兜锁腰/前臂。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 保真实锚。 |
| 衣物层叠、受力与褶向 | 25 | 100 | 新兜在腰与前臂间短回拢再自由垂，12姿接边连续；卸bottom只去此兜与裙，top掌不动。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 保新兜，补证附注逐姿。 |
| 轮廓收笔、明暗与材质转面 | 15 | 100 | 主衣转向顺肩臂腰裙，余硬密谷仅style；无另证反骨/悬空阴影。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 不重扣表现简化。 |

## 必审装配与接口

- nativeCalibration：complete。R29唯一五套，N1/4卷校腹/谷，N2/4/5浅衣与N3披肩校短根暗，N2裙5/N5裙6校宽内摆。 不重抽。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png)
- faceOnAI：complete。换N1脸后颌耳肤变，角色紫眼短口与帽发留。 保face单槽。 [avatar-face](browser/avatar-face.png)
- faceOnNative：complete。N1换角色脸，原眼口/发/耳饰留。 保双向。 [avatar-face](browser/avatar-face.png)
- expressionOnAI：complete。N1眼口换入，角色肤耳/帽发未动。 保features独立。 [avatar-features](browser/avatar-features.png)
- expressionOnNative：complete。角色小紫眼短笑换入N1，原脸鼻/发饰留。 保锚点。 [avatar-features](browser/avatar-features.png)
- restoration：complete。四组三态首末肤沿/眼口恢复，主体无旧槽残影。 保同位。 [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png)
- layering：complete。卸top去领胸/腰饰及长披袖，bottom新兜仍在；卸bottom去裙兜，top前臂/白套扇包留；卸饰去帽扇包，衣套/腰组留，加回同态。 新兜实际bottom，top口只定位；补证不改主契约。 [clothing-fit](browser/clothing-fit.png)
- bodyComparators：complete。默认校躯干，原生双臂校肘腕，N1/2/5校膝踝，木偶只定任务。 裸/衣分评。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png)

## Fashion 分册逐件核对

| 章节与部件 | 侧别 | 结论与图证 | 修改或保留意见 |
| --- | --- | --- | --- |
| ai-reference/qwen/fashion-design/01-face.md#2.1 脸形与肤面 | 脸 | fits：暖圆颊/尖颏，短鬓前长发后。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保肤边。 |
| ai-reference/qwen/fashion-design/01-face.md#2.2 画面左眼 | 左眼 | fits：紫窗被额帘局遮仍读瞳睫。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不穿发。 |
| ai-reference/qwen/fashion-design/01-face.md#2.3 画面右眼 | 右眼 | fits：较开紫窗/短睫与小亮分。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保侧别。 |
| ai-reference/qwen/fashion-design/01-face.md#2.4 细眉与鼻 | 眉鼻 | fits：短浅眉/鼻小记遇发止。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保留白。 |
| ai-reference/qwen/fashion-design/01-face.md#2.5 嘴与腮红 | 嘴颊 | fits：短粉笑和暖颊。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不放大露牙。 |
| ai-reference/qwen/fashion-design/01-face.md#2.6 颈、露耳与画面右露肩 | 颈耳肩 | fits：颈入白领、右耳肩露、低金口在下。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保肤窗。 |
| ai-reference/qwen/fashion-design/01-face.md#2.7 画面左持扇手套 | 扇手 | fits：白套指夹扇轴，骨遇指断。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保抓握。 |
| ai-reference/qwen/fashion-design/01-face.md#2.8 画面右提包手套 | 包手 | fits：白长指提双链至梁两端。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保重量。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.1 发冠与偏分 | 冠 | defect：偏冠受帽压，密浅丝余项。 [hair](browser/hair.png) | 宽中面。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.2 刘海 | 额叶 | defect：长斜帘主导，短叶中尖弱。 [hair](browser/hair.png) | 左密右空拆叶。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.3 画面左包脸短发 | 左鬓 | fits：包颊短卷与帽尾/耳链分，扇遮下段。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补遮后。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.4 画面右鬓发与后束侧编 | 侧收束 | fits：耳前鬓/耳后侧编方向分。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补整背冠辫。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.5 画面右垂胸粗辫 | 粗辫 | fits：宽节交错，末被大蓝结压。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保节与短压。 |
| ai-reference/qwen/fashion-design/02-hair.md#3.6 长后发与两侧卷尾 | 松卷 | defect：大小孔在，返面硬折仍齐。 [hair](browser/hair.png) | 宽腹短谷。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.1 白立领与斜领片 | 领 | fits：白立领斜襟/金纹和低肩口不同。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保短暗。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.2 白胸身与长中心裙片 | 白片 | defect：胸至长片连，底菱串未读出。 [bottom](browser/bottom.png) | 保白补串。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.3 蓝色长裙两侧片 | 蓝裙 | defect：白后蓝两侧/底金带在，长直楔偏强。 [bottom](browser/bottom.png) | 宽主面。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.4 内裙上层浅荷叶 | 浅内摆 | defect：新上浅面宽窄错开，但左宽腹仍窄。 [bottom](browser/bottom.png) | 增已露浅面。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.5 内裙下层紫灰摆 | 紫灰内摆 | defect：新低层色面已区别，但总低露量不足。 [bottom](browser/bottom.png) | 保错高增厚量。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.6 画面左垂披袖 | 左披袖 | defect：长尖边/白腕出口在，密楔余项。 [top](browser/top.png) | 保根减谷。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.7 画面右低肩披袖 | 右披袖/兜 | fits：top低口/前臂作锚，bottom新短软U兜再自由垂，12姿连续。 [top](browser/top.png) · [bottom](browser/bottom.png) · [revision](browser/revision.png) · [clothing-fit](browser/clothing-fit.png) | 关闭旧直返缺兜，保真实层。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.8 裙与披袖的金色边纹 | 金纹 | fits：几何裙/植物披纹分，止包辫遮边。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补未知背纹。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.9 露踝与袜面判定 | 踝肤 | fits：近暖肤/远裙影，未凭辅图添袜口。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保实际露量。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.10 画面左饰章蓝高跟鞋 | 前鞋 | defect：短圆头/底跟弱，背肤窗在。 [ankle](browser/ankle.png) | 修尖圆及跟段。 |
| ai-reference/qwen/fashion-design/03-garment.md#4.11 画面右饰章蓝高跟鞋 | 远鞋 | defect：暗蓝斜向仍可追头跟，形段弱。 [ankle](browser/ankle.png) | 保足向修跟。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.1 斜戴深蓝小帽与白褶边 | 帽 | fits：斜深帽白褶压发，不是冠。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保倾向。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.2 帽前蓝白徽章与金框 | 帽章 | fits：蓝三白/金框压浅花。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不用生成星。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.3 帽侧绸结与下垂带 | 帽带 | fits：浅蓝软结/长尾在耳外。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保与耳链分。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.4 帽侧菱珠长穗 | 帽穗 | fits：小菱与蓝长穗根在帽带、下受扇遮。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保根。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.5 画面左耳坠 | 左耳 | fits：短分支小滴露段。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补全耳后。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.6 画面右耳坠 | 右耳 | fits：长金滴受粗辫局遮。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不穿发。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.7 领口三组盘扣 | 盘扣 | fits：白襟横扣分组，小蓝点不并主坠。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保级差。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.8 项链链条与蓝菱主坠 | 胸坠 | defect：主蓝菱仍小/座弱。 [neck](browser/neck.png) · [upper](browser/upper.png) | 放大独立主坠。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.9 蓝腰带与画面左花形结 | 左腰花 | fits：蓝四瓣金心压带。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保真实带根。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.10 画面右辫尾大蓝结 | 辫尾结 | fits：双翼方心长尾压末辫。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保软硬差。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.11 画面右腰圆章 | 腰章 | fits：三白形/金框，结挡上角。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不透遮线。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.12 画面左斜系带菱坠长穗 | 左斜串 | fits：窄蓝金带从花下斜落，独立菱穗。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保异根。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.13 中前四瓣结长挂饰 | 中串 | fits：四瓣孔透白、下菱/长蓝穗从腰链落。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不代底白片串。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.14 画面右披袖近腰带端穗 | 低披串 | fits：金四瓣孔透深蓝，下蓝穗与包不共根。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保低挂。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.15 画面左披袖最下角穗 | 左角穗 | fits：袖角小穗在框内。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不接鞋。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.16 画面右披袖最下角穗 | 右角穗 | fits：低于包底，根在长角。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保异高。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.17 白蓝手包袋身与金包口 | 包壳 | fits：白钟壳/冷侧面/金梁分。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补背花。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.18 手包双链提手 | 双提链 | fits：指处遮断，各入梁端。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保两提点。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.19 手包蓝白圆章 | 包章 | fits：蓝三白形金框贴壳。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不用辅星。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.20 手包下菱珠、蓝结与长穗 | 包尾 | fits：蓝双翼/珠帽与长穗独立于披串。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保各根。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.21 折扇扇面与金边 | 扇面 | fits：宽蓝浅带/稀花和折角在袖前。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保大面。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.22 折扇浅骨与轴端长穗 | 骨轴 | fits：浅骨共轴、被指挡，柄长穗独立。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不穿掌。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.23 画面左踝蓝珠链 | 前踝珠 | defect：露踝无清楚蓝珠连，鞋章不代。 [ankle](browser/ankle.png) | 只补已见前链。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.24 中心白裙底菱串装饰 | 白底菱 | defect：淡花在而纵蓝金菱/尾缺。 [lower](browser/lower.png) | 细串止布内。 |
| ai-reference/qwen/fashion-design/04-accessories.md#5.25 帽侧浅紫花状圆瓣 | 帽花 | fits：浅圆瓣在章下，下连软尾，和发分。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补未知后瓣。 |

## 逐项返修与复验

### qw29-bangs · 额叶分束

design/ref-drawing-study-01-hair；左密右空；帽下额前；实际层 front-hair。

依据：standard、01、3.2。长斜帘仍主导，数叶短落和眉间中尖弱；不按蓝紫发色差扣。

扣分：design/ref-drawing-study-01-hair/whole 扣 6。

修改：将斜帘分不等宽短叶，右额留空，中尖止眉间。

复验：1×叶组可读，4×不穿眼。

[hair](browser/hair.png) · [head](browser/head.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### qw29-inner · 内摆层量

design/ref-drawing-study-02-garment-parts；双层；裙底左多右少；实际层 bottom。

依据：standard、02、4.4/4.5。新浅上/紫灰下已错开内部宽量与折向，但总露量仍窄，尤其左浅荷叶宽腹与后低紫灰摆的高低厚量不足；不再沿用旧两等薄带判断。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 4。

修改：保新不同色面/错高，在实际已露裙底增左宽浅褶与更低紫灰面。

复验：1×两层宽窄/高低不同，4×根藏前裙后且不吞鞋口。

[bottom](browser/bottom.png) · [ankle](browser/ankle.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### qw29-shoe · 鞋头与跟

design/ref-drawing-study-02-garment-parts；双足；前鞋及后跟；实际层 shoes。

依据：standard、02、4.10/4.11。鞋头仍短圆，底线偏连续弧，尖圆礼鞋头与后低粗跟分段弱。足向变化不扣。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 5。

修改：保实际足轴，头略尖圆、后跟和前底分高低。

复验：1×有跟，4×跟不借裙影。

[ankle](browser/ankle.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### qw29-small · 白片底菱串/前踝珠

design/ref-drawing-study-04-accessories；中心/画面左；白前片下段与前踝；实际层 bottom/shoes。

依据：standard、04、5.23/5.24。底白片仍淡花而非纵蓝金菱串细尾，前踝未读清蓝珠链；腰中四瓣长串不替代这两件。

扣分：design/ref-drawing-study-04-accessories/whole 扣 8。

修改：细菱串止在白布内；蓝珠金连沿实际前踝，不补隐藏后链。

复验：1×两位置在，4×各自有根，珠后段止腿侧。

[lower](browser/lower.png) · [ankle](browser/ankle.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### qw29-pendant · 主胸菱尺度

design/ref-drawing-study-04-accessories；胸中；领下胸中；实际层 top。

依据：standard、04、5.8。主蓝菱/金角座仍小，未与领扣小蓝点拉开原作的大坠/小扣级差。

扣分：design/ref-drawing-study-04-accessories/whole 扣 5。

修改：独立加大主菱与四角座，保横扣分离。

复验：1×读大坠小扣，4×不穿领辫。

[neck](browser/neck.png) · [upper](browser/upper.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### qw29-in-hair · 发面主次

integration/hair；右较显；冠前/右外卷；实际层 front-hair/back-hair。

依据：N1发4卷腹、N4发2宽暖中面1×。粗辫宽节和松卷大孔在，冠密浅丝/右卷硬返仍略先于主腹。

扣分：integration/hair/whole 扣 2。

修改：留孔辫，减冠丝，卷留宽中面。

复验：1×先读辫卷组。

[hair](browser/hair.png) · [stage-1x](browser/stage-1x.png)

### qw29-st-hair · 卷发转面

style/hair；双侧；冠与腰侧松卷；实际层 front-hair/back-hair。

依据：N1发4/1026879短内暗、N4发2/1014731宽面。冠密长浅线，外卷多边返带的光强接近，宽腹/短暗芯不足；粗辫宽节已在不扣旧细绳。

扣分：style/hair/whole 扣 12。

修改：亮早停，宽腹配短内谷。

复验：4×非等宽折带，1×辫卷两节奏。

[hair](browser/hair.png)

### qw29-st-top · 披袖长硬谷

style/top；双侧；双披袖下半；实际层 top。

依据：N1上装7深布主面、N3上装4披肩短根暗。密尖长浅楔和平行深线仍切披袖腹；新bottom兜不改变top旧纹。

扣分：style/top/whole 扣 14。

修改：留蓝宽中面，次谷错长止遮边，金硬边只在真布缘。

复验：1×先垂布，4×谷不贯全袖。

[top](browser/top.png) · [upper](browser/upper.png)

### qw29-st-bottom · 长裙余硬谷

style/bottom；双侧；白前片与蓝侧裙；实际层 bottom。

依据：N2下装5宽层、N1/3下装2宽主腹、N5下装6白层短压折。新兜有宽静腹与短折，新内摆分层也改进；白片仍多根长窄亮谷、蓝侧长直尖楔贯幅，余主面偏碎。

扣分：style/bottom/whole 扣 10。

修改：保本轮兜/内摆，余长裙谷错长止底折，宽主面先行。

复验：1×先裙量，4×长谷不穿内摆。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [revision](browser/revision.png)

### qw29-st-shoe · 蓝鞋面光

style/ankle；前足；前鞋背/头；实际层 shoes。

依据：N5鞋5面底分、N3鞋13短鞋头光。整弧亮和短硬条切蓝鞋面，与小章近同强，宽中蓝少。

扣分：style/ankle/screenLeft 扣 6。

修改：保章硬点，弧亮缩局部，放宽中面。

复验：4×章/面/底分。

[ankle](browser/ankle.png)

