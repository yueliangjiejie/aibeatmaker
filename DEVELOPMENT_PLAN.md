# aibeatmaker.org 开发计划 v2（已立项）

> 2026-11-13 决定立项。本版替代 v1（访谈验证版）。课程拆解给出的打法是「小工具快上线 + 长尾内页矩阵 + 外链起量」，访谈不再作为开发前置条件；访谈仍可用于上线后的产品验证。
> 拆解出处：`02.参考方法论/AI 编程领航/export_1793255953691.md`、`export_1794495622431.md`（课堂记录，尚未随本项目归档或独立复核）

## 0. 立项依据（课堂拆解结论，数据原样保留）

- 主词 **AI beat maker**：课堂估值约 5000 搜索/月、KD 55，未注明工具、地区、语言和时间窗口，暂作课堂假设，不作已核实市场数据。原话："五千的市场可能不一定有人看得上，但我觉得很适合大家去做"
- 域名判断：课堂称当时精确词域名少且有一个在售；2026-11-13 的 Spaceship 截图显示 `aibeatmaker.com` 于 2022 年注册，`.org` 当时显示为可注册建议项。域名是否已购/当前是否可注册仍待注册商结账页确认。"没有人做就是最好的机会"为课堂观点，不是验证结论。
- 挖词路径：loudly → remix music ai → ai beat maker（越垂越好打，混音偏专业，beat maker 就是"生成一个节奏，拿 AI 应该可以随便做"）
- 对标案例（课堂转述；站点身份、统计口径、时间点和营收均未独立核验，不作为本项目流量或收入预测）：
  - luna music：26年2月上线，单词只占几十流量，总访问 1万/月，月入 5000 刀以上；简洁设计反而转化率高，定价不低
  - 某站：3月建、9月起量到 2万/月，半年起步后指数增长；内页一堆、外链发很多（列为外链重点参考对象）
  - music.ai：24年上线，40万流量/月，多语言（俄语区是验证过的第二市场），$20 档，月入 8万刀～将近 10万刀
  - 关键词打法站（24年）：6万流量/月 × 1% 转化 × $19.9 ≈ 月入万刀
- 变现参照：锚定定价——$99 锚吓退 → $19.9 成交

## 1. 产品定义（MVP）

一句话：输入一句话 → AI 生成鼓组 pattern（可编辑）→ 浏览器试听 → 导出 WAV。

范围：
- 6 轨：kick / snare / clap / closed hat / open hat / 808 bass（现有 3 轨上扩展）
- 2 小节 · 32 步 + swing
- 真实 AI：LLM 生成 pattern JSON（prompt → 各轨 pattern + BPM + swing + 风格标签），Cloudflare Worker 代理，同 prompt 缓存
- 导出：OfflineAudioContext 渲染 WAV 下载。**付费墙设在这里**：免费带水印，付费无水印 + 高码率
- 分享：pattern 编码进 URL（免费分发回路，内页可复用预设）

MVP 明确不做：
- 真实音频生成模型（MusicGen/Suno 类）→ 挪到 Phase 3 付费档评估
- 转换类工具（MP4→MP3 等大词，课堂原话"太大不好打"）→ 后期矩阵
- 账号系统 → 付费链接 + license key 替代

**诚实性红线（继承 v1）**：若后续由 LLM 生成 pattern/编曲结构、音色由浏览器合成，界面与文案不得暗示"AI 生成音频成品"。当前音色由 Web Audio 振荡器和噪声合成，未加载采样包；这不自动证明所有相关权利或商用授权范围。任何商用许可承诺须先核对模型/素材/服务条款及适用法律，再准确说明许可边界。

## 2. 技术架构

- 前端：现有单页原型升级（vanilla JS + Web Audio），保持轻量
- AI 后端：Cloudflare Worker + 便宜 LLM（GLM / Claude Haiku 级）→ JSON schema 约束输出；限流 + 每日成本上限
- 部署：Cloudflare Pages（主站）+ Workers（/api/generate）
- 统计：CF Web Analytics + Worker 侧事件计数（生成/导出/付费点击）
- 域名：aibeatmaker.org

## 3. Phase 0 — 立项核查与上线前置项（开发已开始）

