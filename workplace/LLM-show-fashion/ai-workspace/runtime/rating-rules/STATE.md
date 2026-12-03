# Fashion 重制现场状态

2026-11-10目录整理检查点。原绘制goal已由用户暂停；当前没有运行中的绘制或评审agent。本次只整理文件，不继续生成或打分。下方旧agent状态是暂停前的工作记录，不代表仍在运行。正式已发布评分与尚未发布的判断必须区分，不能据此宣布通过。

新入口：React Page（前端）、Generate Result & Rating（newest/new/previous各七人及评分）、Rating Rule（本目录）、Generate Tools（生成器源代码）、Obsoleted（旧流水线）。旧路径是隐藏兼容junction；历史原件和暂停工作稿在Generate Result & Rating/archived/workspace，前端历史资源在archived/react-data。主结果按各角色最近三次冻结稿提取，尚未冻结工作稿不冒充已评版本。

## 固定规则与入口

- Fashion only；经典款另有任务及既有改动，不覆盖、不清理、不提交。禁止GitNexus、不主动写测试、不commit/push/上传/发布。用户全权授权自主推进，不提问。
- 规则入口README.md，SCORING/PROCESS/ITERATION_RULES/POSE_INTERFACE/STANDARD_BODY_REVIEW均适用。标准pose只需神似，融合98才硬；旧自绘掌/足坐标不是锁点，可小调标准端点并同步自有道具/袖/指。Mixed目标原生手/stub/足型不动。
- 每轮21槽×5单件+10相邻对×5+18多AI组×5+1全套=246计划案例，必须含原生+若干AI。原生组合依用户定义100；融合最低98、全套标准JPG+对应atlas MD还原90。
- 另审标准pose完整专属素体：5原生身体、20真实原SWF、标准立绘，7张固定视图；兼容body100不得代替。标准体融合98、pose神似、独立pass、20参照与7视图覆盖完整才过子项。
- 发布器逐例核对PNG实际SHA/cases/评审引用、输入/native/model/seed；246案例全部独立98+、身份90+且标准体子项通过才accepted=true。不自动造艺术分；当前全false。

## React与实际验证

- 工作区review-react，http://127.0.0.1:6187/ 。Vite exec session40385仍运行，内置浏览器tab1已markDeliverable；不重复启动或抢其他任务前端。
- 主组件池14项各10–13，7解剖槽中4项只有5独立几何，真实覆盖缺口公开。219候选/155原SWF来源，含有标注的语义拆件/本地搭配派生，不是219独立商城商品。
- 手工连续多AI、换原生上下文保留整组AI、单/多/相邻/全套、标准完整素体、历史轮次已实际CUA操作。R2历史13AI案例86分正确复现；未评为pending。
- 手工body基准修复已实际验：N7原生→AI，DOM左native/body/n7.svg与右compatibility/native-body-7一致；原先错误回context初始N10。此修复进新模型，旧模型留历史。
- 页面按session.catalogUrl/modelUrl读取冻结资源与精确模型，核验SHA后加载本协调者写的模型文本。Vite不准直接import public mjs，故本地可信模型用Blob模块；从未执行下载腾讯目录JS。
- 最新构建session49977已exit0（Vite 2m49s，JS index-BmHbvFjB.js / CSS index-Byeb36BY.css），包含真实body层序、素体说明、20原始SWF对照板及七角色最近正式评分表。构建证明代码可产出，不把进行中的评分数据复制视为最终可发布资源包。未写测试。
- 新模型R10已实际CUA验证：DeepSeek标准素体DOM只有真实body/face/features/bare hands四图，都是冻结R10 f892...资源；待独立评审正确显示。旧R8八AI混搭仍显示该例92（非整体90），证明历史模型/案例分照旧重放。证据workbench-qwen-round-8-multi-8.png、workbench-deepseek-round-10-authored-body.png。
- R10正式报告发布后已reload实看98及新的标准体专属说明，不再把底层混搭2AI选项误作素体组成。完整截图workbench-deepseek-round-10-standard-98.png；CUA阶段已completion_summary结束。当前IAB tab1保留该视图为deliverable。
- 新增素体页20原始SWF对照板，四组每组五源，直接用本轮冻结7视图中的四板，附覆盖/SHA及20完整原生组合补充入口（nativeHash匹配才给）。R10实际CUA已验证四张全load=true/1800×1040，role/round路径匹配并截workbench-20-swf-boards-round-10.png；IAB tab1现在停在此区域并markDeliverable，CUA已completion_summary结束。公共reference-20-looks为本地固定银行副本，非艺术/评分输入变更。
- 新增「各角色最近已评轮次」表，机械读取各轮已发布reports，不产生分数、不把历史分用于当前案例。CUA实际从R10点击千问R15链接，正确载入round/角色；2AI当前案例显示待评，历史融合92单独显示，七家整体均未通过。截图workbench-history-and-multi-round-15.png；IAB tab1最终留在此页并markDeliverable，CUA已completion_summary结束。publish后自动更新索引表。
- R18发布后又实际CUA从历史链接进入Grok第18轮→标准素体，完整左原生100/右标准98、七家最新表全素体98但整套未过，路径及分数正确。截图workbench-grok-round-18-standard-and-history.png，IAB tab1留此页并markDeliverable，CUA阶段已结束。
- R20发布后实际CUA reload→Gemini R20历史链接→全套立绘，JPG/新成装同屏、还原91、整体融合95/106审、全家未通过表均正确，R19 GPT95也正确更新。截图workbench-gemini-round-20-identity-and-history.png；IAB tab1目前留此视图并在本goal turn重新markDeliverable，CUA阶段已completion_summary结束。此截图在R21发布前，旧GLM R14行是当时真实历史，不冒充最新。
- 证据：remake/mixed-review/workbench-multi-context-preserved.jpg（3AI换context仍保留）、workbench-standard-study-round-3-top.jpg、workbench-round-2-scored-multi.jpg、workbench-gemini-standard-98.png（完整原生100与Gemini标准体独立98，整体仍未过）。

