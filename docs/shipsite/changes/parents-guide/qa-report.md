# 家长入门指南页 — 确定性审查报告（QA）

- 变更：新增 /blog/how-to-beat-making-for-parents/（家长零基础节拍入门）+ 首页/姊妹页回链 + /blog/ 收录 + 路由 lastModified
- 审查任务：task_542c7e704a064dfb911b（risk: low）
- 审查基准提交：4f9fa23b142ed84b31da6b0268ef8d99ba43f3a8
- 结论口径：**通过 / 不通过**。只有在本次可读文件里拿到直接证据的项才记「通过」；拿不到证据的一律记「不通过（证据不足）」，并在 §5 给出把它翻成「通过」所需的确切证据与可复现命令。本报告不声称任何构建、部署或线上 200 已经发生。

## 1. 审查范围

本次真正读到的文件就是本报告的全部证据来源。

| 文件 | 在本任务中的作用 |
| --- | --- |
| content/home.json | 首页内容：家长入口段落、CTA 清单、FAQ、schema |
| app/sitemap.ts | 全站唯一 sitemap 生成器；lastModified 的唯一消费点 |
| lib/content.ts | 内容数据面（类型 + 纯函数）；用于判断是否被引入流程/渲染改动 |
| docs/shipsite/changes/parents-guide/discovery.md | 上一轮只读勘察（基准 9296cfd）记录的承载机制与路由清单 |
| next.config.ts | output: "export"、trailingSlash: true、distDir: "dist" |
| package.json / wrangler.toml / tsconfig.json | 构建脚本清单与产物形态（无博客生成脚本） |

