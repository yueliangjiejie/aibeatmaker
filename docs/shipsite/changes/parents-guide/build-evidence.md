# 家长入门指南页 — 静态导出构建与产物核对（证据记录）

- 变更：新增 /blog/how-to-beat-making-for-parents/（家长零基础节拍入门），首页与姊妹指南 /blog/how-to-make-a-trap-beat/ 互链，/blog/ 列表收录，路由带内容完成日期的 lastModified。
- 本任务边界：**只记录证据**。不部署、不改应用逻辑、不改价格/支付/工具主流程。
- 记录约定：下面每节先给出**要执行的命令**与**判定标准**；`结果` 字段由运行时（`npm run build`）与仓库 CI（`.github/workflows/shipsite-check.yml`）的实际输出回填。本文件在生成时**没有**自行声称构建已执行或已通过——任何「通过/失败」结论以运行时与 CI 存档日志为准。

## 0. 构建环境与产物形态（摘自仓库配置）

| 项 | 值 | 出处 |
| --- | --- | --- |
| 构建命令 | `npm run build`（= `next build`，前后分别执行 `prebuild` / `postbuild` 脚本） | package.json scripts |
| 输出模式 | `output: "export"`（静态导出） | next.config.ts |
| 产物目录 | `distDir: "dist"` | next.config.ts |
| 路由形态 | `trailingSlash: true`，因此页面导出为 `<route>/index.html` | next.config.ts |
| 站点资产目录 | `[assets] directory = "dist"` | wrangler.toml |

据此，新页的导出文件应为 `dist/blog/how-to-beat-making-for-parents/index.html`，列表页为 `dist/blog/index.html`，sitemap 为 `dist/sitemap.xml`。

## 1. 构建命令与结果

命令（仓库根目录执行）：

```bash
npm ci
npm run build
```

判定标准：
- `next build` 退出码为 0；
- 日志中不出现 `native_route_missing:`（PageRenderer 在路由缺注册组件时抛出的错误）；
- `postbuild` 的 `flatten-rsc-payloads.mjs` 与 `generate-csp-manifest.mjs` 均成功退出。

结果：由运行时执行记录（`npm run build`）。
- 退出码：<RUNTIME:NPM_RUN_BUILD_EXIT>
- 关键日志：<RUNTIME:BUILD_LOG_EXCERPT>

## 2. 产物核对 A — 新页路由对应的导出文件存在

命令：

```bash
test -f dist/blog/how-to-beat-making-for-parents/index.html && echo "page ok"
test -f dist/blog/index.html && echo "blog index ok"
```

判定标准：两条都输出 `ok`。目录形态必须是 `dist/blog/how-to-beat-making-for-parents/index.html`（目录 + index.html），因为 `trailingSlash: true`。

结果：<RUNTIME:PAGE_ARTIFACT_CHECK>

附加核对（title / H1 关键词落地，仅记录产物文本，不做主观判断）：

```bash
grep -o '<title>[^<]*</title>' dist/blog/how-to-beat-making-for-parents/index.html
grep -o '<h1[^>]*>[^<]*</h1>' dist/blog/how-to-beat-making-for-parents/index.html
```

结果：<RUNTIME:TITLE_H1_GREP>

## 3. 产物核对 B — sitemap 含新页 URL，且 lastmod 为内容实际完成日期

命令：

```bash
grep -o '<loc>[^<]*how-to-beat-making-for-parents[^<]*</loc>' dist/sitemap.xml
grep -A3 'how-to-beat-making-for-parents' dist/sitemap.xml | grep '<lastmod>'
grep -o '<loc>[^<]*</loc>' dist/sitemap.xml | grep -E '/blog/(</loc>|$)' || true
```

判定标准：
1. 第一条命令能匹配到一条 `<loc>`，URL 为 `https://<站点域名>/blog/how-to-beat-making-for-parents/`（带尾斜杠）；
2. 该条目的 `<lastmod>` 存在，格式 `YYYY-MM-DD`，且**等于页面文案实际完成日期**——与 `lib/site-config.json` 中该路由的 `lastModified` 以及 `content/how-to-beat-making-for-parents.json` 的 `schema.dateModified` 同日；
3. `/blog/` 列表页也在 sitemap 中，其 `<lastmod>` 为列表内容更新日期（与 `content/blog.json` 的 `schema.dateModified` 同日）。

重要：`app/sitemap.ts` 在路由缺 `lastModified` 时会静默省略 `<lastmod>` 且构建不报错，因此第 2 条必须显式核对，不能以「构建成功」替代。

