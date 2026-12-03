# Seed R13 作者交接

本轮从实际 R12/seed 冻结投入开始，只新增三个完整头饰佩戴适配层；未改原生像素、own 头饰、hair19 专用件、发、脸、衣手、腿肤或素体。hair10/Bob4 是最初授权的两个 P1；实际检查新 R13 M3 后发现 hair7 同类空气隙，经协调者明确追加授权才绘第三件。作者不评分，不开启 R14。

## 完整收件

已收到并完整阅读 R12 正式报告全部六项及六条修改意见。报告 SHA-256：`da434759c4655163a6ead5e32981bad06c14b201750e6b7264e864082c227390`；M1/M2/M3/F1/还原/素体依次为 **100 / 97.5 / 99.5 / 98 / 97.5 / 95.5**。无 supplement。原有 `author-review-receipt.json` 保留未写。

六条反馈分别为：R12 M2 hair10 冠鬓的青环空气隙；R09 M1 Bob4 历史空气隙不得被其他样例通过替代；紫冠/额侧与紫尾仍有宽连面，需依 hair3/6/19 拆顺向次束暗谷、窄峰和细梢；透明胸袖细层及青紫长片仍需按 top12/18、bottom11 补受力次折和薄翻缘；发脸保护带 `[49,62,9,21]` 内缘浅软，需局部暗边和短细丝；低肘掌根单钩、后足短跟趾/折影及独立小标仍简。

同时完整阅读 R10 人评：Seed 头顶、发根、束起点、前后遮挡需继续拆清，不能保留同宽粗团亮面；所有发面要有方向、层次、粗细变化和合理间隙；衣片需贴合肩胸腰腕，按动作与裁片画受力褶、压叠、翻边厚度和材质高光，不能以大块平涂或缩图糊边替代。

## 实画交付与坐标

三个 PNG 均为透明 140×226 完整头饰层，并各交同名 SVG；保留 own 左侧组件的全部像素（x<79）。右青环保留原有弧形识别，改变它相对该发型的实际落点，并另外画各自短桥/卡扣、贴头暗影、青色转面及短亮缘。坐标采用左上原点，表中右/下界不含。

| 文件 | 实际原生参考 | 青环移动量 | 新扣/压影范围 | 相对 own 改动范围、像素数 |
| --- | --- | --- | --- | --- |
| `src/headwear-native-hair-10.png/svg` | 深棕蝴蝶结斜刘海长发10 | (+2,+10) | `[85,57,92,62)`，沿棕卷下右侧斜桥；压影点 (85,58)/(86,60)/(88,61) | `[85,41,100,64)`，241 px |
| `src/headwear-native-hair-4.png/svg` | 棕色卷波波头4 | (-4,+7) | `[80,51,87,58)`，沿圆冠侧面弯扣；压影点 (80,53)/(81,55)/(83,57) | `[80,41,98,61)`，214 px |
| `src/headwear-native-hair-7.png/svg` | 白金短发7 | (-5,+10) | `[79,55,86,62)`，按较低短发侧冠画扁扣、暖压影；压影点 (79,57)/(80,59)/(82,61) | `[79,41,98,64)`，232 px |

各压影点均落在该真实发层已有的非透明像素上。hair10 自带粉蝴蝶结未新覆盖（右侧新增硬件覆盖该粉簇为 0）；不借用 hair19 的成图或只换绑定。三件完整 PNG 的 SHA-256：

- hair10：`c7e99bcab19ca909b3bb4ae84a202deb2592533f6a9e2568dbab37fa01d45826`
- Bob4：`007f9a99fb74b7e7591f689f7455b4c4a1d1cf360404e85c343c365454de11d7`
- hair7：`95247baf594757ac930b568c110a4cf48e7cf2d824626c1dc2868bdc9c734162`

`src/native-hair-headwear-variants.json` 只列本轮实际交付的 10、4、7。hair19 由冻结器继承 R12 原件，本轮未复制或重新声明。`historical-regressions.json` 为 `["R09"]`，请求用实际旧 seed 的 R09 M1 对 Bob4 正式回归。

## 真源与装配证据

实际读取原生池 `R10/_review-base/assets-classic/native-review.json` 和对应真源 PNG：

