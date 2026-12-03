# R26 · Claude v2 评审

评委 /root/fashion_judge · 2026-12-02-regional-v2 · seed b27ac400f28ca386c86a5a68903b3f038cedc4d0d3b2e102

规则、成品、素体、分层、原生与图证指纹见 review.json；取证者 /root。

裁定：needs_repair。还原取低值 94；人体结构取低值 99.6。

## 融入

算术分 99.6；最终 99.6；门槛 98；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 五套原生与角色同舞台1×完整可读，角色头身、站位和全套装配成立；长裙题材不因原生样本短裙而扣。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png) | 保留原姿、舞台和全套部件。 |
| 发型单件 | 10 | 96 | 主发组与衣发接口连续；密亮纹在原尺寸汇团，具体见cl26-integration-hair。 [stage-1x](browser/stage-1x.png) · [hair](browser/hair.png) | 减相邻重复长亮纹，先留主暗孔。 |
| 上装单件 | 10 | 100 | 高领、披肩、衬衣、腰封互相压接，袖口未露出断腕；材质差距仅入画风列。 [top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) | 保各挂点和上装装卸单位。 |
| 下装单件 | 10 | 100 | 白内裙、橙黑层和罩片在腰口连接，穿脱图加回与全套一致，未见脚或腿穿片。 [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) | 保当前腰根与四组裙面层位。 |
| 头 | 8 | 100 | 换face锁features、换features锁face均能完成，发际和下颌未出现双脸；标准小闭口复原。 [head](browser/head.png) · [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png) | 保脸/表情分槽及发际遮挡。 |
| 肩 | 7 | 100 | 左右按同位实际局部分别核对，取较低侧。 [shoulder](browser/shoulder.png) | 保书前肩后的遮挡。；保披片厚边与袖根坐标。 |
| ↳ screenLeft |  | 100 | 书侧肩披与发后根连接，书压在披袖前。 [shoulder](browser/shoulder.png) | 保书前肩后的遮挡。 |
| ↳ screenRight |  | 100 | 垂臂侧披片盖袖根，肩到上臂外缘无漏缝。 [shoulder](browser/shoulder.png) | 保披片厚边与袖根坐标。 |
| 颈 | 6 | 100 | 下颌接颈、高褶领盖颈底，换脸后颈宽与肤色衔接未断。 [neck](browser/neck.png) · [avatar-face](browser/avatar-face.png) | 不以高领遮掉真实颈连接。 |
| 肘 | 7 | 100 | 左右按同位实际局部分别核对，取较低侧。 [elbow](browser/elbow.png) | 保书遮袖边。；保窄套到肘口的轴。 |
| ↳ screenLeft |  | 100 | 持书弯臂可由袖口/书后的露段解释，没有额外肢段。 [elbow](browser/elbow.png) | 保书遮袖边。 |
| ↳ screenRight |  | 100 | 垂臂上袖收向前臂套，肘转折连续。 [elbow](browser/elbow.png) | 保窄套到肘口的轴。 |
| 手腕 | 8 | 100 | 左右按同位实际局部分别核对，取较低侧。 [wrist](browser/wrist.png) | 保指根和书封断线。；保腕口及指缝。 |
| ↳ screenLeft |  | 100 | 手指在书前，袖口在腕后，不见书线穿掌。 [wrist](browser/wrist.png) | 保指根和书封断线。 |
| ↳ screenRight |  | 100 | 肤腕从白袖口伸出，指群在裙前，无硬截断。 [wrist](browser/wrist.png) | 保腕口及指缝。 |
| 脚踝 | 6 | 100 | 左右按同位实际局部分别核对，取较低侧。 [ankle](browser/ankle.png) | 保近靴落脚。；保远近足关系。 |
| ↳ screenLeft |  | 100 | 近靴鞋筒被裙合理遮挡，鞋底与地面方向成立。 [ankle](browser/ankle.png) | 保近靴落脚。 |
| ↳ screenRight |  | 100 | 远靴仅露后侧与跟，未透过近靴补出完整轮廓。 [ankle](browser/ankle.png) | 保远近足关系。 |
| 上半身 | 9 | 100 | 花扣、披肩、领巾、书、手和发可分前后；同根材质问题已归单件。 [upper](browser/upper.png) · [clothing-fit](browser/clothing-fit.png) | 保胸前阅读层次。 |
| 下半身 | 9 | 100 | 腰链、绶带、罩片、橙黑片和鞋各可辨，未因本轮发面修改破坏裙腰。 [lower](browser/lower.png) · [revision](browser/revision.png) | 保各挂件与所属布片。 |

## 设计还原

