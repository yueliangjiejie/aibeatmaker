# T2 · Waffo 订阅商品配置清单（业主后台操作手册） — 2026-12-06

作者：ShipSite（只读研究）。所有事件字符串与机制均核对自 Waffo 官方文档
（docs.waffo.ai：features/subscriptions.md、features/discounts.md、features/checkout.md、
api-reference/webhooks.md，2026-12-06 抓取），未凭记忆臆造。文档明言事件名"可能变化、
以 Dashboard 为准"，故每一步都标注了核实动作。

## 0. 前置

- 商户后台：pancake.waffo.ai → 店铺 **Aibeatmaker**（STO_5K5hEBAM856KvbzUxr7V07）。
- 现状：买断商品（$19 一次性）在售，webhook `https://aibeatmaker.org/api/license/webhook`
  已在生产模式配置（App 授权 All repositories、LIVE 公钥已验证）。
- 价格 $9.00/月（业主 2026-12-06 拍板，Creator 月付 only）；年付档与首月促销延后到转化数据出现后，未拍板不建。

## 1. 商品结构：订阅是两个商品

Waffo 文档确认："Each separately purchasable option (e.g., monthly vs yearly) is its
own product"。支持周期：weekly / monthly / quarterly / **yearly**。

| 商品名 | 类型 | 周期 | 价格 | productMetadata |
| --- | --- | --- | --- | --- |
| Beatmaker Pro Monthly (Creator) | 订阅 subscription | monthly | $9.00/月 | `beatmaker_product_id = bm_pro_sub_m` |
| ~~Beatmaker Pro Yearly~~ | 年付档延后（转化数据出现后再建）| yearly | 待定 | `bm_pro_sub_y`（届时） |

**必做**：商品 metadata 加 `beatmaker_product_id` 键。现有 Worker 的 `matchProduct()`
按 `storeId + productMetadata.beatmaker_product_id + currency=USD` 匹配（src/license.js），
订阅扩展应沿用同一约定，避免依赖易变的 productName。

## 2. 生命周期 webhook eventType 字符串（开发按此处理）

**文档警示（原文）**："Specific webhook event names are not listed here as they may
change"——以下字符串来自 docs 两处页面（webhooks 参考页 + subscriptions 页）的并集，
**上线前必须在 Dashboard → Settings → Webhooks 页逐字符核对**：

| 生命周期 | eventType（webhooks 参考页） | 语义/开发要点 |
| --- | --- | --- |
| 订阅开始 | `subscription.activated` | 首次付款生效；**plan change 不触发它** |
| 付款成功（含续费） | `subscription.payment_succeeded` | 每个成功扣款周期都会发；据此续 `current_period_end` |
| 续费 | `subscription.renewed` | 与 payment_succeeded 语义重叠，以 Dashboard 实际为准 |
| 取消已排期 | `subscription.canceling` | 期末取消模式：**用户在期末前仍拥有全部权益** |
| 取消完成 | `subscription.canceled` | 权益终止 |
| 撤销取消 | `subscription.uncanceled` | canceling → active；恢复访问 |
| 扣款失败（dunning 开始） | `subscription.past_due` | 进入宽限期逻辑 |
| dunning 成功 | `subscription.recovered` | 回到 active |
| 计划变更排期/生效/失败 | `subscription.plan_change_scheduled` / `plan_changed` / `plan_change_failed` | 单档位阶段暂不涉及 |
| 退款 | `refund.succeeded` | 已在处理；**注意：退款不会自动取消订阅**，须另行取消 |

签名机制与买断完全相同：`X-Waffo-Signature: t=<ms>,v1=<base64>`，RSA-SHA256 over
`${t}.${rawBody}`，生产/测试各一套平台密钥；`X-Environment` 头区分环境。幂等去重键
`(eventType, eventId)` 沿用现有 `pro_license_events` 模式。

## 3. 免费试用 vs 新人券（配置建议）

**试用（Dashboard 商品页 toggle）**：
- 支持：试用开关 + 天数；可选付费试用（`trialAmount` 字段，逐币种、须低于正价）；
  平台按 buyerIdentity 跨商户计算每个买家可用试用天数上限，超额自动回落。