- [x] 域名 aibeatmaker.org 已购买并已添加到 Cloudflare（用户于 2026-11-13 确认/截图）
- [x] 在 Spaceship 设置 Cloudflare nameservers（截图显示 `keira.ns.cloudflare.com`、`max.ns.cloudflare.com`，与 Cloudflare 分配值一致）
- [x] Cloudflare 已显示域名受保护（用户截图确认 zone 已激活）
- [ ] 添加站点 DNS 记录并连接 Pages 部署；此前 DNS 记录页显示 0/200，尚未证明源站已接入
- [ ] SERP 复核：ai beat maker 当前前 10 的站、是否出 AI Overview、luna music 现状
- [ ] 复核词量与 SEO KD（课堂记录约 5000/月、KD 55；广告竞争度不能代替 SEO KD）
- [ ] 域名接入 CF，建 GSC / CF Analytics

## 4. Phase 1 — MVP 上线

- [ ] 将本地随机 pattern 原型替换为真实 LLM 生成；Worker/API 接通前，页面继续明确标注当前能力范围
- [ ] 6 轨 + swing + 2 小节
- [ ] WAV 导出（OfflineAudioContext）+ 水印逻辑
- [ ] 分享 URL（pattern 编码）
- [ ] 定价页（$99/年 与 $19.9 作为待验证价格假设）+ 支付：评估 Lemon Squeezy 或 Paddle；上线前核实当前地区准入、费用、税务处理与退款要求
- [ ] 商业发布前准备 Privacy / Terms / 退款 / 联系方式；这些页面本身不保证搜索收录，支付服务商准入与要求另行核实
- [ ] On-page SEO：title / H1 / FAQ schema / canonical / OG title-description-image
- [ ] Technical SEO：确认正式域名后配置 robots.txt 与单 URL sitemap；验证 HTTPS、www/non-www 收敛及页面返回 200
- [ ] 部署后按 search-visibility-launch-audit 跑 robots、爬虫 UA 可达性、head/noindex/canonical、sitemap 逐 URL 和内链检查；修复后复跑并保存状态码证据
- [ ] 部署 CF Pages + 自定义域名 + HTTPS

验收：陌生用户可 搜到 → 生成 → 编辑 → 试听 → 导出带水印 WAV；支付沙箱走通；GSC 已验证站点并成功提交 sitemap，首页抓取/索引状态可观测。是否进入索引单独跟踪，不作为提交动作的同义词。

## 5. Phase 2 — SEO 内页矩阵（优先级：越垂越先做）

1. Genre 程序化内页：/trap-beat-maker、/lofi-beat-maker、/hip-hop-beat-maker、/house-beat-maker、/drill-beat-maker、/afrobeat-beat-maker…（每页需有独立功能或实质内容，不以批量生成页面数量作为目标）
2. /bpm-finder（tap tempo + 上传检测）、/key-finder（Web Audio 频谱分析）——无需音乐生成 API；开发、托管和分析仍有成本
3. /rap-lyrics-generator（复用同一个 LLM Worker；课堂记录约 8000 搜索/月，来源与口径待核验）
4. /mashup-maker（= remix 但竞争更小）、/ai-rap-generator —— 数据起来后做

每页独立 title/meta/FAQ schema，统一 sitemap 提交；页面存在不代表会被收录或获得流量。

验收：内页被收录；GSC 出现主词以外的长尾词曝光。

## 6. Phase 3 — 起量

- [ ] 外链：识别课堂提到的站点并独立核实其外链；仅评估相关且合规的自然获链机会，不以复制外链数量作为目标
- [ ] 多语言：先用 Search Console 等一手站点数据验证市场需求，再决定是否加入俄语及 hreflang
- [ ] GEO / AI Overview：提供有用的 FAQ 和结构化数据；不承诺获得 AI Overview 展示或排名
- [ ] 数据看板：周更 流量 / 词 / 生成数 / 导出数 / 转化
- [ ] 付费档二期评估：真实音频生成模型接入（成本 / 质量 / 授权三件事核对，即 v1 的 Phase 2 挪到这里）

## 7. 风险与对策

