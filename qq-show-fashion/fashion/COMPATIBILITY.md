# 原版 Fashion 服装与素体适配

原版 Fashion 的普通换装按商品加载多个预先绘好的 SWF 图层。特定下装决定腿姿，播放器换相应的腿部素体，并移动或旋转允许随姿势绑定的鞋层。衣服的领口、袖子、露出的手臂和腿是画在相应的位置上的，直接把首帧叠到另一副素体，就容易在肩、腕、髋、膝和脚踝出现错位。

## 播放器怎么换

| 动作 | 原版行为 |
| --- | --- |
| 穿上一个商品 | `ShopProc` 展开商品声明的物理图层，把同一商品的各层一起处理。它清掉被替换商品留下的关联层。 |
| 换入 `421` / `430` 层 | `ShopLoadItem` 比较商品的 `iFStl` 与当前 `_iFootType`。类型改变后，`GetRelateLy` 和 `ShopProc` 清理相关下装层。随后 `UpdateBindItem` 按 `_arrBdCfg` 选腿部 `406`，常规情况下替换原腿层。 |
| 鞋履跟随腿姿 | `_arrBdCfg` 给左右两组鞋层各一组 X、Y 和旋转角度。`UpdateBindItem` 只更新带姿势绑定标记的已穿部件。小鞋 `415/418` 和大鞋 `424/427` 在试穿时互斥。 |
| 显示头、手臂和衣服 | 默认身体也由多个槽组成，`406` 是腿和腰下，`436` 是躯干，`448` 是默认手臂所在层。商品的同一层可以画上服装、动作中的皮肤、手持物或鞋，同时遮住下方图层。 |

腾讯网页脚本的现场证据在 `_arrDefShow` / `_arrBdCfg`（第 535–552 行）、`GetRelateLy`（第 1048 行）、`UpdateBindItem`（第 1111 行）、`ShopLoadItem`（第 1145 行）和 `ShopProc`（第 1280 行）。[保存的 qqshow_av.js](../../workplace/LLM-show-fashion/ai-workspace/native-recovery/research/avatar-model.js) · [整理后的原厂姿势表](pose-bindings.json)

## 从本地原件怎么看

- **白色长裙有独立下摆。** 「纯白梦幻」`1017290-421` 画了长裙，`1017290-448` 带上身、手臂和玫瑰，`430` 与 `442` 是声明但透明的层。仅看商品缩略图很难判断这些图层各自装了什么。[长裙](previews/1017290-421.swf/1.png) · [上身与手臂](previews/1017290-448.swf/1.png) · [商城存档来源](https://imgcache.qq.com/qqshow/v2/js/mk/iteminfo_list.js)
- **某些 `421` 已经画进一个姿势。** `1023350-421` 带裙装、张开的手臂、腿和凉鞋。把这张图当作单独裙片叠到站姿，原来的手脚和新画的手脚容易同时露出来。[原件首帧](previews/1023350-421.swf/1.png)
- **鞋的落点来自腿姿表。** 女默认腿 `1000018-406` 的两组鞋偏移都为零。女姿势 5 用 `1000505-406`，两组为 `(1, -6, 3°)` 和 `(55, -15, 7°)`。一只鞋在跪姿里明显换位，整双鞋一起平移会漏掉这部分差异。[默认腿](previews/1000018-406.swf/1.png) · [姿势 5](previews/1000505-406.swf/1.png) · [男女各七组数据](pose-bindings.json)

用这些原件复现搭配时，可以先读取整件商品有哪些可见图层，再确定它会选哪组 `406`、是否自带手脚，以及鞋层有没有原厂绑定数据。对自定义素体，先对肩、袖口、腰线与脚踝。固定动作的衣服应配对应姿势，或逐部位重做衣片、遮挡和锚点。存档里只有 SWF 或 GIF 的商品，具体 `iFStl` 与 `bPoseBind` 可能缺失，兼容性要留待确认。

## BoneShow 的另一套机制

同一代播放器另有 BoneShow 模式。`View.as` 将 Fashion 标为 1、BoneShow 标为 4。BoneShow 的 `BoneView.setPose` 导入关节姿势和深度数据，`DressUpView.dressUp` 把以 `p` 开头的服装子部件挂到相应位置。这条链路要求原素材本身具备对应部件。普通 140×226 商品的 SVG 是舞台图层，引用这套骨骼逻辑无法替它补出缺失的关节、衣片或遮挡。

[BoneShow 模式定义](../../workplace/LLM-show-fashion/ai-workspace/native-recovery/research/player-script/scripts/com/tencent/qqshow/core/View.as) · [姿势导入](../../workplace/LLM-show-fashion/ai-workspace/native-recovery/research/player-script/scripts/com/tencent/qqshow/core/BoneView.as) · [着装部件挂接](../../workplace/LLM-show-fashion/ai-workspace/native-recovery/research/player-script/scripts/dressUp/DressUpView.as)
