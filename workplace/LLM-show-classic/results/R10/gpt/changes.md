# GPT Classic R10 · 胸腰受力褶与垂袖内腔

署名：`/root/gpt`，GPT专属作者。依据R09完整独评和本轮人评，选择上衣P1实做；不改头发、裙装、腕掌或脸。本轮作者稿已冻结，不自评分，不开启R11。原 `author-review-receipt.json` 保留。

## 新稿与实际修改

|同名层|原生坐标，含端点|修改|实际像素差|
|---|---|---|---:|
|`top-body.png` / `top-body.svg`|x60–78，y97–127|绕开中央银扣和垂件，从颈肩向胸侧画紧张布面的主转折；胸下补短回折暗谷；腰侧用有宽窄的半调转面及两处短压褶收进腰束，替换连续均匀浅面。|124|
|`top-arms.png` / `top-arms.svg` / `top-arms-design.svg`|x85–91，y105–131|重画托臂侧垂袖的凹入内面、袖口下压暗腔及短亮厚边，亮脊随下垂回折分段收窄，不画整条同宽亮轨。|87|

均在140×226原画布直接落色，PNG为RGBA。用连续色簇和有明确受力方向的短褶/暗谷，未用随机点、全图加锐、模糊或高分辨率缩图。

两层alpha变化均0；原有占层轮廓边线变化均0；暖肤像素变化均0。`top-arms` 的两手保护框 x48–67/y95–119、x90–118/y101–119 全部像素变化0，因此扶胸指群、托掌和腕部原稿保持。中央硬件 x66–73/y91–115 保护，腰口原边色/剪影保持。

## 原生参照

角色目录的 `reference-top-12-1x.png` 与 `reference-top-18-1x.png` 为冻结源原始字节；`comparison-native-1x.png` 中每个人物/原生件均保持140×226。参考top-12弯袖的受力短折、top-18袖腔/翻层厚边与触身体面，不复制其红花/棕色衣色。

- 来源：`R10/_review-base/assets-classic/native-review/top-12.png`，SHA-256 `0254c6abae45ed15c16e4a10d397ae2ef2d162e8a9bca24795d0dc5596ea42b9`。
- 来源：`R10/_review-base/assets-classic/native-review/top-18.png`，SHA-256 `6db08b3cd6d1adff4381ab047a4b3ae4cf710293d8c062729205549b30cea930`。

## 实际装配和接边复查

1. **F1作者诊断**：`before-1x.png` / `after-1x.png` 及6× `before/after-character-detail.png`。R09分层重组与R09冻结character为0像素差；只换本轮top-body/top-arms，裙、腿鞋、发、脸、双角、云与配饰保持R09原层。抚胸托云方向及接触未动。
2. **R10固定M2作者诊断**：从本轮原生校准报告N2的真实 `actualLayers` 取原生层，移去原生top/face，再放own face70、top-body50、top-arms85。原生 `lower-12-original-full` 保留40，hair-5只有front80，没有凭空补后发。对应冻结seed `classic-R10-3b1e2a69b16f6a1c7c205b0c`，替入槽仅face+top。`M2-before/after-1x.png` 保留原场景/原生道具；`M2-before/after-waist-detail.png` 是同坐标8×去场景的腰接诊断。
3. **旧R09 M3作者回归**：直接读取R09独评M3的14个实际层，原位替本轮top-body/top-arms，不改耳机/线/腰播放器、原生下装、腿或其它选择。图为 `old-M3-before/after-1x.png` 及对应8×腰接局部。
4. 已逐张查看 `waist-regression-1x.png`、上述两个after腰接局部和F1；当前作者静态装配里腰口没有新增可见空段。此结论只对应这些图，正式浏览器实层、分数和其它组合仍由协调员与固定评委验收。

**没有旧片换哈希**：top-body已变，旧top-contact的输入指纹随之失效。R10 M2的native-bottom12不在旧lower-2/5/14/15四键内；本图没有注入旧接触候选，未新增JSON或补片。交回前未观察到必须用新片填的腰口空段，因此不为匹配哈希照抄旧片。旧候选须按真实指纹失效记录，不能视作本轮独立验证通过。

R10 M3仅face+bottom，上衣仍原生；本轮上衣改动不进入该例。其原生legs15、肩包8及R09 bottom均未改，不能把上述M2/旧M3腰接诊断外推成新版裙配原生腿已验。

## 保护与交付边界

- R09裙装、裙腿接口及裙的链饰/结纹不写入；仍使用bottom SHA-256 `479d8e92b07015a77e57e20b0f3342bc874d189c93f7f06e7cde9e1506207370`。
- 已修刘海/肩后峰谷不回退：front `c629bb0a0b86aeecd3712944dadde961009cf0119a8e227d7867ccb347863f0d`；back `5bfd813a5474c1f0fe6f4673e3a3395a3fc7f0812a76a817ad1cd90ffbcc89f8`。
- 花束专用body/arms/fingers均未改，也未把本轮own上衣材质自动覆盖专用body；花束握姿保留，不声称本轮重新独立验收该道具。
- `src`只交两个改动层的PNG及同名SVG/design SVG，共5文件；没有合成top/character/hair，没有改共享、原生池或收件。
- Sharp实际渲染3份SVG，与对应PNG均0 RGBA像素差。

新PNG SHA-256：

- `top-body.png`：`7fce15c769ebfbf6dd39376582aee7014dc8a313aab68c95c92341a4183ffb9c`
- `top-arms.png`：`6ca365486e647f082dc86cd0409b819217f83e13adc304ac3983ab3e789786a5`

## 残余

本轮没有解决后发下段并行亮带/多级回旋、裙下段宽浅面与整体多级叠片还原、近胸上臂薄/掌根短折/托腕等宽影、上睑偏精神。领边发袖短段同亮也未宣称消除。胸腰/袖腔新稿是否达到原生材质标尺仍交固定评委；未按像素数自判提高。动效、未抽中搭配、新版裙的原生腿接口仍保持原覆盖边界。