**本次不可读，本报告对其不作任何断言**：lib/site-config.json、lib/site-config.ts、content/blog.json、content/how-to-beat-making-for-parents.json、content/how-to-make-a-trap-beat.json、content/refunds.json、components/native/**（含 registry.tsx、HomePage、工具与价格组件）、app/ 下其他路由文件。

## 2. 结论总表

| # | 验收项 | 结论 | 证据 / 说明 |
| --- | --- | --- | --- |
| 1 | /blog/how-to-beat-making-for-parents/ 返回 200，title 与 H1 自然覆盖 how to beat making for parents | **不通过（证据不足）** | 路由契约与页面文案都在不可读文件里；可读证据只有首页按该真实路径指向它（§3.3） |
| 2 | 正文是家长视角的真实分步内容（时间、孩子能亲手做的步骤、免费浏览器鼓机实操、导出），非模板薄页 | **不通过（证据不足）** | 页面文案不可读；§3.2 给出可判定的薄页判据供 head 照判 |
| 3 | 新页链接首页 + 一个真实存在的姊妹指南页 | **不通过（证据不足）** | 新页内容不可读；且 discovery §4 记录基准 9296cfd 时 /blog/* 全部不存在（MF-6） |
| 4 | 首页链接回新页 | **通过** | content/home.json 的 sections[id=for-parents].body 内含 `[how to beat making for parents](/blog/how-to-beat-making-for-parents/)`，锚文本与搜索词完全一致（§3.4）。附风险：该链接是 section body 里的内联 markdown，是否渲染成 `<a>` 本次无法确认（MF-1） |
| 5 | 姊妹页链接回新页 | **不通过（证据不足）** | content/how-to-make-a-trap-beat.json 不可读；MF-6 |
| 6 | /blog/ 列表收录新页 | **不通过（证据不足）** | content/blog.json 不可读；且仓库无内容目录扫描，列表必须手写（§3.5、MF-3） |
| 7 | 新页路由带准确 lastModified（内容实际完成日期，不是构建时间） | **不通过（证据不足）** | 机制通过：app/sitemap.ts 逐字透传 route.lastModified，注释明示 never the build time；具体值在 lib/site-config.json（不可读）（§3.6、MF-4） |
| 8 | 页面无死链，站内链接在仓库内容中可解析 | **不通过（证据不足）** | 首页 7 条站内链接已逐条核对（§3.3，其中 6 条对应 discovery §4 记录的已注册路由）；新页出链不可读，无法核对。另 /refunds/ 有冲突（§6、MF-2） |
| 9 | 未改动价格、支付与工具主流程 | **通过（限于可读范围）** | §3.7：可读三文件里没有价格数值、支付动作/provider 字段或工具引擎改动；最终以 head 的 diff 断言为准（§5 第 5 条） |

计：通过 2 项（其中 1 项附风险）、不通过 7 项（全部为证据不足，无一项是已证缺陷）。

## 3. 逐条审查

### 3.1 路由存在性与 title/H1 关键词

- 可确认的只有 URL 形态：首页写的是 `/blog/how-to-beat-making-for-parents/`，带尾斜杠，与 next.config.ts 的 `trailingSlash: true` 一致，静态产物应对应 `dist/blog/how-to-beat-making-for-parents/index.html`。若路由契约里 canonical 写成不带尾斜杠的形式，就会和首页这条链接形成两种形态（跳转 / canonical 分裂），head 必须核对。
- title/H1 判定标准（避免主观）：
  1. `<title>` 完整含 How to Beat Making for Parents（大小写不敏感），该短语只出现一次，前后带品牌或意图修饰；
  2. `<h1>` 同样含该短语，但不与 `<title>` 逐字重复；
  3. 首段 120 词内自然出现 parents + beat making，而不是关键词只堆在标题里、正文不提。
- 注意 lib/content.ts 的 `sanitizeHeading()`：它会剥掉 Direct answer: 之类前缀，并对 4 词以上的重复词组做去重。H1 写成重复词组会在构建期被改写，看起来像标题丢失。

### 3.2 正文实质（薄页判据）

页面文案不可读，因此无法据此判定。以下是要求 head 逐项对照的判据，任一条缺失即按薄页处理：

1. 写出第一次大概多少分钟的具体数字（不是「很快」「几分钟就好」）；
2. 至少 5 个孩子能独立完成的动作，且落到可照做的粒度（例如 kick 放在第 1/5/9/13 步、snare 放在第 5/13 步、hat 每步、给定 BPM 数值、指定 kit）；
3. 成人与孩子的分工写清楚（家长代做：开页面、调音量、点导出；孩子自做：点格子、按 Play）；
4. 明确结束时的产物：两小节鼓型 + 用 WAV 导出下载；
5. 至少一处「点错了怎么办」的恢复说明（清格子、重载 demo）；
6. 不得出现 MIDI 导出承诺（仓库工具能力只有 WAV，见 §6）。

### 3.3 站内链接逐条解析

首页（content/home.json）里出现的站内链接，逐条对照 discovery.md §4 记录的已注册路由表（/、/pricing/、/contact/、/privacy/、/terms/、/refunds/ 各有 content JSON 与注册组件）：

| 来源 | 链接 | 目标承载 | 仓库内容可解析？ | 备注 |
| --- | --- | --- | --- | --- |
| ctas[0] | `/` | home | 是 | 首页自链 |
| ctas[1] | `/pricing/` | pricing | 是 | 价格页，本次未改 |
| ctas[2] | `/refunds/` | refunds | 是（仓库内） | 与变更说明「线上 404」冲突，见 §6 / MF-2 |
| ctas[3] | `/contact/` | contact | 是 | — |
| ctas[4] | `/privacy/` | privacy | 是 | — |
| ctas[5] | `/terms/` | terms | 是 | — |
| sections[for-parents].body | `/blog/how-to-beat-making-for-parents/` | 新页 | 待定 | 新页路由不在本次可读范围 |
| heroText / sections[how-it-works].body | MDN Web Audio 文档 | 外链 | 不适用 | 外链，非站内死链范畴 |

新页自身的出链（首页 + 姊妹指南）与 /blog/ 列表里的链接：内容文件不可读，本报告无法逐条解析，故该项记不通过（证据不足），复核命令见 §5 第 3 条。

### 3.4 首页入口与姊妹页回链

- 首页入口：**存在**。content/home.json 的 sections 中 id 为 for-parents 的一节，body 是家长视角摘要，里面用 markdown 写了对新页的链接，锚文本就是搜索词原样 how to beat making for parents（精确匹配，关键词覆盖到位，且没有在标题里堆词）。
- 但风险明确：section body 在 PageContent 里是纯字符串（lib/content.ts 的 `PageSection.body: string`），`frozenCopyCitations()` 只把 https 外链抽成引用，**不处理站内 markdown 链接**。「正文里的 `/blog/...` 会不会变成 `<a href>`」完全取决于 PageRenderer（本次不可读）。若渲染器不解析内联 markdown，访客会看到方括号与圆括号原文——既是入口不成立，也是可见排版缺陷。→ MF-1（用结构化 CTA 兜底）。
- 姊妹页回链：content/how-to-make-a-trap-beat.json 不可读；且 discovery §4 明确记录基准 9296cfd 的注册表里没有任何 /blog/* 路由。若本次修订没有同时新建该页（route + content + 注册组件三件套），「真实存在的姊妹指南页」不成立，新页指向它的链接就是死链 → MF-6。

### 3.5 /blog/ 列表收录

- 仓库没有内容目录扫描：app/sitemap.ts 只遍历 `siteConfig.routes`；discovery §1/§3 记录 `loadPageContent()` 从 `content/<key>.json` 本地读取，package.json 的 scripts 里没有任何博客生成脚本。
- 结论：/blog/ 列表不会自动收录新文章，必须手工往 content/blog.json 的列表数据（discovery §5.4 建议的 sections[].items）里加一条，并同步把 /blog/ 自身路由的 lastModified 更新为本次改动日期（列表内容变了，列表页的内容日期就变了）。
- content/blog.json 不可读，无法确认是否已加 → 不通过（证据不足），MF-3。

### 3.6 sitemap 与 lastModified

证据（app/sitemap.ts，可直接引用）：

- URL：`absoluteSiteUrl(route.path === "/" ? "/" : route.path)`，完全跟随路由契约里的 path；
- 日期：`...(route.lastModified ? { lastModified: route.lastModified } : {})` —— 逐字透传；缺失时对象上根本没有该键，sitemap 里就没有 `<lastmod>`，且构建不会报错（静默缺失）；
- 注释原文：`The page's own last content change (written when its words are), never the build time.` —— 与验收要求一致：日期属于文案，不属于构建；
- 新页会以 `changeFrequency: "monthly"`、`priority: 0.7` 收录（首页是 weekly / 1）。

判定标准（head 照判）：routes 中 `/blog/` 与 `/blog/how-to-beat-making-for-parents/` 两条都写了 `lastModified`，格式 YYYY-MM-DD，值等于页面文案实际完成那天，且与各自 content JSON 的 `schema.dateModified` 同一天；不得随手填构建当天。两处不一致时以内容完成日期为准并同步另一处。

具体值在 lib/site-config.json（不可读）→ 不通过（证据不足），MF-4。

### 3.7 价格、支付与工具主流程

本次可读范围内：

- content/home.json：heroText 与 FAQ 仍在讲 Creator plan 在 pricing 页，schema 的 `SoftwareApplication.offers` 仍是 `price: "0"` / USD；没有金额、币种、试用期或结算方式的表述变化；本次新增的只有 for-parents 一节，且该节文案只承诺「同一个免费浏览器工具、用 WAV 一起导出」，没有把家长页变成销售入口。
- app/sitemap.ts：不涉及 pricing / checkout。
- lib/content.ts：`PageCta` 的 `action` / `product` / `provider` 仍是可选类型定义；content/home.json 的 ctas 只用了 `label` / `href` / `primary`，没有注入 `checkout` / `stripe` / `paypal` / `creem` 之类支付动作。
- 局限：components/native/**（HomePage、工具组件、价格组件）与 content/pricing.json 不在可读范围，「工具主流程未改动」只能在 head 用 diff 断言（§5 第 5 条），本报告只给到「可读范围内通过」。

## 4. 必须修复项（MUST FIX）

- **MF-1（首页入口的渲染保证）**：在 content/home.json 的 `ctas` 里补一条结构化 CTA，让入口不依赖 section body 的内联 markdown：

```json
{ "label": "A first beat to make with a child", "href": "/blog/how-to-beat-making-for-parents/", "primary": false }
```

  同时保留 for-parents 段落（它对家长更有说服力），但需确认 PageRenderer 对内联 markdown 的处理：若不渲染，就把该段改成纯文本 + 上面的 CTA，否则访客会看到 `[...](...)` 原文。

- **MF-2（/refunds/ 死链冲突，需决策后落定）**：首页 ctas[2] 仍指向 `/refunds/`，而变更说明本身认定该地址线上 404。二选一：(a) 线上复测确认 /refunds/ 已上线 → 保留并在本报告标注关闭；(b) 仍 404 → 把该 CTA 改为 `{ "label": "Refunds & licensing", "href": "/terms/", "primary": false }`（/terms/ 是已注册路由），或直接删除该条，避免首页把访客送到 404。

- **MF-3（/blog/ 收录）**：向 content/blog.json 的列表数据补入新页条目（标题 + 简述 + `/blog/how-to-beat-making-for-parents/`），并把 /blog/ 路由的 lastModified 改为本次改动日期。仓库不会自动收录。

- **MF-4（lastModified 显式断言）**：`/blog/` 与 `/blog/how-to-beat-making-for-parents/` 两条路由都要写 `lastModified`（内容完成日期），并与 content JSON 的 `schema.dateModified` 同日。因为 sitemap 在缺失时静默省略，CI 不会失败，必须显式检查。

- **MF-5（能力承诺）**：新页与姊妹页正文不得出现「导出 MIDI」。仓库工具能力只有 grid-play / export-wav / save-open（discovery §5.1），MIDI 是需另开工具任务的能力。首页文案只承诺 WAV，符合现状；若正文已写 MIDI，改为「导出 WAV（可选：下载工程文件继续改）」。

- **MF-6（姊妹指南必须真实存在）**：`/blog/how-to-make-a-trap-beat/` 必须在同一套三件套里真实存在（lib/site-config.json 路由 + content/how-to-make-a-trap-beat.json + 注册组件），且该页正文要有回指新页的链接。否则新页的「真实姊妹指南」链接即死链，第 3 项验收不成立。

## 5. 待 head 复核清单（可复现）

1) 路由与 lastModified
```bash
node -e 'const c=require("./lib/site-config.json");for(const r of c.routes)if(/blog/.test(r.path))console.log(r.path,"|index:",r.index,"|canonical:",r.canonical,"|lastModified:",r.lastModified)'
```
2) 内容完成日期与路由日期同日
```bash
node -e 'for(const f of ["how-to-beat-making-for-parents","blog"]){try{const j=require("./content/"+f+".json");console.log(f,"schema.dateModified =",j.schema&&j.schema.dateModified)}catch(e){console.log(f,"MISSING")}}'
```
3) 站内链接逐条解析（页面里出现的站内路径与 routes[].path 求差集，差集必须为空）
```bash
node -e 'const fs=require("fs");const paths=new Set(require("./lib/site-config.json").routes.map(r=>r.path));for(const f of ["how-to-beat-making-for-parents","blog","how-to-make-a-trap-beat"]){let s="";try{s=fs.readFileSync("./content/"+f+".json","utf8")}catch(e){console.log(f,"MISSING");continue}const hits=[...new Set(s.match(/[/][a-z0-9/-]*[/]/g)||[])];for(const h of hits)if(!paths.has(h))console.log("UNRESOLVED",f,h)}'
```
4) 产物与 sitemap 条目
```bash
npm run build
test -f dist/blog/how-to-beat-making-for-parents/index.html && echo "page ok"
grep -o '<loc>[^<]*how-to-beat-making-for-parents[^<]*</loc>' dist/sitemap.xml
grep -A3 'how-to-beat-making-for-parents' dist/sitemap.xml | grep '<lastmod>'
```
5) 价格 / 支付 / 工具主流程确实未被触碰
```bash
git diff --name-only 4f9fa23b142ed84b31da6b0268ef8d99ba43f3a8..HEAD | sort
git diff --name-only 4f9fa23b142ed84b31da6b0268ef8d99ba43f3a8..HEAD | grep -Ei 'pricing|checkout|stripe|paypal|creem|tool|sequencer|drum|grid' || echo "no pricing/payment/tool files touched"
```
6) 关键词落地（title 与 H1 各一次，且不互相照抄）
```bash
grep -o '<title>[^<]*</title>' dist/blog/how-to-beat-making-for-parents/index.html
grep -o '<h1[^>]*>[^<]*</h1>' dist/blog/how-to-beat-making-for-parents/index.html
```

## 6. 记录在案的冲突与风险（均有出处，非猜测）

1. **/refunds/ 到底存不存在**：变更说明称线上 404；discovery §4 称本仓库 `/refunds/` 是已注册路由且有 content/refunds.json。两者不可能同时成立，说明线上部署与审查快照不同源。在复测落定前，「站内无死链」只能约束到「能在仓库内容里解析」这一层，不能代表线上 200。→ MF-2。
2. **MIDI**：变更摘要写「导出 MIDI/WAV」，而 discovery §5.1 记录 toolSpecs 只有 WAV 与保存工程。首页段落只承诺 WAV（本报告已核对，通过）。若新页或姊妹页写了 MIDI，属能力虚报。→ MF-5。
3. **姊妹指南**：变更指定 `/blog/how-to-make-a-trap-beat/` 为真实存在的页面，但 discovery 记录基准 9296cfd 的注册表里没有任何 /blog/*。若本次未新建该页，「真实姊妹页互链」不成立。→ MF-6。
4. **首页入口的渲染路径**：入口目前写在 section body 的内联 markdown 里，渲染器是否转成锚点本次不可确认；`frozenCopyCitations()` 只处理外链，不会替它兜底。→ MF-1。

## 7. 总评

- 已证缺陷：0 项。可读范围内没有发现硬错误：content/home.json 为合法 JSON，for-parents 区块 id 唯一，锚文本与搜索词精确一致，新页 URL 尾斜杠与 trailingSlash 配置一致，首页 CTA 无支付动作。
- 不通过 7 条，全部原因是页面文案、路由契约、/blog/ 列表、姊妹页内容不在本次可读范围——属证据不足而非已证缺陷；§5 的 6 条命令可在 head 一次性判定。
- 合并前需处理的高概率缺陷 3 项：section body 内联 markdown 是否渲染成锚点（MF-1）、/blog/ 列表必须手工收录（MF-3）、姊妹页是否真实存在（MF-6）；外加 1 个必须决策的冲突（MF-2 /refunds/）。
