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
_(none yet)_

## Lessons
- 2026-12-29 · On this run, a write_file batch of ~40k chars total was silently stubbed (files became 178-char fragments) while reporting success; keep each turn's total write payload under ~26k and verify sizes with wc -c after every  — why: Turn-4 batch wrote 4 files that all shrank to ~178 chars; recovered by rewriting in smaller batches. Also read_output/read_file dedupe hides content unless called with a different (offset,limit) — re-print via fresh run_command or odd ranges instead of repeati (from run_134aa8bc-209)
- 2026-12-29 · Claude Humanizer Skill 设计方向「编辑的批注桌」已定稿：红笔红 #b8273c 是唯一强色，荧光黄 #f6cf7a 只做标记不做按钮，禁用 hairline 分隔线，主按钮未就绪用 aria-disabled 保留填充并降低透明度。 — why: 首轮 render 测出 6 条阻断（hairline×5、边线对比 2.5:1、hover 无答复、pressed 未画、手机导航缺失、文字遮挡），全部已修入 visual_recipe.css 与 design_system，后续 build/QA 直接按该 CSS 执行，不要回退。 (from run_18fc2ff5-90c-design)
