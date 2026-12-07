# ShipSite 内容线文案包 + 外联代拟 — 2026-12-08

Author: ShipSite line (ZCode session)。依据：owner 批准的 GEO 审计建议
（GEO_SEO_BASELINE_AUDIT_2026-12-07.md 第五节）。本文件是**落地前文案包**：
推送 `13df187` 完成前不改任何被跟踪文件；推送完成后 ShipSite 在
COORDINATION.md 登记 ownership，再把「即贴即用」块写进 blog-pages.mjs，
过门禁后 handback。所有英文文案遵守站内诚实口径（浏览器合成、两小节、
免账号、不生成旋律/和弦、采样为 Pro 内容）。

---

## 项目 1 · 家庭三帖「工具无关直接回答」段（GEO 可抽取）

位置：每帖 `intro` 段之后新增一节（`<section>` + `<h2>`），先给独立成立的
答案，再衔接本站工具。三段互不重复，覆盖不同查询簇。

### 1a. beat-making-for-parents（指向 "how to beat making for parents" 等问句簇）

```html
<section>
  <h2>The short answer for parents</h2>
  <p>Yes — parents can absolutely start making beats, and the realistic way is
  short, template-first sessions: pick a ready-made two-bar pattern instead of
  a blank page, let your kid change three things in it (a kick move, a louder
  snare, a faster tempo), and keep every session under fifteen minutes. No
  instrument, music theory, or software install is required — a browser beat
  maker on the family laptop covers the whole routine. This guide walks the
  shared parent-and-kid version step by step; if you want the one-minute
  summary, it is: choose a style together, tap squares to reshape the loop,
  save a copy so today's beat survives until tomorrow.</p>
</section>
```

### 1b. beat-making-tips-for-new-dads（指向 "beat making tips for parents/dads" 簇）

```html
<section>
  <h2>The short answer: tips that survive fragmented sleep</h2>
  <p>Beat making works for exhausted parents for one reason: it is pattern
  editing, not composition. The tips that matter most, in order — run on
  templates instead of inspiration, learn the one-hand keyboard pads before
  the grid, mix on headphones so a 2 AM session never wakes anyone, save a
  copy at the end of every session no matter how short, and cap each session
  at three deliberate edits. Everything else — theory, gear, full songs — can
  wait until sleep returns. Each tip below expands one of these, with the
  exact buttons that make it a thirty-second habit.</p>
</section>
```

### 1c. beat-making-for-grandparents（指向 "families/grandkids" 簇）

```html
<section>
  <h2>The short answer for grandparents and grandkids</h2>
  <p>Making beats together needs no musical training on either side: one
  person picks a starting rhythm, the other taps the colored squares to
  change it, and the loop plays back instantly so every edit is heard, not
  explained. Ten minutes is a full session. The sounds come from the browser
  itself — nothing to install, no account, no ads aimed at the kids — so the
  whole activity fits in one visit, on one laptop, even over a video call.
  The rest of this guide turns that into a step-by-step tradition you can
  repeat every visit.</p>
</section>
```

事实核对：全部引用能力（模板、32 步网格点击、免账号、浏览器合成、
无广告、保存）均为已上线免费层行为；无新增承诺。

---

## 项目 2 · 808-slide-tutorial「DAW-neutral 概念块」（进入 AI 引用位）

位置：正文第 1 节（Know the ingredients）之前或 intro 后，作首节。

```html
<section>
  <h2>What an 808 slide actually is</h2>
  <p>An 808 slide (also called a glide) is one long bass note that starts at
  one pitch and bends into the next instead of restriking: the note keeps
  sounding while its pitch travels. Producers build it two ways — every DAW
  with a monophonic bass instrument has a glide or portamento setting, or,
  as in FL Studio, you draw a dedicated slide note so the previous note's
  tail slides into the target. What makes a slide musical is the same
  everywhere: the arrival note keeps its own length, and the travel time is
  short — an eighth of the arrival note or less. This guide practices the
  placement skill first on a browser grid, then hands the pattern to your
  DAW as MIDI, where the pitch glide itself gets programmed with your own
  808.</p>
</section>
```

事实核对：本站网格只做单音高 sketch（不实现滑音），正文第 5 节已有
"give the 808 actual pitches and glides, which a single-pitch sketch grid
cannot do" 的既有表述——新块与此一致，无矛盾。

---

## 项目 3 · 教师课堂页提案（新页，需 owner 拍板后建）

- 建议形式：blog-pages.mjs 新帖，slug `beat-making-lesson-plan-for-teachers`。
- 目标簇："how to beat making for elementary students"、音乐课稳定拍教学
  （当前被 Soundtrap Edu / 音教博客占据）。