| 源 | 绑定整个 item / 完整 PNG SHA-256 | 实际层 PNG SHA-256 |
| --- | --- | --- |
| hair10 | `25da7091f2d2ae515a63de5122ba2912ac3c811f6f206d3dc64d8efaf33777c4` | back z20 `03bc895b9d6299c744c39c97d927599de429bcaf9686af63cba9c5901e7e58b8`；front z80 `6c1ffcdf4e1dc42da1fd6f4ad8f77ee4543c4850eef5fa5bb76993b02863554c` |
| Bob4 | `daf17c48db74483be3842c34b134d52aef23e1ff3a0feb8cc27226d9419c0dc2` | front z80 同左 |
| hair7 | `dcf9925fb9d6eb816f97a8c72c5984f814c2c407d2b6a5fa9351ecb7de2a71cb` | front z80 同左 |

作者复验调用实际 `workplace/frontend/classic/src/classic-iteration-layers.mjs` 的 resolver，将本轮候选表合并到 R12 冻结清单、保留已有 hair19，再依真实选中 item 重合成。不是手工把头饰粘到替代角色上。`assembly-inputs.json` 保存逐例实际输入及前后层；`assembly-verification.json` 保存输出选择/像素检查。

- R09 M1 → Bob4 专用 PNG；R12 M2 → hair10 专用 PNG；R13 M3 → hair7 专用 PNG。三例实层均为 `variantRole=native-hair-fit`，记录各自源 ID 和整个 item SHA。
- 三例实际合成改变像素分别 214/241/232；y≥65 像素差均为 0。用旧图中确实可见且等于 face 源色的不透明 face 像素作保护掩膜，三例差均为 0。该检查只证明可见脸像素和相邻下方范围，不外推至任意未选脸。
- R12 M1 保持 hair19 原件，R12 M3、R13 M1、R13 M2、own F1、F1 换原生 face13 的合成前后差全部 0。R13 M2 hair8 的右发髻承接在实际 1×/4× 未观察到与 hair7 相同的明确空气隙，本轮未新增它的绑定，不能据此声称全部发型兼容。
- own 原头饰 SHA 仍为 `99649f8dd56d9880544699e0d0a7944923f70b7339677d6aa5e8c2904304f04e`；hair19 原件仍为 `b490a35c05015529ef66101007b9daeafbacb57999098215b1781448d8a7c5d7`。F1 的玩偶/浮晶、衣料、表情和上下肤分工逐像素保持。
- SVG 实际栅格检查均为 140×226，不透明区域与 PNG 相同；MuPDF 栅格半透明 alpha 最大差 2/255，黑/白底合成最大色差 2/255，见 `headwear-art-verification.json`。未将其描述为半透明字节完全相等。

## 原尺寸与整数倍率前后图

- [真实三种原生发与完整头饰 1×前后](three-fits-before-after-1x.png)，[同部位 6×](three-fits-contact-6x.png)。每两列为 original/fitted。
- [实际全部选中例 1×前后](all-cases-before-after-1x.png)。
- [R09 Bob / R12 hair10 实际旧例，双侧仅隐 effect，2×前后](R09-R12-fixed-hidden-effect-2x.png)。
- [同坐标 fitted / 真卸 headwear，4×](old-cases-fitted-vs-hidden-headwear-4x.png)，直读真实头发接点。
- [当前 R13 三例双侧仅隐 effect，2×前后](R13-current-hidden-effect-2x.png)。
- [当前 M2 hair8 / M3 hair7 4×佩戴与真卸头饰](R13-current-headwear-contact-4x.png)。这一张对称隐 background/aura/back/effect/prop，专门看帽发脸接口；并非正式全装替代。

## 余项与验证边界

本轮三个明确头饰缺口已实画候选，历史 R09 Bob4 是否关闭须等固定 judge 用旧 seed 浏览器正式回归；R12 hair10 和新 R13 hair7 也等待冻结后独评，作者不自定通过。

紫冠/额侧、紫尾宽面次束；发脸软保护带；透明胸袖细叠缘及青紫长片宽阶/薄翻缘；低肘掌根、后足厚度/折影、独立小标，均未在本轮重画，继续带入下一次完整收件。人评要求“所有发面分层、衣服不留大块平涂”没有被本轮头饰短扣替代完成。

本次作者侧覆盖上述真实 R09/R12/R13 与 F1。未另做 R11 M2、R12 隐腿 z31 依赖等旧诊断，不以未触碰的图层推称重新完成所有历史浏览器检查。无原生像素移动、无共享资产/assembler 修改、无 character/top/hair 合成新交件；正式浏览器验收、评分和封存由协调者与固定 judge 完成。
