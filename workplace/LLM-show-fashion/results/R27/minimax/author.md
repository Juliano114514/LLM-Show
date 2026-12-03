# MiniMax R27 作者回传

本轮对应内部 87，修正 R26 正式问题 `mm26-cuff`。白衬口和粉外翻条分别成面，画右托螺腕口露白较宽，画左指向腕口露白较少。两手、海螺接触和双臂轴保持原稿。

## 起点与证据

从已签 R26 的实际目录 [r06-standard](../../../ai-workspace/workspace/minimax/r06-standard) 开工，完整稿旧摘要为 `bbf34d0124671fda4bad07ca0aa9efffc30a674dce4da2a168d179e25309f091`。已核对 [R26 正式反馈](../../R26/minimax/feedback.md)、[review.json](../../R26/minimax/review.json) 与腕部图证。此次只处理其中袖口节点，其他遗留项继续保留。

已查看标准立绘、A-pose 和 01～04 全部 drawing-study。以 [标准图](../../../../../ai-reference/minimax/standard.jpg) 的指向腕与托物腕决定开口方向。[原图左腕裁图](author/reference-left-wrist.jpg)可见白衬口外的粉面，内口朝掌后收。[原图右腕裁图](author/reference-right-wrist.jpg)可见白口、小扣与外下缘粉翻条。02 的圆筒拆件只辅助理解层次，A-pose 下垂手和 03 同姿人偶没有用于改动作。对应 [3.6 举螺宽袖](../../../../../ai-reference/minimax/fashion-design/garments.md#p3-6) 与 [3.7 双腕口及子项](../../../../../ai-reference/minimax/fashion-design/garments.md#p3-7)。

已读 R27 的固定 [五套预校准](../scoring/native-calibration.png)、[饰件校准](../scoring/native-accessories.png) 和 [五套清单](../../archived/rounds/sessions/round-87.json)，沿用 seed `b768eb20fffe1ebd9975600bf793c02b2226d355c54bb48d`。N1 的 `1023351-421` 是黑色无袖，N2、N4、N5 的 `1001072-442` 是浅色无袖，N3 的 `1043299-421` 是披肩，没有同构双层袖口。它们用于检查整体材质和衣肤分界。

另看实际原生 [1043298-421 袖部 4×](author/native-1043298-421-sleeve-4x.png)，取乳白袖的大浅面、肘侧短暖影和袖端接肤的分工。其袖口不是 MiniMax 的双层翻口，只借共通接边方法。白口宽度、粉面位置与扣点仍由角色原图决定，未复制商城素材的路径或几何坐标。

## 修改和同步

标准 `parts/top.svg` 的两个既有 cuff 组原位修改。画左以错位的白色梯形和更外层粉面代替近似整圈粉框。画右向袖侧展开白口，扣点留在白面内，粉外翻条退到外下缘。腕侧接边没有向手指根移动，手层和前指层仍压在衣口前。

新增形状只有 M、L、Z 闭合色面、椭圆扣点和固定 1 px 的短直缝。色面接边不另描完整外圈，暖暗小面用于口底与翻折，浅面在转角停止。没有新增曲线、变宽笔、渐变或贴图。

12 个兼容上装按各自现有袖口坐标和变换同步。其局部 y 轴与标准稿的局部 x 轴不同，未直接复制标准腕口坐标。保留各姿态的腕边、上举开口方向和原有 sleeve/cuff 语义组。已有前袖覆盖组的姿态同步覆盖组，没有此组的姿态不新增一层。仍归 `top`，没有变更绑定或装卸契约。

工作源共 276 个文件，只改变 13 张 top、标准 character 和兼容 manifest，共 15 个。其余 261 个摘要不变。manifest 只更新 12 个 `layers.top` 摘要，几何目标、原生注册、图层路径及其他哈希原样保留。没有独立 adapter 可同步，沿用既有 14 层装配。

## 图证与复核

![左 R26，右 R27，均为 1×](author/before-after-1x.png)

已查看 [完整 1×](author/after-1x.png)、[完整 4×](author/after-4x.png)、[最近邻 4×](author/after-4x-nearest.png)、[左腕 4×](author/after-left-4x.png) 与 [右腕 4×](author/after-right-4x.png)。1×白口和粉条分别可读。4×右扣在白面，口底暗面止于腕后，指向手与托螺手未改。另留 [左腕 12×](author/after-left-12x.png)、[右腕 12×](author/after-right-12x.png) 供定位，不把放大图代替原尺寸判断。

已按 native-body-1～12 从左到右、从上到下查看 [兼容全身 1×](author/compatible-12-1x.png) 与 [兼容双腕 4×](author/compatible-wrists-4x.png)。每格先左腕后右腕，口底仍接各自腕部，白粉两面随袖轴倾斜，未见新断腕或袖口悬空。兼容完整 SVG 同目录保留，可逐姿态复验。

275 份 SVG 可解析。改动 SVG 的 ID 无重复，本地引用均有目标。252 个兼容部件摘要与清单一致。将 manifest 的 12 个 top 摘要恢复为旧值后，其全文摘要等于开工值，证明其他契约字段未变。标准 1×只有两腕附近 165 个像素变化，总包围盒为 `(16,53)–(118,72)`，上界按不包含端点记录。图像变化未扩到颈坠、脸发、包、格裙、海螺或鞋。

新完整稿摘要为 `44d1c4e49cd1be2c4e0d37f30d7593e4346eb73a7f0ebc7a6fff32677a73d1ff`。实际源与交付 `character.svg` 相同。逐文件旧新值见 [changed-hashes.json](author/changed-hashes.json)，完整清单见 [开工摘要](author/before-hashes.json)、[成稿摘要](author/after-hashes.json) 和 [verification.json](author/verification.json)。作者脚本为 [minimax-r27-cuffs.mjs](../../../tools/remake/characters/minimax-r27-cuffs.mjs)，以签成 R26 为一次性输入保护。

这些是作者的局部矢量、像素和装配复核。衣橱实际切换与独评仍待协调者接入后完成。鞋款、大鞋结、斜挎带、长衣摆、短回卷和海螺侧形等 R26 问题未在本轮处理。未抽样、评分、刷新共享运行时或进入 R28，交付后继续保留 MiniMax 专任作者身份。
