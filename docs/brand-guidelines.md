# CampusIQ Brand Guidelines v2.0

> Last updated: 2026-12-24
> Status: Active

## Quick Reference

| Element | Value |
|---------|-------|
| Primary Color | #15803D |
| Secondary Color | #18181B |
| Accent Color | #16A34A |
| Primary Font | Plus Jakarta Sans |
| Voice | Factual, Quiet, Precise |

---

## 1. Color Palette (Daylight Studio + Neutral Dark Mode)

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Primary Forest | #15803D | Primary CTAs (Run, Submit, Sign In, Enter Contest) |
| Primary Dark | #166534 | Hover and active CTA emphasis |

### Secondary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Secondary Ink | #18181B | High-contrast secondary actions, active nav, headings |
| Accent Green | #16A34A | Accepted verdicts, live status dots, streak cells |

### Neutral Daylight Palette
| Name | Hex | Usage |
|------|-----|-------|
| Background | #FAFAFA | Main workspace canvas |
| Surface | #FFFFFF | Primary panels, tables, auth sheet |
| Chrome | #F4F4F5 | Segmented controls, secondary toolbar fills |
| Text Primary | #09090B | Headings, primary data values |
| Text Secondary | #52525B | Descriptions, metadata |
| Text Muted | #71717A | Micro labels, timestamps |
| Border | #E4E4E7 | Hairline structural separators |

### Neutral Dark Palette (`[data-theme="dark"]`)
- Canvas `#09090B`, Chrome `#111113`, Surface `#141417`, Hairline Border `#27272A`, Text Primary `#FAFAFA`, Secondary `#A1A1AA`, Muted `#8B8B95`. Zero midnight-blue tint.

---

## 2. Voice & Copy Anti-Patterns
- Never expose internal backend buzzwords ("Spring Boot cluster", "Redis ZSet", "Kafka pipelines") on user-facing sign-in or overview headers.
- Never show loud multi-color demo persona grids on `/login`; keep sandbox credentials tucked in a collapsed disclosure below the form.
