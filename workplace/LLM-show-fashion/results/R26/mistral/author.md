# Mistral R26 / internal 86 作者交稿

本轮从 `r06-standard` 的冻结 R25 继续，仅落实领胸/袖口小褶与局部袖胸受力。R25 后发、姿态、头部身份、白裙荷叶、红橙内裙、白手套、法棍和实际身体适配均保留。未进入 R27。

## 1 输入、反馈与本轮取舍

输入为 `ai-workspace/runtime/review-rounds/round-85/assets/ai/mistral/v-0495b6b674f01819`，冻结 inputHash 为 `0495b6b674f01819fe13d0c99bb4fceb2f810ac152f5795f2671da65494f2b32`。当前工作目录起稿的 `character.svg` 与该冻结稿逐字节一致，SHA256 为 `9fba6f150d1ef96693d73778b76efa96a4ac6de5b67200ad3b9ced03160d7152`，没有使用父目录过期稿。

已完整读取 [R25反馈](../../R25/mistral/feedback.md)，对应 `mi25-r-garment` 与局部 `mi25-r-fabric`。R25 已改善的左后发不重画。红内裙展开仍有明确余项，本轮未动，不把它登记为新进展；也未同时扩到头花、钥链、鞋和毛羽。

## 2 图证、手册与实际原生比较

已逐张打开 Mistral 的标准图、A-pose、四张 drawing-study，含叠穿序列。原作中高领是细短白褶环，胸沿另有小荷叶；红腕口与手套之间有独立白薄边。服装拆件的左下领胸和中下袖口放大支持这些层。叠穿03先白红衣身、后外裙与佩挂，支持本轮修改留在top，不必改变手、裙或身体。A-pose袖角和双腕较对称，只借装配位置，不替代原作的扶腰/持棍手势；辅助背系带未补成原作事实。