算术分 97.9；最终 94；门槛 95；needs_repair；封顶依据 cl26-design-hair

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| A-Pose 三视图 | 10 | 100 | 标准前侧背中高领、肩披、黑腰、橙黑拼片及白靴都在现稿可见前侧保留；生成后脑/背缝不当确定缺陷。 [ref-a-pose](browser/ref-a-pose.png) | 保标准原姿，不换成A-pose空垂手。 |
| 标准人体参考 | 5 | 100 | 几何/木偶的持书弯臂、另一手垂落和交错足在本轮仍可读；自然适配范围内不扣。 [ref-body-standard](browser/ref-body-standard.png) · [structure](browser/structure.png) | 保持胸髋与承重关系。 |
| 发型分解 | 15 | 90 | 发顶、刘海和侧长束仍在，但原作可证的大外展后发组被收并；不因细丝数量简化单独扣。 [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) · [ref-standard](browser/ref-standard.png) · [hair](browser/hair.png) | 依cl26-design-hair重建大组。 |
| 服装单件与节点 | 17 | 100 | 高领、胸褶、披肩、蓬袖、交叉袖套、黑束腰及各裙片均能逐件定位；原图未示背扣不补判。 [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) · [top](browser/top.png) · [bottom](browser/bottom.png) | 保原已存在的服装节点。 |
| 逐层叠穿 | 18 | 100 | 实际卸上/下装可追内裙在后、橙黑层在中、白罩在前及披肩盖袖根；合绘分件允许用边界判层。 [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) · [clothing-fit](browser/clothing-fit.png) | 保当前压层，不把步骤图中性姿态当正式动作。 |
| 配饰细节 | 15 | 96 | 书、四钮、短链、绶穗、花结和短靴可定位；放射花尖瓣层次较弱，局部扣分。 [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) · [head](browser/head.png) · [lower](browser/lower.png) | 依cl26-design-flowers修三处花瓣；不更改未知背夹。 |
| 标准立绘 | 20 | 100 | 本轮标准姿态保留持书/垂手、橙黑象牙配色与长裙主体；发组/花形差距归最直接分解项，避免重扣。 [ref-standard](browser/ref-standard.png) · [overall](browser/overall.png) | 保标准版身份与原姿，先按两个已列设计问题返修。 |
| 补充设定参考 · variants/comfyui/a-pose.png | 0 | 20 | 异版比较仅按当前可见对应程度给分；造型/动作版本不同，非标准版返修扣分。 [ref-variants-comfyui-a-pose](browser/ref-variants-comfyui-a-pose.png) | 不把异版建议混入本标准版。 |
| 补充设定参考 · variants/comfyui/body-standard.png | 0 | 40 | 异版比较仅按当前可见对应程度给分；造型/动作版本不同，非标准版返修扣分。 [ref-variants-comfyui-body-standard](browser/ref-variants-comfyui-body-standard.png) | 不把异版建议混入本标准版。 |
| 补充设定参考 · variants/comfyui/standard.jpg | 0 | 20 | 异版比较仅按当前可见对应程度给分；造型/动作版本不同，非标准版返修扣分。 [ref-variants-comfyui-standard](browser/ref-variants-comfyui-standard.png) | 不把异版建议混入本标准版。 |

## 画风与细节接近

