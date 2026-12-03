# Gemini Classic R12 · 发袖分界与内衬细层

作者 `/root/gemini`。已签收R11完整独评、人评并依R12明确授权返修；收件 `author-review-receipt.json` 未改。不评分，不开启R13。

## 原作及真实原生参照

实际打开同版standard立绘、A-Pose，以及冻结原生 `native-top-12`、`native-top-18`、`native-bottom-11` 的4×图。原作可见外披袖/浅内面、袖口返折及白裙褶边；三视图只辅助辨层，不把背部补绘当成已知事实。top12/18用于袖口内暗、回翻小面与厚边，bottom11用于短裙压边/薄衬层的前后关系。本次没有移植原生像素或改变Gemini色相。

![原生1×：top12、top18、bottom11](evidence/native-cloth-comparators-1x.png)

![实际原生布料4×](evidence/native-cloth-comparators-4x.png)

## 三个同名改动层

| 层 | 实际变化区域，含端点 | 处理 |
|---|---|---|
| `hair-back.png/.svg` | x91–99/y98–107，17像素 | 肩旁发束下沿局部加深接触面，缩短原浅蓝峰的延续，使发束在袖挂点后退；保留上侧蓝面，不做整束描黑或全局改亮。 |
| `top-arms.png/.svg` | x48–104/y104–131，38像素；为两个不相连局部 | 左侧袖根内返面与暗边分开；右吊袖内侧补短小的翻层面/压叠暗谷，表达外披片和浅内衬的前后。补的是有面积的局部返面，未沿全袖叠等宽线。 |
| `bottom.png/.svg` | x60–85/y151–158，43像素 | 在浅裙原内片底缘补错开的短内衬亮唇和压边暗接触，小面随主副褶高低返回；保留深外片、斜垂片和原裙脚长短差。 |

所有PNG/SVG均140×226；alpha逐像素不变。R10银带119个既有改动像素和R11新增内束181个既有改动像素经核均未被改写；没有重置其短峰、谷面或负形。前发/脸、扶脸托星、身体及原腿没有修改。

## 1×与整数倍实看

已实际打开四套1×前后图、肩旁8×、左右袖内返面8×与裙边8×。作者可见肩旁浅发峰在挂点前停止，袖布与发束的明暗断开；袖内返面与裙缘短衬片有局部厚度。此为作者诊断，不是独评分或完整结构还原结论。

下图从左至右为F1、M1、M2、M3，每组左R11/右R12。

![四套1×前后](evidence/fixtures-before-after-1x.png)

![肩旁发袖8×前后](evidence/shoulder-contact-before-after-8x.png)

![左袖根内返面8×前后](evidence/top-arms-before-after-8x.png)

![右袖内衬回翻8×前后](evidence/sleeve-inner-return-before-after-8x.png)

![浅裙压边与细衬8×前后](evidence/bottom-before-after-8x.png)

## 只用calibratedNativeCases的实际诊断层

用R11冻结本角色items、冻结原生池和共享 `resolveIterationLayers` 在内存中装配，选择来自R12 `calibratedNativeCases`，没有使用失效初抽。统一省略background/aura/back/effect，仅用于作者可见性诊断。选择、实际z、实际源层和SHA均在 `diagnostic-layer-lists.json`，不作为正式浏览器证据。

- M1 only headwear：保留native-hair19/top18及包3。未装本轮三个改层，前后图保持一致，不把自身发袖改动记为该例改变。
- M2 face+headwear+top：保留hair10、原生完整lower17及粉包2；新袖根/回翻面不移动原肩带或包体。只隐prop图查看原衣腰、袖掌与裤腰邻接，没有额外自身腿。
- M3 top+bottom：保留Bob4、face16、native-legs16与佩戴随身听13；实际层清单记录原生腿及bottom归属派生接口，没有添加自有腿。耳机/线/腰屏按佩戴用途，未加握持手。
- F1继续own全套，另实际装配native-face11整脸/绑定表情并恢复own；不是把face11替作全套必需自有脸。

![三套当前/只隐prop的手腰邻界3×](evidence/interfaces-prop-hidden-3x.png)

![own→native-face11→own的1×作者诊断](evidence/face11-three-states-1x.png)

已逐张打开上述图：发际/颌颈与手、袖口、腰挂原位关系未见本次新增裂缝；原生道具的位置/像素均未移动。静态图层装配不能替代正式页面实际切换和固定评委验收。

## 文件与保护核验

交付src仅三个同名改层的六文件。实际Sharp重渲染SVG与PNG逐RGBA差异均0，三层alpha变化均0；SHA、变化区域及像素数见 `repair-manifest.json`。真实原生参照、保护资产、收件SHA与R10银带/R11新增发束保护检查在 `preservation-and-comparators.json`。

花束专用袖掌/前指保持原样继承，不把本次肩包/随身听诊断当成历史花束新复验。没有改原生、共享资产或R11，未写合成top/hair/character到src；未写测试代码，未运行构建。

## 仍有的残余

- 本轮补了局部返面和细衬压边，袖内外/白裙细层是否足够匹配标准仍需评委判定，不宣称造型层数已全部恢复。也不能仅凭局部17个发像素推导全发袖接口通过。
- 相邻外露紫长面仍可能偏宽，细丝/多级回返密度是R11已有残余；本轮保护新内束不继续扩改。
- 眼睑偏圆开、近肘肌腹短、托掌根薄短面和扶脸内腕横影没有修改。
- 正式三例/F1、face11实际页面切换、历史花束/拆腿等由协调者取证并交固定评委复验；动效与未抽组合未审。交回停止R12。
