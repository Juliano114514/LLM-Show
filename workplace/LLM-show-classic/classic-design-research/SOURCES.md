# 千禧年网页像素与经典 QQ 秀

## 1 经典 QQ 秀

腾讯的回顾将项目启动放在 2002 年底，传播扩展放在 2003 年。回顾资料用于确定产品年代和社交头像场景。仓库内的原生 PNG、GIF、字形、来源截图是本项目判断经典版呈现的直接依据。看图按原始像素网格，不从产品截图的缩放结果倒推调色板。 [腾讯大讲堂《QQ 15岁了》](https://developer.cloud.tencent.com/article/1088789) · [仓库原生目录说明](../../../qq-show-classic/README.md)

在首批上衣样本中，140×226 表示整套的定位画布，部件只占其中一部分。肤色与布料可同时出现在同一张 GIF 中，同名槽的不同衣片还带不同手势。角色规格必须把衣料、露肤、贴合的实际形状分别核对。 [首批上衣目视记录](reviews/top/batch-01-001-004.md)

## 2 Blingee Pixel 与循环闪片

2006 年的 Blingee 存档保存了原站样貌。Kuleshova 在访谈给出了实际制作背景贴花的过程，也保留了当时的金色贴花与闪亮背景实例。Lialina 和 Tyka 的项目直接整理并展示 Blingee 珠宝动画，能观察小面积高亮在独立物件内闪动、旋转，及不同贴花叠加时的节奏。此处据以研究闪片、亮核、稀疏明点和图层密度。经典 QQ 秀光效的实际形态与时长仍从本地光效源逐帧取证。 [Blingee 2006 原站存档入口](https://www.webdesignmuseum.org/gallery/blingee-in-2006) · [Irina Kuleshova 口述史和作品样例](https://blog.geocities.institute/archives/5348) · [Blingee Treasure Trove](https://internet-archaeology.org/blingee/) · [Mike Tyka 的作品记录](https://www.miketyka.com/?p=tears)

可以试验的转译是先固定镶边暗面、金属底色和宝石结构，再让最小亮核或十字短臂在 1–3 个像素内改变亮度和出现时机。将亮核、陪衬点、边框各自命名，逐层描述可画范围。全画面同步闪动会压掉人物轮廓。以上是参考历史实例得出的制图取舍，具体数值须服从原生样本和角色材质。

## 3 Pixel Background 与平铺

HYPERTELEX 的档案收录从 GeoCities 旧页取出的可平铺背景。可按风格和颜色横看纹样，重点检查单元大小、拼接时接缝和主形间距。经典 QQ 秀背景规格需要先确定源件是平铺、集中图案、全景还是外框，再决定环接还是单画面构图。预留角色的脸、头发亮边和配饰高光附近的低对比区域。 [The Internet Pattern Book](https://hypertelex.itch.io/internet-pattern-book) · [交互档案](https://internetpatternbook.neocities.org/)

## 4 像素手工控制

Cure 的像素画教程讨论像素簇、孤立点、轮廓段长、抖动、色带和平行描边。它提供描述工具。描述衣料时先说明大的受光面和转折，再指出接触暗簇与局部纹样。描述发丝时先定位发束，再说内脊色簇和发梢台阶。描述金属时给出相邻高反差的边、亮核及暗槽。避开等宽明暗线沿一整圈堆叠造成的色带。 [Cure《The Pixel Art Tutorial》](https://pixeljoint.com/forum/printer_friendly_posts.asp?TID=11299)

对斜线和曲率的规格写法用原生像素的段长、位移、公差和邻接色。例如肩线某段每往下一行向左展开两像素，接到较陡外袖时改为 1、1、0 的位移。内部明阶可用完整不透明 RGB 手工过渡。锐利边缘由目标网格直接决定，展示放大才用整数倍最近邻。

## 5 RGB、透明索引和帧处置

GIF89a 的颜色表使用 RGB 项，Graphic Control Extension 可以声明一个透明索引，并记录延时和帧处置。同一个被标透明的索引表示该位置不覆盖合成画布。经典规格使用离散 RGB 实色、完全镂空和明确的叠层，柔化观感由手工邻色、密度抖动和短段布点取得。GIF 来源中的透明索引、编码矩形、帧延时和处置照实登记，PNG 来源的中间 alpha 如存在也照实登记。 [CompuServe《GIF89a 规范》](https://www.w3.org/Graphics/GIF/spec-gif89a.txt)