## 当前冻结轮次

当前master nativeHash：3543680f8c9e4467b3503060a0ad96230cea03e92b8664668d5d0ec41efa898f。

| 轮次 | 已生成角色 | seed | model SHA |
| --- | --- | --- | --- |
| 1 | GPT/千问/Grok/DeepSeek/Claude旧稿 | d2dcdd1da1cd737a94a010c428dccf1003da9f0a7d844a7a | e227a4936fff73f82872de3c8464f1debe6c7748957626530a0f77c5d118a107 |
| 2 | GPT/千问返修、Gemini/GLM首评 | e521ae88e3e4a95dd7297ca3852d5b3cefa124eccd58c355 | e8ff3171705ed1db1d0e2c6da1856e85c6eff2ee968245b2d058a95300c559ad |
| 3 | Claude/DeepSeek返修 | 2de568f413bb97eea8556da5ba9505b05adf6310ede33fb8 | e8ff3171705ed1db1d0e2c6da1856e85c6eff2ee968245b2d058a95300c559ad |
| 4 | Grok返修 | 64ac394f13d6309a58f7c2814ae267310079f02359d0d57c | 8bf42079a09a262f9c8fe1b15b25371b42cf430c3a858582c88615e2f300acae |
| 5 | GPT第三稿 | 4b307617b3e5026444f482526ae77e986f1a43df00dc956d | 8bf42079a09a262f9c8fe1b15b25371b42cf430c3a858582c88615e2f300acae |
| 6 | Gemini第二稿 | 699ccf81b6bd03024eb785d3c03927bafe2b0e3f8521b576 | 同R5 |
| 7 | GLM第二稿 | 38f39644bf9e30fa0a3cd61e03436bbaa6ebd352cd625394 | 同R5 |
| 8 | 千问第三稿 | 587ff1d3b9cd27eba981bddf8b938d6177f0c809d028af49 | 同R5 |
| 9 | Claude第三稿 | 9aedbc75d00bf2640a93f95040e7042b1a17157cd39f4ef0 | 同R5 |
| 10 | DeepSeek第三稿 | ed7d052ee96d363a44d2b1835e273d7f2f20e62fc62ed8be | acf2b43c01f31a046b04f12d8252a52302401497ab4cc3dd8be93a601a911ce8 |
| 11 | GPT第四稿 | 2872213444ca5aef0013d31a5df7c60704477ecbeac372f0 | 同R10 |
| 12 | Gemini第三稿 | 03db3a9dc25505e05403cf10913a11d9452302663da6b577 | 同R10 |
| 13 | Grok第三稿 | 3e454d536cfa45d7b5fe2c2601f9b6538a63e249d50c265c | 同R10 |
| 14 | GLM第三稿 | 25be38ea9dbd742669b1bc58e435c65b87a9685cb61c15b3 | 同R10 |
| 15 | 千问第四稿 | 087adcdb6ec2f5e3811dcaf3ed40f8a17388112b8fa65280 | 同R10 |
| 16 | Claude第四稿 | 1047683660470b967c06fb5328088e1e2077d77d80c39307 | 同R10 |
| 17 | DeepSeek第四稿 | f4a2aede9c18b1d6e3c01d8463142561ae658671ca78030e | 同R10 |
| 18 | Grok第四稿 | 0b762df7c29daa4293c29a7d54227474dca71215cdb70345 | 同R10 |
| 19 | GPT第五稿 | a5af78a66e1e7224c8601b0e6043496d1e32040ca255a0f5 | 同R10 |
| 20 | Gemini第四稿 | 8fd2f96f7208a249e779b70563248defc20e25fba9ed2cfe | 同R10 |
| 21 | GLM第四稿 | 8ef5056928712a2454e1654e91ee0dc3eea2a97479b2b96b | 同R10 |
| 22 | 千问第五稿 | 980fff53aa109aa524fa5616a790d44bf8a51d21b5c9877d | 同R10 |
| 23（独立评审中） | Claude第五稿 | 3b6b8d50dd685ef366302ad3b5c9b615b0fddbf36a1621e7 | 同R10 |
| 24（活动排队待评） | DeepSeek第五稿 | fbddfebe384458c0b8d8ed8700862f1ceb52e5545615f48c | 同R10 |