使用的手册节为 [2.1白高颈/荷叶/翻领](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#21-白高颈荷叶缘与双大翻领)、[2.3白胸/束腰](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#23-白压褶胸襟红束腰与金中轴)、[2.4泡肩/白袖/红腕口](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#24-红金泡肩奶白袖身与红腕口)、[2.5手套与握持](../../../../../ai-reference/mistral/fashion-design/02-clothing.md#25-白手套右袖小红结与握持)和 [4.2两袖差异](../../../../../ai-reference/mistral/fashion-design/04-details.md#42-两袖肩甲腕口和手套的不同做法)。色值按当前画稿暖白/米灰体系适配，没有把手册建议HEX当标准图取样值。

原生实际读取 [1001072-442白马甲](../../../../../qq-show-fashion/fashion/previews/1001072-442.swf/1.png)、[1043298-421米白袖衣](../../../../../qq-show-fashion/fashion/previews/1043298-421.swf/1.png)、[1017283-448交臂白布](../../../../../qq-show-fashion/fashion/previews/1017283-448.swf/1.png)、[1018570-421浅层褶边](../../../../../qq-show-fashion/fashion/previews/1018570-421.swf/1.png)，并查看 [本轮原生材料联系表](native-material-reference.png)。前者借浅面/窄接触边，第二、三者借肘内短压褶与外侧宽面分工，第四仅借浅褶边上层压下层的规则，不借裙形去造袖口。这四件没有被导入新稿，也没有复制其SVG路径或控制点。

## 3 实际修改

- 领口：在既有大翻领内补一圈低矮的短白褶，错开折根、低点和内暗片；领下暖白带与小阴面托住褶环。没有改变颈长、脸形、领结中轴或肩挂点。
- 胸沿：白胸上缘添独立小褶边，先于红领结画入，领结仍压在其前。褶边有长短不同的窄回面，未用同一条亮折线贯穿胸部。
- 胸白和双肘：R20/R21已有硬长压亮层以外组opacity局部降弱，原路径原字节留在组内；新添宽浅回面、短暖压面与少量短线。双肘的短压折与外侧长拉面分开，仍未全量改掉所有旧白袖长尖面。
- 腕口：标准左、右腕各有独立白小褶，附着在既有红腕口之外并位于手套之后。第一版左褶过度埋在手背内，实际放大后仅调整新增褶的锚点到红口外缘；未移动手或法棍。十二套兼容稿沿各自现有cuff transform另挂同类白薄边，不拿标准腕坐标硬套。

新绘仅为原创polygon、polyline与有边界的平涂面；无新渐变、特殊曲线或压力变宽笔。新线每笔恒定 **0.24舞台px**（4×为0.96px），沿用当前矢量稿细线尺度；这不是把现有SVG整体改为手册演示用的1px粗线。新面厚薄由几何决定，复用的裁切边仅是本角色既有袖轮廓。旧稿已有渐变/曲线完整保留，未声称它们在本轮被转成全平涂。

可重放的限定源为 [mistral-r26-court-linen.mjs](../../../tools/remake/characters/mistral-r26-court-linen.mjs)。它只从冻结R25读取，写本角色标准top、12个compatibility top和对应manifest。随后只执行 `assemble-standard-layers.mjs mistral --outfit-only`，未整体重建人物或刷新共享catalog。证据输出源为 [mistral-r26-evidence.mjs](../../../tools/remake/characters/mistral-r26-evidence.mjs)。

## 4 1×/4×前后与作者复验

[全装前1×](before-full-1x.png) · [全装后1×](after-full-1x.png) · [全装前4×](before-full-4x.png) · [全装后4×](after-full-4x.png)

[top前1×](before-top-1x.png) · [top后1×](after-top-1x.png) · [top前4×](before-top-4x.png) · [top后4×](after-top-4x.png) · [领胸腕前4×](before-linen-detail-4x.png) · [领胸腕后4×](after-linen-detail-4x.png)

这些图均已实际打开。1×可以辨出领下小白褶环、胸沿分层和红腕口之外的浅褶提示，人物身份和原持棍姿态保持；两腕处白褶被前手正常压住，不能把隔离top里完整可见的花口说成全装中同量外露。4×核了褶根不伸入颈肤、胸褶不盖红结、手指仍在法棍前，以及两臂新短压面均在旧袖剪影内。高领小褶的轮廓为折线面而非圆曲线，仍有棱感；这是本轮固定工具下的限度，不宣称已达到原画全部柔布细节。

[实际12套兼容前1×](compatibility-12-before-1x.png) · [实际12套兼容后1×](compatibility-12-after-1x.png) · [1–4上身4×](compatibility-upper-01-04-4x.png) · [5–8上身4×](compatibility-upper-05-08-4x.png) · [9–12上身4×](compatibility-upper-09-12-4x.png)

12格逐一看过；不是本轮重新抽样，而是已有manifest的native-body-1至12全部实图。每套根据当前真实layers映射组成，仍使用各自body/hands/prop/fingers覆盖与共享后发。1–7的举棍/垂手、8/10/12的反向伸手和9/11的近胸握持，都未因白褶增加出现新的断腕、离手或穿棍；4×各腕白边随原cuff角度，未用全套标准手姿替代。每套完整前后1×/4×文件在 `compatibility/` 下。SVG映射合成证明的是这些实际静态层栈，未冒称已在浏览器/Flash交互中运行验收。

## 5 范围、绑定和哈希

起稿213个文件中只改15个既有文件：标准top、12个兼容top、合成character和compatibility/manifest。其余198文件原字节不变，无新增文件进入r06-standard。body、anatomy-parts、兼容anatomy、hands、fingers、prop、mannequin、R25 back-hair、front-hair、headwear、bottom、shoes、adapters和integration均未改。原top内所有既有path d保留，没有为了检查通过删任何裁片。新增褶边会改变衣装局部alpha，未声称整图像素或轮廓完全无变化。

12套targetGeometryHash与当前contracts一致；layers/anatomy/binding映射均与起稿相同，修改过的layers.top SHA已逐套更新并逐文件核算。现有costumeBody仍是 `adapters/body-dressed.svg`。14个输出SVG（全装、标准top、12兼容top）XML可解析、ID无重、内部引用无缺；所有映射层/解剖hash也与文件吻合。

- character：`1f2826283f642311aec83f9b7c8ab009d271a4a74223030274fb84498d88dc51`
- standard top：`46cf1e53c7ebafc213aeb68e66e9c20eeb98e71ebb41814f7c0f78ca8e1b72c8`
- 保留后发：`e3352ece8bd7f826d5e044f35d101fbe1bb41539fc6c4af60d5033faa9b2dbda`
- compatibility manifest：`8ec1087cdb7f214ce8c1495caf72f9946ccbc2ad381589dc96bc4a9a7c2e3e86`

详见 [verification.json](verification.json)、[change-manifest.json](change-manifest.json)、[真实合成映射记录](render-provenance.json)、[交稿全装SVG](character.svg)、[交稿语义top](top.svg)。本轮只做作者静态与图像复验，未写测试、未构建、未抽样、未打分、未签发评审、未调用GitNexus或Git，也未刷新共享catalog。红内裙多级展开、剩余硬长袖面及其他R25余项留待评委依当前交稿复验；本作者停在R26，保持Mistral专任身份。
