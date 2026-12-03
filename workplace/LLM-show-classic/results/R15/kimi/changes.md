# Kimi Classic R15 — 胸袖受力折转、白裙内褶与局部翻边

以 **R14真实冻结选中稿** 为基线；已完整收阅R14六项独评、全部反馈及R10人评，再按最后R15授权绘制。只交本人R15；回执未改，不评分，不开启R16。

## 实层与坐标

所有修改直接在140×226像素上绘制，再编码为同名纯路径SVG；没有缩图锐化、统一描边或拼贴原生图。`src`只有以下四组变更PNG/SVG，没有写top、hair或character合成。

| 层 | 实际变化（RGBA像素） | 范围，左上含/右下不含 | 改法与职责 |
|---|---:|---|---|
| `top-body` | 73 | `[59,103,80,116]` | 白胸沿领侧/腋下到束腰的方向组织长短不等内谷、窄暖白折峰和侧转面；按钮中缝不画乱线 |
| `top-arms` | 119 | `[42,113,97,135]` | 从披肩下的袖根向袖腹/腕口组织斜主谷、较短回折和局部衬口，不画等距长条；右袖比左袖更长，保既有姿态 |
| `bottom` | 427 | `[51,145,96,196]` | 下白裙主折先宽后收，次折短停；沿原斜边补大小不同的衬里翻面/暗厚边；两旧白边附近只画有限台阶段，未全圈重描 |
| `top-native-prop-1-arms` | 133 | `[39,117,51,133]` | 相邻花束变体同步同几何左袖布面，包含先前R12未同步的左袖色面；右屈袖、托掌与手指均不变 |

**四张alpha整张完全相同**。上衣层序仍为上身支持`body-no-head` z22.5、`top-body` z50、`top-arms` z86.666…；裙z40。花束变体仍用原专属underbody z22.5、本轮共享top-body z50、专属arms z86.666…、花束100、原fingers101，隐藏原臂的职责未变。

未改白箍/发丝，右长身份与既有不对称保持；R12左腕掌框`[37,133,55,226]`、右腕掌框`[82,135,100,226]`逐像素相同。领口/蝴蝶结y<103、按钮框`[67,103,72,117]`、上衣束腰y≥116、裙腰y<136均相同。独立body、通用legs、own-leg-support、原生脸、花束underbody/fingers均未输出改稿。

## 真实原生参照

实际打开同冻结池 **native-top-12**（肩袖/肘受力）、**native-top-18**（袖腔/厚边和短转面）、**native-bottom-11**（叠级暗内面与不等宽折峰）的原件1×、8×局部。文件与SHA记录于`evidence/author-resolved-layers.json`。衣料形状仍以本角色同版立绘为锚；保持原服装轮廓、主斜裙与原掌，不把蛋糕裙结构照搬入角色。

## R15实际装配与旧例

用当前共享`resolveIterationLayers`、R14 frozen角色items、冻结真实原生池及R15 `calibratedNativeCases`解析，seed为`classic-R15-99bea5370229b955d38eaa09`。实际选择/层/哈希与41个原装、隐effect、隐legs、换脸和回归图保存在`author-resolved-layers.json`。这些是作者本地源PNG与实际解析器复验，**不是正式浏览器评分**。

- **M1仅own legs**：保native hair19/top10/bottom14/face17和肩背邮差包3。该例不装任何本轮新衣，改前后 **0像素差**。原生top下不取own支持肤，只有通用腿鞋z30与原生lower14腰口context29；包肩带与包体保持。
- **M2 own top+bottom**：保native hair16/face13/牛仔腿18、足旁立琴prop16。可见616像素变化；native legs18 z30与lower18接口补片z31保留，未把立琴改为手握。上衣22.5支持层不含旧双腿，裙腰未改。
- **M3仅own top**：保native hair3/face4、完整lower12和绿花腰饰prop19。可见162像素变化；原生完整lower12 z40仍由自身下装/腿一起承载，绿花与细垂链在腰前原挂点，未移到手中。此例不装新裙。
- **F1**：全套改前后可见614像素变化，主要为袖腹与下白裙；换入 **native-face17整脸绑定表情** 后恢复own face，本地前后/恢复图与层已保留，恢复画面逐像素相同。未改任何原生脸源。
- **旧R14 F1**：重放R14 frozen.fullLayers实际清单，仅替换本轮四个同名实层；隐effect前后614像素变化，保持发/白箍/掌足。旧花束另作作者诊断，左袖已同步，右托握/指层和遮蔽顺序保留；不称新增花束正式独评。