- 差异化：免账号（学校设备即开即用）、本地合成（无广告、无外链内容，
  课堂合规）、投影一台即可、学生成果可导出 MIDI 交给家庭。
- 拟 title/h1/meta：

```text
title: Beat Making Lesson Plan for Teachers — One 45-Minute Class, No Sign-Up
description: A ready 45-minute elementary beat-making lesson plan: steady
beat warm-up, two-bar drum pattern on a free browser grid, pair work, and
MIDI export — no accounts, no installs, no ads.
eyebrow: LESSON PLAN · ELEMENTARY MUSIC
h1Lead: 'A beat making lesson plan for teachers:'
h1Em: 'one class period, zero setup'
```

- 正文骨架（7 节）：Why beats first（稳定拍是课标起点）→ 课前 5 分钟准备
  （一台投影/大屏，开模板）→ 10 分钟全班热身（数拍 + 指认 kick/snare）→
  15 分钟双同桌协作（一人选模板一人改三格，轮换）→ 10 分钟小组展示（每
  组播两小节，说一个改动理由）→ 5 分钟导出与收尾（MIDI 存档）→ FAQ
  （设备不足怎么办/班级规模/年级适配/与稳定拍课标的关系）。
- 合规口径：免账号=不收集学生数据；广告无、聊天无（既有事实）。

---

## 项目 4 · best-free-online-beat-makers「真实对比化」改法

- 目标：让该页从"自家自夸"变成 AI 引擎愿意引用的**有用对比**。
- 收录（本审计实际发现、均免费可试）：Chrome Music Lab、Incredibox、
  BeepBox、drumbit.app、Musicca、Onemotion、VirtualDrumming、ButtonBass、
  Make-a-Beat.com、DinoLoop + 本站。
- 结构改法：加一张对比表（列：免账号/可编辑网格/导出格式/MIDI 支持/
  适合年龄/移动端），逐项如实标注；本站一行如实写（导出 MIDI+浏览器
  合成 WAV、32 步、免账号；采样 kit 为 Pro 一次性买断）。每家一句中性的
  "best for"（例：Chrome Music Lab — 最适合课堂快速演示；Incredibox —
  最适合低龄趣味组合；BeepBox — 最适合旋律草图；本站 — 最适合想学
  鼓模式编辑并导出到 DAW 的初学者）。
- 诚实规则：不贬低竞品、不虚构对方功能（逐家核对后再写，写不实的格子
  留空标 unverified）；页首明示"对比基于 2026-12 实测"。

---

## 项目 5 · 外联 pitch 代拟（owner 决定是否发送；ShipSite 不代发）

### 5a. 音乐教师资源博客（beccasmusicrooom / musicfromb2z / adifferentmusician）

> Subject: A free no-account beat-making tool your students can use in one class period
>
> Hi [Name], I run aibeatmaker.org, a free browser beat maker — no accounts,
> no ads, sounds synthesized locally, so it works on school devices and
> nothing about students is collected. I am putting together a 45-minute
> elementary lesson plan (steady beat → two-bar pattern → MIDI export) and
> would love your take as a music-educator voice. If it looks useful, feel
> free to list or review it in whatever format fits your site; happy to
> answer anything about how the tool works (or doesn't — it deliberately
> doesn't do melodies or chords). Either way, thanks for reading!
> [Sender = owner]

### 5b. 教育工具清单/Toolbox 维护者

> Subject: Submission for your free music-tools list — browser beat maker, no sign-up
>
> Hi, your [list name] is one of the few roundups that marks which tools
> need no account — that's exactly why I'm submitting ours. aibeatmaker.org:
> free browser beat maker, 15 editable two-bar templates, MIDI/WAV export,
> no account, no ads, works on Chromebooks. Best fit: beginners learning
> drum-pattern editing, and family/classroom use. If details are missing or
> wrong in your current listing (if any), tell me and I'll fix wording. Thanks
> for maintaining the list!

### 5c. 家长/家庭社群（Reddit r/Beatmatch、r/mpcusers 的 fatherhood 帖等）

> 不做冷推。仅在有相关讨论时以普通用户身份回应问题（"what worked for
> us: …"口径），由 owner 自行决定；建议附真实使用片段而非链接堆砌。

发送纪律：外联属对外行为，一律 owner 亲自发送；ShipSite 只拟稿。

---

## 落地顺序（推送完成后）

1. owner：`git restore --staged COORDINATION.md` → rebase 清单 → push → `npx wrangler deploy`
2. ShipSite：COORDINATION.md 登记 ownership（scope=blog-pages.mjs 五帖：
   三家庭帖 + 808-slide + roundup；教师页待 owner 拍板另立）→ 实施项目
   1/2/4 → 三门禁 → handback（教师页 pitch/提案已在本包，随 handback 决策）
3. 复测：2027-01-07 或部署后 2 周取后者。
