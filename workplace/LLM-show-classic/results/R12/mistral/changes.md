# Mistral Classic R12 — 白胸襟、肩袖短谷与袖口翻衬

依据完整 R11 正式报告（SHA256 `d52fe246cdda3c9f3160710c86c47d0fee1a4cb854861a10e2a840ce37ade649`）与已签收人评，优先返修白布平面。只写本角色 R12，不评分、不开 R13。

## 原尺寸实改与源层

直接在140×226整数坐标绘制，原尺寸栅格化；4×图仅最近邻。修改只落在原有不透明浅色布面，保护红片、金边、掌指和外 alpha，不做全局锐化。

| 改层（PNG + 同名 SVG，并同步 design SVG） | 实际改动 |
| --- | --- |
| `top-body` | 85像素，bbox `(61,96)–(79,123)`。领结/领下压点引出不同长短小褶；胸下转面用中暗/过渡/窄反光区分，中心白片靠系带侧补短收腰折，不盖金色系带。 |
| `top-arms` | 128像素，bbox `(39,102)–(98,122)`。左肩缝下短谷顺上臂转向屈肘，外侧反光比内压影更长；前臂向袖口收束，暗腔、翻衬中面与窄亮缘分开。右肘用短斜谷，前臂返面回到腕前袖口，避免横贯腕掌的封线。 |
| `top-native-prop-1-arms` | 58像素，只同步共同的左袖白布修订；低位右袖、掌心及前指不改。 |

三层 alpha 全部不变。白布以暖灰粉谷、奶白过渡和短窄亮面构成曲面，不把整个袖子铺成同亮带。左右肘褶起点/长短不同，反光受肩/肘/袖口方向约束。

保护区核对：默认与花束变体的叉腰手 `[54,124)–[72,136)`、剑手 `[102,103)–[117,123)` 均逐像素不变；花束低掌 `[73,144)–[87,159)` 亦逐像素不变。R10 胸腰红侧片的39个已改像素全部保留；R10 红橙裙、R11 前后发源完全继承。

## 实际原生参考

本轮实际打开并按1×/4×参照：

- `native-top-12`：肩/袖根至屈肘与裸腕前的短谷和受力转向；本稿保留自己的肩片与动作。
- `native-top-18`：袖腔暗底、翻边中面与布厚度分离，不用一条深线概括整圈袖口。
- `native-bottom-11`：核本轮保留的裙层厚边及主次亮暗层次；未把原短裙轮廓套入长裙，也未顺带改裙。

原生源哈希见 `author-manifest.json`。

![top12 原生1×](evidence/top-12-native-1x.png)

![top12 原生4×](evidence/top-12-native-4x.png)

![top18 原生1×](evidence/top-18-native-1x.png)

![top18 原生4×](evidence/top-18-native-4x.png)

![bottom11 原生1×](evidence/bottom-11-native-1x.png)

![bottom11 原生4×](evidence/bottom-11-native-4x.png)

## 正式三配实际层与接口

实际调用既有 `resolveIterationLayers`，载入 R12 冻结选择与同冻结原生池；完整选择、src、数值 z 及支持层责任见 `actual-layers.json`。

| 案例 | 本轮真实层与保护 |
| --- | --- |
| M1 | 只换 AI headwear。原生 hair19、top18、完整 lower19、face11 与邮差包 `prop3` 保留。本轮前后逐像素相同，没有把未选上衣的修改算进该例。 |
| M2 | AI face/headwear/top，原生 hair10 前后片、完整 lower17 z40、粉包 `prop2` z100 保留。发从肩颈旁落下，新白胸袖接原生肩旁发与裤腰；去包诊断查看了露出腰口/原带层，无新增漏肤或断腰。 |
| M3 | AI top/bottom，保留原生 Bob4、face16。原生 `legs16` z30 + 归 AI bottom 责任的 `lower16-interface-patch` z31 + 当前 AI 裙 z40，再到 AI 上衣 z50/袖层；随身听 `prop13` z100 保留。耳罩、颈下细线和腰屏仍为原生佩戴层，未把空握掌改成持播放器。 |

已实际查看 M1 1×、M2/M3 原装与去prop 4×、F1 1×/4×、face11 换入1×和花束辅助1×。肩旁发、胸腰原带/包和新布面前后可读；M3 白裙仍叠在所选原生裤腿/鞋前，未带回旧自有裸腿。去prop是同坐标诊断，不替代正式有配饰的样例。

![M1 1× 前后](evidence/M1-comparison-1x.png)

![M2 1× 前后](evidence/M2-comparison-1x.png)

![M2 4× 前后](evidence/M2-comparison-4x.png)

![M2 去包接口](evidence/M2-no-prop-after-4x.png)

![M3 1× 前后](evidence/M3-comparison-1x.png)

![M3 4× 前后](evidence/M3-comparison-4x.png)

![M3 去耳机/线/腰屏定界](evidence/M3-no-prop-after-4x.png)

## F1 与共同左袖复验

左右分别为 R11 源 / R12 新源。诊断原坐标重组，双方同样去掉背景、光环、背饰与effect，便于查看布面；不是正式浏览器评分截图。

![F1 1× 前后](evidence/F1-comparison-1x.png)

![F1 4× 前后](evidence/F1-comparison-4x.png)

![白袖改后4×](evidence/top-arms-after-4x.png)

![F1 换 native-face11](evidence/F1-native-face-11-after-1x.png)

![花束专用姿态1×前后](evidence/flower-comparison-1x.png)

F1 原脸恢复图即 `F1-after-1x.png`。花束变体只同步共同左袖与共享衣身；原低袖掌、前指、互补支持肤继续保留。作者辅助花束图不冒称本轮正式花束回归已通过。

画布、XML、alpha、手区和红侧片保留结果见 `static-verification.json`；输出/继承哈希见 `author-manifest.json`。没有写测试代码；作者重组静态检查不能替代固定评委实际浏览器复验。复现入口 `author-r12.mjs` 仅写本人本轮目录。

## 剩余

- 本轮改善白胸襟与肩肘袖口的局部明暗，更多袖根细衬、肩片织物细节及原软外缘仍未系统重画；不宣称整衣完成。
- 白裙宽面/细衬层、帽羽和发外缘软过渡仍未修；R10 红橙层和 R11 卷束保持原成果，余下后发大橙面、细丝与多级回卷仍需继续处理。
- 肘暗点、拳根封线、后足薄板等独立素体问题未改；法棍表皮短纹、护手暗面与独立衣绣仍简。
- 正式原装/隐effect、历史只腿/只top与花束等接口仍须按固定要求新取证；动效及未抽中组合未审。

源层仅衣身、默认袖臂和花束共同左袖；不写共享/原生资产或合成角色稿。收件保留，交回后停止写入。
