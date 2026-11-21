# SEO 页面清单（鼓/节奏长尾 → beat maker 核心词）

状态：规划 · 2026-11-20
目标：用"鼓/节奏"长尾信息型内容建立 topical authority，再把权重导向 "beat maker" 核心词。所有执行遵循铁律：**一词一页，绝不自我竞争**。

## 一、现状盘点（已有 24 页）

| 已有页面 | 覆盖词 |
|---|---|
| `/` | free beat maker / online beat maker / make beats online |
| `/trap-beat-maker/` `/lofi-beat-maker/` `/hip-hop-beat-maker/` `/house-beat-maker/` `/afrobeat-beat-maker/` `/drill-beat-maker/` `/reggaeton-beat-maker/` | {style} beat maker |
| `/808-beat-maker/` + `/blog/808-patterns-for-beginners/` | 808 beat maker / 808 patterns |
| `/online-drum-machine/` + `/keyboard-drum-machine/` | online drum machine / keyboard drum |
| `/beat-generator/` | beat generator |
| `/blog/what-bpm-should-your-beat-be/` | what bpm should your beat be |
| `/blog/how-to-make-beats-online/` | how to make beats online / beat maker for beginners（部分） |
| `/blog/how-to-make-lofi-drums/` | lofi drum pattern |
| `/blog/how-to-make-a-trap-beat/` `/blog/best-free-online-beat-makers/` `/blog/ai-beat-makers-what-they-can-do/` | trap 教程 / 工具对比 / AI 类目 |

结论：成品层（beat maker 系）基本占完，**没有"半成品 free / online"和"鼓、节奏长尾"的内容空白区**——下一阶段就填这两个空白。

## 二、原料层新增页（鼓/节奏长尾，全部为博客）

| # | 优先级 | 目标词 | 建议 slug | 站内落点（互链） | 备注 |
|---|---|---|---|---|---|
| 1 | P0 | how to make hi-hat rolls | `/blog/hi-hat-rolls-tutorial/` | `/trap-beat-maker/`、首页模板 *Hat Roll Study*、`/keyboard-drum-machine/`（closed/open-hat 轨） | 词族大、和工具强绑定，第一优先 |
| 2 | P0 | what is swing in music | `/blog/what-is-swing-in-music/` | 首页 Swing 滑块、/blog/how-to-make-beats-online/ | 工具自带 swing 功能，文章即演示 |
| 3 | P0 | what is half time in drums | `/blog/half-time-drums-explained/` | `/trap-beat-maker/`、`/drill-beat-maker/`、模板 *Half-Time 808* | half-time 是 trap/drill 的分析入口词 |
| 4 | P0 | dembow rhythm / reggaeton beat pattern | `/blog/dembow-rhythm-explained/` | `/reggaeton-beat-maker/`、模板 reggaeton | 教程落成词用 "dembow rhythm explained"，比 "reggaeton beat pattern" 竞争小 |
| 5 | P0 | how to make a beat bounce | `/blog/make-a-beat-bounce/` | `/`、/trap-beat-maker/ | 通用高点击口语词 |
| 6 | P1 | boom bap drum pattern | `/blog/boom-bap-drum-pattern/` | `/hip-hop-beat-maker/`、模板 *Dusty Backbeat* | |
| 7 | P1 | afrobeat percussion pattern | `/blog/afrobeat-percussion-patterns/` | `/afrobeat-beat-maker/`、模板 *Cross Rhythm*/*Open Pocket* | |
| 8 | P1 | four on the floor beat | `/blog/four-on-the-floor-beat/` | `/house-beat-maker/`、模板 *Four on the Floor* | 概念词，新手搜索量大 |
| 9 | P1 | how to slide an 808 | `/blog/808-slide-tutorial/` | `/808-beat-maker/`、/blog/808-patterns-for-beginners/ | 和 808 页互喂 |
| 10 | P1 | snare roll tutorial | `/blog/snare-rolls-tutorial/` | `/trap-beat-maker/`、`/drill-beat-maker/`、模板 *Hat Roll Study* | 与 #1 分开处理，不合并成一篇 |
| 11 | P2 | what is a type beat | `/blog/what-is-a-type-beat/` | `/trap-beat-maker/`、`/hip-hop-beat-maker/` | 邻近商业意图，站还没到接得住的量级时先放着 |

新页入 sitemap.xml 的规则：加页必须同步加 `<url><loc>` + `<lastmod>`；`validate-seo.mjs` 会强制 sitemap 与页面清单精确一致，漏加当场报错。

## 三、优化现有页（不新建页，避免一词多页）

| 页面 | 动作 |
|---|---|
| `/online-drum-machine/` | title/description 补 "free drum machine online"，不另开新页 |
| `/reggaeton-beat-maker/` | 正文 + FAQ 段补 dembow 词族内容，承接 #4 的反链 |
| `/drill-beat-maker/` | 已覆盖 drill drum pattern，#3 half-time 文章反链给它 |
| `/keyboard-drum-machine/` | 向 "play drums online free" 类词微调描述 |
| 5 个 genre 指南页 | 各加 1-2 条相关长尾 FAQ（含结构化 FAQPage，和现有页一致） |

## 四、执行规则

1. **一词一页**：上面 11 个词若已有其他页面在排名，立即停，不要再加同词页面。
2. **每篇新博客 ≥2 条回指工具页链接**（CTA 用现有 `generate-button content-cta` 样式，落 `/xxx-beat-maker/` 或首页 `#studio`）。
3. **每篇含 2-3 条 FAQ**（照现有 blog 模板生成，自带 FAQPage JSON-LD，schema 不违规）。
4. **发布状态（2026-11-20）**：P0、P1 共 10 篇已一次性发布（原计划分批执行，实际按"原料层一次铺满"落地）。`updatedIso` 与 sitemap `<lastmod>` 统一为发布日，避免未来日期出现在结构化数据里。当前阶段转入监测：收录后对 P0/P1 各查询簇看排名/展示走势，4 周内有稳定信号再动 5. 的成品层；期间不再加原料层新页。
5. **做透的判断**：Search Console 里原料簇各 query 展示量稳定（收录后观察约 4 周）、核心 beat maker 词 impressions 环比开始上涨 → 开成品层新页（free drum machine online 类、type beat），不再加原料层。
6. **数据口径**：按 query 而不是按页面看，点击率 <1% 的词先修页面，不加新页。