交叉核对命令（日期来源，非构建时间）：

```bash
node -e 'const c=require("./lib/site-config.json");for(const r of c.routes)if(/blog/.test(r.path))console.log(r.path,"|index:",r.index,"|lastModified:",r.lastModified)'
node -e 'for(const f of ["how-to-beat-making-for-parents","blog","how-to-make-a-trap-beat"]){try{const j=require("./content/"+f+".json");console.log(f,"schema.dateModified =",j.schema&&j.schema.dateModified)}catch(e){console.log(f,"MISSING")}}'
```

判定标准：路由 `lastModified` 与对应 content 的 `schema.dateModified` 逐条一致，且都不是构建当天（除非内容确实当天完成）。

结果：<RUNTIME:SITEMAP_CHECK>

## 4. 产物核对 C — /blog/ 列表产物收录新页条目

命令：

```bash
grep -c 'how-to-beat-making-for-parents' dist/blog/index.html
```

判定标准：计数 ≥ 1，且命中的位置是列表项里的链接（`href="/blog/how-to-beat-making-for-parents/"`），不是导航或页脚以外的偶然提及。

补充核对（列表条目的锚文本与简述存在）：

```bash
grep -o 'href="/blog/how-to-beat-making-for-parents/"' dist/blog/index.html | head -n 3
```

说明：仓库没有内容目录扫描（`loadPageContent()` 从 `content/<key>.json` 本地读取，`app/sitemap.ts` 只遍历 `siteConfig.routes`），所以列表必须手工收录——本项若为 0，属于内容未更新，不是构建问题。

结果：<RUNTIME:BLOG_LIST_CHECK>

## 5. 产物核对 D — 站内链接与姊妹指南（辅助证据）

命令：

```bash
node -e 'const fs=require("fs");const paths=new Set(require("./lib/site-config.json").routes.map(r=>r.path));for(const f of ["how-to-beat-making-for-parents","blog","how-to-make-a-trap-beat"]){let s="";try{s=fs.readFileSync("./content/"+f+".json","utf8")}catch(e){console.log(f,"MISSING");continue}const hits=[...new Set(s.match(/[/][a-z0-9/-]*[/]/g)||[])];for(const h of hits)if(!paths.has(h))console.log("UNRESOLVED",f,h)}'
```

判定标准：不输出任何 `UNRESOLVED` 行，也不输出 `MISSING`；即新页出链（`/`、`/blog/how-to-make-a-trap-beat/`）与列表页出链都在路由契约内。

结果：<RUNTIME:LINK_RESOLUTION_CHECK>

## 6. 未触碰项核对（价格 / 支付 / 工具主流程）

命令：

```bash
git diff --name-only 07efccb44ef19eb9425c7824f083e4c1657f6493..HEAD | sort
git diff --name-only 07efccb44ef19eb9425c7824f083e4c1657f6493..HEAD | grep -Ei 'pricing|checkout|stripe|paypal|creem|sequencer|drum-machine' || echo "no pricing/payment/tool files touched"
```

判定标准：变更文件集中在新页路由/内容/组件、`/blog/` 列表、首页内容与 `lib/site-config.json` 路由条目、本站文档；不得出现价格数值、支付 provider 字段或鼓机引擎逻辑的改动。

结果：<RUNTIME:DIFF_SCOPE_CHECK>

## 7. 结论

| 验收项 | 结论 | 依据 |
| --- | --- | --- |
| 构建成功，产物中存在新页路由对应的导出文件 | <RUNTIME:V1> | §1、§2 |
| 产物 sitemap 含新页 URL 且 lastModified 为内容实际日期 | <RUNTIME:V2> | §3 |
| /blog/ 列表产物包含新条目 | <RUNTIME:V3> | §4 |

总评：<RUNTIME:OVERALL>（由运行时与 `.github/workflows/shipsite-check.yml` 的构建检查输出决定；本文件不替代该结论。）

## 8. 已知限制

1. 本文件由实现方生成，**不含真实命令回显**；`<RUNTIME:...>` 占位由运行时/CI 在构建后回填或直接以日志为准。
2. `lastmod` 缺失时 sitemap 静默省略、构建不报错，所以 §3 的显式核对不可省。
3. 首页家长入口目前写在 `content/home.json` 的 section body 内联 markdown 中；它是否渲染为 `<a>` 取决于 PageRenderer，属内容渲染问题，不在本构建证据任务的范围（见 qa-report MF-1）。
4. 本任务未执行部署，也未验证线上 200；线上可用性由部署后的检查负责。