算术分 97.88；最终 97.88；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 整套色相保留角色设定，原尺寸头身与面料区域可辨；具体局部差距分别记单件，不跨表重复扣。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png) | 保全套阅读及同尺度比较。 |
| 发型单件 | 10 | 90 | 原生宽中面/短内暗/离散细丝，与现稿多条连续并行亮丝有差距。 [hair](browser/hair.png) · [head](browser/head.png) | 依cl26-style-hair修整组回折与收笔。 |
| 上装单件 | 10 | 96 | 象牙布与黑腰材料可分，但画右蓬袖几块三角折面偏硬。 [top](browser/top.png) · [elbow](browser/elbow.png) | 保袖量，缩短收口暗片。 |
| 下装单件 | 10 | 94 | 内外布色面有区分，白长褶和罩片亮带仍偏连续同向。 [bottom](browser/bottom.png) · [lower](browser/lower.png) | 分宽主褶与错长短谷。 |
| 头 | 8 | 100 | 眼睑、鼻影和闭口各有深浅级次，未把身份小闭口强改原生笑唇；发丝问题只在发型计。 [head](browser/head.png) · [avatar-features](browser/avatar-features.png) | 保眼白、短鼻影与低反差口线。 |
| 肩 | 7 | 100 | 左右按同位实际局部分别核对，取较低侧。 [shoulder](browser/shoulder.png) | 保材质边的区别。；保只属于前片的遮边。 |
| ↳ screenLeft |  | 100 | 书侧披肩的硬滚边与后方软袖面有分界，后发线遇书停止。 [shoulder](browser/shoulder.png) | 保材质边的区别。 |
| ↳ screenRight |  | 100 | 披片下缘窄厚面可辨，袖根接触暗未围肩一整圈。 [shoulder](browser/shoulder.png) | 保只属于前片的遮边。 |
| 颈 | 6 | 100 | 高领浅褶与颈肤面可分，领内暗短，未把颈周描黑圈；素体胸上条纹另在body/surface计。 [neck](browser/neck.png) | 保高领短内影。 |
| 肘 | 7 | 100 | 左右按同位实际局部分别核对，取较低侧。 [elbow](browser/elbow.png) | 保可见段的短折。；保套面与肘口界线。 |
| ↳ screenLeft |  | 100 | 弯臂处可见布边在书后止，不透画袖线。 [elbow](browser/elbow.png) | 保可见段的短折。 |
| ↳ screenRight |  | 100 | 前臂套和蓬袖分别有面，蓬袖硬折问题已归top不再扣。 [elbow](browser/elbow.png) | 保套面与肘口界线。 |
| 手腕 | 8 | 100 | 左右按同位实际局部分别核对，取较低侧。 [wrist](browser/wrist.png) | 保掌面与硬封材质差异。；保短指缝和袖唇。 |
| ↳ screenLeft |  | 100 | 持书指群以较细肤线分开，书硬边在指前压处截断。 [wrist](browser/wrist.png) | 保掌面与硬封材质差异。 |
| ↳ screenRight |  | 100 | 垂手肤线不与白袖褶混成暗团，缝线止于布面。 [wrist](browser/wrist.png) | 保短指缝和袖唇。 |
| 脚踝 | 6 | 98 | 左右按同位实际局部分别核对，取较低侧。 [ankle](browser/ankle.png) | 依cl26-style-boots补短体面反光。；保少量真实露段。 |
| ↳ screenLeft |  | 98 | 近靴的宽浅脚背转面不足，鞋带两侧缺短亮。 [ankle](browser/ankle.png) | 依cl26-style-boots补短体面反光。 |
| ↳ screenRight |  | 100 | 远靴被遮部分不虚构全套高光，露跟和底面仍可辨。 [ankle](browser/ankle.png) | 保少量真实露段。 |
| 上半身 | 9 | 100 | 金链硬点、书封窄边与布衣大面有不同处理；袖和发的问题归各自单件。 [upper](browser/upper.png) | 保金属/硬封/软布分工。 |
| 下半身 | 9 | 100 | 橙片、黑片和白布的固有色阶分开，绣枝依附布面；长褶问题只记bottom。 [lower](browser/lower.png) | 保边纹随所属片终止。 |

## 独立素体

