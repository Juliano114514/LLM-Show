# R26 · GLM v2 评审

评委 /root/fashion_judge · 2026-12-02-regional-v2 · seed b27ac400f28ca386c86a5a68903b3f038cedc4d0d3b2e102

规则、成品、素体、分层、原生与图证指纹见 review.json；取证者 /root。

裁定：needs_repair。还原取低值 91.01；人体结构取低值 100。

## 融入

算术分 99.2；最终 99.2；门槛 98；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 狐耳眼罩、半睑黑发、抱书托脸和黑白裙尾完整，固定五套校准有效。 [overall](browser/overall.png) · [stage-1x](browser/stage-1x.png) | 保原动作和长裙边界。 |
| 发型单件 | 10 | 96 | 额顶亮丝偏密，长发根/颊边没有断接。 [hair](browser/hair.png) · [head](browser/head.png) | 合细丝先主面。 |
| 上装单件 | 10 | 100 | 领/肩/袖与手腕连续，右白袖分装在fingers，不把卸top留袖误报失败。 [top](browser/top.png) · [clothing-fit](browser/clothing-fit.png) | 保实际top/fingers接口。 |
| 下装单件 | 10 | 96 | 白前片的长亮谷在原尺寸抢主布面，腰根与腿遮挡仍成立。 [bottom](browser/bottom.png) · [stage-1x](browser/stage-1x.png) | 压谷保大面。 |
| 头 | 8 | 100 | 眼罩在额上不盖真实眼，双向换face/features不双脸双口，回原一致。 [head](browser/head.png) · [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png) | 保真实眼与罩图分开。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保抬臂根。；保肩到肘轴。 |
| ↳ screenLeft |  | 100 | 左托手旁白袖肩和发遮点连通，不露错位肩口。 [shoulder](browser/shoulder.png) | 保抬臂根。 |
| ↳ screenRight |  | 100 | 右袖上臂徽在白面前，黑束不切断臂。 [shoulder](browser/shoulder.png) | 保肩到肘轴。 |
| 颈 | 6 | 100 | 短颈进白立领，下颌不被结Z线切裂。 [neck](browser/neck.png) | 保领内肤。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保肘内/书边。；保前景袖与手。 |
| ↳ screenLeft |  | 100 | 托脸侧袖向屈肘回到腕，书遮处收边。 [elbow](browser/elbow.png) | 保肘内/书边。 |
| ↳ screenRight |  | 100 | 抱书横臂连到掌，书在腕掌前后有遮点。 [elbow](browser/elbow.png) | 保前景袖与手。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保指颏局部空。；保承托点。 |
| ↳ screenLeft |  | 100 | 抬手指尖近颏，白口后接腕，发未穿掌。 [wrist](browser/wrist.png) | 保指颏局部空。 |
| ↳ screenRight |  | 100 | 手掌/指压书下角，右白褶在腕后。 [wrist](browser/wrist.png) | 保承托点。 |
| 脚踝 | 6 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 保前足。；保远足遮挡。 |
| ↳ screenLeft |  | 100 | 前踝入白帮，黑头/底在足下。 [ankle](browser/ankle.png) | 保前足。 |
| ↳ screenRight |  | 100 | 远鞋侧帮少露、底线略高，未直接镜像前正面。 [ankle](browser/ankle.png) | 保远足遮挡。 |
| 上半身 | 9 | 100 | 书壳黑面与黑发用浅书边分开，托脸手不误持书。 [upper](browser/upper.png) | 保壳/掌/发分层。 |
| 下半身 | 9 | 100 | 尾压部分裙片、黑根在腰旁，原作挂件不足归设计不重复。 [lower](browser/lower.png) | 补挂件保尾根遮挡。 |

## 设计还原

