# T1 v2 · Creator $9/月 订阅——现行实现映射细节 — 2026-12-06

业主已拍板：采纳原方案的 **Creator $9/月** 订阅设计（v1 价格推导稿
`T1_SUBSCRIPTION_PRICING_RECOMMENDATION_2026-12-06.md` 相应作废，文首已标注）。
本文交付三件事：① 证书签发机制设计；② 12 套 kit 补齐排期；③ 契约定稿更新说明
（T3 第二轮已完成）。T2/T4 已按拍板结果对齐。

## 定稿模型速览（业主 2026-12-06 拍板）

| 线 | 价格 | 权益 | 边界 |
| --- | --- | --- | --- |
| Pro 买断 | $19 一次性（WSL7DAP6 半价 $9.50 首 100） | 购买时点的全部商用 kit 永久 + 逐套证书 | 不含上线后每月新 kit |
| Creator 订阅 | **$9/月，上线只开月付** | 全部 kit + 每月新增 + 每月 30 张商用许可证书 | 年付与首月促销待转化数据再加 |
| 免费档 | $0 | 全功能工具不变 | 不动摇 |

Kill 线不变：12 周转化 < 0.5% → 重估付费理由。上线文案**只承诺已存在的内容**。

## ① 商用许可证书签发机制设计（给 Codex 的实现规格）

### 权益判定（证书签发的前置门）

| Waffo 状态 | 证书可签发？ | 说明 |
| --- | --- | --- |
| active | ✅ | 正常计费周期内 |
| canceling | ✅ | Waffo 期末取消语义：**canceling = 权益持续到期末**（官方文档确认） |
| past_due | ⚠️ 建议暂停新签发 | 宽限期语义：已签发证书继续有效，恢复（`recovered`）即恢复签发。**此为决策点，请业主/Codex 确认** |
| canceled / 到期 | ❌ | 停止新签发；已签发证书**永久有效**（append-only，见下） |

### 月度 30 张的计量方式

1. 计量键 = **订阅订单 ID**（Waffo `orderId`，买断与订阅订单空间隔离）。
2. D1 表 `creator_certificates`（append-only）：`cert_id`、`subscription_order_id`、
   `kits_json`（本次证书覆盖的 kit 清单）、`issued_at`、`license_hash`（防篡改指纹）、
   `cert_number`。
3. 每次签发前 `SELECT COUNT(*) WHERE subscription_order_id=? AND issued_at >=
   current_period_start`；≥30 → 工具内如实提示「本月证书配额已用完，下个计费周期恢复」，
   工具与导出功能**完全不受影响**（沿用契约的"不伪造耗尽"原则）。
4. 周期起点 `current_period_start` 由 `subscription.payment_succeeded` /
   `subscription.renewed` 事件刷新（事件乱序按 `(eventType, eventId)` 幂等，沿用
   现有 `pro_license_events` 模式）。

### 订单号关联格式

```
证书编号 = BM-<订阅 orderId 尾 6 位>-<yyyymm>-<两位序号>
示例     = BM-4a1b2c-202612-07
```

证书体（邮件 + 在线激活态）包含：订阅订单 ID 全文、覆盖 kit 清单、签发日期、
`license_hash`、支持链接。邮件通道复用 Resend（`pro-keys@aibeatmaker.org` 发件人
已上线）。签发行为写两处：`creator_certificates` 行 + Resend 发信，二者以
delivery-token 模式防重复（沿用 `pro_license_orders.delivered_token` 的现有实现）。

### 取消后证书保留的判定

- 证书表 **append-only**：签发写入路径**不校验**订阅当前状态——证书一经签发即
  不可变记录，`subscription.canceled` / 到期**不触发任何撤销**。
- 撤销逻辑只存在于买断退款路径（`refund.succeeded` → revoke，现有实现），
  Creator 订阅退款/取消**不回溯**已签发证书——与业主规格一致，也与
  Waffo "退款不改变订阅状态"的行为正交。
- 条款同步：Creator 证书条款写"已签发的商用许可证书在订阅取消或到期后仍然有效"。

### 与现有实现的衔接

- `matchProduct()` 的 `storeId + productMetadata.beatmaker_product_id + USD` 匹配
  沿用（T2 已给订阅商品建议 metadata：`bm_pro_sub_m`）。
- 单档位阶段不涉及 plan_change 事件组；`plan_change_*` 处理留空即可。
- 买断（Pro）路径完全不变：lifetime key + 逐套证书照旧，grandfathering 承诺兑现。

## ② 12 套 kit 补齐排期（现状 6 套 → 目标 12 套）

| 时间 | 动作 | 累计 kit |
| --- | --- | --- |
| 2026-12（现在） | 6 套 Pro kit 在售；Vol.2–4 启动 CC0 选源与打包 | 6 |
| 2027-01 | Vol.2 Trap Hats & Rolls（P0，搜索需求最强） | 7 |
| 2027-02 | Vol.3 Dembow / Reggaeton Percussion（P1） | 8 |
| 2027-03 | Vol.4 Afrobeat Percussion（P1） | 9 |
| **2027-03** | **订阅上线门（储备 ≥3 达成）**：Creator $9/月开卖，文案承诺"9 套 + 每月新增" | 9 |
| 2027-04 | Vol.5 Lo-fi Dust Vol.2（P2） | 10 |
| 2027-05 | Vol.6 Four-on-the-Floor House（P2） | 11 |
| 2027-06 | Vol.7（主题按上线后 GSC 数据定，T4 框架复用） | **12 ✅ 达标** |
| 2027-06 后 | 每月 1 套节奏持续；此时评估年付档与首月促销（拍板时延后的两项） | — |

排期假设：CC0 选源→打包→QA→授权标注 单套产能 = 1 个月（SUBSCRIPTION_PLAN §5 的
内容线约定）；任一月掉档则上线门顺延，**不上线断粮的订阅**。

## ③ 契约定稿更新说明（T3 第二轮，已完成）

第一轮（买断-only 中间态）之上，本轮按业主定稿再修正 16+7 处：

- `产品方案` 16 处：L11 拍板横幅、L19 变现双线、L29 价值分界双线（买断/Creator
  各自的 kit 与证书表述）、L47 双括号笔误+12 套目标、L54 Creator 解锁全部、L75
  内容线目标 12 套、L113/L115 权益与定价定稿、L139/L144/L158 路由与文案、L152/L153
  证书双轨（Creator 月 30 张配额 + Pro 逐套）、L180 事件归因 `plan=creator|buyout`、
  L195 双括号笔误+订阅验收项、L235 断词修复（第一轮替换留下的
  "certificates ammercial" 损伤）+ 定稿表述。
- `设计方案` 6 处：定价页 Pay Once / Subscribe 双 tab 叙事、Creator $9 卡片、
  "worth $9 a month" 定稿问句、Creator one-liner/link。

第二轮后两份契约与 COORDINATION.md 2026-12-06 基线、SUBSCRIPTION_PLAN.md、
T1/T2/T4 交付物**口径一致，无互相矛盾**。

## 拍板后的剩余依赖（非 ShipSite 职责，列出供对表）

- 业主：Waffo 后台建订阅商品（月付 $9）与 Test 验证（T2 清单 §5）。
- Codex：`src/subscription.js` + D1 migration 0002（`pro_subscriptions`、
  `creator_certificates`）+ `/api/license/verify` 扩展（返回权益类型与到期）+
  客户端 `PRO · RENEWS <date>` 状态 + 定价页 Pay Once | Subscribe 双 tab +
  条款自动续费/取消段落。**本文 ① 的规格即其实现输入。**
