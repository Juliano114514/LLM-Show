# GPT · Fashion R29 作者交稿

本轮按 `gp28-hair-shape`／`gp28-in-hair`／`gp28-st-hair`，只改画左下段发组。已核 R28 全 13 签收且 `nextRound=89`、本人正式意见及回执；起稿与 R28 正式整图均为 `d194597576a31094b282889050b8e5b9679a02a73d9bd61e69459d3954d30e00`。本轮唯一种子 `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`，按既有 round-89 session 与两张原生板对照，没有重抽。

已逐图查看 [R29 原生校准](native-calibration.png)、[原生配件](native-accessories.png)、[标准立绘](ref-standard.png)、[A-pose](ref-a-pose.png)、[发型拆解](ref-hair-study.png)。分件手册读 `01-head.md` 1.4／1.5 的鬓束、后发、空洞与遮挡终点，以及 `04-details.md` 4.6／4.7 的收腕／托云手，锁定原手任务和停线边界。标准原图决定发组甩向、角耳、眼窗和动作；A-pose、拆解用于结构互证。

同轮 N1 的 `1026879` 前后发、N4 的 `1014731` 前后发为可见宽卷腹、短内谷和停亮对照，见 [实际原生发件 4×](same-round-native-wide-locks-4x.png)。原生素材只读。新发束轮廓与色面为自绘折线多边形，没有复制新原生路径、图案或发型。

画左腰外原来是前后发多段重复叠成的密小圈。本轮保留上方发根与全部右侧发，把这一侧下段拆成两组不等向宽束：后束先向外甩再回入，前束下行后返出，腹面有宽浅色，凹面只留短紫暗芯。少量固定 `0.24 px` 亮线在回折前停止。两组之间留真实负形，不用背景色或翼色补丁。旧新接头经 4×检查后按束间走向收好，未留下原先过直的横切口。

实际色面变化范围为 `[17,91]–[54.75,166.75]`。原发束下段通过局部轮廓窗退去，新束从 y91 附近与保留的根段交搭。新增可见绘画全部是 polygon 与等宽 polyline。上方 y90 以前、画右 x60 以后的 4×像素均逐像素等于 R28；银龙角、脸窗、眼妆、耳根、收腕/托云、人体及关节轴保持。

已实际打开复看：

- [全装 1×前后](full-before-after-1x.png)：左侧宽主束和较大透孔先于小圈，松甩方向可以从旧密扭束区分。右侧本轮保留。
- [全装 4×](full-before-after-4x.png)、[前后发合并隔离 4×](combined-hair-before-after-4x.png)、[带衣同位 4×](dressed-left-hair-before-after-4x.png)：宽腹与短内谷分级，少数亮线有停止点；发根、袖、髋饰和衣边各有原归属。
- [发孔／真实底层 4×](hole-and-real-underlay-4x.png)：前后发合并 alpha 在新孔中为零。记录的翼孔点 `[39.75,100.5]`、背景点 `[33,128.75]` 处，成衣渲染与移除发层后的真实底层相同；前者露实际翼层，后者透背景。没有在发层画假翼或假背景。
- [实际分层穿脱／还原 2×](actual-layer-removal-restoration-2x.png)：源 SVG 真正移除 top、bottom、头发后分别渲染；加回 top／bottom 的 SVG 与成衣逐字同哈希。身体、手、裙罩及翼尾按实际层保留。这是本地作者 SVG 装卸证据，未声称浏览器 UI 交互验证。
- [十二套完整实配 1×](all-twelve-complete-assemblies-1x.png)、[十二套左发 4×](all-twelve-left-hair-4x.png)：使用各目标实际 body／hands／衣鞋和兼容前发、标准后发合成，逐套看原腕、髋饰、衣边和发束前后。十二套完整实配 SVG 在 [compatibility/](compatibility/)；没有移动目标人体或绑定。

完整输出：[character.svg](character.svg)、[front-hair.svg](front-hair.svg)、[back-hair.svg](back-hair.svg)、[mannequin.svg](mannequin.svg)。[verification.json](verification.json) 记录前后哈希、像素保护、真孔采样、实际装卸与十二目标指纹；[fingerprints.json](fingerprints.json) 记录本作者交付与作者源。

同步范围为标准 front-hair／back-hair、02-hair／03-costume／character／body-under-costume，以及 GPT 的公共兼容 front-hair；manifest 与 analysis 更新对应指纹。十二套仍引用同一兼容前发与标准后发，本轮不修改各目标身体、手、衣鞋或原诊断接口文件。

保护核对：224 个其余 SVG 字节未改；新窗内保留的原发源码与 R28 输入逐字相同；所有身体、手、top、bottom、shoes、back 翼尾、prop、headwear 等层原字节保持。因此 R28 已认可双长罩、两口错高、脚底短折、腿窗和单尾层序保持。十二套 `targetGeometryHash`／binding 相同，manifest 的共同前后发 SHA 与当前文件匹配。没有改他人或共享 runtime。

旧 SHA：`d194597576a31094b282889050b8e5b9679a02a73d9bd61e69459d3954d30e00`

新 SHA：`afb505c2336049194db96dfe0db2df406b32b44d56f1f1b9240eca7c6f392a31`

两个作者脚本的 `node --check` 通过。没有写测试、整体重建、刷新共享 catalog、修改正式签样/发布、抽样或评分。直接采用当前 GPT 作者工作区；若之后重建旧生成源，可在其后重跑本轮局部作者源及图证：

```powershell
node tools/remake/characters/gpt-r29-left-loose-hair.mjs
node tools/remake/characters/gpt-r29-author-evidence.mjs
```

剩余：右侧密扭卷与长亮丝、上方未改发面的主组/内谷仍待正式评审；本轮只解决左下可见主区，未声称整套发型完成。袖白翻／硬光、腰短带、环结母形、踝冠链穗、基础裙次谷、鞋光与尾鳞未改。停在 R29（内部89），未启动或预改 R30。