算术分 91.01；最终 91.01；门槛 95；needs_repair

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| A-Pose 三视图 | 10 | 100 | 三视核衣层/尾/耳头饰容量，不采空手站姿、腰后Z或完整马甲背省为原作事实。 [ref-a-pose](browser/ref-a-pose.png) | 保托脸抱书。 |
| 标准人体参考 | 5 | 100 | 两手用途/交错腿对应，合理肢段适配不扣。 [ref-body-standard](browser/ref-body-standard.png) · [structure](browser/structure.png) | 保承托。 |
| 发型分解 | 15 | 88 | 刘海齐帘化，长发松散组收成窄结束。 [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png) · [hair](browser/hair.png) · [head](browser/head.png) | 先错长尖与宽松长束。 |
| 服装单件与节点 | 17 | 78 | 新领结/臂褶细节存在；书下前尖片缺、右白翻片尖梯化，靴体跟弱。 [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png) · [top](browser/top.png) · [bottom](browser/bottom.png) · [ankle](browser/ankle.png) | 以原已见部分修，不据完整生成马甲补隐藏胸背。 |
| 逐层叠穿 | 18 | 100 | 白衬/黑腰/黑底裙/白前片/灰底摆的先后可成立；当前真实fingers还含前景袖，不能把生成先后当单文件拆装。 [ref-drawing-study-03-dressing-sequence](browser/ref-drawing-study-03-dressing-sequence.png) · [clothing-fit](browser/clothing-fit.png) | 保实际层序。 |
| 配饰细节 | 15 | 77 | 头箍罩/双铃/Z书在；腰结双菱长链、黑字带和尾白块不足。 [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png) · [lower](browser/lower.png) · [bottom](browser/bottom.png) | 分别修各根，不照生成新增书吊链或背夹。 |
| 标准立绘 | 20 | 100 | 狐耳眼罩、半睑黑发、书Z、托脸抱书与长黑白裙身份保留，分解图对应问题不重复扣整图。 [ref-standard](browser/ref-standard.png) · [overall](browser/overall.png) | 保原姿和主道具。 |

## 画风与细节接近

算术分 95.42；最终 95.42；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 五套原生与全套 | 10 | 100 | 黑发、黑布、白棉、银铃与肤面基本分开；具体差距按发/袖/裙/鞋/尾计。 [overall](browser/overall.png) · [stage-1x](browser/stage-1x.png) | 保材料分区。 |
| 发型单件 | 10 | 86 | 黑发灰丝长而密、宽面不足。 [hair](browser/hair.png) | 停亮并合主面。 |
| 上装单件 | 10 | 90 | 白袖谷多圈叠绕较硬，含fingers前景袖。 [top](browser/top.png) · [elbow](browser/elbow.png) · [wrist](browser/wrist.png) | 按受力做短谷宽面。 |
| 下装单件 | 10 | 86 | 长硬谷与灰摆等强齿褶偏齐。 [bottom](browser/bottom.png) | 压谷分主次。 |
| 头 | 8 | 100 | 灰蓝细眼/短暖鼻/小闭口与肤面分开，眼罩双闭眼图在另一物件上。 [head](browser/head.png) | 保半睑眼窗。 |
| 肩 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [shoulder](browser/shoulder.png) | 保短遮边。；保黑/白/银三材。 |
| ↳ screenLeft |  | 100 | 白肩浅褶压发关系清，没画穿书后隐藏肩线。 [shoulder](browser/shoulder.png) | 保短遮边。 |
| ↳ screenRight |  | 100 | 右黑臂褶和徽硬边不同，黑褶本轮有新增但不加亮网。 [shoulder](browser/shoulder.png) | 保黑/白/银三材。 |
| 颈 | 6 | 100 | 白领细竖折与蓝边黑结/银Z分区，未把领整圈黑化。 [neck](browser/neck.png) | 保领褶弱于Z。 |
| 肘 | 7 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [elbow](browser/elbow.png) | 保轴改面。；保书前腕后。 |
| ↳ screenLeft |  | 100 | 袖表面硬谷统一在top计，肘轴未断。 [elbow](browser/elbow.png) | 保轴改面。 |
| ↳ screenRight |  | 100 | 横袖浅面与书暗面用边分开，袖谷只在top扣。 [elbow](browser/elbow.png) | 保书前腕后。 |
| 手腕 | 8 | 100 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [wrist](browser/wrist.png) | 保暖肤。；保纸壳/肤材差。 |
| ↳ screenLeft |  | 100 | 暖手指短缝与白口灰褶区别，不密黑描指。 [wrist](browser/wrist.png) | 保暖肤。 |
| ↳ screenRight |  | 100 | 指腹在书角前，书壳硬亮边到指遮点止。 [wrist](browser/wrist.png) | 保纸壳/肤材差。 |
| 脚踝 | 6 | 96 | 左右同位逐侧记录并取较低侧，具体证据见两侧行。 [ankle](browser/ankle.png) | 缩弧补中面。；保少量已见亮。 |
| ↳ screenLeft |  | 96 | 黑头高光整弧，中间面弱。 [ankle](browser/ankle.png) | 缩弧补中面。 |
| ↳ screenRight |  | 100 | 远靴白帮/暗头不同面，没凭空加隐藏鞋带结。 [ankle](browser/ankle.png) | 保少量已见亮。 |
| 上半身 | 9 | 100 | 双铃球面短亮/暗口与眼罩哑面区分，书硬封边独立，袖/发不跨区重扣。 [upper](browser/upper.png) | 保银硬亮短。 |
| 下半身 | 9 | 94 | 尾内长硬楔与规则梢削弱毛量。 [lower](browser/lower.png) | 先圆体后短簇。 |