R1旧nativeHash=b45889c87be67aeb72f7b404c7ce276423aaabe03784fb0929bfff5d1523cbee，旧手ROI；R2后均新354。旧图/选择/评分不覆盖。R1原输入与模型也在mixed-review/sessions/round-1-inputs/。R1–3缺失的public模型已从留档逐cases校验hash补齐，未改变艺术/分数。

冻结目录review-react/public/review-rounds/round-N，session在remake/mixed-review/sessions/round-N.json。refresh-ai-catalog只发布明确停笔角色、内容地址URL；freeze拒绝覆盖已用轮，renderer拒绝覆盖cases并核对模型hash。新艺术/模型必须新轮。

最新模型SHA `acf2b43c01f31a046b04f12d8252a52302401497ab4cc3dd8be93a601a911ce8`，已冻结R10：新增standardMannequinLayers，直接用实际body+face/features+裸掌，保留作者body内部叠放顺序。旧轮React仍重放旧模型7件排序。R1–9图/分/模型不改；每位最新旧轮的stack-audit保留真实body对照。GPT/Claude/Gemini/GLM只有通道最大3/5/4/3的拆图抗锯齿差，Qwen/DeepSeek/Grok肩根重叠有小差，均非新审美分。Qwen独立judge实际看审计右图后确认98，附完整hold→resolved轨迹；其他旧分只覆盖原图，新图须新轮。

R10 DeepSeek input `f892f1db206d4f3649a14148d434aba23406b8cd269a88dd89ce58d6bbb037a3`，标准studySHA `af831a58a50ce74885cb26a743fe40ebe851906f6871beabf4ecb20f69ee5f2a`。246case及标准7/20已生成（renderer session68119 exit0），独立两报告已发布，无自动分数。

R11 GPT input `9b0b901c66a31ff2cd4fafb499896081e89b854ea876809cefa4516030baa5c2`，标准studySHA `6f7317bab2bb92126928cb428751416b5428077e298c13e5d33f4c0c54de894b`。246case及标准7/20已生成（renderer session56198 exit0），独立两报告已发布。

R12 Gemini input `bbfe6629b438a12c81d82b77b2ffa7b70e515cff9526e2a1f3cfabd159a4a438`，标准studySHA `6dce11afbc13858c1c3810a7dbcee59b5663bece68267b2fac78a4ee8ab624f2`。246case及标准7/20已生成（renderer session83852 exit0），两正式报告已发布并反馈，未审150明确pending。

