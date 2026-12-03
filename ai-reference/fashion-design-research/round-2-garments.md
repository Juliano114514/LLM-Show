# 第二轮：上装、下装、套装、鞋与素体逐行视觉复核

1 读取范围

本轮重新读取当前五类README、打开当前引用文件、计算SHA256并新制10张最近邻联系表，逐格重读249行：top72、bottom74、outfit26、shoes59、body18。168行有原生PNG，81行仅商城GIF，以下每一行独立保留。仅查看GIF当前首帧，不声称已播放动画。商城图的背景、人物组合与陈列配件不能升级为透明部件结构。与第一轮不同，本表再读具体接触、负形、纹理截断、前后层与形状方向，旧审计不覆盖。

每条是本轮视觉观察，非自动图像分类推断。联系表与文件指纹在`obsolete/.tmp/fashion-design-round-2/garments-current-manifest.json`，后续变动需重新开图。禁止把这里的局部形状坐标当新人物描摹模板。

## 2 top

| 分类×编号 | 来源状态 | 第二轮结构与像素线索 |
| --- | --- | --- |
| top × `1001072-442` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1001072-442.swf/1.png) | 开襟白边比衣身亮，左右前片在胸下斜交，空领口保留背景。 |
| top × `1017283-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017283-448.swf/1.png) | 肩袖浅米色外层包着交叉领，腹前灰布褶随叉腰受力偏斜。 |
| top × `1017290-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017290-448.swf/1.png) | 粉色长带从花束下分两尾，尾尖高度不同，手指在带根前。 |
| top × `1017378-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017378-448.swf/1.png) | 袖与衣身格纹被腰带截开，左下尾巴有规则深红横节。 |
| top × `1017380-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017380-448.swf/1.png) | 肩猴的棕体从白背心外越出，猴尾不沿手臂走向。 |
| top × `1017383-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017383-448.swf/1.png) | 外衣横条在两条垂直前襟处截断，黑内搭形成中央深柱。 |
| top × `1017384-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017384-448.swf/1.png) | 胸心高亮红块最集中，披肩前边从颈侧延至长袖，肘外暗。 |
| top × `1031454-442` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1031454-442.swf/1.png) | 浅圆领有明确厚度，右叉腰臂与黑短袖留三角负形。 |
| top × `1043298-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043298-421.swf/1.png) | 两片米白翻领包着红棕交带，手臂在衣袖端连续伸出。 |
| top × `1043299-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043299-421.swf/1.png) | 流苏根沿水平披肩底排列，披肩中缝暗于两个大外面。 |
| top × `1043299-442` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043299-442.swf/1.png) | 三片棕袖构件分散，上短下长，勿用包围盒中心作共同挂点。 |
| top × `1043303-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043303-421.swf/1.png) | 斜纹方向贯穿披肩大面，而流苏方向始终下垂，两向不能混。 |
| top × `1043303-430` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043303-430.swf/1.png) | 网纹长袖片边斜切，纹格在外边直接停止，没有额外袖口带。 |
| top × `1043303-442` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043303-442.swf/1.png) | 窄袖片较短且直立，网格密度与长片近似，非缩小整件披肩。 |
| top × `1002956` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1002956.gif) | 条纹短袖外边浅亮，背心深底将骷髅蓝线包住，金扣在肩带上。 |
| top × `1004299` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1004299.gif) | 卷袖口为窄灰环，胸中大浅面与腰两侧暗面形成棉布体积。 |
| top × `1004425` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1004425.gif) | 裸肩上缘是单一深布边，领前密褶落向同侧腰，不是横条图案。 |
| top × `1005790` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1005790.gif) | 粉熊图置于胸中白亮区，衣身灰褶在图下方，图不延伸袖上。 |
| top × `1006827` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1006827.gif) | 黑字矩形随胸斜置，单边肩带和另一侧裸肩构成不对称领口。 |
| top × `1008140` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1008140.gif) | 粉衣高腰窄带下才出现竖褶，胸部与下腹的褶密度不同。 |
| top × `1008246` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1008246.gif) | 绿叶沿开襟两侧被切断，衣领白边让花色不混进颈肤。 |
| top × `1010481` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1010481.gif) | 白门襟垂直穿过红身，7号偏一侧，翻领有一深一亮折面。 |
| top × `1011840` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1011840.gif) | 黑项链细环落在蓝白条纹前，衣摆斜折有一块明亮窄面。 |
| top × `1012236` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1012236.gif) | 领袖白面比中央字图更疏，胸图左右有露白空间，不铺满T恤。 |
| top × `1012237` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1012237.gif) | 粉字和人物并非纯水平排，衣身下摆一侧抬高露出腰折。 |
| top × `1012238` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1012238.gif) | 左侧斜点列从肩往腹变细，右腰人物被衣褶边压住。 |
| top × `1012240` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1012240.gif) | 红黑肩短条仅在肩端，深点沿左胸斜落，右下图独立成团。 |
| top × `1012350` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1012350.gif) | 袖外亮灰长面与胸前斜白印交叉，腰边亮线不延入皮肤。 |
| top × `1013291` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1013291.gif) | 长黑链在白宽领内下垂两层，肩边小结与胸粉花各自占位。 |
| top × `1013395` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1013395.gif) | 心形浅蓝面低于宽斜领，字在心下，颈圈与衣领分离。 |
| top × `1014963` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1014963.gif) | 大绿翻领与胸横条同色族，中央露肤形成窄长V负形。 |
| top × `1016595` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016595.gif) | 密格被黑领和门襟切成左右两区，腰手压前襟而不穿格纹。 |
| top × `1016875` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016875.gif) | 浅绒边集中领袖和袋口，小绿叶红果在领上缘不扩散到全身。 |
| top × `1016877` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016877.gif) | 交襟两条白绒边相斜交，腹肤孔在其下，红袖仍保大面。 |
| top × `1017132` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017132.gif) | 胸花灰团和深红开襟分居两侧，卷袖端有窄浅皮肤间隙。 |
| top × `1017318` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017318.gif) | 布章是浅矩形小岛，前拉链细亮线与暗紫腰褶不同性质。 |
| top × `1017538` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017538.gif) | 露肩边下小袖呈圆帽，长垂袖从旁另出，金链跨胸但不越肤。 |
| top × `1017700` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017700.gif) | 领带斜线叠横条，腋腰条纹随身弯折，不能所有横条等间距直画。 |
| top × `1017704` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017704.gif) | 中央矩形漫画上下完整，袖端网片比胸图暗且更小。 |
| top × `1017976` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017976.gif) | 肩开口让同款横条在袖和胸间断开，花结下细带纵向垂落。 |
| top × `1018234` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018234.gif) | 外开衫短摆交叉于腰，内荷叶从领到腹连续，外层不印内褶。 |
| top × `1018295` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018295.gif) | 白毛披层向肩两侧放射，宽粉腰带把毛层与粉裙竖褶截开。 |
| top × `1018297` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018297.gif) | 黑领结两翼宽而尾短，白袖端深带与白身边分明。 |
| top × `1019110` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1019110.gif) | 红胸横块止于拉链，银袖亮面大而字带窄，运动布不是金属甲。 |
| top × `1019892` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1019892.gif) | 黑上衣斜领露一肩，圆环项链悬在胸中，不与衣褶相连。 |
| top × `1023237` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1023237.gif) | 圆环印图从大粉圆到小黄圆错位，浅紫衣底仍在环间可见。 |
| top × `1023238` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1023238.gif) | 红领袖边与红腰边有一致窄宽，彩环印图未越边进入袖口。 |
| top × `1023250` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1023250.gif) | 长白围带盖住前身条纹，袖横条仍完整，显示两层织物。 |
| top × `1024109` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024109.gif) | 双胸袋平行且黑盖亮边，袖红白罗纹占小段，衣身保持黑。 |
| top × `1024227` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024227.gif) | 军绿翻领遮内T恤肩，双手插袋使袋下形成两块局部暗折。 |
| top × `1024403` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024403.gif) | 黄背心大亮面被紫开衫两侧包住，黑内领只占颈下窄弧。 |
| top × `1024427` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024427.gif) | 灰帽翻出棕绒，红黑胸V跨门襟却在中央断，条纹臂在身后。 |
| top × `1024571` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024571.gif) | 长围巾两端位于开衫内外不同层，红裙图不应延入米白外套。 |
| top × `1024593` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024593.gif) | 衬衫小格在开襟处断，内白T人物图完整居中，是独立印层。 |
| top × `1024645` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024645.gif) | 白袖与蓝身沿斜肩缝接，胸白字和袖口条纹是不同尺度的标识。 |
| top × `1024718` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024718.gif) | 菱格只充满外衣，黑领内大暗面保持空白，金细交线不过领。 |
| top × `1024824` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024824.gif) | 棕包盖在黑内搭前，灰衣多袋分左右，围巾把上领遮住。 |
| top × `1024882` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024882.gif) | 每排驯鹿/几何纹有浅横带间隔，白衬衫领从毛衣上另翻出。 |
| top × `1024983` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024983.gif) | 黑皮亮边集中拉链与肩胸，围巾高频小格只占领部一条带。 |
| top × `1026247` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1026247.gif) | 棕围巾在绿横条前垂下，绿外套前襟仍构成竖向外框。 |
| top × `1026382` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1026382.gif) | 厚黑围巾遮衬衣上胸，红格衣摆和白扣列在围巾下重新露出。 |
| top × `1026532` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1026532.gif) | 棕包带斜跨亮绿衬衣，包体褶比衬衫格更宽更钝。 |
| top × `1026741` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1026741.gif) | 双拇指各有肤色独立外轮廓，黑衣V口边到两手处不能贯穿。 |
| top × `1028917` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1028917.gif) | 小西装浅翻领围黑内层，袖口截于上臂中段而非白长衬袖。 |
| top × `1028918` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1028918.gif) | 黑短袖尖领在胸中交襟，腰小扣比领部黑影更亮而小。 |
| top × `1028919` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1028919.gif) | 腰带横跨两贴袋上方，袋口水平与翻领斜角形成结构差。 |
| top × `1028920` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1028920.gif) | 白抹胸上缘是近水平肤边，黑马甲两长竖片在它外侧垂落。 |
| top × `1028921` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1028921.gif) | 白衬衣主要用宽灰褶，黑窄领带在中央直落，衣摆没密花纹。 |
| top × `1028922` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1028922.gif) | 金点窄马甲边夹着灰领带，白蓝衬衣竖条密度远高于金扣。 |
| top × `1031492` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1031492.gif) | 灰褐领片为两个三角折面，黑高领留一整块静暗区。 |
| top × `1032297` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1032297.gif) | 双排浅扣在黑腰两边，肩钉只集中肩头，胸白T大面留白。 |
| top × `1043119` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1043119.gif) | 红外套开口内露灰堆领，黑骷髅图在其下，不跨到红袖。 |

## 3 bottom

| 分类×编号 | 来源状态 | 第二轮结构与像素线索 |
| --- | --- | --- |
| bottom × `1001681-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1001681-421.swf/1.png) | 裤脚外缘起伏来自堆褶，中央裤缝纵向细线不会沿每个起伏走。 |
| bottom × `1003270-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1003270-421.swf/1.png) | 漂白面集中两膝上前面，裤脚外侧仍蓝，避免全腿一片亮白。 |
| bottom × `1008235-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1008235-421.swf/1.png) | 绑腰外套有深中结和双垂尾，破洞白面与内腿浅面独立。 |
| bottom × `1008256-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1008256-421.swf/1.png) | 白裤裆斜褶成放射，蓝涂鸦贴腿面，底脚口略灰压边。 |
| bottom × `1012663-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1012663-421.swf/1.png) | 左右流苏块有长短层，腰前小亮扣不和下缘细丝混同。 |
| bottom × `1012663-430` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1012663-430.swf/1.png) | 同组裙灰暗层更集中裙底，透明裁片不含腿，不能画出袜腿。 |
| bottom × `1012894-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1012894-421.swf/1.png) | 灰卷边高于鞋位，膝外深蓝折线只数笔，非全裤竖缝。 |
| bottom × `1014214-430` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1014214-430.swf/1.png) | 棕带中垂条在裙褶前，腰下宽暗区随伞形向两边散开。 |
| bottom × `1014704-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1014704-421.swf/1.png) | 白裙斜裹片从一侧髋绕至另一侧下缘，亮边宽于浅灰内褶。 |
| bottom × `1014952-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1014952-421.swf/1.png) | 红蓝侧条只一侧，白腿折影浅，另一侧不能补对称彩条。 |
| bottom × `1015358-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015358-421.swf/1.png) | 下缘收口圆鼓成数个大瓣，腰下暗褶宽，不能画成硬直百褶。 |
| bottom × `1015731-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015731-421.swf/1.png) | 弹力腰竖褶短，裤腿正面长亮条止在红侧片边而非出画框。 |
| bottom × `1015734-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015734-421.swf/1.png) | 喇叭口从膝下扩展，髋前斜折亮条并不沿腿全长连续。 |
| bottom × `1015785-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015785-421.swf/1.png) | 迷彩图块压在袋体与裤腿上，侧袋独立凸出轮廓，裤脚不收紧。 |
| bottom × `1016674-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1016674-421.swf/1.png) | 网袜只在裸腿区域，黑靴口是横向硬边，网线必须在口处截断。 |
| bottom × `1016979-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1016979-421.swf/1.png) | 暖棕腿亮面窄，裤脚金点沿外缘密，黑鞋与裤口有接触边。 |
| bottom × `1017226-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017226-421.swf/1.png) | 腰链弧短而亮，裤腿大灰折面向脚口堆，不能拿链当裤缝。 |
| bottom × `1017281-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017281-421.swf/1.png) | 双腿肤影主要内侧，黑鞋口与足背暖肤形成清楚U形。 |
| bottom × `1017283-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017283-421.swf/1.png) | 裤腿青面在靴口终止，高靴系扣亮点竖排，裤靴不能做一整蓝腿。 |
| bottom × `1017290-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017290-421.swf/1.png) | 大白伞裙拖尾偏左，亮褶从窄腰散开，最低边有灰色布厚。 |
| bottom × `1017378-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017378-421.swf/1.png) | 一条腿直一条斜，浅牛仔褶随膝不对称，外侧缝细且冷灰。 |
| bottom × `1017380-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017380-421.swf/1.png) | 棕尾从红裙后腰出，黑袜腿交叉时前腿边遮住后腿。 |
| bottom × `1017384-430` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017384-430.swf/1.png) | 上层大红裙底有装饰绳带，下层荷叶更暗，接触边比外缘密。 |
| bottom × `1017617-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017617-421.swf/1.png) | 红字竖条停在腿前，青裤侧面绕条外仍可见，字不是金属拉链。 |
| bottom × `1017706-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017706-421.swf/1.png) | 粉腰带仅在窄腰横段，亮碎点主要在大腿，裤脚更深更疏。 |
| bottom × `1017839-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017839-421.swf/1.png) | 米白腰结尾带压在红褶前，裙褶从腰到摆略散，非等宽直条。 |
| bottom × `1017840-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017840-421.swf/1.png) | 白尖片上方一整层，红内裙只在空隙露出，靴上端在裙后。 |
| bottom × `1017882-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017882-421.swf/1.png) | 裤脚毛边有短细尾，不是靴带，裤腿灰面在脚口前切断。 |
| bottom × `1017983-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017983-421.swf/1.png) | 红白带在斜腰上，蓝褶下沿近水平，腰摆方向差形成姿态。 |
| bottom × `1018044-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018044-421.swf/1.png) | 鲜粉裤前斜亮褶上密下疏，裤脚略张，亮面并非发光线。 |
| bottom × `1018072-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018072-421.swf/1.png) | 黑裙小红点稀疏，灰袜腿有数个白短亮面，裙口与袜独立。 |
| bottom × `1018139-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018139-421.swf/1.png) | 上白层最短、下白层最宽，浅灰接触线帮助三层不同长度。 |
| bottom × `1018144-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018144-421.swf/1.png) | 大红粉结靠腰侧，白色下褶短且直，粉横带与竖褶方向相异。 |
| bottom × `1018148-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018148-421.swf/1.png) | 两腿膝部合拢但下裤口分叉，明暗灰面突出扭腿而非裙型。 |
| bottom × `1018252-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018252-421.swf/1.png) | 紫荷叶斜边一层压一层，右下暗谷深，不能同时描所有隐藏上缘。 |
| bottom × `1018315-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018315-421.swf/1.png) | 黄浅块沿大腿中心，彩贴只一腿较多，裤脚卷口仍青色。 |
| bottom × `1018357-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018357-421.swf/1.png) | 腰细金链斜跨前面，单腿红图小，膝线随腿弯斜向。 |
| bottom × `1018570-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018570-421.swf/1.png) | 红绿包边沿上层尖片折转，下层荷叶底更圆，两种边形同存。 |
| bottom × `1018572-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018572-421.swf/1.png) | 叶片亮边朝各自尖端，层间深缝不是同心横裙褶。 |
| bottom × `1018768-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018768-421.swf/1.png) | 深蓝裙主面薄而短，底部蓝白小格另作窄荷叶层。 |
| bottom × `1018771-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018771-421.swf/1.png) | 膝灰亮面截于小腿暗区，棕鞋口被裤脚盖，留短接触阴影。 |
| bottom × `1018777-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018777-421.swf/1.png) | 棕裤外宽内窄亮面形成皮感，鞋头更橙，二者别涂同棕平面。 |
| bottom × `1018779-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018779-421.swf/1.png) | 交腿使前裤内线压后腿，左外棕小片不接裤腰，须保持孤立。 |
| bottom × `1018781-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018781-421.swf/1.png) | 紫裤前腿宽亮褶绕膝转折，脚下暗团包含鞋，不应裁掉。 |
| bottom × `1018802-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018802-421.swf/1.png) | 低腰斜口与裤脚堆量相反，上轻下重，腰口不要加亮金属带。 |
| bottom × `1023393-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1023393-421.swf/1.png) | 两腿绑带斜向不同，浅鞋头露在裤脚下，带线遇袋与褶可断。 |
| bottom × `1024309-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024309-421.swf/1.png) | 棕靴上缘在膝下横断灰裤，小腿筒形亮条比裤腿折纹整齐。 |
| bottom × `1024559-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024559-421.swf/1.png) | 裤脚束在脚踝上，高帮鞋黑带和白鞋头低处对比强。 |
| bottom × `1024572-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024572-421.swf/1.png) | 桶上裤腿横折，另一腿斜伸，腰缺失为姿势部件不能硬补站腿。 |
| bottom × `1024632-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024632-421.swf/1.png) | 白带矩形扣在腰中，宽牛仔前褶细密，脚口盖深鞋一部分。 |
| bottom × `1024687-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024687-421.swf/1.png) | 双脚白鞋底露出相近宽度，窄裤腿仍有膝后松褶，不是紧身袜。 |
| bottom × `1024708-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024708-421.swf/1.png) | 粉靴上带绕两筒，外侧细绳垂长，棕裙下留肤色腿间距。 |
| bottom × `1024712-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024712-421.swf/1.png) | 灰窄裤膝部深补片为不规则块，靴上仍有另一组绑纹。 |
| bottom × `1024778-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024778-421.swf/1.png) | 小格裙底与黑靴口之间露肤，腿长靠负形而非把靴画到裙腰。 |
| bottom × `1024870-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1024870-421.swf/1.png) | 黑皮褶亮集中膝部，小腿外线直，鞋头亮面大而不是全边白框。 |
| bottom × `1026494-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026494-421.swf/1.png) | 棕靴上口细绒边软，脚尖亮棕更硬，柔硬材质在同靴分区。 |
| bottom × `1026505-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026505-421.swf/1.png) | 白鞋跟裤脚有窄黑接触，裤腿双浅缝不跨进白鞋。 |
| bottom × `1026535-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026535-421.swf/1.png) | 白裤裆深折向两腿分，灰腰带扣最多小点，不需描全圈黑腰。 |
| bottom × `1026682-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026682-421.swf/1.png) | 小白点纹在黑袜上，交腿处点纹被遮停，露趾鞋口与袜底分离。 |
| bottom × `1026698-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026698-421.swf/1.png) | 粉细竖褶至下摆直落，白鞋高跟小而硬，不能随裙褶作波纹。 |
| bottom × `1026703-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026703-421.swf/1.png) | 杏裙小白点有竖列节奏，白鞋下有灰底边，暖冷明度差微弱。 |
| bottom × `1026742-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1026742-421.swf/1.png) | 膝前棕亮块是折面不是贴袋，黑靴与裤口由深暗窄缝断开。 |
| bottom × `1027617-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1027617-421.swf/1.png) | 黑袜上口有斜坡，两脚粉鞋口露浅肤，袜脚不能涂满鞋开口。 |
| bottom × `1028907-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1028907-421.swf/1.png) | 蓝鞋底外扩托住细黑袜腿，鞋前开口浅色点需保留。 |
| bottom × `1028923-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1028923-421.swf/1.png) | 黑绊带在足背交叉，露肤腿外暖线到鞋口止，不变鞋带延长。 |
| bottom × `1028931-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1028931-421.swf/1.png) | 黑短裤斜腰的金碎点比腿肤密，凉鞋带低位细，不能加长袜。 |
| bottom × `1028932-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1028932-421.swf/1.png) | 一膝屈前一腿伸下，淡灰靠座在腿后只少量露，别判为裙片。 |
| bottom × `1028933-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1028933-421.swf/1.png) | 梯的斜架边沿直硬，腿肤线圆柔，前脚与横梯阶的接点要分层。 |
| bottom × `1028934-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1028934-421.swf/1.png) | 亮片短裙只有髋面密纹，黑鞋踝带绕肤面，裙纹不下延袜腿。 |
| bottom × `1031459-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1031459-421.swf/1.png) | 深长袜靴外边细冷亮，筒上口高度错开，腿中负形窄而连续。 |
| bottom × `1031460-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1031460-421.swf/1.png) | 紫袜连鞋同色但鞋跟短矩形，腿尖不能误作裤口。 |
| bottom × `1032221-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1032221-421.swf/1.png) | 长靴密小横带与裸腿长平面形成节奏，靴口下线比肤边更暗。 |
| bottom × `1043302-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1043302-421.swf/1.png) | 裙和包有明显断开的透明间距，提带只接手和包，不与裙腰相连。 |
| bottom × `1016557` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016557.gif) | 仅陈列黑白图案，叶片和长耳动物剪影被裁切，无可证腰口下摆。 |

## 4 outfit

| 分类×编号 | 来源状态 | 第二轮结构与像素线索 |
| --- | --- | --- |
| outfit × `1017281-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017281-448.swf/1.png) | 长白吊带裙单侧大画片，裙底碎褶偏一侧，不能视作素白礼裙。 |
| outfit × `1017365-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017365-448.swf/1.png) | 细长红旗袍前腿边开衩，白毛领密而袖边窄，金花是面纹。 |
| outfit × `1017386-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017386-448.swf/1.png) | 粉风衣双排深扣沿中线，腰黑带横断，袖前长亮面锐。 |
| outfit × `1017387-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017387-448.swf/1.png) | 金白横纹是肩披上层，粉内袖在其下接出，腰浅带另横穿。 |
| outfit × `1023350-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1023350-421.swf/1.png) | 白波纹边分数层水平压黑裙，黑抹胸顶边留大片肩肤。 |
| outfit × `1023351-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1023351-421.swf/1.png) | 白点短袖在黑V身两边，黑长靴与裙底白边之间有腿肤间隙。 |
| outfit × `1023352-421` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1023352-421.swf/1.png) | 中央衣身几乎透明，只余肩手与腿，不能从空白反推裙版型。 |
| outfit × `1016892` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016892.gif) | 仅商城全景球服，白T圆领、红短裤与白鞋分三块，背景篮架不入衣层。 |
| outfit × `1016940` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016940.gif) | 仅商城低姿球服，红背心大暗块、黑短裤白侧边，运动姿势导致膝长差。 |
| outfit × `1016945` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016945.gif) | 仅商城跃姿球服，红上装随扭腰折，红裤侧白线与手中篮球独立。 |
| outfit × `1016962` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1016962.gif) | 仅商城双人红衣，男大卫衣领暗、女粉红贴身袖亮，非同一身两图层。 |
| outfit × `1017571` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017571.gif) | 仅商城双人浅衣，男帽黑灰和胸人物图暗，女白外衣开口窄。 |
| outfit × `1017632` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017632.gif) | 仅商城红西装少年，白衬衣与黑领带夹在尖翻领间，球在手外前景。 |
| outfit × `1017774` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1017774.gif) | 仅商城两男服装，上衣黑亮面与灰条纹分别属于不同人物，墨镜非领口。 |
| outfit × `1018598` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018598.gif) | 仅商城粉洋装，帽带结居头侧，白袖层和粉裙胸层不同，不补鞋细节。 |
| outfit × `1018778` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018778.gif) | 仅商城红外衣配大包，包带从肩斜切胸，黑包体在躯干右外前。 |
| outfit × `1018782` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018782.gif) | 仅商城粉T恤，长链和印图分别独立，黑边只在内搭领口。 |
| outfit × `1018799` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018799.gif) | 仅商城黄白横条，细红包带斜置，发尾横飘而衣褶向下。 |
| outfit × `1018800` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018800.gif) | 仅商城白衬衫抬手，袖口卷层灰，另一肩保持长竖折。 |
| outfit × `1018801` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018801.gif) | 仅商城灰白上装，腰褶向中心扣结聚，不是全身等距条纹。 |
| outfit × `1018804` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018804.gif) | 仅商城双人组合，男黑外套和女白领各有独立肩线，不可共用身轴。 |
| outfit × `1018805` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1018805.gif) | 仅商城男女捧花，格衬衣频纹与花束大色块遮挡明确，不能判裙下结构。 |
| outfit × `1023551` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1023551.gif) | 仅商城帽装双人，两件浅T领口颜色不同，胸小图各自止于衣面。 |
| outfit × `1023552` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1023552.gif) | 仅商城墨镜双人，蓝男背心和粉女挂带之间肤臂相交，人物不能合层。 |
| outfit × `1024251` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024251.gif) | 仅商城篮球13号，数字与黄白包边在红球服表层，后景篮网非衣纹。 |
| outfit × `1024428` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1024428.gif) | 仅商城双人抬臂，袖外长黑轮廓共同成心，内白领仍各属于一人。 |

## 5 shoes

| 分类×编号 | 来源状态 | 第二轮结构与像素线索 |
| --- | --- | --- |
| shoes × `1003589-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1003589-415.swf/1.png) | 长窄前掌开放，跟柱与前脚底分成两个落地接点。 |
| shoes × `1003589-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1003589-418.swf/1.png) | 俯斜前掌带包U形开口，跟带从两侧向后伸，非双筒靴。 |
| shoes × `1003661-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1003661-424.swf/1.png) | 红筒口压在粉白筒身上，黑鞋绳交叉留窄白孔。 |
| shoes × `1003661-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1003661-427.swf/1.png) | 同款斜筒鞋尖朝下，红口上缘与腿轴斜率一致。 |
| shoes × `1005950-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1005950-415.swf/1.png) | 粉后绊带形成大空环，前掌小开口与后空环大小悬殊。 |
| shoes × `1005950-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1005950-418.swf/1.png) | 正斜面粉宽带将足背开口围成浅矩形，底边深粉窄。 |
| shoes × `1005959-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1005959-415.swf/1.png) | 粗金跟的宽度高于深灰绑带，材质分区靠冷暖而非全白高光。 |
| shoes × `1005959-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1005959-418.swf/1.png) | 金厚底连前掌宽边，黑带交叉处更暗，足背开口浅亮。 |
| shoes × `1007171-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1007171-415.swf/1.png) | 鞋口黑面比鞋尖亮灰更小，鞋底黑条完整沿外下缘。 |
| shoes × `1007171-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1007171-418.swf/1.png) | 靴筒高起后帮、前低口，前掌灰椭圆偏长，非正圆鞋头。 |
| shoes × `1008264-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1008264-415.swf/1.png) | 米色脚背开口占鞋长大半，棕圆头保留一小硬面。 |
| shoes × `1008264-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1008264-418.swf/1.png) | 棕鞋面外沿较厚，中央浅脚面被一窄横绊连接分开。 |
| shoes × `1010944-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1010944-415.swf/1.png) | 紫红鞋尖翘起，细带在脚背留斜三角空，薄底不需厚跟。 |
| shoes × `1010944-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1010944-418.swf/1.png) | 紫边包着浅灰开口，后部短带与前掌不相接成实心鞋面。 |
| shoes × `1013161-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1013161-415.swf/1.png) | 小腿带多段交叉但外轮廓仍窄，足面最低白亮条独立。 |
| shoes × `1013161-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1013161-418.swf/1.png) | 远侧腿带只剩几短弧，正面足背U口比带更亮，别镜像侧视。 |
| shoes × `1013420-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1013420-415.swf/1.png) | 踝带与前鞋壳分两区，中间大块透明脚背留空，细跟黑而短。 |
| shoes × `1013420-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1013420-418.swf/1.png) | 单条踝横线悬在鞋头上方，由两侧细竖带连接，不应填黑中孔。 |
| shoes × `1013650-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1013650-415.swf/1.png) | 灰绑带横跨黑鞋帮，鞋头前半大黑面比系带区更静。 |
| shoes × `1013650-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1013650-418.swf/1.png) | 斜向鞋尖下缘灰厚底亮，三条横带间仍见黑鞋面。 |
| shoes × `1015054-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015054-415.swf/1.png) | 金棕鞋帮包白鞋头，灰白鞋绳层与鞋头不是同一白块。 |
| shoes × `1015054-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015054-418.swf/1.png) | 鞋头白面窄长，金棕鞋边沿两侧连续，鞋口暗洞在上方。 |
| shoes × `1015733-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015733-415.swf/1.png) | 绿前掌和白鞋面间有明确弧界，黑跟块托后脚，不绕全鞋。 |
| shoes × `1015733-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1015733-418.swf/1.png) | 鞋带灰线与绿底平行短段各自截断，白面留足未塞满。 |
| shoes × `1016352-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1016352-415.swf/1.png) | 草绿鞋口鼓起一团，黄绿鞋尖更平，毛感/布感非光皮。 |
| shoes × `1016352-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1016352-418.swf/1.png) | 正面深绿口形成竖暗柱，左右黄绿边围住，鞋底灰淡。 |
| shoes × `1017136-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017136-424.swf/1.png) | 橙蝴蝶结从筒前侧突出，筒口翻边宽，鞋尖亮橙柔钝。 |
| shoes × `1017136-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017136-427.swf/1.png) | 结翼在筒侧上下错开，前脚圆面与薄灰底分色，不添鞋绳。 |
| shoes × `1017192-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017192-415.swf/1.png) | 灰薄底比黑鞋壳窄亮，侧面无硬金属扣，鞋口低。 |
| shoes × `1017192-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017192-418.swf/1.png) | 长黑鞋面居中，白灰底沿斜边托住，后帮一小浅片。 |
| shoes × `1017365-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017365-415.swf/1.png) | 鞋面开放且跟细，前带交点成小灰结，空孔是主要鞋型信息。 |
| shoes × `1017365-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017365-418.swf/1.png) | 黑鞋头上X带形成数个浅孔，踝后细带竖起，不能画成黑靴口。 |
| shoes × `1017378-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017378-424.swf/1.png) | 驼靴腿褶在踝处几道聚集，筒中亮面很宽，筒口软塌。 |
| shoes × `1017378-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017378-427.swf/1.png) | 斜筒外翻口一高一低，前脚尖收圆而后跟块短。 |
| shoes × `1017380-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017380-415.swf/1.png) | 白鞋头突出红鞋帮，黑鞋绳斜交，鞋底白灰细边沿外底。 |
| shoes × `1017380-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017380-418.swf/1.png) | 前白鞋头横向宽，红帮两侧包上黑鞋带列，后口黑小块。 |
| shoes × `1017383-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017383-424.swf/1.png) | 金筒口宽带与踝金环之间是长黑筒，金不布满整靴。 |
| shoes × `1017383-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017383-427.swf/1.png) | 靴尖黑面在金足背带下，细跟与脚前底两个落点分离。 |
| shoes × `1017384-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017384-424.swf/1.png) | 棕筒顶有小内凹，两侧边不等高，低跟突出向后。 |
| shoes × `1017384-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017384-427.swf/1.png) | 前侧细亮条从筒上延脚背，底边仍暗，骑靴体积不能全靠描边。 |
| shoes × `1017386-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017386-424.swf/1.png) | 粉筒口灰白翻边薄，靴头亮粉最大，膝筒窄光面更柔。 |
| shoes × `1017386-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017386-427.swf/1.png) | 粉靴斜面白亮沿外侧偏一边，前鼻圆弧留暗底边。 |
| shoes × `1017387-424` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017387-424.swf/1.png) | 白翻口在米靴上方，浅绳斜交只筒身中段，跟细而独立。 |
| shoes × `1017387-427` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017387-427.swf/1.png) | 米靴外侧浅竖亮面被绳遮几段，白口不能顺成整腿白袜。 |
| shoes × `1017707-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017707-415.swf/1.png) | 蓝鞋头与黄脚背两大面相拼，鞋口浅白，底是暖黄褐细条。 |
| shoes × `1017707-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017707-418.swf/1.png) | 正面浅脚背中有小粉点，蓝壳沿底U形包住，别画成深开凉鞋。 |
| shoes × `1017890-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017890-415.swf/1.png) | 紫黄绿细带集中前后两区，前掌中间有透明空，厚度只鞋底一线。 |
| shoes × `1017890-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017890-418.swf/1.png) | 上部紫踝带交叉成尖，前掌绿黄带横压浅开口，多色不涂成花鞋壳。 |
| shoes × `1017891-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017891-415.swf/1.png) | 深青带上的浅铆点是离散小点，鞋外轮廓始终细而有孔。 |
| shoes × `1017891-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1017891-418.swf/1.png) | 两踝带外伸，鞋头中有交叉格，孔底仍可见背景浅色。 |
| shoes × `1018344-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018344-415.swf/1.png) | 鞋跟与前脚分离，粉花绿叶只在踝旁，前掌是简单亮粉带。 |
| shoes × `1018344-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1018344-418.swf/1.png) | 竖踝带很细，脚面浅空孔大，鞋头粉弧不能加成全封闭皮鞋。 |
| shoes × `1022433-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1022433-415.swf/1.png) | 红结贴后踝，厚红前底包白开口，跟块比细凉鞋宽。 |
| shoes × `1022433-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1022433-418.swf/1.png) | 红宽前带上方有大方开口，下白弧像前掌露口，两孔不并成一块。 |
| shoes × `1025969-415` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1025969-415.swf/1.png) | 白鞋面大亮块无分带，薄灰底在前端微翘，低鞋口浅灰。 |
| shoes × `1025969-418` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1025969-418.swf/1.png) | 银白口边围浅U面，足前白大面占半鞋，影只集中边角。 |
| shoes × `1002603` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1002603.gif) | 仅商城靴双脚陈列，一侧绿竖纹与白字斜排，背景小球图非靴挂件。 |
| shoes × `1043275` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1043275.gif) | 仅商城粉点拖鞋，宽软面在鞋尖处连续，不因点纹当成网孔。 |
| shoes × `1043277` | 仅商城GIF首帧。不证原生挂点 · [GIF](../../qq-show-fashion/fashion/thumbnails/1043277.gif) | 仅商城棕白高跟凉鞋，白宽带与棕带交叉成大菱空，跟柱窄。 |

## 6 body

| 分类×编号 | 来源状态 | 第二轮结构与像素线索 |
| --- | --- | --- |
| body × `1000006-436` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000006-436.swf/1.png) | 锁骨两浅暗线向胸中央汇，肩外边与皮肤亮面同为低对比。 |
| body × `1000007-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000007-448.swf/1.png) | 叉腰掌与腰假想面相贴，另一臂直下，双腕高度相差明显。 |
| body × `1000008-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000008-406.swf/1.png) | 蓝短裤上口水平、腿中间窄负形，脚尖左右外转。 |
| body × `1000016-436` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000016-436.swf/1.png) | 粉内衣上缘呈双圆弧，胸间暗色很浅，肩肤大面不加纹。 |
| body × `1000017-448` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000017-448.swf/1.png) | 抬手前臂弯成窄折角，细指位于肩高，垂臂腕更低靠髋。 |
| body × `1000018-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000018-406.swf/1.png) | 白短裤两口随髋倾斜，双脚一外一内，肤线仅轮廓和膝点。 |
| body × `1000501-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000501-406.swf/1.png) | 左伸腿与右承重腿的膝高略错，腿间负形上宽下窄。 |
| body × `1000502-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000502-406.swf/1.png) | 双膝靠近、脚踝错开，前腿暖边遮后腿少段，不能两边贯穿。 |
| body × `1000503-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000503-406.swf/1.png) | 两小腿几乎平行，下端脚尖一内一外，负形细长连续。 |
| body × `1000504-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000504-406.swf/1.png) | 右外折腿在膝外有角，承重腿较直，脚外伸形成小三角底。 |
| body × `1000505-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000505-406.swf/1.png) | 抬膝腿的前缘跨过直腿，膝点在交接上方，接触线不能当裤缝。 |
| body × `1000506-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000506-406.swf/1.png) | 交叉两腿在小腿中段重叠，脚尖分别朝外，两条完整线不应透叠。 |
| body × `1000511-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000511-406.swf/1.png) | 男腿膝更宽而脚短，双脚外撇但间距窄，腿内边浅暖。 |
| body × `1000512-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000512-406.swf/1.png) | 外开男腿从髋起形成大倒V，膝盖处只有少量浅影，不用肌肉黑线。 |
| body × `1000513-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000513-406.swf/1.png) | 一腿向画左斜撑，一腿较直，裆负形与脚落点不对称。 |
| body × `1000514-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000514-406.swf/1.png) | 左斜腿脚跟后移，右直腿脚尖朝外，膝内影仍非常浅。 |
| body × `1000515-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000515-406.swf/1.png) | 双腿更外张，短裤口到膝的前面亮，内腿三角暗面窄。 |
| body × `1000516-406` | 原生PNG。透明部件首帧 · [PNG](../../qq-show-fashion/fashion/previews/1000516-406.swf/1.png) | 交腿前膝压住后腿，抬跟脚仅脚尖落地，遮挡要先定哪腿在前。 |

## 7 第二轮选择结论

7.1 复核后的配对方法

DeepSeek长裙的直接近类来自1017290-421和1017384-430：借前者白布长亮面、后者深裙层交叠。提裙手另看body1000017-448的肤边与1043298-421袖端。Qwen披袖无完全同构样本，1043303-421只提供宽披布边/垂流苏方向，1017384-430只提供大裙布折面。耳坠和徽章不凭本组硬套同型。Llama宽棉袖与毛绒无直接同源版型，1004299与1018295均仅商城图，可借棉布大影、绒边密度而不能声称原生层。1018139-421白裙提供浅布叠边，1017387-424提供浅口与筒部材质对比，不拿高靴形套袜。

7.2 转换到140×226

固定每笔1px是本册约束。开放凉鞋的孔、松袜与肤腿的接边、白衣与后发的接边要优先留空。密印花、流苏、金纹减数量，保持分布区与方向。用多边形宽面完成厚袖、长裙与毛绒体积，再用1px短线只标实接触，不能加粗所有外圈。每个人物章另指其实际可用比较编号。没有同构件时注明只借技法或不作对应。

7.3 本轮覆盖

249/249行重新逐格看过，0分类缺行、0引用缺图。相同类别中左右鞋或同款分件仍各有本表一行。本表是静态图像审阅，不等于SWF动画、骨骼挂接、运行时交互或绘制成品验收。
