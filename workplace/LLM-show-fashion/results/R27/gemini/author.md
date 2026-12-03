# Gemini · Fashion R27 作者交稿

专任作者 `/root/author_gemini`，内部轮次 87。按 R26 全员反馈交接放行开始；本次只绘制、同步和复验，不评分、不抽样、不改共享运行时，停在 R27。

## 同版起稿与范围

起稿是 R26 冻结 `round-86/assets/ai/gemini/v-3b4ae314afc87dbb/character.svg`，与开工前工作稿逐字节一致。

| 项目 | SHA-256 |
| --- | --- |
| R26 冻结/改前 character | `8dc13e3e512c36baa0df3480909929f4b1e7fe94a6b0e4e6de178e743ab2578d` |
| R27 character | `bea8fdeb29cd92d65f582d252161b39bfebb4b9021905556626cc97bc6fa97d1` |

仅修改 Gemini 工作稿的 back-hair、front-hair 与 bottom 中两个长披片组；同步原姿全装、相关研究预览、12 个现有兼容目标同层和全装、manifest。生成脚本与图证只在本目录。逐文件前后 SHA 见 [verification.json](verification.json)，初始哈希见 [baseline.json](baseline.json)。

## 证据与改法

完整阅读 R26 正式 review.json / feedback.md、图层定位注，并实看 hair、head 图区；核对标准立绘、A-Pose、drawing-study 01 发型及 03 叠穿，原作可见部分优先于辅助图的隐藏推定。

| 反馈 | 分册和证据 | 本轮落笔 |
| --- | --- | --- |
| ge26-curls | face-hair §2.15–2.16，01-05/06、标准立绘 | 保新增容量，改为左右大小和方向不同的外抛开口回钩，右侧更外展、下卷更长，补少量分叉尾。先画负形，再分卷腹与内返面。 |
| ge26-buns | face-hair §2.12–2.13，01-04；R26 图层定位注 | 在实际 back-hair 层，以短卷相叠和小外翻梢替换刻纹圆盘；左小低、右大高，头星仍压右髻前缘。 |
| ge26-int-hair / ge26-style-hair | face-hair §2.10–2.16；R26 hair/head；原生 1014731-482/402 | 保前发四个主组件原包络和变换，减去密长亮丝，改宽卷腹、局部内返暗面和短亮；后发采用同一蓝紫明暗族，亮面在转折前止。 |
| ge26-panels / ge26-style-bottom | garments §3.13–3.14，03 第4步、标准立绘；原生 1018252-421 / 1017384-430 | 原两个长披片组内分别画宽披布与旁侧细尾，深外面、宽紫内面和金边分开；宽片各有独立尖端星根，细尾保留原末星组件及位置。去除羽脉式尖亮棱，用宽明暗面和少量局部短折面。 |

原生只作实际视觉参照，未复制轮廓、像素或路径。本轮新绘全部为封闭实色多边形和固定 1px 独立折线；没有新增渐变或可变笔宽。前发保留的外包络为既有源稿形状。

已核 R27 唯一预校准五套：N1 body7、N2 body3、N3 body2、N4 body6、N5 body1，种子 `b768eb20fffe1ebd9975600bf793c02b2226d355c54bb48d`。其中发型依次为 1026875、1014735、1001587、1000013、1017281；与同类卷发 1014731-482/402 对照亮暗分组。没有重新抽样。五套对照板左列直接裁自独评的 native-calibration.png，保留该校准中已应用的鞋位；中列按 R26 冻结兼容分件重组，右列为本轮同一目标。

## 图证与实际复验

前后板左为 R26、右为 R27：

- [原姿全装 1×](full-before-after-1x.png) · [原姿全装 4×](full-before-after-4x.png)
- [发型隔离 1×](hair-before-after-1x.png) · [发型隔离 4×](hair-before-after-4x.png)
- [下装隔离 1×](bottom-before-after-1x.png) · [下装隔离 4×](bottom-before-after-4x.png)
- [R27 固定五套：校准原生 / R26 / R27，1×](R27-fixed-five-native-before-after-1x.png)
- [12 兼容全装 1×](twelve-compatible-1x.png)；[4× 第1页：body1–3](twelve-compatible-page1-4x.png)、[第2页：body4–6](twelve-compatible-page2-4x.png)、[第3页：body7–9](twelve-compatible-page3-4x.png)、[第4页：body10–12](twelve-compatible-page4-4x.png)

已逐页实看以上 12 稿 1×/4×：不同手势仍露出原双手，发层在手袖后；左粉右金双瞳、猫耳与头星可辨。卷组开口大小/方向不同；双髻能读到短束互压。宽披布、紫内面与细尾为两类轮廓，新增宽片尖星与原细尾末星分开；腿前留量、原单尾和两足方向保持。此为作者观察，不代替正式独评。

静态核验完成：SVG 命令、重复 ID 与内部引用通过；12 个兼容目标契约有效，全部语义层 manifest 哈希现场匹配；12 个目标的 binding 和 targetGeometryHash 均与改前一致。原姿除三个目标层外逐字节一致，两个长披片组以外的下装内容及原细尾末星组件一致；四个前发主组件的原包络/变换一致；258 个未修改 SVG 哈希一致。作者脚本 `node --check` 与限定范围 `git diff --check` 通过。未编写测试或全量构建。

## 未处理项与边界

本轮未处理 ge26-skirt 白短层裙布量、ge26-sleeves 钟口展开、ge26-thigh-band 单腿绑带、ge26-shoe-hardware 鞋扣结、ge26-earring 独立耳坠，以及 ge26-style-top 白面软褶、ge26-style-ankle 腿套主次褶、ge26-style-tail 尾毛圆量。

前后发与披片仍为小画布离散色面转译；是否达到原生画风/细节门槛及原作还原门槛，等待本轮独评。未宣布通过或关闭反馈，不进入 R28。