R13 Grok input `f65b179d732dbd39cc8c313dad71a431390006427b4598f788dbbac360830b86`，标准studySHA `c1680bc68d081fb2d0ac9c6ed8faf15702afd8b98978d41475e757dba1023d3c`。246case及标准7/20已生成（renderer session86335 exit0），两正式报告已发布并完整反馈。

R14 GLM input `94e2c5d3e494aee7b4e4d913891e4652a0755650fa62a1f7c4dcbf803cec2ca6`，标准studySHA `11e6f5e60e2eba23e279a12beab9b3040296952ced86c54ae224158f7142fb9a`。246case及标准7/20已生成（renderer session94992 exit0），两正式报告已发布并完整反馈。

R15 千问 input `49fad11039a310a62723c2ff95dfe2b191599d5d946686a58f6dab8cd6e45d05`，标准studySHA `2ef2a7a0de41d62ae6f797a62330a177f446f1e478f075ab68316ea22e8ac1c5`。246case及标准7/20已生成（renderer session86287 exit0），两正式报告已发布并完整反馈。

R16 Claude input `c94e97d7a8d843204aacbb1f19486d78471bdc8941a12ecca85791b69c211ae0`，标准studySHA `9e90784ca25edd5f6ef748efe5a1ed49acb2c8732b28f184ff80e23a63b90a05`。246case及标准7/20已生成（renderer session88476 exit0），两正式报告已发布并完整反馈。

R17 DeepSeek input `3eaf26752748283ba4d189bb8229fcb16b1336fb43ac9d88c499b9b994cb6252`，标准studySHA `8c9ab3b4d71916f932f6a46209c05902366408ee7bb2efa42207a565b01f6b0b`。246case及标准7/20已生成（renderer session49546 exit0），两正式报告已发布并完整反馈。

R18 Grok input `bfb62a36fe7ef91f2d6e32c0608e81efbe7240fb2223eda75e8e0990954a9cbf`，标准studySHA `4affae0fba7344f1855e0d5eb0e7080968548070badbca9f896763fd22480a21`。246case及标准7/20已生成（renderer session8140 exit0），两正式报告已发布并完整反馈。mix报告SHA `c2bec740317db63e278c64c3e7044cd55471553da9d5b78c7906baff39597081`，std报告SHA `7b36f2a5fbaf3e89ad28a7ee691bb748ad89f43a40e398d2273ce0d3bca05158`。

R19 GPT input `aae319249abeabe2cab6ad658cb2db85576beff29cf03c5ab154d4477e01c96a`，标准studySHA `28912f146b49db0112c139391c0da6f96263e0ad196b3b7f3b17b2587026cb35`。刷新169文件、冻结2060资源、246cases已生成（renderer95700 exit0），标准7/20ready。正式两报告/完整反馈已发布送回，101审145pending。mixSHA `a13f91541fb1d6128688ca50ac9f5c677213dfd2f2a5868f0a8a113336e189f5`，stdSHA `cd23fc22dcca792d805d83b1274ada9f7e9075648ac7e45e2c647edd5d842bc3`，新身份SHA及最低分等发布器校验实际通过。

R20 Gemini input `0034b327331654582dbbe98f48738e5aa8f0015481b77cf72557268a463dd5eb`，标准studySHA `48a726f9892a3b5a1b3f491af04252d8f0300258b2bdf585a0e2911b97666ae1`。刷新277文件、冻结2060资源、246cases已生成（renderer24376 exit0），标准7/20齐。两正式报告已发布/完整包送回：mixSHA `4948a53bbb4ae70360b64844cdcc6d29d1595eb78dccf38371152770f2e3b795`，stdSHA `358314b5f9de558ee5b126a4f2dc9f89695ff2d63cb0c37293471346fe1cea08`；实际106审140pending，新身份/最低分发布校验通过。

