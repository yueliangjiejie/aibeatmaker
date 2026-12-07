# GEO / SEO 基线审计 — 2026-12-07

Author: ShipSite line (ZCode session). Read-only research; no source, build,
deploy, price or payment changes. Untracked until the owner commits it.
Data sources: owner-provided GSC + Bing Webmaster Tools screenshots
(2026-12-06/07), plus ShipSite's independent search-landscape checks
(same week). This file is the **baseline** for future comparison; next
scheduled re-measure: **2027-01-07** (or 2 weeks after the pending
guide-differentiation deploy, whichever is later).

## 一、基线数字（owner 报告口径）

- Google Search Console（3 个月）：点击 50，展示 2,332，CTR 2.1%，平均排名 24.2。
  展示曲线自 11/23 起明显上升（0 → 约 300/日）。
- Google 生成式 AI 报告（Beta，3 个月）：点击 2，展示 241，CTR 0.8%。
  被 AI 展示的页面：`/blog/four-on-the-floor-beat/`（1/12）、`/`（1/2）。
- Bing AI Performance（Copilot grounding，3 个月）：**Total Citations 0，
  Cited Pages 0**。
- Bing Sitemaps：1 个 sitemap，0 错误，42 URL 已发现，最近抓取 2026-12-07，
  Status Success。→ **Bing 索引通道是通的**；IndexNow API 403 只影响
  推送通知通道（key 关联问题，可在 WMT 侧栏 IndexNow 页核查），优先级低。
- GSC 热门查询（点击/展示）：

| query | click | impr | 备注 |
| --- | --- | --- | --- |
| how to 808 slide | 20 | 38 | CTR≈53%，大概率前 3 位；最强长尾 |
| drum machine online | 3 | 8 | 头部词 |
| online drum machine free | 2 | 2 | 头部词 |
| making beats online | 1 | 4 | |
| online drum sequencer | 1 | 2 | |
| how to beat making for parents | 0 | 81 | 家庭集群，零点击 |
| beat making tips for families | 0 | 62 | 同上 |
| beat making tips for parents | 0 | 54 | 同上 |
| how to beat making for families | 0 | 46 | 同上 |
| how to beat making for elementary students | 0 | 46 | 教育集群，零点击 |

- bet_2 度量窗口不变：至 2027-02-28，阈值月访 ≥1000、免费→付费转化 ≥1.5%。

## 二、测量方法

- Google AI Overviews：GSC「生成式 AI」报告（权威，免维护）。
- Microsoft Copilot：Bing WMT「AI Performance」报告（权威）。
- Perplexity / ChatGPT / Gemini（网页版）：本会话无法自动化测量；建议
  每月一次人工抽查固定 5 个 prompt（见附录 B），记录是否引用及引用页。
- 传统 SERP：GSC 报告 + ShipSite 独立检索（工具索引与真实 SERP 有偏差，
  只用于景观判断，不作为排名依据）。

## 三、景观检索发现（2026-12-07，独立检索）

