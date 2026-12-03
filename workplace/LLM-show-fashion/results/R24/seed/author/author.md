# Seed · R24 作者交稿

作者 `/root/fashion_seed`，本批 6.1 Sol / high / default。只完成 R24，不刷新共享目录，不抽样、不评分、不开始 R25。本轮优先处理新审核台 **se23-r-device：录音机与画板的独立配对**，不自行宣布解除还原封顶。

## 基线与原作依据

从已采用 R23 `/ai/seed/v-47a799e44cc0c3a3/character.svg` 起稿，inputHash `47a799e44cc0c3a30ab274c263263defe40f6c9b94e5b4983f0ed12465d7f82e`，character SHA256 `3ad6e232784a23c901689a6daba47bb4ddd74b908cac1d068575214c39236377`。已核与工作源一致，新审核台 R23 review/feedback 的原字节 SHA 仍为 `641a7035d78a93427eada2055c3dab99d218ef344a7fbfec1d618283f28c48b1` / `5de920710063b0f3a2e7756c3dc5c1b6a6c87abadf8635e270633197ce73c632`。

已核同版 `standard.jpg` 腰侧原图及 `drawing-study/04-accessories.png`。原作是向外倾斜的较宽白色画板，在前侧另挂深色录音机；画板有紫色夹扣和画稿平面，录音机有屏幕、按键、挂链及下方蓝牌。旧稿虽有前后两段路径，录音机被压成画板边的窄条，正常尺寸读不出两件身份工具。

[原作腰侧实际裁图](reference-waist.png) 为本轮画法依据，来源 `ai-reference/seed/standard.jpg`（原图 SHA256 `a923dd580c161ecb0f869b8c0457deaece480a74d0f0f00e4abadf55521d99ce`），未编辑原参考文件。

## 实际改动

- **画板**：保留腰侧挂载方向，画出向外倾斜的宽白画稿平面、窄厚框、上方紫色夹扣及承托带；用淡的分格草稿和 Seed 标记区别于电子显示屏。主面约 15×22 舞台像素，随原腰侧向外倾斜。
- **录音机**：从旧边条扩成独立的约 6×14 像素深色机身，分出小显示屏/波形、圆形控制键、三角键与侧壳；挂链接回腰带下方，蓝色吊带从机身下端单独垂落。录音机与画板保持各自闭合轮廓和可见空隙。
- **12 个兼容姿态**：只同步实际关联的设备子组，保留每个旧 `seed-native-waist-mounted-device` 父变换（`translate(80.5 95.34)`）。工具画法缩为 0.72 适配既有姿态；普通目标向腰外侧挂。body8/10/12 原右侧手托玩偶会与新宽画板冲突，因此只让这三套工具在同一腰挂点内侧展开，保持玩偶面部及原手指无遮挡；没有移手、移玩偶或改身体来腾位置。

当前青环仍归马尾后发层，独立 headwear 仍声明不可用；R21 腿环、R22 白内褶/斜白片/透明青层和全部姿态注册保持原样。

## 实际 1× / 6× 与隔离取证

- [完整 1× 前后](before-after-1x.png)：已实际阅图。R24 在原 140×226 大小可分别点名深色录音机和外侧宽白画板；没有合成一个窄屏框。身体、手势及马尾青环保持。
- [腰侧同位 6× 前后](tools-before-after-6x.png)：已实际阅图，可见画板夹扣/画稿面与录音机屏幕/按键分工，挂链和蓝牌归录音机，紫带承画板。
- [道具隔离 1×](tools-isolation-1x.png) 与 [6×](tools-isolation-6x.png)：已逐栏实际阅图，依次为双件、只留画板及其挂带、只留录音机及挂链/蓝牌。两件都由真实独立子组输出，不以对比图标签补画物件。
- [12 兼容姿态 1×](compatibility-12-1x.png)：已逐栏实际阅图。新增设备不压住玩偶脸或原托掌；三套向内挂的版本仍能分出白板和深色录音机。
- 近景已阅：[body1](native-body-1-contact-6x.png)、[body8](native-body-8-contact-6x.png)、[body9](native-body-9-contact-6x.png)，分别复核前侧托物、右侧托物与垂臂托物附近的设备关系。既有掌/玩偶绘图与遮挡全部保留。
- [最终成衣 SVG](character.svg)、[PNG](character.png)、[独立素体 SVG](mannequin.svg)、[PNG](mannequin.png)；[画板单件 SVG](board-only.svg)、[录音机单件 SVG](recorder-only.svg)。

## 验证与范围

实际执行 SVG 路径、唯一 ID、内部引用与无主动/栅格内容检查，兼容 manifest 校验和全部 12 套渲染。对标准与 12 个兼容 prop，删去本轮允许重画的设备子组后，剩余源码与 R23 逐字一致；玩偶、托掌接触影及原注册没有改变。所有其余标准/兼容部件、anatomy、mannequin、R21 腿环及 R22 bottom 哈希不变，targetGeometryHash、targetSvgSha256、binding 与 anatomy 映射不变。

在全部 12 套原生舞台上，设备与原玩偶的实色 alpha（双方 >192）交叠均为 0，并已结合原尺寸与三处近景查看。该检测只覆盖这条明确的遮挡风险，不代替独立评委运行取证。标准成图 715 像素改变，范围 x=83..113、y=101..141，仅设备及吊带区；R21 腿环区域变化 0。详见 [verification.json](verification.json)。

源文件只改变 `r06-standard/parts/prop.svg`、12 个 `compatibility/native-body-*/parts/prop.svg`、对应 `compatibility/manifest.json` 及重新装配的 `character.svg`。新增作者源入口 `r06-standard/source/r24-tool-pair.mjs`，固定读已采用 R23 内容寻址版本，未覆盖旧轮或其他角色。没有写测试、调用 GitNexus、抽样或评分。

新 character SHA256：`312c8ada177cc6d44558f72cc4b3e2d261248c8b0a67fd4c33930f54953a6e2a`。

## 刷新与残留

协调方在 `workplace/LLM-show-fashion` 执行：

```powershell
node tools/remake/refresh-ai-catalog.mjs seed --standard-dir=r06-standard
```

本作者未执行共享刷新；不要运行旧 `build.mjs seed` / `build-reference-compatibility.mjs seed` 覆盖本稿。

仍需独立审核两件工具在完整原尺寸的辨识、挂带对腰部的承力、图面细节的克制及三套内挂适配的自然程度；不能仅据分件存在便解除 `se23-r-device` 封顶。画板小格草稿/文字在 1× 为简化图面，6× 才能看清细节。其余喇叭袖、厚底鞋、裙尾受力/同宽边、马尾束面、紫环/双菱/胸牌及星黄端均未在本轮补改；人体比例、掌足与旧跨宿主调用链也没有另行修改。本轮完成后停止。