R21 GLM input `2aad4c148e8d3d9f877f253b27011f760b7a74c87fc70aa6371c06ca2a46377f`，标准studySHA `72a260bd813f74dbcb727dfc8bf445415fc9041ce652f80f9baf5556228f09a3`。刷新277文件、冻结2060资源、246cases已生成（renderer34636 exit0），标准7/20齐。两正式报告/完整包已发布送回，111审135pending。mixSHA `5b0b5795df9d4b230c5aeb3ca41390a41209006806150ac79e937e8dc3d182d6`，stdSHA `e41936729c2744e955f5bae78ea7c4f229ba29be69510ec8ea6034abf36bef98`，全部身份/案例哈希及最低分校验通过。

R22 千问 input `ea6ff47ac2d2e6c71103652229e92063170b1cb626721d68d235310cccb35770`，标准studySHA `0c8fc0f31e94a25cb1c10bf0a2c81c905f1a9bdb3277af325ebe5f185492e146`。刷新277文件、冻结2060资源、246cases已生成（renderer80512 exit0），标准7/20齐。两正式报告/完整包已发布送回，101审145pending；mixSHA `2683414fa4ae5bb3cfa00a082b7f691034b05727650e80b0b9924cd31acf9d32`，stdSHA `267d69dfcdf2b15f252aa068d915961f7e3db6c9d0af687fb0341d872a58a037`，身份/最低分/引用证据校验通过。

R23 Claude input `d88f82e9e301e7aa4f8c3e90cfb78963db2e425ff78169a7fb2567dfbecd291f`，标准studySHA `4ee8ba36eeebcc397697b114c196fb8d5c411ed3837c4a150b301d3274ded8d4`。刷新277文件并通过新参考来源guard、冻结2060资源、246cases已生成（renderer15035 exit0），标准7/20ready。judge已完整followup并在独立评审，不能沿用R16。

R24 DeepSeek input `672db7779c0165ee3a83358755a96c97b07cc59d2e723e89524546d3d122b667`，标准studySHA `60199060eb25a18a34e644a23261c37cdb58751bd1ce1bd69a6b0699f02cf5f9`。刷新277文件并通过新参考来源guard、冻结2060资源、246cases已生成（renderer23633 exit0），标准7/20ready。R23后排队仅已发提醒，judge尚未触发R24，不沿用R17。

## 目前真实独立分数

| 角色 | 最新mixed轮 | 融合最低 | 全套JPG/MD身份 | mixed已审/246 | 标准素体融合 | 标准pose |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| GPT | 19 | 95 | 92 | 101 | **98，子项通过** | 神似 |
| 千问 | 22 | 95 | 90 | 101 | **98，子项通过** | 神似 |
| Claude | 16 | 95 | 90 | 86 | **98，子项通过** | 神似 |
| DeepSeek | 17 | 94 | 91 | 96 | **98，子项通过** | 神似 |
| Grok | 18 | 94 | 90 | 91 | **98，子项通过** | 神似 |
| Gemini | 20 | 95 | 91 | 106 | **98，子项通过** | 神似 |
| GLM | 21 | 95 | 91 | 111 | **98，子项通过** | 神似 |

以上已报告标准体各实看7图/20源，逐源可比区域分、5native比、坐标/修法/图SHA齐全。七家当前已评标准子项均98/pass=true，所有角色整体仍false。未审mixed案例pending，已明确失败可短路返修；不把局部100外推整体。GPT R19尾/翼/前后发/裙帘本轮所看均98，Deep R17已修真髋根且tail98；Claude R16前后发分别实评98；其余失败仍独立记录。

标准素体阶段并排产物在 `remake/mixed-review/standard-milestone-through-round-18/standard-bodies.png`，root实际看完整图。`retain-standard-milestone.mjs`仅拼接七个原冻结PNG与原生100，逐个核正式报告/输入/model/study SHA/7图20源覆盖和原PNG SHA，manifest留分数来源、整体false、mixed分及覆盖；不生成艺术分、不重画身体，目标目录不可覆盖。仍只代表身体子项，不能外推全套通过。

独立报告在remake/reviews/{id}-mix-round-N.json、{id}-standard-body-round-N.json；完整包remake/mixed-review/{id}/round-N/FEEDBACK.md，含5native、AI单/对/多/identity/MD、standard-study及意见。R5–22最新报告/反馈已发布并送对应agent。所有整体accepted=false。

## 专属agent状态与后续

