# aibeatmaker.org 开发计划 v2（已立项）

> 2026-11-13 决定立项。本版替代 v1（访谈验证版）。课程拆解给出的打法是「小工具快上线 + 长尾内页矩阵 + 外链起量」，访谈不再作为开发前置条件；访谈仍可用于上线后的产品验证。
> 拆解出处：`02.参考方法论/AI 编程领航/export_1793255953691.md`、`export_1794495622431.md`（课堂记录，尚未随本项目归档或独立复核）

## 产品方向（2026-11-14）

- 长期目标：逐步发展为完整 AI 音乐创作平台，覆盖音乐生成、可编辑分轨与后续制作流程；这是方向，不代表当前已具备这些能力。
- 当前阶段：把免注册的在线 beat sketchpad 做扎实——节奏模板听感、轨道音色即时预览、动态力度、编辑反馈与 MIDI/WAV 导出。
- 当前承诺：浏览器本地节奏草稿工具，不是 AI 完整歌曲生成器；不承诺人声生成、配音、音效制作或商用素材授权。
- 扩张门槛：先通过用户访谈和使用数据确认需求，再逐步加入 AI 节奏生成、分轨制作等能力；人声、配音、音效列入更后期阶段，单独验证，不提前混入当前产品。

## 0. 立项依据（课堂拆解结论，数据原样保留）

- 主词 **AI beat maker**：课堂估值约 5000 搜索/月、KD 55，未注明工具、地区、语言和时间窗口，暂作课堂假设，不作已核实市场数据。原话："五千的市场可能不一定有人看得上，但我觉得很适合大家去做"
- 域名判断：课堂称当时精确词域名少且有一个在售；2026-11-13 的 Spaceship 截图显示 `aibeatmaker.com` 于 2022 年注册，`.org` 当时显示为可注册建议项。域名是否已购/当前是否可注册仍待注册商结账页确认。"没有人做就是最好的机会"为课堂观点，不是验证结论。
- 挖词路径：loudly → remix music ai → ai beat maker（越垂越好打，混音偏专业，beat maker 就是"生成一个节奏，拿 AI 应该可以随便做"）
- 对标案例（课堂转述；站点身份、统计口径、时间点和营收均未独立核验，不作为本项目流量或收入预测）：
  - luna music：26年2月上线，单词只占几十流量，总访问 1万/月，月入 5000 刀以上；简洁设计反而转化率高，定价不低
  - 某站：3月建、9月起量到 2万/月，半年起步后指数增长；内页一堆、外链发很多（列为外链重点参考对象）
  - music.ai：24年上线，40万流量/月，多语言（俄语区是验证过的第二市场），$20 档，月入 8万刀～将近 10万刀
  - 关键词打法站（24年）：6万流量/月 × 1% 转化 × $19.9 ≈ 月入万刀