- **建议：上线时不启用试用**（SUBSCRIPTION_PLAN §3 结论）。理由：试用天数上限的
  跨商户规则不可控、无卡试用意图弱；改用 $0.99 首月券（下条）保留付费意图信号，
  且能进 bet_2 转化口径。日后数据不好再开 7 天试用（文档推荐区间 7–14 天）。

**新人券（Dashboard → Coupons）**：
- **【2026-12-06 拍板：上线不带首月促销券，机制留档备后】** 建券参数（启用时）：作用域
  **"first period only"（仅首期）**——文档确认订阅折扣作用域可选 "首期 / N 期 / 整个订阅"，
  务必选首期（选"整个订阅"=永久降价）。形式：固定金额（per-currency 填 USD）或百分比。
- 码类型：Public code（公开码），每客户限 1 次，总上限与过期日到时按拍板定。
- 环境隔离：**test 环境的券在 live 不可用**，生产券要在生产模式下重建。
- 结账自动带券：链接追加 `?discount_code=<CODE>`。
- 兼容性：现有 WSL7DAP6 绑定的是买断商品，与订阅券互不冲突。

## 4. 测试模式注意事项

1. 店铺顶部 **测试模式开关** 切到 Test 后创建/编辑的均为测试环境对象（商品、券、
   webhook 各自独立）；生产配置不受影响。
2. 测试卡号：`4576 7500 0000 0110`（Visa）/`2226 9000 0000 0110`（MC），任意未来
   有效期 + 任意 CVC；拒卡测试 `4576 7500 0000 0220`。
3. webhook 事件按环境签名：测试事件用测试密钥对——我们的 Worker 只配置了生产公钥，
   测试事件验签返回 401 **属预期**，不要为了测试绿而把测试公钥也配上（代码会拒绝
   test-mode 事件履约）。
4. 测试路径建议（test 模式内全跑一遍再上生产）：订阅月付 → 验证 `activated`/
   `payment_succeeded` 到达 → 触发取消 → 验证 `canceling`（权益仍在）→ 期末到期
   → `canceled`；再测一次 dunning（`past_due` → `recovered`）。续费可用订阅管理
   操作模拟推进。
5. 结账链接形如
   `https://pancake.waffo.ai/store/<store-slug>/product/<PRODUCT_ID>?type=subscription&currency=USD`
   （订阅商品的 type 参数为 subscription，以创建后"购买链接"按钮给出的为准）。

## 5. 业主操作顺序（清单）

1. [ ] （可选先行）Test 模式创建两个订阅商品（月/年），配 `beatmaker_product_id` metadata
2. [ ] Dashboard → Settings → Webhooks **核对订阅事件实际字符串**（截屏存档，回传给开发）
3. [ ] test 券创建（首期 $0.99 或对应折扣）→ 测试结账走通试用/取消/恢复
4. [ ] 业主拍板 T1 价格 → 生产模式创建两个正式订阅商品（价格按拍板数）
5. [ ] （延后）首月促销券——转化数据出现后再配置
6. [ ] 通知开发（Codex）用确认后的事件字符串接 `src/subscription.js`
7. [ ] 内测通过（真实订阅→取消→到期）→ 定价页双 tab 上线

## 6. 诚实披露

- 事件字符串的两处来源存在覆盖差（webhooks 参考页列了 `canceling`/`uncanceled`/
  `renewed`/`activated`，subscriptions 页未列且警示可能变化）——**以你 Dashboard
  Webhooks 页显示的为准**，这是唯一的权威源。
- 订阅折扣"首期 only"的文档表述明确，但**订阅商品 + 券 + 结账链接**的组合行为建议
  在 test 模式实际下一单验证（文档未展示该组合的端到端截图）。
- Customer portal（买家自助取消/恢复/发票）是 Waffo 自带能力，无需我们开发；
  取消是"期末生效"模式，条款措辞要与之一致（"cancels at the end of your billing
  period"），不要写"立即取消"。