- 词量假设（课堂约 5000/月）→ 用可核验的关键词数据复核；内页矩阵按真实用户任务逐步扩展，不假定页面数量必然带来流量
- AI 表述合规 → 诚实性红线，界面上保留"browser-synthesized"标注
- LLM 成本失控 → 缓存 + 限流 + 每日上限
- 音色权利 → 当前采用程序合成；后续引入素材时，仅使用许可范围经核实且允许预期用途的素材，并保存来源记录
- 支付准入 → 将 Lemon Squeezy / Paddle 作为候选，先核实当前地区和主体是否符合准入条件

## 8. 当前状态

- ✅ 阶段 0 原型已完成（index.html / styles.css / app.js）：3 轨 16 步、Web Audio 本地合成、风格预设
- ⚠️ 当前"生成"为本地随机（Math.random），上线前必须替换为真 AI
- 域名 aibeatmaker.org：已购，Spaceship nameservers 与 Cloudflare 分配值一致，Cloudflare Overview 已显示域名受保护/zone 激活；DNS 记录和站点源站仍未接入

## 9. 数据与对外声明审计记录（2026-11-13）

- 课堂搜索量/KD、案例流量与收入、域名在售判断：来源是课堂记录；目前没有随项目保存的原始导出、第三方报表或可复查时间窗口。保留课堂数字，但不得对外表述为已核实数据或本项目预测。
- 可复核的公开参考：Builders HQ 报告其 2025-10 至 2026-09 全球 Google Ads Keyword Planner 数据中，`ai beat maker` 月均 6.6K，2026-09 为 5.4K；该来源说明数字为 Google Ads 搜索量估算，广告竞争度不是 SEO KD。链接：https://buildershq.net/keywords/ai-beat-maker 。仅作方向对照，非 Google 官方页面。
- 域名：Spaceship 截图显示 `aibeatmaker.com` 已注册、`.org` 当时可作为建议项；用户随后确认已购买 `aibeatmaker.org`。后续截图显示 Spaceship nameservers 为 `keira.ns.cloudflare.com` 与 `max.ns.cloudflare.com`，和 Cloudflare zone 指定值一致；Cloudflare Overview 现显示域名受保护，确认 zone 激活。此前 DNS 面板 0/200 条记录，站点源站仍未接入。
- 产品能力：当前原型是基于风格预设和随机密度的本地 pattern 草稿 + Web Audio 合成试听；prompt 只用于结果标题，不控制 pattern。未接 AI 服务、WAV 导出、账号或支付。UI 已补充此边界。
- 授权：尚未完成法律/服务条款核验，当前不作商用许可承诺。

## 10. 搜索可见性审计记录（2026-11-13）

- 阶段：域名已购，注册商 nameservers 与 Cloudflare 指定值一致，Cloudflare Overview 显示 zone 已激活/域名受保护；DNS 记录此前为 0/200，项目仍只有本地静态原型，未发现部署配置。不能对线上 robots、CDN 边缘爬虫访问、验证文件状态码、sitemap URL 活性或部署漂移作结论。
- 当前 `index.html` 有 title 与 meta description；未设置 canonical、OG/Twitter 分享元信息或社交图片。正式域名尚未确认，因此这些绝对 URL 类字段暂不写入。
- 项目没有 `robots.txt`、`sitemap.xml`、站长平台验证 token 或子页面路由；发布单页 MVP 前需根据最终域名补齐 robots/sitemap/canonical，并验证搜索爬虫实际收到的响应。
- 用户提供的 Spaceship 与 Cloudflare 截图显示 nameserver 值一致（`keira.ns.cloudflare.com`、`max.ns.cloudflare.com`）；Cloudflare Overview 后续显示域名受保护，zone 激活已确认。DNS 记录此前 0/200，站点源站未接入。
- Cloudflare Overview 中“自动同步 robots.txt”开关显示开启；尚未读取到线上 robots.txt 的实际响应和规则。只在部署后依据实际响应检查是否存在托管注入及对 Googlebot/Bingbot 的影响，不根据开关状态单独推断阻拦。
- 本次外部读取主页和 `/robots.txt` 均失败，未取得 HTTP 状态码/响应正文；这不是 404/403 的证据，不能判断具体失败层。项目仍须等源站部署后执行爬虫可达性和 sitemap 巡检。
- 下一次线上验收必须保存 HTTP 状态码、响应正文/关键 head 字段和 sitemap 每条 URL 的巡检结果；浏览器能打开不等于爬虫已可达，更不等于已进入索引。
