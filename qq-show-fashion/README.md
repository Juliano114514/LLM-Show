# Fashion 原生素材

[打开离线图鉴](fashion/index.html) · [按部件查找](fashion/classified/README.md) · [原版服装与素体适配](fashion/COMPATIBILITY.md)

## 解析覆盖

| 范围 | 核对结果 |
| --- | --- |
| 原目录 | 318 份 SWF 齐全，逐份核对原件哈希、可见首帧和 Shape |
| 本轮补入 | 腾讯商城存档中的 10 组女装共 106 份，另有腾讯姿势配置中的男女各 6 份腿部素体 |
| 当前馆藏 | 436 份 SWF，涉及 163 个非基础商品 ID 与 32 个基础部件 ID。414 份首帧可见，22 个声明图层为空 |
| 导出 | 436 张主舞台 SVG、436 张 PNG、824 张 Shape SVG。另给 4 份多帧 SWF 补了 104 张子时间轴 SVG |
| 商城缩略图 | 369 张 GIF，其中 216 个商品仅存缩略图。编号 `1018452` 的下载记录为无效 GIF |

馆藏属于有限范围的恢复。历史日志中的 1,124 条记录按「商品 × 候选图层」计数，其中 682 条当时不可用、124 条返回空素材。单个商品可能包含多层，也可能只剩其中一层。商城图与商品编号可以帮助认出款式，整套还原需要原件及对应的图层和姿势信息。[当前统计](manifest.json) · [历史恢复日志](fashion/recovery-log.json)

子时间轴逐帧可浏览，可能包含动作变化或不同姿势。导出覆盖原件的图形和帧，原播放器的试穿效果仍需结合商品参数核对。

## 分类与文件

按素体、上装、下装、套装、鞋履、前后发、五官和配饰等查找。SWF 按首帧实际画出的内容归类。商城图单独标注「仅商城图」，其分类依据是缩略图外观。每类的目录直接链接原件、首帧和商城图。

- [原件](fashion/raw/) 存放原生 SWF。[解析文件](fashion/extracted/) 保留舞台帧、独立 Shape 和多帧 SWF 的 Sprite 帧。[首帧 PNG](fashion/previews/) 保留原舞台尺寸。
- [部件与来源清单](fashion/manifest.json) 保存原件哈希和引用。[分类清单](fashion/classified/catalogue.json) 提供机器可读的部件分类和资源路径。[姿势绑定表](fashion/pose-bindings.json) 汇总男女两个默认配置。
- 更新素材和清单后，在装有 Pillow 的 Python 环境中运行 `python -X utf8 qq-show-fashion/fashion/build-catalogue.py` 核查文件并更新图鉴。

原始美术权利归各权利人。