- 新增产品案例（2026-11-13 直接检查公开页面；只记录可见功能，不推断其流量、营收或留存）：
  - [Dopeloop Beat Maker](https://dopeloop.ai/beat-maker/)：浏览器编辑器有 16 步鼓机、7 类打击乐轨道（Hat / Ride / OpHat / Perc / Clap / Snare / Kick）、velocity 编辑、note FX 编辑、清空 pattern、新建 beat、样本入口、BPM 控件（当前显示 120，可每次调 10 BPM）、Swing 和 PO/Volca Sync 控件；页面提供 Save 与 Download 按钮。本次只核对控件存在，没有执行保存/下载，也未确认这些控件背后的持久化、音频格式或样本授权。
  - [Berklee PULSE Free Online Beat Maker](https://pulse.berklee.edu/?id=4&lesson=480)：官方页面介绍可自定义 samples、drum kits、tempo、time signature、swing、velocity，并可加入 bass、chords、melody 等乐器，导出 MIDI 或 WAV；定位还强调在浏览器中进行节奏、和声、编曲练习。页面描述已核对，未完成编辑器内各项导出流程实测。
  - 对本项目的启发：下一轮功能验收重点核对节奏控制与教学/操作指引，以及轨道选择、velocity/音符效果、节拍参数和可下载导出。Berklee 所述自适应和弦/旋律与 Dopeloop 的样本/同步控制属于更深一层能力，先按 MVP 范围评估，不直接照搬。
- 变现参照：锚定定价——$99 锚吓退 → $19.9 成交

## 1. 产品定义（MVP）

当前产品一句话：选择风格和能量 → 生成可编辑的双小节节奏草稿 → 浏览器试听 → 导出 MIDI/WAV。长期 AI 音乐平台愿景见上文，不作为当前功能承诺。

范围：
- 8 轨本地合成器：kick / snare / clap / closed hat / open hat / percussion / ride / 808 bass；不宣称内置授权采样包
- 2 小节 · 32 步 + swing
- 本阶段不接真实 AI 模型；先提升本地节奏模板、动态力度、合成音色听感与编辑反馈
- 导出：按轨 MIDI 与浏览器合成 WAV，供用户继续在 DAW 制作；当前不设置付费墙或授权承诺
- 分享：pattern 编码进 URL（免费分发回路，内页可复用预设）

MVP 明确不做：
- 真实音频生成模型（MusicGen/Suno 类）→ 挪到 Phase 3 付费档评估
- 转换类工具（MP4→MP3 等大词，课堂原话"太大不好打"）→ 后期矩阵
- 账号系统 → 付费链接 + license key 替代

**诚实性红线（继承 v1）**：若后续由 LLM 生成 pattern/编曲结构、音色由浏览器合成，界面与文案不得暗示"AI 生成音频成品"。当前音色由 Web Audio 振荡器和噪声合成，未加载采样包；这不自动证明所有相关权利或商用授权范围。任何商用许可承诺须先核对模型/素材/服务条款及适用法律，再准确说明许可边界。

## 2. 技术架构

- 前端：现有单页原型升级（vanilla JS + Web Audio），保持轻量
- AI 后端：Cloudflare Worker + 便宜 LLM（GLM / Claude Haiku 级）→ JSON schema 约束输出；限流 + 每日成本上限
- 部署：Cloudflare Worker Static Assets（主站）+ 同 Worker 的 `/api/generate`
- 统计：CF Web Analytics + Worker 侧事件计数（生成/导出/付费点击）
- 域名：aibeatmaker.org

## 3. Phase 0 — 立项核查与上线前置项（开发已开始）

- [x] 域名 aibeatmaker.org 已购买并已添加到 Cloudflare（用户于 2026-11-13 确认/截图）
- [x] 在 Spaceship 设置 Cloudflare nameservers（截图显示 `keira.ns.cloudflare.com`、`max.ns.cloudflare.com`，与 Cloudflare 分配值一致）
- [x] Cloudflare 已显示域名受保护（用户截图确认 zone 已激活）
- [x] 将根域名 `aibeatmaker.org` 绑定到已部署的 Worker `aibeatmaker`（Cloudflare 截图显示类型为「生产」）
- [x] 删除不需要的 `*.aibeatmaker.org/*` 通配子域路由；仅保留根域名生产绑定（用户截图确认）
- [ ] SERP 复核：ai beat maker 当前前 10 的站、是否出 AI Overview、luna music 现状
- [ ] 复核词量与 SEO KD（课堂记录约 5000/月、KD 55；广告竞争度不能代替 SEO KD）
- [x] 域名接入 Cloudflare，GSC 域名资源已添加且 sitemap 提交成功
- [ ] 配置 Cloudflare Web Analytics

## 4. Phase 1 — MVP 上线

- [ ] 将本地随机 pattern 原型替换为真实 LLM 生成；Worker/API 接通前，页面继续明确标注当前能力范围
- [x] 8 轨 + 2 小节可编辑 step sequencer；音色下拉可试听，Shift-click 重音提高力度
- [x] BPM 手动/预设控制与 Swing 播放调度
- [x] MIDI 导出：按乐器分轨、保留速度与 swing 时间
- [x] WAV 导出：OfflineAudioContext 渲染当前本地合成音色，下载 44.1 kHz/16-bit mono PCM
- [x] 分享 URL（pattern、速度、Swing、音色编码）
- [x] 本地保存与载入、清空、撤销/重做、键盘提示
- [ ] WAV 水印与付费下载：暂不启用；需先完成支付、许可边界和付费链路验证
- [ ] 定价页（$99/年 与 $19.9 作为待验证价格假设）+ 支付：评估 Lemon Squeezy 或 Paddle；上线前核实当前地区准入、费用、税务处理与退款要求
- [ ] 商业发布前准备 Privacy / Terms / 退款 / 联系方式；这些页面本身不保证搜索收录，支付服务商准入与要求另行核实
- [x] On-page SEO 首轮：每页独立 title / H1 / meta description / canonical / Open Graph；FAQ 内容与页面一致（暂未添加结构化数据）
- [x] 配置并部署 robots.txt、单 URL sitemap、canonical 与基础 Open Graph 标签
- [x] 部署后核验：主页/爬虫 UA 200，robots.txt 200 且含 Sitemap，sitemap.xml 200 并且首页 URL 200；`www` 未配置，canonical 固定到 apex
- [x] 部署后复跑 search-visibility-launch-audit；Google、Bing、百度、Yandex、OpenAI Search、Perplexity 等 14 种 UA 均可达
- [x] 将 GitHub Workers Builds 接到现有 Worker；构建命令 `bash build.sh`，部署命令 `npx wrangler deploy`，main 自动部署成功

验收：陌生用户可 搜到 → 生成本地节奏草稿 → 编辑 → 试听 → 导出 MIDI/WAV；正式收费需另行通过支付沙箱、授权范围和下载权益验收。GSC 已验证站点并成功提交 sitemap，首页抓取/索引状态可观测。是否进入索引单独跟踪，不作为提交动作的同义词。

## 5. Phase 2 — SEO 内页矩阵（优先级：越垂越先做）

首批内容页已实现（待生产部署与 GSC 重新读取）：
- [x] 首页补风格页内链、使用说明与 FAQ；明确 prompt、AI 与音频导出的当前能力边界
- [x] `/trap-beat-maker/`、`/lofi-beat-maker/`、`/hip-hop-beat-maker/`、`/house-beat-maker/`、`/afrobeat-beat-maker/`：静态 HTML、独立 title/description/canonical、独立指南内容、FAQ 与回到对应风格预设的链接
- [x] sitemap 包含首页、5 个风格页和 `/blog/how-to-make-beats-online/` 教程；构建时生成可直接抓取的 HTML

后续再按真实需求扩展 Genre 内页：/drill-beat-maker…（每页需有独立功能或实质内容，不以批量生成页面数量作为目标）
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

## 后期候选（Phase 4）— 人声、配音与音效

- 定位：完整 AI 音乐平台的后期扩展方向，不属于 beat maker MVP，也不是当前版本承诺。
- 范围候选：AI 人声/演唱、配音、音乐与音效生成；按需求拆分验证，不假设必须同时开发。
- 启动门槛：核心 beat 工作流和音质反馈有验证结果；用户数据证明存在持续需求；模型质量、成本、授权与审核流程可行。
- 未达到门槛前只保留在路线图，不进入本期需求和首页宣传。

## 7. 风险与对策

- 词量假设（课堂约 5000/月）→ 用可核验的关键词数据复核；内页矩阵按真实用户任务逐步扩展，不假定页面数量必然带来流量
- AI 表述合规 → 诚实性红线，界面上保留"browser-synthesized"标注
- LLM 成本失控 → 缓存 + 限流 + 每日上限
- 音色权利 → 当前采用程序合成；后续引入素材时，仅使用许可范围经核实且允许预期用途的素材，并保存来源记录
- 支付准入 → 将 Lemon Squeezy / Paddle 作为候选，先核实当前地区和主体是否符合准入条件

## 8. 当前状态

- ✅ 8 轨 32 步编辑器：kick / snare / clap / closed hat / open hat / percussion / ride / 808 bass；支持风格/能量节奏模板、4 组本地合成音色套装、场景命名 BPM 快选、Swing、重音、音色试听、每轨音量/Mute/Solo、撤销/重做、本地保存、分享链接、MIDI 与 WAV 导出
- ✅ 声音反馈与动态：新增/切换节拍即时试听；预设自动标出重音；播放与 WAV 共用压缩输出总线，Kick/Snare 增加合成瞬态/主体层，808 增加小扬声器可辨识的二次谐波；这是合成音色的混音改进，不等同真实采样或专业音源质量
- ℹ️ 当前"生成"从风格/能量模板生成本地节奏草稿；AI 音乐生成属于长期目标，不是当前上线阻塞项
- 域名 aibeatmaker.org：已购、zone 已激活，根域名已绑定 Worker `aibeatmaker` 生产环境；通配子域路由已删除。用户于 2026-11-13 确认首页可打开。
- Worker 是当前生产托管目标。仓库按 Worker Static Assets 配置，并通过 Cloudflare Workers Builds 连接 GitHub。
- 2026-11-13 UTC：Worker `aibeatmaker` 已部署版本 `af084d4f-dd5b-47e1-812f-bea3c41f0fa3`，包含首页、6 轨 32 步编辑器、robots.txt、sitemap.xml 和基础 canonical/OG 标签。GitHub Workers Builds 已修正构建命令并成功部署同一提交。
- GSC `sc-domain:aibeatmaker.org`：2026-11-13 已提交 `https://aibeatmaker.org/sitemap.xml`，界面状态“成功”，已发现 1 个网页；此状态不代表该 URL 已编入 Google 索引。
- SEO 内容首轮已在本地完成：首页 + 5 个风格指南页，sitemap 列出 6 个 URL；需随下一次生产部署并在 GSC 重新提交同一 sitemap URL，观察 Google 后续读取与索引状态。

## 9. 数据与对外声明审计记录（2026-11-13）

- 课堂搜索量/KD、案例流量与收入、域名在售判断：来源是课堂记录；目前没有随项目保存的原始导出、第三方报表或可复查时间窗口。保留课堂数字，但不得对外表述为已核实数据或本项目预测。
- 可复核的公开参考：Builders HQ 报告其 2025-10 至 2026-09 全球 Google Ads Keyword Planner 数据中，`ai beat maker` 月均 6.6K，2026-09 为 5.4K；该来源说明数字为 Google Ads 搜索量估算，广告竞争度不是 SEO KD。链接：https://buildershq.net/keywords/ai-beat-maker 。仅作方向对照，非 Google 官方页面。
- 域名：Spaceship 截图显示 `aibeatmaker.com` 已注册、`.org` 当时可作为建议项；用户随后确认已购买 `aibeatmaker.org`。后续截图显示 Spaceship nameservers 为 `keira.ns.cloudflare.com` 与 `max.ns.cloudflare.com`，和 Cloudflare zone 指定值一致；Cloudflare Overview 现显示域名受保护，确认 zone 激活。早期 DNS 面板曾为 0/200 条记录；之后根域名已绑定 Worker，用户确认首页可打开。
- 产品能力：当前是基于风格与能量模板的本地 2 小节 pattern 草稿 + Web Audio 合成试听；prompt 只用于结果标题，不控制 pattern。支持 MIDI/WAV 导出；尚未接 AI 服务、账号或支付。UI 明示该边界，合成音色不等于已授权采样素材。
- 授权：尚未完成法律/服务条款核验，当前不作商用许可承诺。

## 10. 搜索可见性审计记录（2026-11-13）

- 部署前基线：2026-11-13 首页 `200`，Cloudflare 自动提供的 `/robots.txt` 为 `200` 但没有 Sitemap 行；`/sitemap.xml` 为 `404`。已部署自有静态文件修复。
- 部署后核验：主页、`robots.txt`、`sitemap.xml` 返回 `200`；robots 允许抓取并列出 sitemap，sitemap 内首页 URL 返回 `200`。Google、Bing、百度、Yandex、OpenAI Search、Perplexity 等 14 种 UA 获取首页均为 `200`，未见挑战页。内链审计无死链。
- GSC `sc-domain:aibeatmaker.org` 已接受 sitemap，列表状态“成功”，发现 1 个网页；这不等于首页已被编入索引。
- 用户提供的 Spaceship 与 Cloudflare 截图显示 nameserver 值一致（`keira.ns.cloudflare.com`、`max.ns.cloudflare.com`）；Cloudflare Overview 后续显示域名受保护，zone 激活已确认。早期 DNS 记录页曾为空；后续 Cloudflare DNS 截图出现根域 Worker 记录。
- 用户提供的部署链接指向 Cloudflare Worker `aibeatmaker` 的 production build；截图确认根域名绑定已生效、通配子域路由已删除，DNS 面板出现 Worker 记录。
- GitHub Workers Builds 已接入 `yueliangjiejie/aibeatmaker` 的 `main`；因原构建命令为空、`dist/` 未生成导致首次构建失败。已将构建命令设为 `bash build.sh`，重试后成功，Worker 版本为 `af084d4f-dd5b-47e1-812f-bea3c41f0fa3`。
- `www.aibeatmaker.org` 未配置 DNS，检查请求无法建立 TLS 连接；canonical 固定到根域名。站长验证 token 尚未提供，因此不能判断其他搜索平台验证状态。
- 一个补充核查请求遇到 TLS handshake timeout，但其他独立首页/爬虫请求和 sitemap 逐 URL 检查均成功。
- 浏览器能打开与搜索引擎收录是不同状态；本次仅验证爬虫 UA 能收到主页，不表示已进入索引。

## 11. 竞品功能落实状态（2026-11-14，生产环境）

- [x] 节奏：BPM 数字输入、滑杆和带风格提示的常用速率预设；Swing 0–50%，影响实时播放、WAV 与 MIDI 时间。
- [x] 轨道与力度：8 条本地合成音色轨道；4 组套装和逐轨选音色试听，每轨有音量、Mute、Solo；Shift-click 切换重音并改变播放/MIDI velocity。
- [x] 模板与编辑：5 种风格 × 3 档能量的基础 pattern，加 15 个具名、彼此不同的两小节节奏模板；模板可载入并即时播放，网格可点击/拖动，支持清空、撤销/重做和操作帮助。
- [x] 保存与分享：本机 localStorage 保存/载入；链接分享 pattern、音色、速度和 Swing。
- [x] 下载：MIDI 按轨导出；WAV 从 OfflineAudioContext 渲染当前浏览器合成的声音。
- [x] 本次发布验收：构建 SEO 门禁通过；Chrome 实测 15 个模板均可载入、播放且 pattern 不重复；808 轨有步点；生产首页返回 200；无页面 JS 错误；手机视口无整页横向溢出。
- [ ] 后续完整回归：单独实测重音、保存/载入、分享链接、MIDI/WAV 下载及导出文件可读性。本次不把未覆盖的流程记为已验收。
- 暂不纳入：授权采样库、单音符 FX 编辑、外部硬件同步、可变拍号、自动和弦/旋律及真实 AI 生成。音源授权、功能复杂度或模型/服务配置未核实前，不把控件做成空壳或声称已支持。
- WAV 目前是浏览器合成音色的免费预览导出；未接付费墙、商用许可承诺、账号或支付。

## 12. 首页关键词与首屏布局（2026-11-13）

- [x] 首页主意图聚合：`make a beat`、`beat maker online` / `online beat maker`、`create beats`、`free beat maker`、`beat generator`、`make beats online`。首页 Title、H1、描述、工具标题、说明和 FAQ 分工承接，避免把所有变体堆在一个段落。
- [x] `beat maker free` / `beatmaker free` 和 `DJ beat maker online free no sign up` 放入 FAQ；答案明确免费、免注册，但说明本产品是鼓点编辑器而非 DJ 混音台。
- [x] 工具控制区紧跟短 Hero；`#studio` 锚点直接指向工具，移除不控制生成结果的文本 prompt，减少首屏高度与能力误解。
- [x] 新增教程 `/blog/how-to-make-beats-online/`，覆盖 BPM、Swing、两小节编辑、试听、保存、分享及 MIDI/WAV 的实际用法，并加入 sitemap。
- [x] 教程明确 DAW 后续流程：MIDI 为按轨可编辑音符；WAV 是浏览器合成的单声道混合，不是分离音频 stems。
- [ ] 复查提供截图中的搜索量/KD：截图未显示数据工具、地区与采集日期，这些数值仅作为用户提供的选词线索，不作已验证市场指标。
- [x] `bash build.sh` 已生成首页、教程静态页及包含教程 URL 的 sitemap。
- [x] 做桌面与窄屏首页视觉检查；模板内容、WebApplication JSON-LD、页面 metadata 进入生产 HTML。
- [ ] 继续检查 sitemap 的 GSC 处理状态。搜索展示、收录与排名不因关键词写入而保证。
- 不扩展到样本库、插件下载或品牌词页：当前产品没有对应资源或插件功能；避免把不能满足的下载意图引到首页。

## 13. 用户反馈进入开发链条（2026-11-14）

- 反馈来源：一位用户的产品观察，不代表总体市场结论。其主要疑问是节奏草稿的听感质量，并提到换音色、分轨、人声、配音和音效等相邻工作流，拿 Suno、ACE Studio 作参照。该反馈用于理解质量预期，不等于要求本项目转型。
- 产品决策：本项目当前目标仍是做好在线 beat maker / 节奏草稿工具，MIDI 作为进入 DAW 继续制作的桥梁。人声、配音和音效明确放在后期候选阶段；完整 AI 音乐平台是长期扩张方向，不能写成当前能力。
- 已落实：当前页明确标示本地节奏模板、浏览器合成音色、非 AI 完整歌曲；加入 15 个可编辑并即时试听的节奏模板、逐轨控制和 MIDI/WAV 导出说明。
- 尚未验证：用户是否认可现有合成音色与模板的听感质量。本次浏览器操作确认模板可触发播放、808 pattern 有步点，但没有评定实际混音听感或目标用户的主观质量。
- 暂缓：真实 AI 音频与分轨先按 Phase 3 评估；人声、配音、视频配乐/音效归入后期候选阶段。授权采样库单独核验来源与许可；不以 Splice 的素材规模作当前承诺。
- 后续需求链：记录反馈来源与原话 → 区分用户目标和当前能力差距 → 写清本阶段承诺/不承诺项 → 形成可验收任务 → 用真实流程验证 → 将未验证的听感、授权或搜索效果留在开放项中。

## 14. 内容矩阵与增长基线（2026-11-19）

- 背景：对标同学作品 ailyricschanger.com（用户提供的约 993 UV/月）：其打法为 4 个专项工具落地页 + 6 篇痛点博客 + 完整合规页 + 工具目录外链。本项目此前 7 页、1 篇博客，用户报告近 7 天 39 访客。本轮完成代码侧可落地项；外链与索引申请属运营动作，见下方清单。
- 本轮改动（站点 7 → 20 页，全部通过 `bash build.sh` 的 SEO 门禁）：
  - 新落地页 3 个：`/808-beat-maker/`、`/online-drum-machine/`、`/beat-generator/`。由 seo-pages.mjs 扩展生成，每页独立文案与 FAQ，CTA 深链回 `#studio`。
  - 博客新增 5 篇 + `/blog/` 索引页：how-to-make-a-trap-beat、808-patterns-for-beginners、how-to-make-lofi-drums、best-free-online-beat-makers（诚实对比，含竞品与他站工具）、ai-beat-makers-what-they-can-do（以诚实解释承接主词 `ai beat maker`，明确本工具非 AI）。
  - 博客迁移到 blog-pages.mjs 生成器；旧教程 `how-to-make-beats-online` 正文内容保留，补上此前漏埋的 Plausible 脚本（该页统计缺口修复）。
  - 信任页 4 个：`/privacy/`、`/terms/`、`/about/`、`/contact/`。contact 以公开 GitHub Issues 为渠道，不设置未开通的邮箱承诺。
  - 技术 SEO：新增代码生成的 `og.png`（1200×630）并全站输出 og:image / twitter:image；首页新增 FAQPage 结构化数据与 "Is this an AI beat maker?" FAQ（诚实回答，含指向 AI 解释页的内链）；sitemap 扩至 20 URL 并补 lastmod。
  - 转化事件：Generate Beat / Load Template / Export MIDI / Export WAV / Copy Share Link，经 `plausible()` 调用并带 `typeof` 保护，脚本被拦截时工具不受影响。
  - validate-seo.mjs 新增断言：每页 og:image、twitter:image、Plausible 脚本；首页与落地页 FAQPage；信任页与 blog 索引允许 WebPage 类型（其余非首页仍须 Article）；sitemap 每条 URL 含 lastmod。
- 本轮验收：`bash build.sh` 全绿（20 页）；`node --check app.js` 通过；本地静态服务抽查 19 个 URL + og.png 全部 200；全站内链无死链；Chrome 无头截图检查博客索引页、808 落地页与首页 footer 渲染正常。
- 运营清单（需用户自行执行，代码侧无法代做）：
  - [ ] GSC 重新提交 sitemap；对新增 URL 逐个用网址检查（URL Inspection）请求编入索引。
  - [ ] Bing Webmaster Tools 添加站点并提交 sitemap。
  - [ ] 工具目录提交：AlternativeTo（为 aibeatmaker 建词条）、ToolPilot、Twelve Tools 等免费目录（竞品可见同类反链）。
  - [ ] 社区：r/WeAreTheMusicMakers 每周反馈帖、r/beatmaking 等（遵守各版规则，以工具反馈形式参与，不发硬广）。
  - [ ] 约 2 周后复查：GSC 覆盖率/展现数据、Plausible 各新页流量与导出事件，据此决定下一批页面方向。
- 诚实边界：页面数量只扩大关键词承接面，不保证收录、排名或流量；竞品 993 UV 含站龄与外链积累，且为用户提供的数据，不构成本站预期。主词 `ai beat maker` 由解释页与 FAQ 诚实承接，不违反"不假称 AI"红线。

## 15. 深度审计与安全基线加固（2026-11-19，第二轮）

- 审计记录：Mimosa 深度扫描 `scan-2026-11-18T18-09-22.983Z-6e6f64323436`（depth deep，静态分析，无运行时执行），2 个 MEDIUM，均为同一污点链：`app.js:524/537` "trackChunk 是 mongo-sort-injection 入口"（URL 输入 → trackChunk）。
- 人工研判与处置：数据流真实（`?beat=` 分享参数 → `applyState()` → 轨道 pattern → MIDI 导出），但 sink 分类不成立——`trackChunk` 是客户端 MIDI 二进制打包函数，`events.sort()` 为 JS 数组排序；本项目无数据库与可信边界外的服务端。`applyState` 对全部输入做白名单校验（轨 ID 匹配硬编码表、步数过滤 0–31 且整数、音色仅接受固定词表、音量夹取 0–100、标题截断 48 字符且仅经 `input.value` 赋值）。判定误报，不改代码。注意：扫描自述调用图覆盖不完整，本结论限于已复核路径，不等于全项目无其他风险。
- 人工补充复核：全站无内联事件/内联样式/内联脚本；无 `eval`/`new Function`/`window.open`；`refreshSavedBeats` 以 `Option` 文本渲染 localStorage 标题（安全）；唯一 `innerHTML`（app.js:139）仅接收硬编码轨名。
- 加固落地：
  - `src/index.js`：全部响应追加安全头——CSP（default-src 'none'；仅放行自身、plausible.shipsolo.io 脚本与上报、Cloudflare Web Analytics 信标、Google Fonts）、`X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Strict-Transport-Security: max-age=31536000`、`Permissions-Policy` 收敛摄像头/麦克风/定位/支付/USB。
  - `wrangler.jsonc` 增加 `run_worker_first: true`：否则静态资产 200 响应由资产层直出、不经过 Worker，安全头只对 404 生效（wrangler dev 已复现此行为并验证修复）。
  - CSP 两次实测修正：本地无头 Chrome 加载首页零违规、截图与加固前逐字节一致；生产首次核验发现 Cloudflare 边缘自动注入 Web Analytics 信标（仅生产出现，本地不可复现），已将其域名加入 script-src/connect-src 后重新部署。
- 品牌与资源补缺：favicon.png（64×64）与 apple-touch-icon.png（180×180），品牌 lime 方块样式；全站 `<link>` 注入（含两个生成器与 4 个信任页），validate-seo.mjs 增加两条断言，build.sh 拷贝进 dist。
- 生产验证（2026-11-19，部署 commit 1669465 后）：首页/信任页 200 且带全套安全头；og.png、favicon、apple-touch-icon、/blog/、三个新落地页、AI 解释文全部 200；生产 sitemap 20 URL；旧博客页 Plausible 脚本已在生产 HTML 中；CSP 下生产渲染无控制台违规。

## 16. GSC 首批数据、协议规范化与第二批内页（2026-11-20）

- GSC 首批效果数据（2026-11-19，24 小时窗口，用户提供截图）：4 个查询共 8 次展示、0 点击——`make a beat`、`create your own beat`、`beatmaker trap`、`online beat maker keyboard`。页面维度：`/` 4 次、`/blog/how-to-make-beats-online/` 2 次、`/trap-beat-maker/` 1 次、`http://aibeatmaker.org/` 1 次；国家：美国 6、意大利 1、英国 1；设备：桌面 6、移动 2。解读：首页主意图词与教程页已开始获得展示，说明选词方向正确；0 点击符合新站排名爬坡预期，不构成调整依据。
- ShipSolo 30 天：43 访客全部直达 `/`；国家分布美国 17、中国 7、新加坡 4、加拿大 3、英 2、法 2、比利时 1、巴西 1。其中中国访问可能含开发者自访，不计为市场信号。
- 发现并修复：`http://aibeatmaker.org/` 返回 200 不跳转（GSC 网页报告中 http 版作为独立 URL 出现的根因）。Worker 增加 http→https 301（commit 279edd3），生产已验证。此前第 14 节"GSC 备用网页通知无需处理"的结论据此修正：参数变体仍无需处理，协议混用需要且已处理。待办：Cloudflare 面板开启 Always Use HTTPS 作为双保险。
- 多语言决策：暂缓。依据：30 天 43 访客样本过小，英语国家占 60%+，非英语信号在噪声范围。触发条件（满足其一再评估）：GSC 28 天非英语国家展示占比 >15% 且总展示 >1000；或某个非英语查询词反复出现。届时优先级：西语 > 法语。与 §7"内页矩阵按真实用户任务逐步扩展"一致。
- 第二批内页（20 → 24 页），全部由真实信号或既有矩阵逻辑驱动：
  - 键盘打鼓功能（app.js）：数字键 1–8 实时触发八轨合成音色，遵循音轨音量/静音设置，含轨道闪烁反馈；帮助对话框与网格提示同步更新。依据：GSC 真实查询 `online beat maker keyboard`。
  - `/keyboard-drum-machine/` 落地页承接该查询；首页新增对应 FAQ（可见与 FAQPage schema 同步）。
  - 风格矩阵第 6/7 项：Drill（约 142 BPM、半时值军鼓、错位 kick）与 Reggaeton（约 96 BPM、dembow 军鼓壳 + 四分 kick），新增风格 preset、菜单项、tempo 预设（Drill 142 / Dembow 96）与两个落地页。竞品（BeatCraft、Sonura 等）已验证这些词存在真实需求。
  - `/blog/what-bpm-should-your-beat-be/`：各风格 BPM 区间指南，内链全部 8 个风格页与键盘页，作为内链枢纽。
- 本轮验收：构建门禁 24 页全绿；本地浏览器实测——按键路径触发 snare/808 声音与闪烁（真实冒泡 keydown 形态）；Drill 生成结果 kick [0,7,10,16,22,23,26]、snare [8,24]；Reggaeton kick 四分 [0,4,8,12,…]、dembow snare [3,6,11,14,19,22,27,30]，与设计一致；风格菜单含 drill/reggaeton；生成标题 "Drill groove" 正确。

## 17. 市场机会报告复核与当前优化（2026-11-30）

- 决策：维持 `CONDITIONAL_GO / low confidence`。报告支持低成本继续打磨 beat sketchpad，不支持据此扩大投入、预测流量/收入或把产品扩为完整 AI 音乐平台。
- 证据边界：报告没有实际测到关键词量、SERP 或竞品流量；TAM/SAM 的量级估算没有测量依据，不作为路线图输入。`ev_...` 编号缺少可逐条复查的来源 URL、采集日期与快照；Soundation 的免注册模板页不能证明保存功能被注册墙挡住。市场研究中的推断与观察到的功能分开记录。
- 本轮产品改动：使用 Plausible 事件 `task_start`（每次页面加载周期至多一次，来源为 grid、play_button、preset、share_link、generator、keyboard、kit、tempo、swing、energy、sound_preview、share、saved_project、save_project 或 export）、`first_groove`（页面加载后 60 秒内至少 4 个未静音步点且播放启动，每次页面加载周期至多一次）、`task_complete`（客户端生成 MIDI/WAV 文件后）和 `export`（WAV 文件生成并发起下载后）；另保留模板载入、生成、音色套装、分享链接等操作事件。实现的 `task_start` 来源会随产品使用继续校准。
- 指标解释：事件只发送有限枚举、步点数量、BPM、使用轨道数、格式、时长、导出起点等属性，不发送工程名、节奏 pattern、音频内容或用户标识。`task_complete` 与 `export` 表示浏览器已生成文件并发起下载，不代表用户设备确认保存；`first_groove` 是“听到一个有节拍的草稿”的行为代理，不等于用户创作质量或原创完成度。匿名事件不能替代目标用户试听反馈或 GSC 搜索验证。
- 当前优先级：①收集节奏/音色的目标用户试听反馈；②用站内事件和 GSC 实际查询验证“试听→编辑→导出”及获客入口；③若用户证实合成音色是主要阻碍，再做小规模、来源与授权可追溯的采样音色验证。当前不宣称商用素材授权，也不先建完整音色库。
- 后续门槛：AI 节奏生成、完整音频生成仍须分别验证用户需求、质量、接入、成本和权利；人声、配音、音效维持 Phase 4，不进入本期功能或首页承诺。免费工具/竞品订阅价格不作为本站付费意愿证据，收费方案等留存与付费意愿获得直接验证后再评估。
- 发布边界：本地待推送提交中另有 Waffo 结账、授权密钥和邮件发放改动；本次报告没有验证本站转化率或付费意愿。发布该批收费流程前，应单独完成正式环境商品/授权/退款与完整支付链路验收，不把本轮市场报告当成收费需求证明。

## 18. 产品方案 1.3 对照与采纳边界（2026-11-30）

- 采纳为方向性目标：免注册使用、打开即可试听、在浏览器编辑并导出、可本地续存；“首屏 60 秒取得第一个节奏结果”作为待验证体验目标。方案文档中的状态字段或自动开工说明不视为已获批准的实现指令。
- 先修正策略证据口径：方案称已验证竞品在导出/注册/授权上的短板，但又注明未核验竞品域名；市场机会报告也未读取 SERP。竞品差异只能列为假设，逐站实测后才能写成对外结论。
- 当前规格事实：生产源代码为 8 轨、32 步双小节；BPM 60–160，Swing 0–50%；有本地合成音色和 MIDI/WAV 下载；工程保存在浏览器 localStorage，可通过分享链接传递。当前没有三连音模式、下载/导入专用工程文件或 12 套已核验商用采样 kit。
- 冲突待决：方案同时写核心免费无墙与最终配置 `requiresAuth=true`、`requiresBilling=true`；商业模式要求月订阅与商用 kit 授权，但本地价格页/结账实现是 Waffo 的一次性 $19 lifetime license，付费解锁合成 kit、无限本地保存和 24-bit WAV；当前报告没有证明本站用户付费意愿，也没有提供采样 kit 授权链。不得把订阅、商用素材权或“可商用 beat”写成已确定能力。
- 先做的路线：测量首次试听/播放、第一次编辑、节奏结果、保存与导出；收集目标用户的主观听感；实测手机核心流程和真实竞品。等结果支持后再定：是否增加音色素材、是否调整 BPM/velocity/工程文件能力、以及收费模型。付款 `checkout/purchase` 与 Stripe webhook 指标暂不按方案上线；当前接入方为 Waffo，需另行验证生产链路和数据边界。
- 页面范围：方案内 12 条路线与当前已生成 40 页的站点不同。现有页面不批量删除或改 noindex；后续按真实搜索查询、重复度和用户任务逐页审查，再决定保留、整并或新增。

## 19. 设计方案评审与落地边界（2026-11-30）

- 评审对象：本地未跟踪文件 `设计方案`。它是设计参考和验收草案，不把其中的自动开工、发布、收费或素材使用描述当作单独授权。
- 可吸收的交互目标：打开就有可试听的示例节奏；播放/暂停状态明确；步点有按下、播放位置和声音反馈；BPM 快选带有音乐语境；保存状态、清空/撤销、帮助指引和导出入口清楚；控件有足够触控面积、可见键盘焦点与读屏状态。这些应对照现有功能逐项验收，不能仅凭设计稿记为完成。
- 视觉方向需尊重已确认偏好：用户此前明确偏好 Splice 的视觉。设计稿建议的深石油蓝 + 琥珀色，与当前深色 + lime 系统不同；暂不整站换色。优先沿用现有 Splice-inspired 暗色与 lime 品牌层级，评估其“工具即首屏、饱和色作舞台、网格作为视觉主角”的构图建议。若要换主色，先做可视对照再决策。
- 规格以当前产品事实为基线：现有工具为 8 轨、32 步双小节，BPM 60–160、Swing 0–50%，使用浏览器合成音色；设计稿中的 16×8、BPM 60–240、Swing 0–60%、三连音和逐步力度不覆盖现有规格。不得为了贴合文案而缩短网格或把尚未实现的三连音/连续力度写成现有能力。离格节奏控制和更细力度列为体验候选，先用目标用户试听反馈判断价值。
- 声音与素材边界：设计稿的“真实采样名”、采样 kit、演示 KRNE kit、照片资产均不能据此视为本站已拥有。当前是本地合成音色；`asset_plan` 的来源链接为空，`open-collection` 不是可核查的许可证。未补齐每项素材的来源、许可范围和署名要求前，不引入素材或作授权宣传。
- 竞品对比待复核：设计稿关于 Splice、BandLab、Soundtrap 的登录墙、下载格式、Cookie 遮挡、手机横向滚动和 playhead 等结论，须用同一日期的真实页面流程截图/记录复验，再用于差异化决策或对外文案。单张静态截图不足以证明完整能力、价格或免费层限制。
- 收费与工程文件列为决策项而非本轮实现：设计稿的订阅、Stripe、12 套付费素材、证书数量与现有 Waffo 一次性授权方案冲突，也缺少已核验素材许可和本站付费意愿证据；本轮不据此改价格、登录墙或结账。设计稿提出的 JSON 工程下载/导入可以在核心试听/编辑/导出流程验证后评估；现有本地保存和分享链接不能说成已有文件导入/导出。
- 建议开发顺序：①按当前线上版本复核示例节奏、播放/暂停、BPM 预设、模板卡、帮助、清空/撤销与手机编辑流；②只修复被复测发现的清晰度/触控/反馈问题；③收集听感评价后决定是否试做更细力度、三连音或授权清晰的采样音源；④再讨论独立工程文件及商业方案。搜索排名、竞品优势和“首屏 60 秒完成”均是待测结果，不作为已达成结论。
