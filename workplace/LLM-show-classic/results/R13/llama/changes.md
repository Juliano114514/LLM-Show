# Llama Classic R13 作者交回

作者 `/root/llama`，固定评委 `/root/judge`。已完整签收 R12 独评与人评，原 [`author-review-receipt.json`](author-review-receipt.json) 保留未改；来源报告 SHA-256 为 `406fa06e5bc4514edbe8855d23e02610e32a2259c5f320a6e9c6f49036f698a7`。只画 R13，不评分，不开 R14。

## 本轮改动与实际范围

交 `src/hair-front.png/svg`、`src/hair-back.png/svg`、`src/headwear.png/svg`，全部140×226。集中左后发/低卷，另收自有双耳局部外缘；**当前三个正式混搭均不装自有 hair**，不能把发改善迁入其评分。

- **hair-back：473像素**，半开框 `[39,85,65,138)`。左侧宽面拆为前后两条不等宽的下降 S 束，回返处用短暗谷和停亮，外弯峰分段，末端沿原分叉分级收细。短次束从主束转面分出，不以等距直线或随机亮点填面。
- **hair-front：173像素**，框 `[54,84,69,120)`。左低卷沿原弯路画两次回返压暗，亮峰在内弯前停下，短次峰与末端错开；保留卷的位置、长度和奶金色族。
- **headwear：170像素**，框 `[41,23,90,57)`。对照真实耳饰轮廓，仅把双耳指定外缘的浅 alpha 带收为有限阴色/短阶，未平移耳或改主轴；没有把内耳换成原生猫耳形状。额前蓝标及右耳连接区 `[78,48,91,59)` 逐像素保留。
- 发的局部外缘也逐点收短阶。取舍限于这些具体区域，不做全局阈值、全图锐化或点噪。R11头顶/图右发 `[84,36,120,139)` 在前、后发上逐像素不变，揉眼邻域 `[52,68,65,82)` 不变。

PNG SHA-256：

| 层 | SHA-256 |
| --- | --- |
| hair-front | `a84255c760a28deca19fd643ad7fb97c85e2c49ba7476fd57448869d6ea5fce8` |
| hair-back | `388ca59ece563a71d897b5297cc928ce2abd112b7871d920400b7c720f72893c` |
| headwear | `8901bfe324e1c18cdbff018afa24bd11cf08fc75b40609a4d4f45be5ccd66865` |

全部SVG为整数横向色簇路径、无内嵌位图；尺寸实际140×226，全部不透明像素与PNG一致。未改部分仍有半透明渲染舍入差：front 50、back 150、headwear 32像素，未声称全图像素完全一致。SVG SHA及保护结果见 [`pixel-checks.json`](pixel-checks.json)。

## 真实原生参照

实际查看同冻结池 **native-hair-3** 的回卷内暗谷/短峰、**hair-6** 的顺向细束与细梢、**hair-11** 的前后压叠短暗节；只取材质组织，不改成红棕卷、直发或编发。

耳缘另实际看 **native-headwear-12 灵动猫耳**、**native-headwear-7 粉色兔耳发箍** 的有限内外色阶和短台阶，保留角色自己的长耳倾角与奶白/粉内面。

![实际真源1×：R12/R13层合成，hair3/6/11及耳饰12/7](actual-native-hair-ear-comparators-1x.png)

[hair3真源6×](native-hair-3-6x.png) · [hair6真源6×](native-hair-6-6x.png) · [hair11真源6×](native-hair-11-6x.png) · [猫耳12真源6×](native-headwear-12-6x.png) · [兔耳7真源6×](native-headwear-7-6x.png)。放大均为最近邻整数6×，只作观察；制作直接在140×226。

## 当前实装与历史发回归

`resolve-r13.mjs` 实际调用正式共用 `resolveIterationLayers`，读取 R12 frozen Llama、R13固定方案和旧R11 M1；只在真实 hair/headwear 层替入候选。真实选择/层序见 [`case-layers.json`](case-layers.json)。按协调要求已放 [`historical-regressions.json`](historical-regressions.json)，内容为 `["R11"]`，供协调者真实旧例浏览器复验。