## 独立素体

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 原生比例与几何体面 | 20 | 100 | 默认身段和N1/N4交错腿可对照，躯干/上臂前臂/大腿小腿尺度没有可证失衡。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保身体尺度。 |
| 双侧关节与肢段连续 | 25 | 100 | 两臂/掌与前后腿独立层可追，托指、承托掌、肩肘腕髋膝踝连续。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保实际关节。 |
| 重心、动作自然度与接触 | 20 | 100 | 前足承重，远足斜侧地；托指近颏、横掌可承托书下角。 [structure](browser/structure.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保足/手接触。 |
| 原生轮廓、线条和肤面 | 20 | 100 | 暖浅肤面与短肘/膝影随轴，未见横线制造第二关节。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) | 保短肤影。 |
| 标准立绘姿态还原 | 15 | 100 | 托脸、另一手横承书及交错站腿的意图保留，中度自然调整不扣。 [structure](browser/structure.png) · [ref-body-standard](browser/ref-body-standard.png) | 保原动作。 |

## 带衣结构

算术分 100；最终 100；门槛 95；passed

| 分项 | 权重 | 原分 | 观察与实际图证 | 修改或保留意见 |
| --- | ---: | ---: | --- | --- |
| 轮廓、比例与几何体面 | 20 | 100 | 腰封围腹、裙根在髋、双袖沿臂，书壳不替代躯干，实际卸加人体不改。 [clothing-fit](browser/clothing-fit.png) · [top](browser/top.png) · [bottom](browser/bottom.png) | 修尖片/布量锁人体。 |
| 关节层次与转折 | 20 | 100 | 白领、两袖口、腕掌及靴踝对实际身体；fingers前景袖仍接抱书腕，无多肘断腕。 [clothing-fit](browser/clothing-fit.png) · [elbow](browser/elbow.png) · [wrist](browser/wrist.png) · [ankle](browser/ankle.png) | 保top/fingers/hands交点。 |
| 承重、重心与肢体接触 | 20 | 100 | 书由指掌在下角承托，裙/尾有腰侧根，银链接腰。 [wrist](browser/wrist.png) · [lower](browser/lower.png) · [clothing-fit](browser/clothing-fit.png) | 补挂件仍依已见受重根。 |
| 衣物层叠、受力与褶向 | 25 | 100 | 实际各片可追衣根、腰根和袖根；右翻片形制简化在design、硬谷在style，没有另证自交或悬空布。 [top](browser/top.png) · [bottom](browser/bottom.png) · [clothing-fit](browser/clothing-fit.png) | 先形制后材料，不复制扣分。 |
| 轮廓收笔、明暗与材质转面 | 15 | 100 | 衣裙的主要前后面与身体几何相容；长硬谷/毛楔为已列材质问题，未另造成关节倒折。 [top](browser/top.png) · [bottom](browser/bottom.png) · [lower](browser/lower.png) | 保遮挡几何。 |

## 必审装配与接口

