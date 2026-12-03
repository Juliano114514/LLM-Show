# Gemini Classic R15 · 外露紫长面的细束与回返

作者 `/root/gemini`。完整签收R14全部独评和人评，按最后R15授权返修；基线R14，仅写R15/gemini。`author-review-receipt.json` 未改。不评分，不开启R16。

## 实际原生参照

已实际打开同冻结池 `native-hair-3` 红棕公主卷发、`native-hair-6` 金色长直发、`native-hair-11` 棕橙长编发的3×并排图：hair3用于曲内暗谷和回返停亮，hair6用于顺向细束的粗细/错长梢，hair11仅借前后叠束的短暗节与凸面亮簇，不照搬编发造型。保持Gemini蓝紫至粉紫色相与原卷向，没有移植原生像素。

![真实原生1×：hair3、6、11](evidence/native-hair-comparators-1x.png)

![真实原生3×参照](evidence/native-hair-comparators-3x.png)

## 本次仅一个同名层

`src/hair-back.png/.svg`，140×226。相对R14实际302像素变化，含端点包围框 **x35–116/y134–185**；并非全框涂改。

- 图左外露回卷沿原弯向分前后次束：曲内下沉短暗节，凸面亮段在回弯处收细，再向不同长度的梢段延续；原宽长亮面不再用同宽色带从上贯穿到尾。
- 图右外返和下垂紫长面补短暗节、间断窄峰及细转面，回返内侧的细丝粗细/明暗与外侧不同。不是往大面撒点或加均匀棋盘纹。
- R11新增181像素被精确保护，未被本次覆盖；R09根髻/额前束、R12肩接处位于此次区域之外。保留所有透明负形和外轮廓，alpha变化0。

已逐张打开1×F1前后和左右6×，作者可见外露长面的短谷、细束和转向梢比旧稿更分离。该判断只描述可见变化，不自签C4或整发完成。

![图左外露回卷6×：左R14、右R15](evidence/left-exposed-curls-before-after-6x.png)

![图右外露回卷6×：左R14、右R15](evidence/right-exposed-curls-before-after-6x.png)

## 细丝证据只在F1与旧R14 F1

共享 `resolveIterationLayers` 读取R14冻结本角色items和同冻结原生池，仅将新后发路径放入；正式选择使用R15 `calibratedNativeCases`。统一省略background/aura/back/effect作为作者静态诊断；实际选择、源层、z、SHA及PNG哈希记录在 `diagnostic-layer-lists.json`。

下图四组为F1、M1、M2、M3，每组左R14/右R15。**三套正式混搭均未选自有发**，前后PNG哈希逐组相同，不能把本次发丝改善迁入M1–M3。

![F1与三套固定搭配1×前后](evidence/fixtures-before-after-1x.png)

另以旧R14 F1原有own全套和旧seed引用回放；同一全套选择在两轮相同，因此作者图面与F1诊断对应，不冒充新增随机样例或独立评分。新后发对旧全套的影响可在同坐标查看。

![旧R14 F1回归1×：旧后发/新后发](evidence/r14-f1-regression-before-after-1x.png)

F1真装native-face17整脸/绑定表情再恢复own，三态已实际打开。R13安静上睑和异色瞳资产没有修改；发际/颌颈与扶脸点未因下段发细化新增裂缝。以下静态装配不等于已实际点击页面切换。

![own→native-face17→own恢复1×](evidence/face17-three-states-1x.png)

## 本轮实际层与同位卸腿

- M1仅own legs，保留hair19/top10/bottom14及肩背邮差包3；本次后发未入。源腿和腰口接续未修改，包按肩背佩戴原位。
- M2仅own top+bottom，保留hair16、原生牛仔腿18与足旁直立吉他16；吉他在本例无需手握。本次后发未入，银带/新掌口与衣裙完全继承R14。
- M3仅own top，保hair3、完整lower12与绿花腰挂19。采用校准后的prop19，未使用失效初抽的prop1花束；不增加手托腰花。

已实际逐张打开M1/M2同位双侧隐legs诊断，下图每行从左到右为纯原生原装、纯原生隐腿、AI原装、AI隐腿；其它场景遮挡按同一策略省略。原位肩包/吉他均保留，不移动道具。

![M1/M2同位双侧卸腿1×](evidence/paired-legs-dependencies-1x.png)

真实依赖变化已从实际层清单核对：

- M1 AI侧卸own legs30及依赖它的native-bottom14 z29 waist-context；native侧由完整lower14拆为bottom14。不是只删除一张腿图。
- M2 AI侧卸native-legs18 z30及AI-bottom归属的z31 lower18-interface-patch；native侧由完整lower18拆为bottom18。原生牛仔腿/派生接口的职责不互换，卸腿后没有加入旧own裸腿/鞋。

本次没有改腿、支持层或装配器；以上为作者源图静态诊断，正式浏览器八/多格图与独评仍由协调者和固定评委完成。

## 资产一致性与自检

交付src仅hair-back.png、hair-back.svg。实际Sharp重渲染后140×226，SVG/PNG逐RGBA差异0，alpha变化0；R11受保护发像素改写数0。详细范围/像素数/SHA见 `repair-manifest.json`。

R14独立素体99.5所对应body、R13眼睑face、R14掌根/袖口、R10银带、R12袖衬/裙边、前发/腿/星及花束专用袖掌前指均原样继承；来源SHA、三套未选own发的PNG一致性和未改收件SHA在 `preservation-and-comparators.json`。没有重画这些已修层或将其旧成果标新修。

未改原生、共享资产、R14或回执；未写合成hair/top/character到src；未写测试代码，未运行构建。

## 最后交稿仍需保留的边界

- 外露次束有本次实质重画，整体多级回卷/细丝密度是否已达到同类原生，仍待固定评委以F1和旧R14 F1实图判定；三套未选own发不能提供该项新证据。
- 标准中其余袖内外交叠/白褶细裁片层数仍简化；本轮没有借发丝任务扩改衣装。
- R14掌跟已有侧厚，但至掌心/拇根的转向仍是已签余项，本轮保护新肉面不再扩成板掌。独立近肘和内腕已修区域保持，不迁到未选new top的案例或花束专用层。
- 当前M1/M2隐腿仅覆盖本轮实际源ID和依赖关系；历史花束、其它卸腿/only-top条件、未抽组合及动效没有由本次作者诊断穷举。

R15交稿停止；不评分，不启动R16。