| 作者诊断例 | 实际选中部件 | 成品变化像素 | 本次能说明什么 |
| --- | --- | ---: | --- |
| R13 M1 | 仅 own face；native-hair-9/额坠14/金属爱心腰链4 | 0 | 发/耳都没装本候选，不能报其材质改善 |
| R13 M2 | own headwear+top+bottom；native-hair-8/legs1/蝴蝶胸针5 | 168 | **仅实装新耳缘**；黑双丸子上耳根/蓝标可接，胸针仍固定前层，不移为持物 |
| R13 M3 | own face+headwear；native-hair-7/lower11/樱桃胸针14 | 168 | **仅实装新耳缘**；白金短发及困倦脸接口保留，胸针原位佩戴 |
| 旧 R11 M1 | own hair，native-face18/灵动猫耳12/金属腰链9 | 391 | **真实承载左发改善**；猫耳压发、腰链原位，未装自有耳 |
| F1 | 自有全套 | 480 | **同时承载发与耳改善**；困倦脸与揉眼触点保留 |
| F1 换入脸 | native-face-13整脸/绑定表情 | 480 | 新发/耳可围住原生脸，颊颌颈未见新残脸；不强求开放表情闭眼 |
| F1 恢复 | 回原困倦 llama-face | 480 | 恢复图与候选F1逐像素相同 |

已实际打开全部1×图、左发/耳6×、旧R11 M1及F1细图和换脸图。以上是作者诊断，正式独评仍需协调者浏览器取证，尤其本轮三例不能代替自有发回归。

## 保护

- F1触点 `(58,74)`、前发揉眼邻域和 y140以下画面逐像素相同；未移动耳、手、原生配件或承重脚。
- R09 face 源 SHA 仍为 `8bcfcee48c40bc996aad26c83ef2868e051daf778278a7f8e251159fc0e0c7b3`。
- R12 top-body/top-arms 源 SHA 仍为 `1910c5e6dc4742e7c9ba22b8393f07b617e828da21712cf6378c5977a7600008` / `760d91c9efcf7da83b8444de7aeb27fc1d669780387121e401cebecdc95f37b3`。
- R10 bottom 源 SHA 仍为 `50b57bebc1c21843e47fcc83f5906d51067e7125de946e42dd80f0674faafd55`；长裙及去旧腿支持层未写。
- 本次没有新做隐腿或历史 only-legs 浏览器复验；源未改不等同全部历史兼容已通过。未写测试、构建或操作设备。

## 1×与整数倍前后

![左前低卷1×前后](hair-front-before-after-1x.png)

![左后发1×前后](hair-back-before-after-1x.png)

![双耳层1×前后](headwear-before-after-1x.png)

![旧发例、本轮三例及F1/换脸恢复1×](cases-before-after-1x.png)

[左后发6×](hair-back-before-after-6x.png) · [左低卷6×](hair-front-before-after-6x.png) · [双耳6×](headwear-before-after-6x.png) · [旧R11 M1实际发回归6×](R11-M1-hair-ear-before-after-6x.png) · [M2仅耳缘6×](R13-M2-hair-ear-before-after-6x.png) · [M3仅耳缘6×](R13-M3-hair-ear-before-after-6x.png) · [F1发耳6×](F1-hair-ear-before-after-6x.png)。头部细图两侧对称隐藏背景、aura、背饰、prop、effect；原尺寸案例保留全部实层。

## 剩余

左发现在分出回返谷峰与细尾，但密度、顺向自然度和整头原生融入仍由评委看实际1×裁定，不凭像素数或作者命名宣告达标。少量未改上侧脸际/发根软缘与内耳浅面仍保留。

其他旧项未动：肩根/胸袖余下宽亮区及袖口织物细衬；裙中央次褶、细衬蕾层和两侧羊驼小纹；上衣/裙外缘；素体垂肩方与后足窄硬。动效、未抽组合、历史R06花束未新增取证。

交回即停止，等待同一评委 R13 意见，不开启后轮。
