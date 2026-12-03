# GPT Classic R13 · 安静眉眼

署名：`/root/gpt`。按R12完整独评与本轮人评/授权，仅处理偏精神的眉睑。只写本人R13；原 `author-review-receipt.json` 保留。作者稿已冻结，不评分、不启R14。

## 实际绘制与保护

只交 `src/face.png` 和同名 `face.svg`，140×226 RGBA。相对R12实际变化 **46像素**，含端点框 **x57–81 / y66–72**：

- 将较高、较拱的上睑上方暗块改为暖肤/轻睑面，保留较平缓的短上睑色簇，使眼睛上缘的开合显得更安静。
- 内眉末段减轻陡压的深色簇，保留外眉位置，不移动整条眉毛。
- 两个原有眼内反光点由近白收为已有淡紫色阶，保留淡紫虹膜及瞳孔中心，不另画醒目的白点。
- **alpha变化0、脸部原轮廓边线变化0。** 外眉端(57,65)/(81,65)、眼角(57,72)/(64,72)/(74,72)/(81,72)及瞳心核心(60–61,73)/(77–78,73)全部像素不变；y73及以下所有RGBA像素不变，因此鼻、嘴、颊颌、原闭口形和下脸锚点原样保持。

本轮只在原尺寸直接重排眉睑色簇，未用高精缩图、柔晕、全局明暗或滤镜改变脸型。R11发际/刘海与R12裙、R10衣袖/双手、托蓝云和抚胸层均不写入。

## 真原生脸与标准

- `reference-standard-face-crop.png` 为同版 `ai-reference/gpt/standard.jpg` 的真实脸部裁取；实际查看上睑、眉眼、淡紫瞳及闭口。`reference-standard-face-native-scale.png` 仅将参考显示等比缩至约16px眼距，保留原作头倾斜，用于同尺度表达对照，不参与资产生成，也不把倾斜原作像素硬套到正面脸锚。
- `reference-face-13-1x.png`：本轮指定整脸切换源，真实原字节；SHA `5202d97f1b774b0f65fc0424a0299fcfa8e48082132a926da413b675c55a971c`。
- `reference-face-18-1x.png`：真实原生淡紫眼色簇、短眉睑线参考；SHA `4525ce2b2b8503c33cc76c7f693e6efd7df97629c9d548fa62d364b33a787e71`。
- `reference-face-17-1x.png` 另附同冻结池真实脸作表情单位/小色簇参考，不移植其眨眼表情；SHA `abfe22d00cd050ca774292232e17936ffad2dc3cc3b7335d4192768a45f63d33`。

原生来源均为 `R10/_review-base/assets-classic/native-review`；原生脸文件始终140×226。`reference-expression-1x.png` 并排显示标准缩略、原生脸、R12/R13独立脸；细节图仅最近邻12×。

## 实际选择与作者复查

- `before/after-1x.png`、`comparison-1x.png`、`before/after-face-detail.png`、`before/after-character-detail.png` 已逐张查看。R12分层重组与冻结character为0像素差，前后只换face70。
- **M1**：从R13原生校准N1真实层列表只移去原face，换入GPT face；保持hair9、lower14、top14和腰饰4，其它层/坐标原位。`M1-before/after-1x.png` 与12×头脸局部已查看，未移头或改发际。
- **M3**：从本轮N3真实层列表移去原face/headwear，换GPT face70和既有headwear90；保留hair7/lower11及樱桃饰针14等原生选择。`M3-before/after-1x.png` 与12×局部已查看，无需为了新脸移动原生发/衣或饰针。
- `mix-face-comparison-1x.png` 是两例前后原尺寸作者诊断。所用seed `classic-R13-f23bf0fa371144423a05a055`，未重抽样。
- **F1整脸切换**：`F1-face13-switch-1x.png` 实际用新own face→原生face13整脸/绑定表情→新own face，保留其它图层；已查看发际、耳颊、颌颈，恢复图像字节等于切前。没有声称独立表情开关；正式浏览器三态仍交固定评委。
- M2为headwear+top+bottom，不装本轮AI face，故脸改不迁入M2；原生hair10/lower17/粉包2及脚腿搭配由正式装配保留。本轮没有改衣裙、原生赤足或接口。

上述是作者从真实冻结源装配的静态检查，不替代协调员的正式浏览器实层/分数。

## 哈希与继承

- 旧face PNG：`6b4babd715f177e4ba1c5782f6358c6976ad6d902d4f8a06b83bd59338b12484`
- 新face PNG：`3bb38cbce4491f0e1318800fed87030a112e632b61f63bb7bf21200a2154fd55`

Sharp实际渲染 `face.svg` 与PNG为 **0 RGBA像素差**。其余层继承R12：后发 `33aa53f0…15bf5e`、前发 `c629bb0a…863f0d`、裙 `69f92065…f8fcb9`、衣身 `7fce15c7…83ffb9c`、袖掌 `6ca36548…9786a5`。没有改共享、原生池、接口JSON或花束专用层；不会用换脸成果冒称其它持物/旧接触片再次验收。

## 余项

新眉眼是否达到原作安静神态，由固定评委按正式M1/M3/F1对照裁定，作者不按46px自判加分。近胸上臂薄、掌根紧折/托腕等宽影、近领发袖短段同亮、其余侧下发波浪和裙片层序仍未修改。原闭口保持，未额外改嘴或脸型。动效/未抽中搭配及历史花束变体仍保留原覆盖边界。
