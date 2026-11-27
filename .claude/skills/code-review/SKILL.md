---
name: code-review
description: Review PersonalPocket changes for correctness, project-rule breaks and UI regressions. Use for /review or before shipping.
---
1. Run `scripts/check.sh` (type check, lint, tests). Any new failure is a finding.
2. Read the diff. Check each change against `references/checklist.md`.
3. For every finding give file:line, the concrete failure (input → wrong result), and a fix.
4. Write the result in the shape of `assets/report-template.md`. If nothing survives, say so plainly.