算术分 99.6；最终 99.6；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 原生比例与几何体面 | 20 | 100 | 默认原生与N2/N3的头宽、躯干和腿长比例可对应；本体未用长裙厚度冒充身体宽度。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保原生头身标尺。 |
| 双侧关节与肢段连续 | 25 | 100 | 分层中颈接躯干、左右肩臂/腕掌和髋膝踝均能连续追踪，未见重复肢段。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [wrist](browser/wrist.png) | 保双手独立与前后腿分件。 |
| 重心、动作自然度与接触 | 20 | 100 | 交错腿前足落地、后足斜撑可成立；持书掌在封前且有接触，不是悬空道具。 [structure](browser/structure.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保支撑足与持书接触。 |
| 原生轮廓、线条和肤面 | 20 | 98 | 轮廓与肤面总体连贯，胸上并列亮条切碎面，按cl26-body-surface局部计。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 合并胸上浅条，保身体轮廓。 |
| 标准立绘姿态还原 | 15 | 100 | 头轻侧、弯臂持书、垂手和交错足保留；木偶不能要求回到中性站姿。 [ref-body-standard](browser/ref-body-standard.png) · [structure](browser/structure.png) | 保当前自然动作。 |

## 带衣结构

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 轮廓、比例与几何体面 | 20 | 100 | 衣身收向腰封，裙根与骨盆位置相接，袖量围绕实际臂轴；未以错位衣片伪造新关节。 [clothing-fit](browser/clothing-fit.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 保躯干/衣片注册。 |
| 关节层次与转折 | 20 | 100 | 领颈、肩袖、肘套、腕口及裙后足在穿脱前后连续，手与书的先后清楚。 [clothing-fit](browser/clothing-fit.png) · [shoulder](browser/shoulder.png) · [elbow](browser/elbow.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保各肢段的真实遮边。 |
| 承重、重心与肢体接触 | 20 | 100 | 腰封承裙、花结收罩片，书由掌指压扶；裙摆不遮掉全部支撑足。 [clothing-fit](browser/clothing-fit.png) · [wrist](browser/wrist.png) · [lower](browser/lower.png) | 保挂点与书掌接触。 |
| 衣物层叠、受力与褶向 | 25 | 100 | 内外层厚度和转折在实装中可读，未证实违背承重的漂浮裁片；窄长明暗节奏只归画风单件，不重复扣结构分。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) | 保已成立层序，按画风意见调整表面。 |
| 轮廓收笔、明暗与材质转面 | 15 | 100 | 布料、书封、金属和肤面仍各有明暗组织；已列的具体材质问题在style，不再机械跨域复制扣分。 [top](browser/top.png) · [bottom](browser/bottom.png) · [upper](browser/upper.png) · [lower](browser/lower.png) | 保持表面修整不破坏受力边界。 |

## 必审装配与接口

- nativeCalibration：complete。固定N1–N5为已目视确认的正式组合，身体/上下装/鞋和头面有效，全员同顺序。 保固定组，不复用旧预览。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png)
- faceOnAI：complete。角色侧原装→仅face换原生→复原，features锁定；额边/颊/颈未见双脸或漏缝。 保分槽。 [avatar-face](browser/avatar-face.png)
- faceOnNative：complete。N1原生侧换入同姿态角色face后脸颈可接，复原可见与首态一致。 保N1躯干与发型。 [avatar-face](browser/avatar-face.png)
- expressionOnAI：complete。角色侧只换features后眼口确有变化，face外缘未随动，复原小闭口。 保独立表情。 [avatar-features](browser/avatar-features.png)
- expressionOnNative：complete。N1侧只换features后呈角色眼口，原生发际/下颌保持，复原笑唇。 保原生face。 [avatar-features](browser/avatar-features.png)
- restoration：complete。两板两方向首末可见一致；另逐组比较plan内第0/2与3/5状态图层列表，face和features四组均逐项相同。 继续用同层指纹及同位图复原。 [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png)
- layering：complete。全套、卸/加上装、卸/加下装、卸饰件图齐；可见腕掌、裙腰和脚位连续。 修发与花时不改变这些接口。 [clothing-fit](browser/clothing-fit.png)
- bodyComparators：complete。默认素体校准躯干；N2/N3直立腿与N1/N4交叉腿提供下肢参照，抬臂投影和独立肢层可核上肢；服下未知体面不由衣外轮猜定。 保持可见范围说明，修肤面时回原生同位。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png)

## Fashion 分册逐件核对

