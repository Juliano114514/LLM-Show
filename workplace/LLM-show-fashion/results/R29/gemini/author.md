# Gemini · Fashion R29 作者交稿

唯一作者 `/root/author_gemini`，内部轮次 89。核 R28 全员签收交接放行后开始；本轮未抽样、评分、改共享运行时或其他角色，停在 R29。

## 起稿与处理范围

开工前工作稿 character 与 R28 冻结 `v-577b5e79ae27dcbf/character.svg` 逐字节相同。

| 版本 | character SHA-256 |
| --- | --- |
| R28 冻结 / 改前 | `ccfdb713064bc9c7c60131fe99b1ec4b1a28c59d79ebc5f90b7ab3c4e8cbd56e` |
| R29 | `381e1a1a3db91417a83d3600434c4aba46cebcdf13efc69db9c1e70565997723` |

本轮处理 `ge28-sleeve`、`ge28-st-top` 的袖里部分，以及 `ge28-st-white`。双钟袖只改两个袖体组件；上臂白袖箍、腕口小褶、袖星挂件、双手和人体分件均保留。白短裙只减弱四个次灰填色，不改形、层口、围片和披片的实际先后顺序。

## 参考与绘制

已读 R28 正式意见，核对标准立绘、A-Pose、drawing-study 02 双袖单件/下排口部，以及 `fashion-design/garments.md` §3.8 左袖、§3.9 右袖、§3.10 白里与腕褶。标准原图可见部分优先；两袖分别对应原动作，不把 A-Pose 下放手的长袖形套到当前抬腕上。

已实看 R29 固定原生两张校准图，沿用唯一 seed `1dc7dfc6a8b981db3fa2c734faa2344aaaf8908949762487`，五套 body 顺序 5、2、7、1、6。浅布主面参考 N2/N4/N5 `1001072-442`，N3 `1043299-421` 仅校布面与短压影；手册同类 `1017283-448` 另以 [4× 局部](native-1017283-448-4x.png) 核袖褶随臂转向、宽白面与短折根。没有复制原生的轮廓、路径、像素或服装款式。

两个袖体在各自原组件内原创改绘。以原上臂袖箍位置、实际腕口平移和原肘点确定每个姿势的袖体覆盖；原姿左侧自由口向下展开，右侧口角横向展开，白内面宽于腕小褶。白根留在深口后，手在前；深袖背面与白里之间用内返暗面和口缘区分。第一版检查到口缘太直后，本轮内改成短折线细分的回转边缘，减少扁三角片读法。

白里用宽浅主面、根部短压暗和少量错长次折替代旧长硬楔。新绘为闭合实色色面与固定 1px 折线，无新增渐变或变宽笔画。白裙只在原组件内把四个自由腹部次灰色变浅，强暗层根仍保留；色面点列、层口和遮挡顺序保持逐字节相同。

## 图证与实际检查

前后板左为 R28、右为 R29：

- [全装 1×](full-before-after-1x.png) · [全装 4×](full-before-after-4x.png)
- [上装隔离 1×](top-before-after-1x.png) · [上装隔离 4×](top-before-after-4x.png)
- [白裙次灰变化 1×](bottom-before-after-1x.png) · [4×](bottom-before-after-4x.png)
- [原姿穿着 / 卸 top / 复原，1×](wear-strip-restore-1x.png) · [4×](wear-strip-restore-4x.png)
- [12 兼容穿着与卸 top，1×](twelve-compatible-wear-strip-1x.png)
- [12 兼容全装 1×](twelve-compatible-1x.png)
- [4× body1–3](twelve-compatible-page1-4x.png) · [body4–6](twelve-compatible-page2-4x.png) · [body7–9](twelve-compatible-page3-4x.png) · [body10–12](twelve-compatible-page4-4x.png)

已实际逐页检查原姿、12 兼容 1× 总览与四页 4×：白里口角较旧窄叶/收袋展开，口根与腕褶分开；抬腕、外伸与下放的不同投影均留原手出口。袖体在手后，白里没有新增第二只袖或皮肤。卸 top 后原双臂和双手仍存在；复原使用同一份 top 原样装回。双髻、回钩孔、粉左金右双瞳、单尾与腿脚方向保留。

这些穿脱板由实际当前语义分件本地渲染，复原列与穿着列使用同一字节源；不冒称浏览器操作或独评页面装配测试。正式独评仍需核最终钟口立体感、白里材质与原作形制。

## 文件与核验

修改当前 Gemini 的 `parts/top.svg`、`parts/bottom.svg`、character / 03-costume / body-under-costume；12 个兼容目标的 top / bottom / full-compatible；以及本角色 manifest。作者脚本、前稿备份、图证和记录仅在本目录。未动发型、身体或其他角色文件。

[evidence.json](evidence.json) 列每个目标 SVG 的前后 SHA、各袖原袖箍/腕口注册和肘点；[baseline.json](baseline.json) 是开工前快照；[verification.json](verification.json) 为现场保护与绑定核对。

已完成 SVG 命令、ID 和引用校验；12 兼容契约有效，全部语义层哈希匹配 manifest，targetGeometryHash / binding 未变。两个袖体以外的 top 内容逐字节一致，包含原袖箍、腕褶及胸片等保留件；白裙逆转四个填色替换后与原 bottom 逐字节一致，证明原形和次序未变。38 个目标 SVG 更新，271 个未改 SVG 哈希相同。作者脚本 `node --check`、限定范围 `git diff --check` 通过，未写测试或全量构建。

## 剩余项

`ge28-st-top` 胸片硬楔未改，不能视为整项关闭；双袖口形与白里材质本轮已改，是否接受待独评。`ge28-band` 单腿带、`ge28-shoe` 鞋扣结、`ge28-ear` 独立耳坠，以及 `ge28-st-hair/drape/ankle/tail` 材质余项未处理。新白裙宽量和“深围片在前、白裙居中、腰后披片在后”保持。

不提供自评分，不把作者复验当作独立验收；不进入 R30。
