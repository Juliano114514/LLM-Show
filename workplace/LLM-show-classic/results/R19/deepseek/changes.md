# DeepSeek Classic R19：腕掌与后踝短转面

从 exact frozen R18 继承（completeHash `f0e4faa11dcfdcb7c97d61a88381413ee39ecf76c868a38e475cc5626c7cf918`）。已完整签收 R18 独评，review SHA-256 `e0592f3c80382d38efcb072263c76329bb8f7e0ed3e4b3049da6a66a83c02740`；R19 ACK 原样保留。本轮集中处理腕掌、后踝/脚背转面的明确余项，未自评分。

## 改件与精确范围

| 原PNG | 改动（包含端点） | 实际处理 |
| --- | --- | --- |
| body.png | 45点；其中腕14点 x100–106/y111–113，后踝/足31点 x56–62/y190–203 | 沿原斜腕轴用短暖浅面接入掌根，内侧影只保短收段，软化原连续暗边。后踝以胫前面接至内踝短面，再斜入原脚背；部分饱和橙边改为较短的暖中间面，不沿关节画闭圈。 |
| top-arms.png | 11点；x102–106/y111–113 | 同步实际露出的腕掌短面，白袖口覆盖处不透画；原指尖、碗底、抓握轮廓及R17碗下短掌面不改。 |
| legs.png | 17点；x56–63/y190–204 | 在后袜面用窄白面/短冷转角解释同一踝轴；后鞋从脚背到前掌给一小组渐转蓝面及短暗端，保留白鞋带、鞋底、扣饰和外形。 |

三个改件均为140×226 RGBA，alpha变化均为0；全部外轮廓和姿态坐标未移动。体面改善不等于已重建关节形，最终自然度由独立评委按本轮图证判断。

- body SHA-256：`6a5676e4bdd385f657000eee6b8c9db2b8f94bfa596158beb73f4b56e4792ae6`
- top-arms SHA-256：`100cefe78ea96e547a8d213bb4595565f3473cf46ea7c204cb32a65d011bacc7`
- legs SHA-256：`5b11dc8edc771f82adce7eaf76865c502ddb773640735f6da164444851b7ec97`

## 保护与实际阅图

R18新增低袖框 x35–42/y130–132、抬袖框 x99–101/y107–112 的差异均0；R17碗下掌面 x105–108/y108–110 的差异0。face、prop、headwear（含蓝结）、bottom（含鲸徽/宽主褶）、top-body、hair-back均未交付改件；所有R18原artwork哈希仍与其frozen.json匹配。饭碗和双手实际接点、前后脚位置和支撑轮廓保持。

本轮重看标准人体体块/木偶图；实际查看R19原生N1/N2后踝、N3双腕及N4双踝/双腕小图，区分裸肤、袜与鞋可校准的不同区域。衣物遮住的骨点不据其外宽反推。返修依据仍为同版原作和已确认的饭碗姿态，不按异版木偶改动作。

已实际打开以下最终整身1×/4×、裸腕/着装腕24×、裸踝/着装后鞋22×同位前后图。前后都用R18同一fullLayers，后图仅替换本轮PNG，对称去掉background/aura/effect；这是作者静态对照，不是新canonical冻结或浏览器独评。保护框和各源哈希详见evidence/pixel-checks.json。

![整身左前右后，1×/4×](evidence/whole-before-after-1x-4x.png)

![裸腕左前右后，24×](evidence/nude-wrist-before-after.png)

![着装腕左前右后，24×](evidence/dressed-wrist-before-after.png)

![裸后踝左前右后，22×](evidence/nude-ankle-before-after.png)

![后袜鞋左前右后，22×](evidence/shoe-ankle-before-after.png)

后发并行细纹、胸褶/胸徽、裙片余项本轮不扩改，不声称完整R18意见全部关闭。仅交付三个changed PNG、本说明和紧凑证据，ACK保持；未写SVG/冻结、未写测试、未评分、未提交，停笔等待独立R19评审。
