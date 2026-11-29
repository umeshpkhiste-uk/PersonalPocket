---
paths:
  - "frontend/app/**"
  - "frontend/src/components/**"
  - "frontend/src/theme.ts"
---
# Code style: screens and components

- Colours come from theme tokens (light + dark in `src/theme.ts`) and `glassStyle(colors)`. Never hardcode a surface or text colour, or dark mode breaks. Category tints are the only exception.
- Never pass a shared or getter-based object as a style. React Native deep-freezes styles in dev and throws "property is not configurable" on phones; the web never shows it. Build styles in `makeStyles` or return fresh objects.
- Pop-ups use `FrameModal` (`components/shared`), never the RN `Modal`, so they stay inside the desktop phone frame.
- Back buttons use `goBack(fallback)`, never `router.back()`, which breaks after a web refresh.
- Text must fit at 320px width. Check 320, 375 and 412px before shipping UI changes (the `verify-web` skill).
- New components go in `components/auth|dashboard|records|shared`. Imports use the `@/src/...` alias.
- Categories: always go through `listCategories`, `categoryMeta`, `recordsOf` and `withRecords`. Never use `CATEGORY_META[id]` or `data[id]` directly.