| agent | 当前状态 |
| --- | --- |
| remake_gpt | 第六稿已启动，重看R19完整包95/92/standard98，101审145pending。覆盖全部剩shoe95鞋口/脚背/结根/底跟、top96胸/袖短长压面、hip-prop96花瓣/链穗体积；原足/官方binding/原掌接口保，不锁旧鞋饰d，允许匹配完整母构件与paint一起重建，非布料patch万能替鞋皮。保护已见98的前后发/尾翼/裙帘及7解剖/接口字节、已修cuff；只GPT专属写，未停笔勿冻结 |
| remake_qwen | 第五稿R22停笔，正式95/90/standard98完整反馈已返，101审145pending。新完整后发、袖、蓝白裙连续受力本轮所看98；余前发侧辫95重复节距/等亮、扇袋96、鞋96、帽97。standard fingers空/compat双侧腕远端白手套，三角不误扣。第六稿待槽须全部覆盖，保护新已修发裙袖/身体接口。char397bd1ddb74754be5f90ee35b711d20e3eb5b870929830bd0454760dcbbe03ec；revision-5/ROUND_5保旧86回归/394SVG/132接口+18标准字节证据 |
| remake_claude | 第五稿停笔已冻R23待独立评审。改top/bottom/prop/shoes：1017384-448真袖shape4分段刚性注册、1001072完整胸衣paint、1017384-430六档长压面内裙、不对称垂落替重复U领褶，书靴局部厚面；标准提裙/compat自然腰挂同款。10保护标准槽+7解剖、204兼容保护层/解剖/绑定R16同字节；81旧seed全板、12成装/书袖细节、标准7/20raw实看，311SVG审计0fail，5PNG新进程同SHA。ROUND_5.json SHA58f288ef2e14a6fa4b9d4bb965aefdccbc055bbffcc6e390b46fa59fb30340a6，compat031fe86c7b0d288c14a44a4df658aaf537cd5ba716fa4d0a27707d9032332a16；不自评通过 |
| remake_deepseek | 第五稿停笔已冻R24排队。背心placket场已从实际art彻底撤去，按两腰挂点→围裙主V重构连续压力/厚返，蓝裙握点长面/左外卷反光暗返/标准及3袖族/鞋口脚背承重底跟均修。最终肘返越界用自有完整袖alpha约束后已重跑。221保护文件含body/7解剖/髋尾/脸表情/帽碗/前发/掌指/effect R17字节同；51旧seed、12成装接口、13无遮裙尾根、标准7/20等实看，353SVG/101856path/4305317段0fail。charbace478cd6895b5def7280f23cb90c2b9a933dea95d1eefed62fcf147fc50a04，compata30489a3324f0d7ca24d1178cc7bfee0296506c771b8efe7a5c02561f5ddaf9b；ITERATION_5/iteration-5证据齐，不自评过 |
| remake_grok | 第五稿已启动，重看R18完整包94/90/standard98。须覆盖前后发94宽净金面/暗返密度、top95、裙鞋96、头饰prop95所有低类；允许完整匹配母件轮廓paint一起重构，不锁旧六簇。保护肩socket已修、6/7解剖/120接口、腰结/持裙分族、斧入框接掌、nylon局部.18morphology已修AA缝；保双金尾/钩卷/尖牙蓝眼/月冠蝠翼/X斧与高开口，不补黑内裙。仅Grok写，未停笔勿冻结；本角蝠翼无尾，按实际翼/披摆检查，不造别角尾门槛 |
| remake_gemini | 第四稿R20停笔，正式95/91/standard98已发布/完整反馈送回，106审140pending。headwear98旧耳根缝真实已修，front-hair98；back-hair97外中层净长面→密母簇、top95白内衬长面/框边到肘压厚联系，bottom/shoes96，back尾材质96但根真实接髋不扣断根。standard/compat fingers本来空，空替换可见100不是保全原指parcel，正式文字已精确。第五稿待槽，覆盖全部低于98类，保护体/耳/前发。char7441eb4ea3d5b86f65e46e0157f8fbea5a2e9a09bc337ba4602c59dcb49e46c8 |
| remake_glm | 第四稿R21停笔，正式95/91/standard98已完整反馈，111审135pending。当前自有书前裸parcel盖袖bug真实已修，前后发/最终接根所看98；整尾back/effect连续无旧残尾问题。余白袖长面/短压力厚薄95、狐尾黑毛面密度/转向95，裙96、书靴97，第五稿待槽需全部覆盖。标准/接口字节保持及311SVG/129271path等留ROUND_4.json。char29302ada6908ecc0b6a02c8f7beb22a5cba67ab3fce579c1b1f3d62517184429 |
| native_fashion_catalog | 本批研究已完成停笔：research/native-material-units/{README,manifest,overview}与工具research-material-units.mjs，16真实闭合内部色面/细回边及沿原边界保整帧paint的patch，0完整发束轮廓。每项SVG/3x/6x/source-proof/原SWF和d/deps SHA/尺寸/限制；90SVG参数/XML/依赖、11源SHA通过。无改曲线/补封口/矩形边界/拉伸，无改native354/角色/评分。Qwen/Claude/Grok已收到只读消费，不自动100/98 |
| fashion_art_judge | 正在独立审Claude第五稿R23，246+标准7/20ready，重点袖/胸/裙压力与书鞋，R16旧分不沿用。R24 DeepSeek仅排队提醒，R23正式final后root完整followup，不能混轮 |

