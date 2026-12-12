---
title: "Handling Mixed RTL and LTR Direction in Bilingual Articles"
summary: "Why mixing English technical terms into Persian prose breaks word order and how Bidi isolation keeps both readable."
date: "2026-12-10"
category: "engineering"
cover: "/blog/bilingual-rtl-ltr.svg"
tags:
  - "Sample"
  - "Bidi"
featured: false
draft: false
---

Technical writing in Persian frequently mixes right-to-left (RTL) sentences with left-to-right (LTR) identifiers such as `Next.js App Router`, `Tailwind CSS v4`, or `HMAC-SHA256`. Without explicit directional isolation, the browser bidirectional algorithm can reorder tokens or misplace punctuation around numbers and hyphens.

## Why Multi-Word LTR Phrases Break

Inside an RTL paragraph, neutral characters like spaces, dots, and hyphens inherit direction from surrounding text. When a multi-word technical name contains versions or hyphens, the individual words can flip order or split across the surrounding sentence.

### Isolating Runs with the bdi Element

Wrapping each contiguous Latin or version run in `<bdi dir="ltr">` creates an isolated bidirectional boundary. The internal order of the English phrase stays strictly left-to-right while the outer sentence continues flowing naturally from right to left.

```html
<p dir="rtl">
  پیکربندی مسیرها در <bdi dir="ltr">Next.js App Router</bdi> همراه با
  <bdi dir="ltr">Tailwind CSS v4</bdi> بدون به‌هم‌ریختگی نمایش داده می‌شود.
</p>
```

## Direction Rules by Content Element

Consistent readability across headings, summaries, and article bodies comes from assigning direction by element role:

| UI Element | Applied Direction | Reason |
| --- | --- | --- |
| Persian paragraph container | `rtl` | Preserves natural right-to-left reading flow |
| Technical names and versions | `ltr` inside `bdi` | Keeps multi-word phrases and hyphens intact |
| Inline code spans | `ltr` | Protects slashes, flags, and punctuation |
| Fenced code blocks | `ltr` | Standard left-aligned code formatting |

Applying these rules consistently across headings, table-of-contents links, and article prose prevents directional glitches in bilingual layouts.