| 章节与部件 | 侧别 | 结论与图证 | 修改或保留意见 |
| --- | --- | --- | --- |
| ai-reference/claude/fashion-design/accessories.md#4.1 头侧放射花 | 画右头侧 | defect：放射花已在发前，短宽瓣层次仍弱。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 按花形问题修尖瓣。 |
| ai-reference/claude/fashion-design/accessories.md#4.2 头侧黑蝴蝶结 | 画右头侧 | fits：黑结在花与白带后可辨，未另加未知背夹。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保双翼可见段。 |
| ai-reference/claude/fashion-design/accessories.md#4.3 头侧白垂带 | 画右耳后 | fits：白垂带与金穗的轮廓分离，长短不齐。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保带根藏花后。 |
| ai-reference/claude/fashion-design/accessories.md#4.4 头侧金链流苏 | 画右头侧 | fits：金链在白带前落到穗帽，链与穗为两团。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保花根挂点。 |
| ai-reference/claude/fashion-design/accessories.md#4.5 细耳坠 | 画右耳侧 | fits：短耳坠由耳侧可见缝露出，未与长头穗共根。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 只保已见段，不补隐藏耳饰。 |
| ai-reference/claude/fashion-design/accessories.md#4.6 胸前放射花扣 | 胸前 | fits：胸花压黑领巾上端，与白高领有明度边。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保胸花小于头花的阅读关系。 |
| ai-reference/claude/fashion-design/accessories.md#4.7 腰部金钮 | 腰前双侧 | fits：四枚金钮可分别定位，链未穿钮面。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保钮实环空。 |
| ai-reference/claude/fashion-design/accessories.md#4.7.1 画面左上钮 | 画左上 | fits：书侧只露小金钮线索，书封未被钮线贯穿。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保书遮住的部分。 |
| ai-reference/claude/fashion-design/accessories.md#4.7.2 画面右上钮 | 画右上 | fits：上钮与橙发分开，点光留在钮面。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保单点高光。 |
| ai-reference/claude/fashion-design/accessories.md#4.7.3 画面左下钮 | 画左下 | fits：下钮和链弧为两个层级。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保链挂钮旁的关系。 |
| ai-reference/claude/fashion-design/accessories.md#4.7.4 画面右下钮 | 画右下 | fits：钮、侧环及绶根可分实面与空孔。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保短接触暗。 |
| ai-reference/claude/fashion-design/accessories.md#4.8 腰间短链与侧挂圈 | 腰前至画右 | fits：短链成弧跨黑腰，侧环接垂绶。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保弧形和挂点。 |
| ai-reference/claude/fashion-design/accessories.md#4.9 腰侧橙黑垂绶与穗 | 画右腰 | fits：橙黑带错长，米金穗位于它们之前。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保不同终点。 |
| ai-reference/claude/fashion-design/accessories.md#4.10 裙侧两处花结 | 双侧裙节点 | defect：两节点均有橙花黑结，花形仍偏扁团。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 按已列花形根因修，不另扣两次。 |
| ai-reference/claude/fashion-design/accessories.md#4.10.1 画面左罩片花结 | 画左裙节点 | defect：花结收拢白罩片，短宽瓣仍弱。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保左节点，只修瓣面。 |
| ai-reference/claude/fashion-design/accessories.md#4.10.2 画面右罩片花结 | 画右裙节点 | defect：手指与花结不粘连，瓣形问题同前。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保手前后边，只修花形。 |
| ai-reference/claude/fashion-design/accessories.md#4.11 披肩与裙边细花纹 | 披肩及裙边 | fits：肩日芒、黑片日纹和白裙枝叶仍有识别节奏；不要求复制细纹次数。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保纹样依附各自布面。 |
| ai-reference/claude/fashion-design/accessories.md#4.12 棕色硬封书 | 画左持物 | fits：硬封书有脊厚、窄角纹与放射封图，指在封前。 [head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) | 保封线遇指断开。 |
| ai-reference/claude/fashion-design/face-hair.md#2.1 脸底与下颌 | 头面 | fits：鹅蛋脸在发框内，下颏与高领分开。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保颊/颏边。 |
| ai-reference/claude/fashion-design/face-hair.md#2.2 眉毛 | 双眉 | fits：细眉从刘海下露可见段，未透过发片补全。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保遮挡。 |
| ai-reference/claude/fashion-design/face-hair.md#2.3 双眼与睫线 | 双眼 | fits：两眼有同一视线，瞳/睑和眼白可分；不因明暗饱和差扣设定色。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保眼睑与眼白。 |
| ai-reference/claude/fashion-design/face-hair.md#2.3.1 画面左眼 | 画左眼 | fits：上睑在刘海边下止，眼白仍有亮隙。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保发遮上缘。 |
| ai-reference/claude/fashion-design/face-hair.md#2.3.2 画面右眼 | 画右眼 | fits：远侧眼未被鬓发全部吞掉，眉睑间有肤面。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保近远眼差。 |
| ai-reference/claude/fashion-design/face-hair.md#2.4 鼻与颊光 | 鼻颊 | fits：短鼻影与浅颊面存在，未画黑鼻框。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保短弱鼻线。 |
| ai-reference/claude/fashion-design/face-hair.md#2.5 嘴部 | 嘴 | fits：小闭口为短缝，没有补齿。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保标准表情。 |
| ai-reference/claude/fashion-design/face-hair.md#2.6 耳与耳侧肤面 | 画右耳/画左被遮 | fits：耳轮只露在鬓发后，隐藏左耳未强补。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保合理遮挡。 |
| ai-reference/claude/fashion-design/face-hair.md#2.7 颈部 | 颈 | fits：颈根被高褶领覆盖但颏颈连通。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保真实连接。 |
| ai-reference/claude/fashion-design/face-hair.md#2.8 顶部主发帽 | 发顶 | defect：分缝与圆颅可辨，纹理连续性归发型画风问题。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保顶轮廓，按cl26-style-hair修表面。 |
| ai-reference/claude/fashion-design/face-hair.md#2.9 中央刘海组 | 额前 | defect：偏分尖刘海仍分片，窄亮纹偏密。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保主片根，减重复长亮线。 |
| ai-reference/claude/fashion-design/face-hair.md#2.10 左右框脸鬓束 | 双侧颊旁 | defect：长鬓束到胸前，书边后线停止；细丝仍偏连续。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保脸窗与书遮边，修亮线。 |
| ai-reference/claude/fashion-design/face-hair.md#2.11 细辫与贴身细束 | 耳侧至胸 | fits：窄贴身束仍读作发，未变金属圆链。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保少量束内交错线，不补未证编法。 |
| ai-reference/claude/fashion-design/face-hair.md#2.12 后发主体 | 双侧后发 | defect：裙外大展组容量明显收成纵束。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 先补主组再修纹理。 |
| ai-reference/claude/fashion-design/face-hair.md#2.13 外侧回卷与散发 | 双侧裙外 | defect：保留小孔但原大横向回环组不足。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 补宽主环与不对称负形。 |
| ai-reference/claude/fashion-design/face-hair.md#2.14 持书手 | 画左手 | fits：指群斜压书封，掌/腕可连续追到袖。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保书线在指下断。 |
| ai-reference/claude/fashion-design/face-hair.md#2.15 垂落手 | 画右手 | fits：垂指在裙前少量张开，未变抓拳。 [head](browser/head.png) · [hair](browser/hair.png) · [wrist](browser/wrist.png) · [ref-standard](browser/ref-standard.png) | 保短指缝和腕根。 |
| ai-reference/claude/fashion-design/garments.md#3.1 高立褶领 | 颈周 | fits：象牙高褶领围颈，短谷未变整圈黑栅。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保胸花遮领前。 |
| ai-reference/claude/fashion-design/garments.md#3.2 胸前层叠荷叶 | 胸前 | fits：纵白荷叶从领巾后露，层下缘未全连成黑线。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保各层下缘。 |
| ai-reference/claude/fashion-design/garments.md#3.3 黑色胸前领带 | 胸前 | fits：黑短领巾与黑腰封分成两块。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保窄金沿不全周过亮。 |
| ai-reference/claude/fashion-design/garments.md#3.4 衬衣躯干 | 躯干 | fits：白衬衣收入黑腰，腰上浅褶不穿进腰面。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保衣腰边界。 |
| ai-reference/claude/fashion-design/garments.md#3.5 小肩披与下翻边 | 双肩 | fits：披肩盖袖根，花在前中，书侧合理被遮。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保独立翻边。 |
| ai-reference/claude/fashion-design/garments.md#3.6 蓬松上袖 | 画右上袖/画左被书遮 | defect：蓬量成立，画右几块明暗三角仍偏硬。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保外形，修短转折。 |
| ai-reference/claude/fashion-design/garments.md#3.7 束紧前臂袖套 | 前臂双侧 | fits：白套贴臂并向腕略张，没有变宽护甲。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保臂轴。 |
| ai-reference/claude/fashion-design/garments.md#3.8 袖侧交叉系带 | 双侧袖套 | fits：交叉绳在袖面孔间，未延到背景。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保孔列止于遮挡。 |
| ai-reference/claude/fashion-design/garments.md#3.8.1 画面右前臂长系带 | 画右前臂 | fits：长系带在套面内交叉并到腕前停止。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保绳终止在孔。 |
| ai-reference/claude/fashion-design/garments.md#3.8.2 画面左持书侧系带与腕结 | 画左书侧 | fits：短腕结与露绳在书后/腕旁，只显示可见段。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 不补隐藏整条系带。 |
| ai-reference/claude/fashion-design/garments.md#3.9 白色腕荷叶 | 双腕 | fits：白口后缘与肤腕分开，未切断腕根。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保前后袖唇。 |
| ai-reference/claude/fashion-design/garments.md#3.10 黑色束腰 | 腰 | fits：黑腰封连白衣和裙根，四钮与侧收可辨。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保束腰轮廓。 |
| ai-reference/claude/fashion-design/garments.md#3.11 象牙白长内裙 | 中央白裙 | defect：亮主面存在，长窄褶面节奏仍齐。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 按白裙画风问题错长收笔。 |
| ai-reference/claude/fashion-design/garments.md#3.12 白色外罩裙片 | 双侧白罩 | defect：罩片压橙黑层，翻口存在；亮带较连续。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保层位，缩短返光。 |
| ai-reference/claude/fashion-design/garments.md#3.13 橙色长拼片 | 画右中 | fits：橙长片独立可追，金边随折返改变方向。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保橙片和黑片分离。 |
| ai-reference/claude/fashion-design/garments.md#3.14 黑色下裙拼片 | 裙双侧黑片 | fits：黑面有面积衬白橙，日芒纹不铺满整片。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保低对比褶。 |
| ai-reference/claude/fashion-design/garments.md#3.15 裙底荷叶 | 裙底 | fits：乳白底褶连续，未挖透明孔。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保上根藏在外片后。 |
| ai-reference/claude/fashion-design/garments.md#3.16 白色系带短靴 | 双靴 | defect：方跟、系带和鞋底在近远脚可分，近靴脚背略平。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 按鞋面画风问题修短亮面。 |
| ai-reference/claude/fashion-design/garments.md#3.16.1 近侧可见白靴 | 画左近靴 | defect：近鞋支撑成立，宽浅面缺短脚背转折。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 保鞋型补短反光。 |
| ai-reference/claude/fashion-design/garments.md#3.16.2 远侧被遮白靴 | 画右远靴 | fits：远靴露跟及部分鞋面，在近靴后中止。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) | 不补被遮完整鞋头。 |

