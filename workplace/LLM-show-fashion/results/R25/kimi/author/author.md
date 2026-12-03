# Kimi · R25 最终轮作者交稿

本轮选择 R24 `ki24-r-hair`：**补可见后发母量与外展宽卷**，不再改已经改善的裙装。已重读 R24 feedback；此前完整签收的 review／feedback 两份原字节 hash 与当前文件再次核对一致。

从实际采用的 R24 起稿：inputHash `ed934fddededb7c068b41417dfa67c5fe6aeb26e7295c75a30697f7f6dea303d`；修改前工作稿与对应 runtime 角色 SHA 均为 `8401837dec0f5c1306b22eb28502a202484a3b30362506253fc63fcc32c4984f`。

## 原作依据与实际结构

已实际查看 `ai-reference/kimi/drawing-study/01-hair.png`（特别是正侧整发、背部和宽波截面），以及标准立绘的1×／6×对照。原作是连续后发母量和多层向外释放的宽卷；R24 发型隔离图实际只有两条窄长侧束，中央后量与宽谷不足。

仅改 `ai-workspace/workspace/kimi/r06-standard/parts/back-hair.svg`。在原有后发画层之前加入 `kimi-r25-wide-back-volume-and-released-curls`：

- 一片从原颈后注册内部开始的连续背发母面，末端分成数束弯折收尖，身体／披肩／袖子按原槽顺序遮在前方。
- 左右各一束错向、错宽的主宽卷，分出宽暗谷、折回面和断开的窄反光；向外释放的小卷与低位尾束有真实空隙，不作等宽整圈亮线。
- 原有 nape、release、低尾及 R21 后置主卷的全部文本保留。前发、额发、两缕衣前发、头箍棱镜与脸缘的源SVG没有改。

修改前12个兼容 back-hair 与标准逐字节相同；本轮同步 `compatibility/native-body-1..12/parts/back-hair.svg`，更新 manifest 这12项 `layers.back-hair` 内容hash。实际改变15文件：标准后发、12兼容后发、manifest和重组character；准确清单见 `verification.json`。

## 已阅的原作、原生与实物证据

原作：`original-and-current-1x.png` 左为原立绘、右为本轮，按全身等高置于每格140×226，没有强行扭成同姿态；`original-standard-6x.png` 为原图缩放参考。实际查看本轮 `before-after-1x.png`，宽后发与外展卷在正常尺寸已可辨。

原生：查看 R24 `browser/hair.png`，并渲染、查看 `native-and-hair-1x.png`（从左为原生3／7／9、R24发隔离、R25发隔离）；另看 `native-hair-7-6x.png` 的宽谷／窄亮与渐尖边。准确部件源、SWF和hash见 `native-comparisons.json`。只比较画法与材质，未提取或复刻原生的具体形状、纹理。

实际查看 `hair-before-after-6x.png`、最终 `after-character-6x.png`，核根部、卷折和身体遮挡；查看 `added-volume-only-1x.png`，核新增母面和释放卷。查看最终 `compatibility-12-1x.png`：原12姿态的头根、肩披、袖腕和手均保持，新后发在其后方，未见本轮新增压掌或脸缘断口。

![R24与R25正常尺寸](before-after-1x.png)

![发型同位6倍](hair-before-after-6x.png)

## 核对与残项

`verification.json` 记录：218个其余SVG与所有非目标基线文件逐字节未变，包含 R24三道白裙缘／深裙、R23肩披及整件top、前发、脸、头饰、身体、手、鞋和挂件。移除新增组后，原后发核心文本与R24完全相同。12个兼容后发一致，targetGeometryHash与anatomy映射全不变。XML、ID、引用与兼容内容hash核对无错误。

实际运行现有 `audit-svg-paths.mjs`：232 SVG、23,828 paths、816,803 segments，零失败；摘要见 `svg-path-audit.json`。未写测试、未抽样或评分。

新角色 SHA：`9fdb4f4e4909fbf5192265d8681873a7618d1b7c36a85c39bf2f566233d6f85e`。

残项：背发母面的细束分化仍较概括，新增外卷局部亮面还可由评委核曲率；不能凭补量宣称原作全部发型细节已还原。裙装宽翻褶／后底露量、袖形谱纹、鞋与笛彩带等 R24 余项本轮未处理，也不记关闭。

最终复验：发型隔离／全套正常尺寸和同位6×，保留额发、头饰脸缘；看原12姿态和本轮正式样本，装卸top确认后发仍在衣后，装卸前发、头饰确认颈后根和宽卷保持。正式判断由统一评委签发。

协调刷新（Fashion cwd）：`node tools/remake/refresh-ai-catalog.mjs kimi --standard-dir=r06-standard`。本作者未写共享catalog、未改旧轮或原生成工具，勿用旧 `build.mjs`／`build-reference-compatibility.mjs` 覆盖直接SVG。已按最终R25停稿，不启动额外轮。
