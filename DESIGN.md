# DESIGN.md — Ma Voiture Aménagée (`mva-app`)

Permanent visual design reference for **Ma Voiture Aménagée**: a **warm, ultra-clean editorial minimalist** interface centered on prose and the author's real photographs.

---

## 1. Guiding Principles

- **Warm editorial minimalism**: gallery off-white paper (`#fafaf8`), rich charcoal ink (`#141413`), crisp white surfaces (`#ffffff`), and fine architectural hairlines (`#e6e4de`).
- **One action accent**: editorial blue `#234e9b` (soft tint `#edf2fb`) reserved for calls to action and lead boxes (`SummaryBox`, Léo chips). Error red `#b3261e` reserved for warnings and cautions.
- **No gratuitous decoration**: no glassmorphism, no decorative gradients, no parallax. Only primary photographs carry a subtle optical `1px` outline and a soft depth shadow.
- **Specification first**: all `DS-*`, `HOME-*`, `PAGE-*`, and `DEC-*` rules of `mva-app` remain authoritative.

---

## 2. Color Palette

### Light Scheme (`data-theme="light"`)

| Role              | MUI Variable                             | Value                 |
| ----------------- | ---------------------------------------- | --------------------- |
| Primary / Ink     | `--mui-palette-primary-main`             | `#141413`             |
| Secondary Text    | `--mui-palette-text-secondary`           | `#5a5853`             |
| Page Ground       | `--mui-palette-background-default`       | `#fafaf8`             |
| Surface           | `--mui-palette-background-paper`         | `#ffffff`             |
| Soft Fill / Hover | `--mui-palette-background-fill`          | `#f1efe9`             |
| Hairline Divider  | `--mui-palette-divider`                  | `#e6e4de`             |
| Action Accent     | `--mui-palette-secondary-main` / `light` | `#234e9b` / `#edf2fb` |
| Error / Caution   | `--mui-palette-error-main` / `light`     | `#b3261e` / `#fdf0ef` |

### Dark Scheme (`data-theme="dark"`)

- Ink `#f4f3ef` · Text `#ecebe6` · Secondary `#a4a29b`
- Ground `#0f0f0e` · Surface `#171715` · Soft fill `#22211e` · Hairline `#282723`
- Accent `#9ec0f5` (`#1a2538`) · Error `#f2b8b5` (`#351d1c`)

---

## 3. Typography & Rhythm

- **Sizes** (`theme.tsx`, DEC-447): the sizes of before the redesign, which the author prefers: small and quiet. A component never sets its own size for a title or a paragraph.
- **Headings (`Source Serif 4`, weight `400`, optical size `opsz`)**:
  - `h1` (`PageHead`): centered italic, `36px`, `line-height: 1.05`, `text-wrap: balance`.
  - `h2`: `27px`, `line-height: 1.2`, `letter-spacing: -0.025em`, `text-wrap: pretty`; `h3`: `20px`.
- **Body & UI (`Instrument Sans`)**:
  - Text: `16px`, `line-height: 1.6` (`1.65` in an article), `660px` reading column, no bold in practical sheets (`DEC-268`).
- **Structured Surfaces (site-wide)**:
  - Bordered white paper containers (`#ffffff`, `1px` `#e6e4de`): `18px` radius for lists (`SectionList`, `CardList`, `Folds`, `SafetySign`, inline and shop tiles), `16px` for bed layout cards (`DrawerCard`), `14px` for control panels (`TableOfContents`, `PlainAccordion`, `ChoiceList`, `SummaryBox`).
  - Mouse-only hover (`@media (hover: hover) and (pointer: fine)`): warm `#f1efe9` fill (no title underline on tiles) and subtle `scale(1.04)` thumbnail zoom.