## 逐项返修与复验

### cl26-design-hair · 后发主体与大外展回环

design/ref-drawing-study-01-hair；双侧，画右尤显；头后至双侧裙外缘；原图肩后到裙侧的大孔组；实际层 back-hair/front-hair。

依据：standard.jpg；01-hair 第05/06格；face-hair 2.12/2.13。原作后发从肩后向两侧展开，裙外有多枚长回环；实装大部分容量集中为胸前两条纵卷，裙外大横向回环组明显收并，改变这一主发组的轮廓。保留橙长发和小孔不能替代原大组。

扣分：design/ref-drawing-study-01-hair/whole 扣 10。

修改：先在后发层补回肩后到裙侧的宽主束与不对称大孔，再用前发盖其根；保留本轮已经成立的内谷色面，不继续加密细丝。

复验：1×全套能直接读到身体后向外展的长环；4×每孔连通，遇袖/书的后线正确中断。

[ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) · [hair](browser/hair.png) · [overall](browser/overall.png)

### cl26-design-flowers · 头花及裙侧花结的放射瓣

design/ref-drawing-study-04-accessories；三处可见节点；头侧花与左右罩片节点；实际层 headwear/bottom。

依据：standard.jpg 可见放射花；accessories 4.1/4.10。现稿花瓣多为较短宽的楔瓣，放射尖瓣的长短层次较原作弱；裙侧花结尤其接近同一扁平团。身份花仍存在，按局部形制简化计，不认定整件缺失。

