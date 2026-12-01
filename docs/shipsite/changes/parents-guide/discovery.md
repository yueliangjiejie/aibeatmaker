# 家长入门指南页 — 承载位置勘察（只读）

- 基准提交：9296cfdcfb86cfcbf4e007e130c836d11cae7cc2
- 任务：task_102b7f41164b4931891f（只读分析；除本文档外未修改任何文件）
- 原则：本文每条结论都指向本次实际读取到的仓库文件；读不到的东西一律标注“不可核实”，不做推断。

## 0. 本次读取的文件
lib/site-config.json, lib/site-config.ts, lib/content.ts, lib/content-loader.ts, components/PageRenderer.tsx,
components/native/registry.tsx, app/page.tsx, app/sitemap.ts, app/not-found.tsx,
content/home.json, content/refunds.json, lib/entity-marks.json, next.config.ts, package.json, wrangler.toml, tsconfig.json

## 1. /blog/ 与单篇指南由哪一层承载

结论 A：在本仓库里，一个可访问页面是“路由契约 + 内容 JSON + 已注册原生组件”三件套，缺一不可。

- 路由清单的唯一来源是 lib/site-config.json 的 `routes`。当前共 6 条：`/`、`/pricing/`、`/contact/`、`/privacy/`、`/terms/`、`/refunds/`；没有任何以 `/blog` 开头的 path。
- 内容来源是 lib/content-loader.ts 的 `loadPageContent(key, route)`：它用 `path.join(process.cwd(), "content", candidate + ".json")` 从磁盘读取，candidates 依次是 `route.contentKey` 与 `normalizeRoutePath(route.path).slice(1)`。所以 contentKey 是扁平 slug（如 `home` → content/home.json，`refunds` → content/refunds.json），内容文件直接放在 content/ 下；代码里没有任何远程 fetch、CMS、外部内容源。
- 渲染入口是 components/PageRenderer.tsx：页面末尾取 `nativeRoutes[normalizeRoutePath(route.path)] ?? nativeRoutes[route.path]`，并在 `route.coverageMode !== "redirect"` 且无该组件时 `throw new Error("native_route_missing:" + route.path)`。components/native/registry.tsx 只注册了 `/`、`/contact/`、`/pricing/`、`/privacy/`、`/refunds/`、`/terms/` 六个路径。
- 仓库没有博客生成脚本：package.json 的 scripts 只有 next dev/build、copy-pdf-assets、prepare-media-assets、optimize-images、emit-static-assets、flatten-rsc-payloads、generate-csp-manifest；prebuild 只处理资源与静态表，不产出任何页面。