- nativeCalibration：complete。本轮正式五套完整且顺序固定，原生高频黑发纹也照同组阅读。 保本种子。 [stage-1x](browser/stage-1x.png) · [overall](browser/overall.png)
- faceOnAI：complete。角色换N1face脸颊/耳轮变，半睑眼口/发饰仍锁，复原原脸。 保独立槽。 [avatar-face](browser/avatar-face.png)
- faceOnNative：complete。N1换角色face而眼口原生/发体不动，复原原脸。 保相容姿态。 [avatar-face](browser/avatar-face.png)
- expressionOnAI：complete。换N1features由半睑小口变原生大眼笑，脸外轮不改，复原原神情。 保眼口锚。 [avatar-features](browser/avatar-features.png)
- expressionOnNative：complete。原生换角色半睑眼口，脸发原生仍在并复原。 保表情可换。 [avatar-features](browser/avatar-features.png)
- restoration：complete。四组首末图像一致，0/2与3/5层指纹列表相同。 保图与层复验。 [avatar-face](browser/avatar-face.png) · [avatar-features](browser/avatar-features.png)
- layering：complete。卸上装仅去top，仍保hands/prop/fingers，抱书白袖/腕褶实在fingers；卸饰件/持物去fingers而保top/hands。两种实际组合与PNG一致，不误说全袖随top卸。 保冻结真实分装，返修指明top或fingers实际组。 [clothing-fit](browser/clothing-fit.png)
- bodyComparators：complete。默认校躯干、N1/N4校交错膝踝，独立臂/掌层校托脸和承书，不用裙遮段臆断关节。 保原生尺度和自然适配。 [structure](browser/structure.png) · [anatomy-parts](browser/anatomy-parts.png) · [ref-body-standard](browser/ref-body-standard.png)

## Fashion 分册逐件核对

