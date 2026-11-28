# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-11-28 · The save-open acceptance sample "open-restores-project" ships a corrupt project file (its base64 decodes to malformed JSON); a valid replacement was proposed via propose_sample_amendment (valid project: 96 BPM, Acoustic  — why: The platform-authored sample byte string `eyJicG06OzYs…` cannot parse, so the tool must reject it ("not a Beatmaker project") and the case would fail for the right reason; QA's arbiter decides on the amendment, and the hedge (save-status always carries "… · 96 (from run_a5dd0810-450)
- 2026-11-27 · render_draft 的首屏图未能出图：Cloudflare 浏览器三轮全忙（site_browser_busy）。已保存并 self_check 通过的首屏草稿（含 390px 网格修复：@media(max-width:520px) 下 .grid 缩至 58px 标签列+16 列、gap 3px、无横向滚动）随设计契约交接，构建阶段按该草稿复核首屏即可，不必重画。 — why: 平台浏览器资源占用是暂时的平台缺陷，不是设计缺陷；草稿本身已通过源码级自检。 (from run_e1c92901-a68-design)

## Lessons
_(none yet)_