并发4槽含root。目前judge R23/Grok第五稿/GPT第六稿占3子槽；R24 DeepSeek ready排队，judge R23 final后优先完整followup R24。后续Gemini第五稿/GLM第五稿/千问第六稿。每次先查实时agent状态，勿误认为停笔稿在后台自行迭代。

## 已确认的关键事实与纠正

- 原318Fashion SWF=612 Shape/0 bitmap，317舞台140×226、1舞台140×220。默认腰y87–88、膝148–151、踝198–200；436/448/406有19/37/46局部渐变。FFDec可见1px橙边不同于原Flash original-stroke-width元数据。
- 20固定样例是2完整变姿着装、默认体、1可见皮肤/持物帧、16局部，不是20完整裸体/成套。1023352-421胸腹为空透明，不是浅裙。原SWF/原帧覆盖与哈希均留档。
- 另加remake/reference-20-looks/二十套完整原生搭配语境：R2–5各5组真实冻结PNG，共20不同SHA，逐层SVG/SHA、源SWF、选择、seed、鞋绑定均归档。总板all-native-20.png已实际看，保留当时随机场景/道具摆位；这是原生组装组合而非20新原始成套SWF，100为用户定义，不取代raw20、旧评分或当前五上下文。已给Gemini/GLM及judge，后续refiner亦须看。
- root额外实看native-contact/front-hair与top全池、GPT R11后发后，已将具体源与宽长色面/纤维密度转折、布料压力返回/尾根覆盖记录为remake/research/MATERIAL_OBSERVATIONS.md。已发GPT/Gemini/GLM/Grok作后续改稿补充；不是新审美分或替代正式反馈。
- Qwen第五稿请求原腰挂裙分块研究，root已只读实际看1017384-430/448及21格孤立/累计板，产物research/cloth-planes-1017384/{README,manifest,isolated-main-paths,cumulative-paint-order}。430主shape0十二path：2全裙底、3/4封闭窄边、5腰stroke、6–11黑色多透明长压面/返厚，0gradient；0/1小装饰先画被主裙底遮、shape1八path多次use为蕾丝，不能当20个舞台绘制。原matrix(1 0 0 1 72.8 156.6)，控制包围非精确轮廓。工具research-cloth-planes.mjs保d/位置/paint，不改源/角色/池/评分，Qwen已收到完整图/文件。腰挂与悬袖受力须分别分析。
- root已只读生成并实看research/footwear-native-closeups/original-footwear-6x.png：12原生对件、24物理SVG SHA核验、原位置y175–226六倍局部，长绑带可能裁去上段，不套body offset，不冒充完整混搭。README记录N1简单哑面/N5亮皮/N12白鞋/N3花跟等真实范围，不能以最高复杂度/渐变数量作为唯一风格标准。工具research-footwear.mjs仅写研究，不改源/角色/池/分；已送Claude/DeepSeek/GPT及judge、GLM参考，非新分数。
- 绘制权限在ITERATION_RULES/POSE_INTERFACE已澄清：允许匹配参考的原生完整构件作母版、分块重构/调轮廓配色细节，非每条外缘从零画，更不锁旧自画d。禁止的是标准AI设计与compat偷换不符native商品；透明且同设计的native衍生允许，不能按原创路径比例加扣分/自动100。98/90/标准98及覆盖均不变，已给Claude/Grok/Qwen和judge。
- ITERATION_RULES现明确鞋/书/花结/金属等也适用完整匹配母件原则，保护原足/官方binding、原掌接触和角色款型，不锁旧鞋饰每条d；judge「保鞋型/最少修法」不是禁止重构体面与轮廓。已给当前Claude/DeepSeek及下稿GPT/Qwen/Grok和judge，标准/compat同设计、来源透明、98/90独审仍不变。
- 新共享svg-path-commands.mjs检查命令参数/有限数值/弧flag（SVG grammar链接在模块），build与refresh均接入；audit-svg-paths.mjs只读检查实际SVG，不是测试suite/完整几何或XML验证/艺术评分。实跑R13冻结AI目录1791 SVG/182398 paths/7434086 segments无失败；7角色before共9091 paths也过；新GLM/Qwen refresh也已过。GLM3真实C漏两坐标曾静默截填色，修后重新出图，不能以“XML可读/渲染有图”当完整或98。
- 发布器新补身份MD/JPG/identity图及allAI原生/AI图实际SHA、角色ID/session模型、分数范围、已审case最低分一致性校验；不是新增艺术评分或自动沿用。node --check通过，R19正式报告首次实际发布也已通过，未重写R1–18。judge已收到沿用现有字段格式提醒。
- 已实际逐字节核对七位atlas MD「初始设计正常比例立绘」链接→初始原JPG→项目references/id.jpg→当前内容地址public JPG，及原MD→public MD，七家全相同；留研究reference-authority-audit.json及各路径/SHA/input。refresh新加该来源版本guard，限对应ZipZipPipe角色目录；node --check及对明确停笔GPT真实refresh通过，input仍aae319...，169文件/12pose，未改冻结轮/任何艺术。只证明参考来源，不代评身份。后续每个新稿refresh都会检查，不能悄换同角色其他分支。
- 修复native手ROI保完整指/forearm stub，不能把anatomicalWrist当parcel接触切边。source pose2左掌被遮不能称完整恢复。姿态接口12target实际hash见pose-contracts/contracts.json。
- 官方1000501–1000506女性腿姿已实际恢复/FFDec导出。原单侧鞋按translate(dx dy) rotate(angle 0 0)，物理415/418映射；实看腿1/5/6叠合。AI已摆位鞋不二次套偏移，未选原鞋保持同目标绑定。
- native fingers候选是前置完整掌/前臂parcel，并非纯指尖；保留native前置掌覆盖AI手套显裸肤不单独扣分，真新增露缝/错位照扣。千问R2误扣已保留erratum并纠正。
- Grok标准本有高开口露袜；不能臆造内裙把开口补满。R4旧‘补黑内裙’建议已撤回，改为比较可见开口上端/斜提缘/白褶/酒红返回连续性，84/89不变；JSON/MIX/FEEDBACK/公共报告已刷新。
- 新腾讯官方目录iteminfo_list.js HTTP200/hash保留，只解析引用字符串不执行；10女性组106SWF全部结构解析/FFDec导出，84首帧可见22空。路径research/official-female-catalog，未改当前native池。1017290白裙真实421（42path/37grad）、448胸衣/双臂/玫瑰（150/124），430/442空；root早先口头列位误读已纠正留档。1017384红长裙430（20path/0grad）、448袖胸双臂（72/6）。原生也有硬色片，不用渐变/路径数量机械打分。新10组总板只组合声明层、未校准鞋绑定，不称完整正确套装。
- 同路径透明预览曾有显示缓存疑点；Claude独立新进程重渲与源PNG SHA一致，新唯一路径可见完整。评审始终用新round路径和实际SHA，不将猜测缓存当确认根因。

最后才能完成goal：七家当前文件的必要组合覆盖和98/90、标准素体子项全部独立过关，工作台及完整中间素体/分件/成装可用。当前远未达到，不降低门槛，不隐藏失败。