扣分：design/ref-drawing-study-04-accessories/whole 扣 4。

修改：保花根和黑结层位，用前后错开的长短尖瓣恢复放射外形；两裙结按各自透视分别变形。

复验：正常尺寸三处均有放射轮廓，放大可见前瓣压后瓣而非一圈等长片。

[head](browser/head.png) · [lower](browser/lower.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### cl26-integration-hair · 发束密度在原尺寸的融合

integration/hair；双侧；发顶至两鬓及胸前卷束；实际层 front-hair/back-hair。

依据：同轮N4 front-hair-10/back-hair-10；实际原生1014731-482。1×两鬓和胸前密集的窄亮纹汇成连续亮团，主暗孔与主束的疏密比N4更难区分。此处只评并排时的阅读层级，外展造型已在设计域另记。

扣分：integration/hair/whole 扣 4。

修改：先压掉相邻的重复长亮丝，保主面与少量短亮脊；留孔与轮廓不动。

复验：同一stage-1x旁看时主束、暗孔和少量细丝有阅读先后，非一片等密亮纹。

[stage-1x](browser/stage-1x.png) · [hair](browser/hair.png) · [head](browser/head.png)

### cl26-style-hair · 卷束线色与亮带收笔

style/hair；双侧；两侧长卷及额后细束；实际层 front-hair/back-hair。

依据：N4卷发；1014731-482、1014731-402 实际PNG，原舞台同尺度。现稿多条细亮线沿大段卷弧连续并行，束内中间面和短暗芯层次不足；原生卷束以较宽中间面、短内暗和不同长度末丝分开。新增内谷有改善，仍未遍及整组。

扣分：style/hair/whole 扣 10。

修改：按卷的外腹、内谷、翻梢分面，在回折处终止高光，少量细丝从真实分叉出发，不用等长排线铺满。

复验：1×卷体先读作有厚度的主束；4×亮带在回折停，内谷不被贯长白丝划穿。

[hair](browser/hair.png) · [head](browser/head.png) · [revision](browser/revision.png)

### cl26-style-sleeve · 象牙上袖的硬三角明暗

style/top；画右；画右肩下至肘口；实际层 top。

依据：1043298-421 浅衣袖实际PNG；N1/N2/N4的衣片转面；garments 3.6。蓬袖内几处深浅三角的边缘锐而齐，亮片更像连续硬折；同材浅衣的主袖面与较短接触影分工更软，当前肘处转折仍偏硬。

扣分：style/top/whole 扣 4。

修改：保袖外轮和肘口受力点，把完整长尖亮面缩为较宽主面和短接触影，尖角在离体处早停。

复验：袖保持原蓬量，正常尺寸不被多块硬三角切碎，放大暗面只在收束处加深。

[top](browser/top.png) · [elbow](browser/elbow.png) · [shoulder](browser/shoulder.png)

### cl26-style-skirt · 长白裙与翻罩片的褶面节奏

style/bottom；双侧；腰下中央白面及两侧翻罩面；实际层 bottom。

依据：1017290-421 白长裙实际PNG；N2 bottom4/N3 bottom2；garments 3.11/3.12。现稿中央若干窄长浅暗条几乎同向延到底边，罩片高光也较连续；原生白长裙的宽主面、长短谷和接地短折更分明。纹饰识别与层序不在此重复扣。

扣分：style/bottom/whole 扣 6。

修改：先保中央大亮面，按腰挂点分出少数宽主褶；小谷在下摆前错长停止，罩片翻口另留短反面。

复验：1×读到几组有疏密的布量；4×长褶不一齐贯穿底褶，翻面有自己的终点。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [clothing-fit](browser/clothing-fit.png)

### cl26-style-boots · 白靴脚背的材质转面

style/ankle；画左近靴；近侧露出的鞋头与脚背；实际层 shoes。

依据：N2 shoes12 白鞋；N5 shoes15 靴面；garments 3.16.1。近靴鞋头至脚背的大浅面较整，鞋带两侧缺少短转折反光，较同轮白鞋/靴面显得平；鞋底、方跟和鞋带位置成立。

扣分：style/ankle/screenLeft 扣 2。

修改：在鞋头到脚背的朝光侧添一段随体面变宽的短亮面，暗片止于鞋底与带孔，保原鞋型。

复验：近靴脚背有连续体积且不把鞋带刷白；远靴仍只露合理部分。

[ankle](browser/ankle.png) · [lower](browser/lower.png)

### cl26-body-surface · 锁骨与胸上浅面

body/surface；双侧；独立素体颈根至两侧锁骨；实际层 body/anatomy torso/neck。

依据：默认原生与N2/N3躯干；structure/anatomy-parts。颈根下数段近水平细亮浅带并列，胸廓转面被切成几条短条；默认原生的颈肩明面更连续。未见断肢或反折，此项只扣肤面过渡。

扣分：body/surface/whole 扣 2。

修改：保颈肩轮廓及姿态，合并胸上平行亮条为一块随锁骨弧转的浅面，暗仅留颈根侧。

复验：独立体1×颈到胸不呈平行条纹，放大有连贯的肩胸面而无新增断线。

[structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [neck](browser/neck.png)

### cl26-alt-iants-comfyui-a-pose · ComfyUI异版对照（零权重）

design/ref-variants-comfyui-a-pose；全体；异版全图与本轮标准版；实际层 版本边界。

依据：当前异版参考 ai-reference/claude/variants/comfyui/a-pose.png。异版紫绿发、角翼尾和工装/线圈与本标准版橙发长裙/书不同；本轮没有按异版制作。

扣分：design/ref-variants-comfyui-a-pose/whole 扣 80。

修改：仅登记异版比较，不向标准版加角翼、工装或改成横抱线圈；若未来另做异版须另冻资料。

复验：本轮标准版保持；该项零权重，不影响五域总分。

[ref-variants-comfyui-a-pose](browser/ref-variants-comfyui-a-pose.png)

### cl26-alt-omfyui-body-standard · ComfyUI异版对照（零权重）

design/ref-variants-comfyui-body-standard；全体；异版全图与本轮标准版；实际层 版本边界。

依据：当前异版参考 ai-reference/claude/variants/comfyui/body-standard.png。异版木偶双臂横抱且宽站，本轮持书/垂手与交错足不同；不作为本标准版动作错误。

扣分：design/ref-variants-comfyui-body-standard/whole 扣 60。

修改：仅登记异版比较，不向标准版加角翼、工装或改成横抱线圈；若未来另做异版须另冻资料。

复验：本轮标准版保持；该项零权重，不影响五域总分。

[ref-variants-comfyui-body-standard](browser/ref-variants-comfyui-body-standard.png)

### cl26-alt-nts-comfyui-standard · ComfyUI异版对照（零权重）

design/ref-variants-comfyui-standard；全体；异版全图与本轮标准版；实际层 版本边界。

依据：当前异版参考 ai-reference/claude/variants/comfyui/standard.jpg。异版紫绿发、角翼尾和工装/线圈与本标准版橙发长裙/书不同；本轮没有按异版制作。

扣分：design/ref-variants-comfyui-standard/whole 扣 80。

修改：仅登记异版比较，不向标准版加角翼、工装或改成横抱线圈；若未来另做异版须另冻资料。

复验：本轮标准版保持；该项零权重，不影响五域总分。

[ref-variants-comfyui-standard](browser/ref-variants-comfyui-standard.png)