| 章节与部件 | 侧别 | 结论与图证 | 修改或保留意见 |
| --- | --- | --- | --- |
| ai-reference/glm/fashion-design/accessories.md#4.1 白褶头箍 | 头冠 | fits：白褶箍在罩后/狐耳前，顶后大灰白褶可见。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保罩箍两件。 |
| ai-reference/glm/fashion-design/accessories.md#4.2 黑眼罩与双闭眼图案 | 额顶罩 | fits：黑罩有双闭睫图，戴额上而非遮真眼。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保真假眼分离。 |
| ai-reference/glm/fashion-design/accessories.md#4.3 头侧Z牌、黑蓝结与白垂带 | 右头牌 | fits：斜Z方牌盖结根，白带在铃后发前。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保Z字与框分。 |
| ai-reference/glm/fashion-design/accessories.md#4.4 画左银铃与吊绳 | 双铃左 | fits：左银铃较高有暗口，独立绳挂头牌。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保不同挂点。 |
| ai-reference/glm/fashion-design/accessories.md#4.5 画右银铃与吊绳 | 双铃右 | fits：右铃较低窄，与左铃非镜像重叠。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保暗口朝下。 |
| ai-reference/glm/fashion-design/accessories.md#4.6 头侧细长穗件 | 头穗 | fits：细长银穗与蓝细带在铃侧，有不同长度。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保不从铃口长。 |
| ai-reference/glm/fashion-design/accessories.md#4.7 画右袖Z徽、上结与袖坠 | 右袖徽 | fits：新黑褶在Z徽周边，徽与小蓝坠/白穗可辨。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保徽压白袖/黑束。 |
| ai-reference/glm/fashion-design/accessories.md#4.8 腰侧Z结与蓝边 | 右腰结 | defect：仅小横Z牌，大黑蓝结/垂带未充分独立。 [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) | 补可见结翼。 |
| ai-reference/glm/fashion-design/accessories.md#4.9 腰前双菱宝石与白蓝穗 | 腰双菱 | defect：原大小双菱银蓝石与白蓝穗未成组。 [lower](browser/lower.png) | 分别补两菱及穗根。 |
| ai-reference/glm/fashion-design/accessories.md#4.10 腰银链与左侧挂扣 | 腰链 | fits：细银链由腰前弧垂，书挡根不补全。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保链压黑腰。 |
| ai-reference/glm/fashion-design/accessories.md#4.11 中垂长链、蓝菱与双小银穗 | 中长坠 | defect：字带下长分节链/蓝菱/双穗不足。 [lower](browser/lower.png) | 从末蓝扣分别接段。 |
| ai-reference/glm/fashion-design/accessories.md#4.12 黑Z封面书、书脊与页口 | 书 | fits：黑硬壳白Z、细框和页芯厚度可辨，掌压下角。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保手抱非腰挂。 |
| ai-reference/glm/fashion-design/accessories.md#4.13 托脸手与抱书手 | 双手 | fits：一手近颏、一手承书用途不同，没有换成同姿。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保两个接触。 |
| ai-reference/glm/fashion-design/accessories.md#4.13.1 画面左托脸手 | 托脸指 | fits：食指靠下颌，余指回收，颊发没穿掌。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保局部接点。 |
| ai-reference/glm/fashion-design/accessories.md#4.13.2 画面右抱书手 | 抱书掌 | fits：指压书下边，隐藏指不补齐。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保承托。 |
| ai-reference/glm/fashion-design/accessories.md#4.14 狐尾根与黑长毛主面 | 尾黑体 | defect：根藏腰侧，长弧体压裙前，内面长硬楔。 [lower](browser/lower.png) | 保根后修毛量。 |
| ai-reference/glm/fashion-design/accessories.md#4.15 白尾尖与接触阴面 | 尾白尖 | defect：白块只末端小段，原大白毛量不足。 [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) | 扩大已见白组交错黑毛。 |
| ai-reference/glm/fashion-design/face-hair.md#2.1 脸形与细颈 | 脸颈 | fits：小颏/暖浅脸在黑发间清，白领含颈。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保肤缝。 |
| ai-reference/glm/fashion-design/face-hair.md#2.2 左右眉 | 眉 | fits：两短灰眉被发遮处断，没有整条穿发。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保不同露段。 |
| ai-reference/glm/fashion-design/face-hair.md#2.3 双眼与细睫 | 双眼 | fits：细灰蓝瞳仍有眼白，不改成大圆眼。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保半睑。 |
| ai-reference/glm/fashion-design/face-hair.md#2.4 鼻颊与微笑口 | 鼻口 | fits：小鼻点与短闭口分开，未加黑口腔。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保平和。 |
| ai-reference/glm/fashion-design/face-hair.md#2.5 普通耳与手托脸接触 | 普通耳/指颏 | fits：人耳多藏发，托指在颏前，不将铃挂在狐耳尖。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不补隐藏耳轮。 |
| ai-reference/glm/fashion-design/face-hair.md#2.6 头顶发帽与发旋 | 冠发 | defect：眼罩下冠面与分缝有根，灰细纹偏长。 [hair](browser/hair.png) · [head](browser/head.png) | 减纹保冠体。 |
| ai-reference/glm/fashion-design/face-hair.md#2.7 参差刘海 | 刘海 | defect：中央帘偏齐短，主尖错长不足。 [head](browser/head.png) · [ref-standard](browser/ref-standard.png) | 分出原主尖。 |
| ai-reference/glm/fashion-design/face-hair.md#2.8 画左侧长发 | 左长束 | defect：长束绕书袖，松散容量不足且结束感强。 [hair](browser/hair.png) · [ref-standard](browser/ref-standard.png) | 宽组后分游丝。 |
| ai-reference/glm/fashion-design/face-hair.md#2.9 画右侧长发 | 右长束 | defect：脸旁垂束在铃后/袖前，腰下收窄过强。 [hair](browser/hair.png) | 保遮点改松组。 |
| ai-reference/glm/fashion-design/face-hair.md#2.10 及裙长后发与外游丝 | 后发游丝 | defect：及裙长外线有根，但主组较窄。 [hair](browser/hair.png) | 先大深面后少丝。 |
| ai-reference/glm/fashion-design/face-hair.md#2.11 黑狐耳画左 | 左狐耳 | fits：黑耳横展、白内毛锯齿与发不同。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保横狐耳非竖猫耳。 |
| ai-reference/glm/fashion-design/face-hair.md#2.12 黑狐耳画右 | 右狐耳 | fits：右较长外伸，根在Z牌后，铃不接耳尖。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保耳根遮。 |
| ai-reference/glm/fashion-design/garments.md#3.1 白立领与胸前竖襟 | 白领襟 | fits：白立领与竖襟在结后，书遮底不补扣排。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保领褶/襟区别。 |
| ai-reference/glm/fashion-design/garments.md#3.2 胸前蓝边黑结与Z扣 | 领结Z | fits：本轮黑蓝结更明确，菱Z压中心，长尾在后。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保字不贴框。 |
| ai-reference/glm/fashion-design/garments.md#3.3 画左白袖与外肩褶 | 左白袖 | defect：托臂方向正确，白面硬谷仍多。 [top](browser/top.png) · [elbow](browser/elbow.png) | 按肘内短谷改。 |
| ai-reference/glm/fashion-design/garments.md#3.4 画右白泡袖与黑臂束 | 右白袖 | defect：抱书白袖横向连掌，实际前景面在fingers，衣谷仍齐。 [elbow](browser/elbow.png) · [clothing-fit](browser/clothing-fit.png) | 修fingers面时保手书。 |
| ai-reference/glm/fashion-design/garments.md#3.5 左右腕褶、窄扣带与袖口 | 两腕口 | fits：灰白褶/窄黑带与肤手分开，两口随手势不同。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保窄带非硬护腕。 |
| ai-reference/glm/fashion-design/garments.md#3.5.1 画面左托脸腕口 | 托腕 | fits：左短口受手背发遮，仅见必要小褶。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 不展隐藏后扣。 |
| ai-reference/glm/fashion-design/garments.md#3.5.2 画面右抱书腕口 | 书腕 | fits：右fingers褶在书下角前、腕后，手指更前。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保交点。 |
| ai-reference/glm/fashion-design/garments.md#3.6 黑腰封与前尖片 | 黑腰封 | defect：现平下缘宽腰封，原书下黑尖片缺失。 [top](browser/top.png) · [bottom](browser/bottom.png) · [ref-standard](browser/ref-standard.png) | 补已见前尖层。 |
| ai-reference/glm/fashion-design/garments.md#3.7 白色前长裙片 | 白前片 | fits：长白片从腰到摆，黑几何绣在内，谷偏硬属style。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保片前后改面。 |
| ai-reference/glm/fashion-design/garments.md#3.8 画右翻起白裙片 | 右白翻片 | defect：重复尖梯代大回翻，尾遮续线不得补透。 [bottom](browser/bottom.png) · [ref-standard](browser/ref-standard.png) | 做连续白片/灰返面。 |
| ai-reference/glm/fashion-design/garments.md#3.9 黑色底褶裙 | 黑底裙 | defect：在白片后、灰底褶上，尾遮右量。 [bottom](browser/bottom.png) | 保黑大面减长棱。 |
| ai-reference/glm/fashion-design/garments.md#3.10 最下层灰褶与双细摆边 | 灰底摆 | defect：双细摆线和灰褶分层，但等强齿褶密。 [bottom](browser/bottom.png) · [lower](browser/lower.png) | 分主组/次褶。 |
| ai-reference/glm/fashion-design/garments.md#3.11 前裙几何绣边与蓝石 | 白片纹 | fits：几何黑组与蓝小石在白片内，不要求不可辨细字。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保纹不跨片。 |
| ai-reference/glm/fashion-design/garments.md#3.12 中垂黑字带与蓝扣 | 中字带 | defect：黑窄浅字带被白底黑字替代，蓝扣/链弱。 [bottom](browser/bottom.png) · [ref-standard](browser/ref-standard.png) | 恢复黑带及末蓝扣。 |
| ai-reference/glm/fashion-design/garments.md#3.13 袜口与靴筒上缘 | 踝上 | fits：仅裙下少量浅踝帮，没扩成长白袜。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保未知袜长。 |
| ai-reference/glm/fashion-design/garments.md#3.14 画前白靴鞋面、黑头与鞋跟 | 近靴 | defect：白帮黑头在但靴后方跟弱，体块短圆。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 分靴体和跟。 |
| ai-reference/glm/fashion-design/garments.md#3.15 画前鞋带、扣眼与鞋舌结 | 近带结 | fits：黑带交叉从两侧孔来，顶小结在帮口下。 [ref-standard](browser/ref-standard.png) · [clothing-fit](browser/clothing-fit.png) | 保透视缩窄，不凑孔数。 |
| ai-reference/glm/fashion-design/garments.md#3.16 远侧白靴与不对称遮挡 | 远靴 | defect：少量侧帮可见，后跟体块还弱；未另补隐藏完整带结。 [ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) | 依原露侧改跟。 |

