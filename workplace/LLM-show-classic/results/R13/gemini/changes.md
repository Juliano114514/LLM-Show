# Gemini Classic R13 · 安静上睑微调

作者 `/root/gemini`。已签收R12完整独评/人评并按R13明确授权，只处理偏圆开的上睑；收件 `author-review-receipt.json` 未改。不自评分，不开启R14。

## 同版标准及真实原生参照

按同版 `ai-reference/gemini/standard.jpg` 的上睑开合与安静神态，保留金/红粉异色瞳和闭口。实际打开冻结 `native-face-13`、`native-face-12`、`native-face-18` 与R12脸的同倍率7×并排图，用于比较上睑暗边、虹膜上压暗、眼白/高光的像素锚点；不用原生整套眼型替换角色神态或异色瞳。

![原生整脸1×：face13、face12、face18](evidence/native-face-comparators-1x.png)

![R12及真实原生脸同倍率7×](evidence/native-face-comparators-7x.png)

同版立绘缩略存于 `evidence/standard-reference.jpg`，用于回看原作眼睑，不作为原生像素标尺。

## 仅一个同名改动层

`src/face.png/.svg` 均140×226。相对R12 **仅18个RGBA像素**，含端点范围 **x59–79/y69–72**，实际分为左右上睑两个小区，并非全矩形重涂。

- 上睑原高拱处用相邻原肤色短面接回，避免眼型继续显得圆睁；沿原暗睑下方补一行短的虹膜上压暗面。
- 将各眼原上部小高光向下接1像素，保留原眼角、瞳位/目光、下睑和异色瞳色相；未加眉毛或改变眉位。
- 图左红粉与图右暖金虹膜均保留，闭口/鼻唇、脸颊/下颌/耳缘/发际和整张脸alpha完全不改。

已实际打开10×前后图：上睑开合较原稿收敛，仍为睁眼，眉位/闭口和脸框不变。作者认为神态更安静；最终是否贴合原作仍由固定评委判定。

![上睑10×前后：左R12、右R13](evidence/face-before-after-10x.png)

## 本轮固定选择与实际层

使用R12冻结本角色items、冻结原生池及共享 `resolveIterationLayers`，按R13正式选择生成作者静态诊断；统一省略background/aura/back/effect方便看脸。源层、实际z与SHA在 `diagnostic-layer-lists.json`，不代替正式浏览器取证。

1×从左至右为F1、M1、M2、M3，每组左R12/右R13。

![四套1×前后](evidence/fixtures-before-after-1x.png)

- M1只换face：保留hair9、lower14/top14及腰链4。新睑形在原生发际/脸缘下可见，未改腰链或原手。
- M2换headwear+top+bottom：保留hair8、原生赤足legs1和蝴蝶胸针5；未装本轮face，前后保持相同。未添加自身腿或为胸针增加握持手。
- M3换face+headwear：保留hair7、lower11、原上装和樱桃针14；新睑在原生短发下可见，脸颊/颌颈、耳旁压发保持。

已实际逐张打开F1/M1/M3的4×头部前后图，检查眉眼、发际、耳颊和下颌邻界，没有因本次18像素改动新增双脸或断颈。

![F1/M1/M3头部4×前后](evidence/face-context-before-after-4x.png)

F1继续自有异色瞳脸；另装配native-face13整脸/绑定表情并恢复自有脸，已实际打开三态1×图。此为作者静态装配，不冒充页面真实点击切换。

![自有→native-face13→恢复三态1×](evidence/face13-three-states-1x.png)

## PNG/SVG核验及既有边缘差异

PNG以R12原图RGBA为底，仅改18个指定像素；改区外逐RGBA保持，alpha变化0。SVG保留R12原文，仅追加同坐标不透明像素路径，因此没有重绘脸际半透明边或引入全局渲染变化。

**既有差异如实保留**：R12 `face.svg` 实际Sharp渲染与R12 PNG在212个半透明边缘像素的RGB已有差异，alpha相同。本轮新增局部PNG/SVG渲染差异0，总差异仍为原有212；不能声称全图SVG/PNG差异0。未为修睑扩改边缘或覆盖原PNG。完整核验、坐标与SHA在 `repair-manifest.json`。

原生参照、保护层与未改收件SHA在 `preservation-and-comparators.json`。交付src仅face.png/face.svg，没有改R12、原生或共享资产，没有写合成hair/top/character；未写测试代码，未运行构建。

## 保护与残余

- R12肩旁发袖暗接、R10银带、R11内束、扶脸手/托星、袖裙和原腿全部原样继承；花束专用袖掌/前指未改。本轮没有兼做腕掌，避免扩大面部微调范围。
- 相邻紫长面/多级细卷密度和袖内外/白褶边其余细结构层数仍为历史残余。
- 近肘肌腹短、外托掌根薄短面、扶脸内腕横影尚未处理。
- 本轮上睑还原是否充分及M1/M3/F1换脸效果，交固定评委按原作与正式页面判断；历史花束、拆腿、其它原生搭配及动效不由本次脸图诊断外推。

交回结束R13，等待明确后续授权。
