# Kimi · Fashion R26（内部 86）作者交稿

本轮从当前实际接入的 `ai-workspace/workspace/kimi/r06-standard` 起稿。修改前 `character.svg` SHA256 为 `9fdb4f4e4909fbf5192265d8681873a7618d1b7c36a85c39bf2f566233d6f85e`，与冻结 R25 一致。旧目录名称不代表旧画；没有采用父级旧 `character.svg`。

## 选择的缺口与原作证据

实际看过同版 `standard.jpg`、A-pose、body-standard 及全部四张 drawing-study；并重读 R25 `feedback.md`。R25 外展宽卷已经有真实空隙，本轮保留。全装 1× 的主要剩余缺口是白裙前片与两道下层近似同亮度，长亮带、下缘小圆折趋同，三条边虽然存在，却缺少各自垂落和翻回的体积。

位置：腰下 `(60–80, 99)` 到前白斜缘 `(47–96, 144–180)`；深外裙可见折口在左 `(49–56, 143–177)`、右 `(82–95, 138–180)`。对应 `fashion-design/garments.md` 第 3.10 白色内裙、3.11 斜白褶边、3.12 左深长外裙、3.13 右紫内翻长片及 3.14 下摆多层回折。drawing-study/02 下方翻边截面用于理解面/反面；03 的 1→2→4 步用于确认白内裙、白斜层、深罩片顺序。生成图未展示的背裁片不当成原作事实。

原生实证：实际查看 `1017290-421` 白裙的腰出长褶和布厚、`1018252-421` 紫裙的错层暗谷、`1018139-421` 白层的接触边，以及 `1017384-430` 上层盖下层的接触深浅。1× 原图和 4× 最近邻放大保存在本目录；准确 SWF 路径及 SHA 见 [native-evidence.json](native-evidence.json)。只参考明暗与叠层分工，不提取、描摹或复用这些原生几何和纹样。

## 实际改法

只改 `parts/bottom.svg` 内部画面。保留 R24 七片裙的全部轮廓、clip 形状、三道白下缘、腰挂点、左右深裙弯边与腿开口，原姿态及足落点不变。

- 前白片改为从腰下出发、宽窄与长度有别的离散长折面；亮面在折回根前停止，不再是一整段等亮直条。前翻边用较宽的白正面与浅紫反面分开，折根只留短暗谷。
- 中白层降低主亮度，单独安排斜向下垂面与窄反光；最低白层再降低一档，补其可见边上的独立转面。三道原边仍可逐条追踪，没有用新外轮廓封腿。
- 深裙左右既有阶折处加入短浅紫反面与小暗面，保留大片深布及原星谱；未增加随机星点。后底独立露量的扩大不在本轮强行补绘。

新增面均为原创闭合折线多边形；新增线是每笔固定 `.2` 的等宽短线，没有渐变、滤镜或变宽笔刷。原有其余部件与旧渐变定义未改。新增语义组为 `kimi-r26-low-slip-turns`、`kimi-r26-middle-draped-sheet`、`kimi-r26-front-waist-fan-and-wide-turnbacks` 和 `kimi-r26-short-cloth-reverses`。

## 1× / 4× 前后与装卸证据

已实际查看下面的 1× 全装、4× 全装和4×下装，并查看 [body+bottom 装卸图](after-body-and-bottom-4x.png) 及 [12 姿态正常尺寸](compatibility-12-1x.png)。正常尺寸白层前后明暗更分开；4×可核反面停止于每一层的原边，深裙折口仍在原折点。这里只描述作者所见，不替代独立评审。

![全装前后 1×](character-before-after-1x.png)

![全装前后 4×](character-before-after-4x.png)

![下装前后 4×](bottom-before-after-4x.png)

[下装前后 1×](bottom-before-after-1x.png) · [脱上装 1×](after-no-top-1x.png) · [脱上装 4×](after-no-top-4x.png)

## 分层、兼容与静态核对

只同步实际已有且与标准下装逐字节一致的 5 个 bottom 覆盖件：native-body-3/6/7/11/12；其余 7 套保持既有 fallback 指向标准 bottom。没有新增覆盖件，也没有改变既有 adapter、layer map、anatomy、targetGeometryHash、targetSvgSha256、binding 或 provenance。兼容 manifest 仅更新相应 5 项 `hashes.layers.bottom`。

用现有 `assemble-standard-layers.mjs kimi --outfit-only` 重组 Kimi 全装；未运行全量构建或 catalog 刷新。精确变化 8 文件，其余 226 个基线文件原字节未变，七片 R24 裙轮廓保持，所有 SVG XML/ID/引用和兼容哈希核对无错误，详见 [verification.json](verification.json)。现有 `audit-svg-paths.mjs` 实际检查 232 个 SVG、23,933 paths、818,077 segments，零失败，见 [svg-path-audit.json](svg-path-audit.json)。未编写测试代码、未抽样、未评分。

新 `character.svg` SHA256：`c6437d65f921e35ce379b9fb4ef8f889dd600f886845fd1c17bae437a66fb24a`。

## 复验条件与未关闭项

统一评委复验：全装与下装隔离都以 1×辨三道独立露边，4×逐条从腰挂追长折到各自翻边；装卸 top、prop 后检查深片压白层、笛与腰链仍在裙前；12 既有姿态检查腿开口、手与裙的前后关系，人体及鞋足落点仍保持原样。正式原生共同样本留给统一轮次流程。

本轮没有声称完全解决原作裙层还原：后底内层露量仍保守，白层部分折节仍较规则；深裙紫里展开、原星谱密度、蓬袖短压褶、旧发丝及鞋与笛彩带等 R25 余项未处理。银笛保持腰链悬挂，不改成握持。停在 R26，不启动 R27。

源脚本：`tools/remake/characters/kimi-r26-author.py` 和 `kimi-r26-evidence.mjs`。不要运行旧全量生成脚本覆盖直接 SVG；catalog 由协调者按实际标准目录接入。