## 逐项返修与复验

### gl26-bangs · 参差刘海

design/ref-drawing-study-01-hair；额前；眉上额前；实际层 front-hair。

依据：standard；2.7；01-03。现稿中央刘海更接近齐短直帘，原作中央垂眉间与右侧压眼外缘的不等长主片较弱；碎片数允许压缩。

扣分：design/ref-drawing-study-01-hair/whole 扣 4。

修改：保半睑眼窗，将几片主尖错长，右外片单独停在眼侧。

复验：1×有不对称尖端，4×不透眼白。

[head](browser/head.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### gl26-hair-flow · 长发松散主组

design/ref-drawing-study-01-hair；双侧；腰两侧和肩后；实际层 front-hair/back-hair。

依据：standard；2.8–2.10；01-04/05。原作两侧长发是分散的大软束与少量外游丝；现稿主量较窄并在腰附近多处收成细结状长束，松散外扩与深蓝灰内组不足。只核原已见两侧，不要求辅助背图全发量。

扣分：design/ref-drawing-study-01-hair/whole 扣 8。

修改：以几组宽软长束重分两侧，去无据束结读法，外游丝少量从大束分出。

复验：1×为松散长发非双束绳，4×书袖遮段各自止。

[hair](browser/hair.png) · [overall](browser/overall.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-01-hair](browser/ref-drawing-study-01-hair.png)

### gl26-waist-point · 黑腰封前尖垂片

design/ref-drawing-study-02-garment-parts；腰前；书下至白裙上；实际层 top/bottom。

依据：standard；3.6；02腰部与03第3步。现稿为较宽平下缘黑腰封，原作书下仍能看见的黑尖前垂片及其银边轮廓没有建立；不能以完整生成马甲要求隐藏上胸，但已见尖片不应省去。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 12。

修改：从原作可见书下腰封延出不对称黑尖片，银边只画露段，压白裙并让手书在前。

复验：1×书下可读尖片层，4×根接腰封且不穿手。

[top](browser/top.png) · [bottom](browser/bottom.png) · [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### gl26-white-return · 右翻白裙片

design/ref-drawing-study-02-garment-parts；画右；右腰下至尾旁；实际层 bottom。

依据：standard；3.8；02右斜白片。当前右白片成为三段近规则尖梯，原作是大片向内卷翻、不同深浅回面并被尾分割的白布；结构身份被简化成重复小层。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 6。

修改：先画连续大白片与灰反面，再在尾遮交点断开，保几处真正大回折，不排等距尖梯。

复验：1×读连续翻片，4×每道层边可追同片而非独立贴片。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### gl26-boot · 白黑短靴体块

design/ref-drawing-study-02-garment-parts；双足；双鞋头/侧帮/方跟；实际层 shoes。

依据：standard；3.14–3.16；04靴辅助。系带黑头仍在，但鞋体短圆、后方跟的高低不够明确，原作更修长白靴/黑方跟的侧体块弱化。

扣分：design/ref-drawing-study-02-garment-parts/whole 扣 4。

修改：在原足轴上分鞋头、白帮、后黑方跟，远鞋只画原露段。

复验：1×能辨短跟靴，4×跟根接足后、鞋带透视不同。

[ankle](browser/ankle.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-02-garment-parts](browser/ref-drawing-study-02-garment-parts.png)

### gl26-waist-jewels · 腰Z结及菱石长坠组

design/ref-drawing-study-04-accessories；腰前；右腰与裙中线；实际层 bottom。

依据：standard；4.8/4.9/4.11；04腰饰。腰Z仅成小横牌，原作大黑蓝结/垂带、其左双菱蓝石白蓝穗、字带下中垂长链的分工没有落实；细蓝菱印记不是全部独立挂饰。

扣分：design/ref-drawing-study-04-accessories/whole 扣 10。

修改：分别补已见结翼与垂带、大小双菱及细穗、字带末的分段长链，隐藏挂扣不补。

复验：1×三组不同根可辨，4×双菱不等大，长链最低不越摆。

[lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### gl26-letter-band · 中垂黑字带

design/ref-drawing-study-04-accessories；中前；右腰下至裙中；实际层 bottom。

依据：standard；3.12；04中长带。现稿是白底黑竖字的宽带，原作为黑窄带上浅色Z·AI样字、蓝横扣和下挂链；黑白材料分区及蓝扣被反转/弱化，不属于同色族亮度小差。

扣分：design/ref-drawing-study-04-accessories/whole 扣 8。

修改：恢复黑窄带/浅字与末蓝横扣，微标点可省，勿让带替代裙开缝。

复验：1×黑带从白片间独立，4×末扣与链根分层。

[bottom](browser/bottom.png) · [lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### gl26-tail-white · 狐尾大白尖

design/ref-drawing-study-04-accessories；画右下；画右尾中下段；实际层 back/prop。

依据：standard；4.14/4.15；04尾分层。现尾白色主要收在最末一小段，原作中下部有更大的冷白长毛组与斜向黑白交错。这里扣大块分区形状，不因冷暖灰或亮度小差扣。

扣分：design/ref-drawing-study-04-accessories/whole 扣 5。

修改：保尾根黑与弧向，扩大原已见白毛组，并用少量交错尖接黑毛。

复验：1×黑体/大白尖两组清楚，4×交错有根而非白描边。

[lower](browser/lower.png) · [ref-standard](browser/ref-standard.png) · [ref-drawing-study-04-accessories](browser/ref-drawing-study-04-accessories.png)

### gl26-int-hair · 黑发高频细纹

integration/hair；双侧；额发及肩前长束；实际层 front-hair/back-hair。

依据：N1黑发11、N4卷发10。1×细长灰丝在额顶偏密，主黑发面与脸的边界被亮网打碎，同轮原生先读主束和暗根。

扣分：integration/hair/whole 扣 4。

修改：合并若干长丝成宽低反差面。

复验：1×发脸先分，再读少量亮丝。

[hair](browser/hair.png) · [stage-1x](browser/stage-1x.png) · [head](browser/head.png)

### gl26-int-bottom · 白裙亮谷密度

integration/bottom；前裙；白前片下半；实际层 bottom。

依据：N1 top1白面、1017290-421。原尺寸数道长窄亮谷与几何纹近同强，白片更像密刻条，与同轮原生宽主白面融合偏弱。

扣分：integration/bottom/whole 扣 4。

修改：压细谷对比，白面先大后小。

复验：1×先白布体积后纹。

[bottom](browser/bottom.png) · [stage-1x](browser/stage-1x.png)

### gl26-style-hair · 黑发反光终止

style/hair；双侧；额顶和长束；实际层 front-hair/back-hair。

依据：N1前后发11、1014731-402。许多细灰亮纹从根贯长，束内宽中间面变化少，原生黑发反光分段并在弯/压点收短。

扣分：style/hair/whole 扣 14。

修改：宽主面定体，压点后停亮，游丝只在分叉后。

复验：4×不是整根发的平行灰刻线，1×黑面不碎。

[hair](browser/hair.png) · [head](browser/head.png)

### gl26-style-top · 白袖细谷组织

style/top；双侧；两袖、含抱书前景袖；实际层 top/fingers。

依据：N1 top1、1043298-421。白袖多圈尖长浅紫谷连续叠绕，局部像硬折带，宽柔白面与短肘内影分工不足；实际抱书袖在fingers而非top。

扣分：style/top/whole 扣 10。

修改：按肩/肘挤压分宽主面，次谷缩短，腕褶留自己的短边。

复验：1×袖像软棉，4×谷止于转面/遮点。

[top](browser/top.png) · [elbow](browser/elbow.png) · [wrist](browser/wrist.png) · [clothing-fit](browser/clothing-fit.png)

### gl26-style-bottom · 裙面长硬谷与摆褶

style/bottom；下身；白前片/黑侧/灰底褶；实际层 bottom。

依据：1017290-421、N3/N5深裙。白片长亮刀条、黑侧长直棱和底灰褶近等强连排，原生大面与少量短压谷更有宽窄变化。

扣分：style/bottom/whole 扣 14。

修改：先宽垂面再短谷，底褶分几组大起伏，不每齿同亮。

复验：1×布重和层次先读，4×不排等长硬棱。

[bottom](browser/bottom.png) · [lower](browser/lower.png)

### gl26-style-shoe · 黑鞋头高光

style/ankle；画左前足；近鞋头；实际层 shoes。

依据：N3 shoes1/N5 shoes15。近黑头主要由一条较整亮弧分段，脚背到鞋头的中间面弱。

扣分：style/ankle/screenLeft 扣 4。

修改：缩亮弧并补脚背中面。

复验：4×反光止于鞋壳，1×圆转而非平切。

[ankle](browser/ankle.png)

### gl26-style-tail · 狐毛面

style/lower；画右；黑尾体至白尖；实际层 back/prop。

依据：原作尾；N4发料宽面/暗孔。尾内多条贯长亮楔和规则尖毛收端，毛簇的短转向/圆蓬体积弱于外轮廓。

扣分：style/lower/whole 扣 6。

修改：先尾圆体转面，再疏密不同的短簇，勿再加满细毛。

复验：1×尾有毛量，4×毛尖各有所属根。

[lower](browser/lower.png) · [ref-standard](browser/ref-standard.png)