**A. 808 slide 长尾（我们唯一赢的集群）**
文字搜索我们拿到点击；但 AI 摘要引用的是 DAW 专属来源：
[Songen drill 808 slides](https://songen.app/blog/drill-808-slides)、
[Reddit r/Logic_Studio](https://www.reddit.com/r/Logic_Studio/comments/s91rcn/how_do_i_make_808_slides)、
[GratuiTous FL Studio](https://itsgratuitous.com/how-to-slide-808s-in-fl-studio/)、
[Soundtrap glide](https://support.soundtrap.com/hc/en-us/articles/8136899014546-How-to-use-808-with-glide)。
我们的页面以自家浏览器工具为载体讲概念，缺一段 DAW 无关的
"什么是 808 slide / glide / portamento" 通用解释块，因此不可被抽取引用。

**B. 家庭/家长集群（展示最大、点击为零）**
被引用来源：
[Reddit r/mpcusers fatherhood](https://www.reddit.com/r/mpcusers/comments/1nyzmw7/fatherhood_and_beatmaking)、
[Splice balance music with family life](https://splice.com/blog/balance-music-with-family-life)、
[PBS Parents](https://www.pbs.org/parents/thrive/add-music-into-your-daily-routines)、
[Common Sense Media](https://www.commonsensemedia.org/app-reviews/beat-maker-go-make-music-beats-with-drum-pad)、
[Dreams Music Academy](https://dreamsmusicacademy.com/a-parents-guide-to-music-production-lessons-for-teens)。
在 "beat making tips for families" 下一家引擎的景观里，我们的
`/blog/beat-making-for-parents/` 已排第 1，但 GSC 平均排名 24.2 → 真实
Google 位置约第 3 页，展示有了、点击为零。查询措辞呈口语问句形
（"how to beat making for…"），我们的 FAQ 已有问答形态，可对齐。

**C. 教育集群（elementary students）**
该集群的真实意图是「音乐课教稳定拍」而非「家长做 beat」，被引用者全部是
音教资源：
[Soundtrap for Education](https://edu.soundtrap.com/how-to-teach-students-drum-patterns-through-soundtrap-for-education)、
[beccasmusicrooom](https://beccasmusicroom.com/teach-rhythm)、
[adifferentmusician](https://www.adifferentmusician.com/post/steady-beat-practice-in-elementary-school-creating-daily-routines)、
[musicfromb2z](https://www.musicfromb2z.com/blogs/meter-tempo-form/teaching-strong-and-weak-beats-in-elementary-music)。
我们**没有教师页**（仅 parents 帖 FAQ 里一句 classroom-safe）。这是真实
存在展示量（46）的空白意图。

**D. kids / no-sign-up 工具词（产品核心意图）**
AI 摘要引用的品牌工具与清单文：[Chrome Music Lab](https://musiclab.chromeexperiments.com)、
[Incredibox](https://www.incredibox.com)、[Mixbeatly](https://mixbeatly.com/make-music)、
[MakeBeat.ai](https://www.makebeat.ai)，及清单型内容（tely.ai 10-app、
"Toolbox 100+"）。我们不在任何被引用清单里——缺第三方提及/外链。

**E. 核心意图词 "make a beat online free no sign-up"**
被引用：[Make-a-Beat.com](https://make-a-beat.com)、[BeepBox](https://www.beepbox.co)、
Chrome Music Lab、[ButtonBass](https://www.buttonbass.com/BeatMaker.html)、
[DinoLoop](https://dinoloop.com/beat-maker)（加需账号的 Splice/BandLab/
Soundation/Soundtrap/Berklee）。全部是有年头、有外链的工具。同样指向
权威度缺口。

**F. 头部工具词 "drum machine online"**
引用集合为 8 个成熟工具页（VirtualDrumming、drumbit、Musicca、Onemotion、
SoundtrackLoops、Chord.rocks、JamAndPlay、Drum Loop Studio）。我们的
`/online-drum-machine/` 未进入引用集。

**G. 定义类查询（four on the floor）**
[Wikipedia](https://en.wikipedia.org/wiki/Four_on_the_floor_(music))、
[Drumeo](https://www.drumeo.com/beat/how-to-play-4-on-the-floor/)、
[MasterClass](https://www.masterclass.com/articles/four-on-the-floor-rhythm-explained)
垄断定义类答案。我们拿到的 241 次 AI 展示应是长尾变体——说明长尾打法
在 AI 展示层同样成立。

## 四、诊断（三个根因）

1. **权威度/第三方提及缺失**（最大根因）：被引用的工具词页面全部是有
   外链、有年头、进过清单文的老工具。我们上线约一个月，无清单收录、
   无教育域提及。这解释 Copilot 0 引用与核心意图词缺席——**页内优化
   无法单独解决**。
2. **页面形态：自指教程 ≠ 可抽取答案**：被引用的家庭帖回答问题本身
   （工具无关的建议清单），我们的帖子的可用性绑定在自家 UI 措辞上
   （"Number keys 1 to 8"、"Save a copy"）。AI 摘要无法原样抽取。
3. **教育意图空白**：elementary/teacher 意图有真实展示量，我们无落地页。

## 五、建议（按执行方拆分）

**Owner（不碰源码）：**
1. 推送并部署待发提交 `13df187`（指南区分，已过全部门禁）——SEO 收益
   在上线后才开始。
2. Bing WMT → IndexNow 页核查 key 状态（低优先；sitemap 已 Success）。
3. 清单/教育域外联：让 ShipSite 起草 pitch（目标：收录我们的 honest
   roundup 与 family guide 的教育类清单、教师资源页）。
4. 每月截图 GSC「生成式 AI」与 Bing「AI Performance」进 coordination
   记录，形成引用时间序列。

**ShipSite 内容线（需 owner/writer 指派后执行，沿用 blog-pages.mjs
既有 scope 模式）：**
1. 家庭三帖（parents/dads/grandparents）每帖顶部加 1 段工具无关的直接
   回答（"和孩子一起做 beat 的三步：…；用本站工具这样落地：…"），
   保持事实不越界（方法注释口径不变）。
2. 808 slide 帖加 DAW-neutral 概念块（glide/portamento 通用原理 + 一句
   "在任意 DAW 用滑音/重叠音符实现"，MIDI 导出衔接既有内容）。
3. 提案：教师课堂页（一节课教案：投影一台 → 稳定拍 → 两小节鼓模式 →
   导出；对齐 Soundtrap Edu 的内容形态但保持我们差异化：免账号、本地
   合成、无广告）。这是新增页面，需 owner 拍板。
4. `best-free-online-beat-makers` 页更新为真实对比：诚实收录本审计
   发现的竞品（Chrome Music Lab、Incredibox、BeepBox 等）并给选型表——
   对 AI 引擎而言，有用的对比页比自夸页更可引用。

**Writer 线：** 本审计无需代码改动。仅提示：指南区分部署后 SERP 层面
两篇入门帖定位才生效。

## 六、复测节点

- 部署后 2 周或 2027-01-07（取后者）：重跑本审计第三节检索 + 截图
  对比第一节表格。
- bet_2 决策窗口 2027-02-28（冻结/重估付费扩张的既定规则不变）。

## 附录 A：本次检索清单

how to 808 slide tutorial / how to beat making for parents / beat making
tips for families / how to beat making for elementary students classroom /
free online beat maker for kids no sign up / drum machine online free
sequencer / how to make a beat online for free without signing up /
four on the floor drum pattern beats per bar（8 条，2026-12-07）。

## 附录 B：建议的月度人工 GEO 抽查 prompt 集

1. "how do I make a beat online for free without signing up?"
2. "best free beat maker for kids in school"
3. "how to make beats with your family / kids"
4. "how do 808 slides work"
5. "four on the floor drum pattern explained"
记录：是否引用 aibeatmaker.org、引用哪个页面、引用竞品是谁。
