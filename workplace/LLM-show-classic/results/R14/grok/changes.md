# Grok Classic R14 — 前臂、掌跟与袖口短转面

作者 `/root/grok`。以 **R13/grok/src** 为唯一基线，按授权选择既有身体/袖掌余项，不在本轮改脸、发或裙。收件 `author-review-receipt.json` 保持原件，不打分。

## 实际改动层与部位

仅交140×226的 `body.png/.svg`、`top-body.png/.svg`、`top-arms.png/.svg`。

| 层 | 改动数/框 | 实际作用 |
|---|---|---|
| body | 50像素，`[37,114]–[95,139]` | 前臂原长灰带转成连续浅肉面/短下转影，近腕下侧补一像素体量；低掌跟沿腕轴补连续肉面；肘内小回钩拆成短斜转面。 |
| top-body | 50像素，同框 | 裸肤底层同步同一腕掌/前臂形体，避免袖前和独立素体形成两种掌形；胸腰骨线、系带和R10短折未改。 |
| top-arms | 41像素，`[37,119]–[95,139]` | 低掌与袖前裸肤同步；握柄拇指根邻接的袖口局部后退，露出短腕肉面。袖下缘跟随前臂体量，不产生一条新裸肤漏带。 |

### 关键修改

- **图右低掌 `(89–95,132–139)`**：旧薄灰跟面改为连贯浅肤面及短侧影，内缘补一像素肉量，连回腕部；不移动原夹裙指群、远侧指缘和提裙接点。
- **图左握柄根 `(37–40,119–124)`**：只退局部袖面/暗边，保留掌跟到拇指根短转折。原握柄指群和道具轴 `(约29–33)` 不动，没有张掌替换围握。
- **前臂 `(39–43,121–125)`**：破除整段横灰面，肌腹到腕掌的浅面连续，下转影短停。新加的四枚前臂下缘肤像素 `(39–42,125)` 均由新top-arms实覆盖深袖像素遮住，已逐点核对，没有新增裸肤条。
- **图右肘内 `(90–92,114–118)`**：减去末端并排暖影，使短影斜向停断；肩肘腕轴、动作与身体重心不动。

body/top-body各有12枚原透明处新增实像素（前臂4、掌跟8）；top-arms有5枚原透明处新增袖缘实像素；均无不透明像素删除。**本轮不声称alpha不变。** 其余改动为原轮廓内短转面/袖肤分工，不是全轮廓加粗。

## 本轮真实原生和关节参考

实际打开1×及最近邻4×，并查看同角色body-standard体块/木偶动线：

- **Default原生top/default.gif首帧**：看腕掌肉面、暖实边和前臂自然收放，不能把张掌手势直接抄成握柄。

  ![Default裸臂1x](evidence/native-default-top-1x.png)

  [Default 4×](evidence/native-default-top-4x.png)

- **body-corpus/03《薄荷裙抬手》**：看腕掌厚度、肌腹收放和屈肘短影。

  ![03原生1x](evidence/native-body-03-1x.png)

  [03 4×](evidence/native-body-03-4x.png)

- **body-corpus/09《碎花吊带牛仔持包》**：看低腕、掌跟和持包前后关系，不把其持包动作替换为本轮斜背包必需握持。

  ![09原生1x](evidence/native-body-09-1x.png)

  [09 4×](evidence/native-body-09-4x.png)

- **body-corpus/17《朱砂旗袍持扇》**：看指群围住细柄的功能、拇指根与掌肉短转面，保持Grok原斧柄位置。

  ![17原生1x](evidence/native-body-17-1x.png)

  [17 4×](evidence/native-body-17-4x.png)

03/09/17是冻结池用真实原装衣服、原装发、default脸组成的原生对照，不冒称官方整套搭配，无添加default肢体。真源路径/SHA与查看倍率记录在 `native-comparators.json`。

## R14实际选位与保护

已读本轮正式抽样方案：

- **M1只headwear**：保hair20、完整lower9和悬浮黄晶prop17。本次身体/上衣不在该例替入，不向该例迁入腕掌改善；不把悬浮晶石改成必需握持。
- **M2 face/headwear/top/legs**：保hair16、bottom8和斜背prop3。本次top-body/top-arms同步有效，native包原位原层序不动。原斧不在该例；闭合掌不强加抓包动作。
- **M3 face+legs**：保hair13、原top4胸包带、bottom6和地面运动包prop15；本次own上衣/手不替入，不把本轮腕掌改动移算到M3。
- **F1**：原斧柄围握/轻提裙/交足保持；指定native-face9整脸换入与复原须由协调者/固定评委在本轮页面实看，本作者未动R13已达标表情。

真prop3占框 `[58,90]–[97,154]`。掌跟新增的8枚body/top-body底层像素与其有坐标交集，但相应top-arms在这些点原已有实覆盖袖/手轮廓，本轮换为肤面；不是新增一只手去抓包。top-arms新加的5枚袖缘与包无alpha交集。正式M2仍须核原位包/带遮挡与手部邻界，不将该坐标审计当完整运行验收。

## 前后1×与整数细图

全身1×改前：![R13全身](evidence/before-character-1x.png)

全身1×改后：![R14全身](evidence/after-character-1x.png)

素体1×改前：![R13素体](evidence/before-body-1x.png)

素体1×改后：![R14素体](evidence/after-body-1x.png)

素体双手10×，左改前/右改后：![素体手部前后](evidence/body-hands-comparison-10x.png)

实层双手10×，左改前/右改后：![衣袖手部前后](evidence/character-hands-comparison-10x.png)

[全身改前4×](evidence/before-character-4x.png) · [全身改后4×](evidence/after-character-4x.png)

## 自检与证据边界

- 实际打开原生1×/4×、当前素体/衣层10×、改前/改后全身1×及改后素体4×。先核持柄/提裙动作，再核肉面和袖缘；未自评是否撤销扣分。
- 三层均140×226；各自源/产物SHA、逐点改动、新增alpha坐标、四枚前臂肤点被袖覆盖的RGBA与正式计划SHA见 `verification.json`。
- 新旧SVG已实际栅格化。top-body输出与PNG RGBA完全一致。body源SVG/PNG已有303枚栅格差异，top-arms已有2枚；新稿分别仍303/2，未扩大。本轮SVG变化增量与PNG变化增量三层均逐像素相同，差异0；没有为统一栅格器而改动非目标半透明边缘。
- 脸、前后发、R12多级裙、铜饰和腿/道具源文件均未写；R13表情保持。袖掌改变只作用于本轮三个交稿层。
- 全身诊断实际层序：back → hair-back → legs → bottom → top-body → face → hair-front → prop → top-arms → headwear。仅替换本轮上衣两层，其余均读R13；独立body另列，不混作全套底层。改前合成与R13冻结character哈希一致。
- `author-wrist-palm-volume.mjs`为复现脚本。作者局部图/坐标审计不能替代正式M2/F1、paired隐腿/原位包带，以及native-face9切换取证。

## 实际剩余

1. 高双尾宽连棕面/长峰与层内细丝仍待细分，本轮未改，保R11次卷负形。
2. 原作更多小荷叶分片及不同折向仍简化，本轮未改，保R12多层裙和R10红衬。
3. 新掌跟/袖口及肘影是否已足够自然，须独评在Default/木偶、独立body和本轮实层中判断；本作者不因像素数、增肉或改色即宣布CB1/CB2/CB4通过。
4. 当前斜背包遮挡、face9切换、历史花束/其它拆腿和未抽组合、动效未由作者新验。

交稿后停止写入，未评分、未改回执、未绘R15，等待固定评委。