因此：/blog/ 与 /blog/how-to-make-a-trap-beat/ 在本快照中没有任何承载（无路由契约、无被引用的内容文件、无注册组件）。只新建 content/*.json 而不加路由与组件，构建期会以 `native_route_missing` 失败。

说明：任务计划提到的 app/[...path] catch-all 文件不在本次可读范围内，本文不对其内容作任何断言；可验证且具决定性的拦截点是上面 PageRenderer 的注册检查。

结论 B：本快照不能证明存在独立博客生成脚本或外部内容源（证据见上：lib/content-loader.ts 的本地 fs 读取、lib/site-config.json 的路由枚举、package.json 的脚本清单）。如果线上 /blog/ 确实存在，它的数据来自与本次基准提交不同的构建或内容，必须在完整仓库/线上核对后再落位实现。

## 2. lastModified 的现有来源与实际可写入方式

两条互不相通的链路：

1) sitemap 用：
   - 类型：lib/site-config.ts 的 `Route.lastModified?: string`，注释即“The page's last content change (YYYY-MM-DD), the sitemap's lastmod”；`LocaleRoute.lastModified` 同理。
   - 消费点：app/sitemap.ts 里 `...(route.lastModified ? { lastModified: route.lastModified } : {})`。
   - 现有数据：lib/site-config.json 中 6 条 route 都写了 `"lastModified": "2026-11-28"`。
2) 页面 JSON-LD 用：
   - content JSON 的 `schema.dateModified`（见 content/refunds.json 的 `"dateModified": "2026-11-28"`）。
   - 由 components/PageRenderer.tsx 的 `latestCheckedAt()` 扫描 content.schema 的 dateModified/datePublished 得到，只喂给 JSON-LD 的 datePublished/dateModified，不进入 sitemap。

可写入方式：新页在 lib/site-config.json 的路由对象上写 `lastModified`（内容实际完成日期，不是构建时间），并在它自己的 content JSON 的 `schema.dateModified` 写同一天；两处一致。

## 3. sitemap 如何收录博客路由

- app/sitemap.ts 是唯一 sitemap 生成器，`export const dynamic = "force-static"`，构建期静态输出。
- 它只遍历 `siteConfig.routes`（过滤 `index !== false`）与 `siteConfig.locales`；不扫描文件系统、不读 content/ 目录、不读 rss/feed。
- URL 由 lib/site-config.ts 的 `absoluteSiteUrl()` 生成（NEXT_PUBLIC_SITE_URL 或 `https://` + siteConfig.domain）。

所以新页进入 sitemap 的唯一办法：作为一条 route 写进 lib/site-config.json，`index: true`，并带 `lastModified`。/blog/ 列表页同理。

## 4. 站内真实存在的 URL 清单（经 lib/site-config.json 与 components/native/registry.tsx 核实）

| path | contentKey | 注册组件 |
| --- | --- | --- |
| / | home | HomePage |
| /pricing/ | pricing | PricingPage |
| /contact/ | contact | ContactPage |
| /privacy/ | privacy | PrivacyPage |
| /terms/ | terms | TermsPage |
| /refunds/ | refunds | RefundsPage |

- 本快照中不存在任何 /blog/* 路由，因此无法“经仓库内容核实”任何博客姊妹指南 URL，包括 /blog/how-to-make-a-trap-beat/。这一点是本任务验收项（列出一个可核实的姊妹指南 URL）在本快照下无法满足的直接原因。
- /refunds 明确排除作为姊妹指南链接目标：变更说明给出的理由是线上 404，且它是法律页而不是指南。但必须记录事实冲突——本快照里 /refunds/ 是一条已注册、带 content/refunds.json 的真实路由，说明线上部署与本次基准提交不同源；实施前需以线上再核对一次。
- 结论：新页的“真实姊妹指南”目标在仓库里没有现成对象。落地时二选一：
  (a) 推荐：在同一套三件套里同时创建 /blog/how-to-make-a-trap-beat/（route + content + 组件 + 注册），新页与它互链——页面落地后站内确实存在该 URL；
  (b) 若不新增第二篇指南，新页只链回首页与已验证的 /pricing/，并在变更说明中撤回“姊妹指南互链”这条验收项，因为本仓库没有任何可核实的指南页。

## 5. 新指南页的确切文件路径与内容 schema

5.1 内容文件：`content/how-to-beat-making-for-parents.json`
（扁平 slug 与现有 content/home.json、content/refunds.json 一致；若走 loadPageContent 的第二候选则会落在 content/blog/how-to-beat-making-for-parents.json，两种都符合 lib/content-loader.ts，但扁平文件与现有约定一致，建议用扁平。）

字段对齐 lib/content.ts 的 `PageContent`：
- `title`（string）：SERP 标题，PageRenderer 用它作 `<title>`，与 h1 不同。
- `description`（string）：PageRenderer 取 `slice(0, 300)`。
- `h1`（string）：自然覆盖 how to beat making for parents；注意 sanitizeHeading 会剥掉特定前缀并去重复词组。
- `heroText`（string）：家长视角导语；sanitizeProse 会按句过滤含 validation/checkout disabled 等词句。
- `ctas`（PageCta[]，`{label, href, primary?}`）：至少一条指回 `/`，一条指向真正的姊妹指南。
- `sections`（PageSection[]，`{id, title, body, steps?, items?}`），建议四节：
  - `what-you-need`：需要多少时间、只要浏览器和耳机（家长先读的部分）。
  - `first-two-bars`：孩子能亲手做的步骤，用 `steps[]`（打开首页 → 选 kit → kick 放 1/5/9/13 → 加 snare 与 hat → Play → 导出），每步一句可直接照做的话。
  - `export-and-keep`：导出与保存，依据 lib/site-config.json 的 `toolSpecs` 里 `export-wav`（WAV 下载）与 `save-open`（浏览器内保存/JSON 工程文件）。
  - `next-steps`：回链首页与姊妹指南。
- `faq`（`{question, answer}[]`，可选）：PageRenderer 会据此同步 FAQPage JSON-LD。
- `schema`：写 `@context`、`@type`（Article 或 WebPage）、`name`、`dateModified`。不要写 HowTo（PageRenderer 会把 HowTo 改写成 Article 并删除 step/totalTime 等 HowTo-only 字段）。
- 内容红线：当前 toolSpecs 只有 grid-play / export-wav / save-open，没有任何 MIDI 导出能力；变更说明里的“导出 MIDI/WAV”在仓库现状下只能承诺 WAV，MIDI 需要另开工具任务。

5.2 路由契约：lib/site-config.json 的 `routes` 追加一条
`{ "path": "/blog/how-to-beat-making-for-parents/", "contentKey": "how-to-beat-making-for-parents", "title": "...", "description": "...", "index": true, "canonical": "/blog/how-to-beat-making-for-parents/", "navLabel": "For parents", "routeArchetype": "article_guide", "coverageMode": "direct_screen", "lastModified": "YYYY-MM-DD" }`
canonical 必须与 path 完全一致（PageRenderer 用 route.canonical 生成 rel=canonical），尾斜杠与 next.config.ts 的 `trailingSlash: true` 一致。

5.3 组件：新建 `components/native/ParentsGuidePage.tsx`，props 类型取 components/native/registry.tsx 导出的 `NativeRouteProps`（route, content, config），并在 registry 里加一行
`"/blog/how-to-beat-making-for-parents/": ParentsGuidePage,`

5.4 /blog/ 列表页同样是三件套：
- 路由：`{ "path": "/blog/", "contentKey": "blog", "routeArchetype": "article_guide", "index": true, "canonical": "/blog/", "lastModified": "YYYY-MM-DD" , ... }`
- 内容：`content/blog.json`（列表项写在 sections[].items 里）
- 组件：`components/native/BlogIndexPage.tsx` + registry 注册 `/blog/`。
仓库没有任何内容目录扫描（见 §1、§3），所以列表不会自动收录新文章：新页上线时必须同步改 content/blog.json，否则 /blog/ 上不会出现它。

5.5 进入构建产物与 sitemap 的路径：
- next.config.ts：`output: "export"`、`trailingSlash: true`、`distDir: "dist"`。
- lib/site-config.json 的 route + 已注册组件 → 路由页面渲染 → 静态导出为 dist/blog/how-to-beat-making-for-parents/index.html（列表页 dist/blog/index.html）。
- 同一次构建里 app/sitemap.ts 遍历 routes 生成 dist/sitemap.xml 的对应条目。
- 缺任一环的后果：无路由 = 不导出、不进 sitemap；无注册组件 = 构建抛 native_route_missing。

## 6. 最小可行落地方案
1) lib/site-config.json：新增 `/blog/` 与 `/blog/how-to-beat-making-for-parents/`（如需姊妹互链，再新增 `/blog/how-to-make-a-trap-beat/`），三条都带 `index: true` 与真实内容完成日期 `lastModified`。
2) content/blog.json、content/how-to-beat-making-for-parents.json（以及可选的 content/how-to-make-a-trap-beat.json），schema.dateModified 与 route.lastModified 同日。
3) components/native/BlogIndexPage.tsx、components/native/ParentsGuidePage.tsx（可选 TrapBeatGuidePage.tsx）+ registry 注册。
4) 首页回链：只改 content/home.json 的 ctas/sections，不碰 components/native/HomePage.tsx 的工具主流程，不动 lib/site-config.json 的 pricing 路由、toolSpecs、publicSalesAllowed。
5) 姊妹页回链：写在该页 content JSON 的 ctas/sections 内。

## 7. 需人工确认的缺口（本快照无法核实）
- /blog/how-to-make-a-trap-beat/ 是否线上存在：lib/site-config.json 无该 route，本快照无法核实；若要在本仓库落地互链，需按 §5 一并创建该页。
- /refunds 线上 404 与本快照中已构建的 /refunds/ 冲突，需要以线上复测确认。
- 变更说明中的“MIDI 导出”超出当前 toolSpecs 能力。
- app 层的 catch-all 路由文件不在可读范围，其具体实现未作断言。