### 本轮M1/M2真实双方隐腿

不是简单过滤一张PNG，均重新调用解析器`excludeSlots=['legs']`，纯原生侧和混搭侧各保存隐腿、隐腿+隐effect：

- M1原生侧完整lower14变为bottom14可见分件；混搭侧卸`kimi-legs-0` z30和`native-bottom-14-original-waist-context` z29，无own支持肤可残留。原生top10/包3保留。
- M2原生侧完整lower18变为bottom18分件；混搭侧卸`native-legs-18-0` z30及依赖它的`kimi-bottom-interface-native-legs-18` z31。新AI裙、新袖和upper支持22.5保留，未残留旧AI腿。立琴16原位。

因此不能声称隐腿时“除了legs以外全层严格不变”；原生分区及接口依赖的变化已单列。

## 自检与剩余

`verification.json`记录尺寸、逐层alpha0变化、保护框、换脸恢复及实际可见差异。SVG路径的颜色/透明度与整数像素行重建PNG为 **0像素差**。实际sharp/librsvg再渲染会发生半透明RGB量化：本轮胸112、袖225、花束袖170、裙461像素；R14原有对应113/231/173/462。它们不是PNG选中画面的变更，也未冒称渲染器字节完全相同；保留此边界供复核。

本轮只补少数清楚受力折转与翻边，未宣称肩披大面、所有蕾丝/衬里、两处旧软边全部闭合。裙外轮廓与透明边不动，旧边是否还需更细台阶由固定评委按1×复验。多级小卷数量、K矩形牌/可读K/短链、素体方掌/后膝带/短趾掌硬脊仍未修。动效、未抽样和全原生池兼容未新增正式验证。

## 1×、整数倍与真实参照

| R14 F1改前1× | R15 F1改后1× |
|---|---|
| ![](evidence/F1-without-effect-before-1x.png) | ![](evidence/F1-without-effect-after-1x.png) |

| F1改前4× | F1改后4× |
|---|---|
| ![](evidence/F1-without-effect-before-4x.png) | ![](evidence/F1-without-effect-after-4x.png) |

| 白裙改前8× | 白裙改后8× |
|---|---|
| ![](evidence/bottom-before-8x.png) | ![](evidence/bottom-after-8x.png) |

| 胸袖改前8× | 胸袖改后8× |
|---|---|
| ![](evidence/top-body-before-8x.png) | ![](evidence/top-body-after-8x.png) |
| ![](evidence/top-arms-before-8x.png) | ![](evidence/top-arms-after-8x.png) |

| M2新衣1× | M3新上衣1× |
|---|---|
| ![](evidence/M2-without-effect-after-1x.png) | ![](evidence/M3-without-effect-after-1x.png) |

| M1原生真隐腿4× | M1混搭真隐腿4× |
|---|---|
| ![](evidence/M1-without-legs-effect-native-4x.png) | ![](evidence/M1-without-legs-effect-after-4x.png) |

| M2原生真隐腿4× | M2混搭真隐腿4× |
|---|---|
| ![](evidence/M2-without-legs-effect-native-4x.png) | ![](evidence/M2-without-legs-effect-after-4x.png) |

| face17整脸替换1× | own脸恢复1× |
|---|---|
| ![](evidence/face-native17-after-1x.png) | ![](evidence/face-restored-after-1x.png) |

| 原生top12 1× | top12局部8× |
|---|---|
| ![](evidence/native-top-12-1x.png) | ![](evidence/native-top-12-8x.png) |

| 原生top18 1× | top18局部8× |
|---|---|
| ![](evidence/native-top-18-1x.png) | ![](evidence/native-top-18-8x.png) |

| 原生bottom11 1× | bottom11局部8× |
|---|---|
| ![](evidence/native-bottom-11-1x.png) | ![](evidence/native-bottom-11-8x.png) |
