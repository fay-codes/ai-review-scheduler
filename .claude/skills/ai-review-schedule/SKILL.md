---
name: ai-review-schedule
description: Generate a weekly allergy & immunology (A&I) review schedule pulling recent journal articles from PubMed plus curated guidelines, organized into Mon/Wed/Fri study slots rotating by subspecialty (PID-first). Triggers on "weekly A&I review", "what should I read this week (allergy/immunology)", "review schedule for JACI/Allergy", "PID/food allergy/anaphylaxis review schedule".
---

# A&I Review Schedule

Runs the local CLI at `src/index.js` to produce a weekly review schedule.

## Usage

Default (markdown to stdout, focus rotates by ISO week):

```bash
node src/index.js
```

With a specific subspecialty:

```bash
node src/index.js --subspecialty primary-immunodeficiency
```

Valid subspecialties: `primary-immunodeficiency`, `drug-allergy`, `food-allergy`, `anaphylaxis`, `urticaria-angioedema`, `atopic-dermatitis`, `rhinitis`, `immunotherapy-biologics`, or `all`.

Other useful flags:

- `--format markdown|json|csv|html` (default `markdown`)
- `--output <path>` to write to a file
- `--max-items <n>` (default 10)
- `--fetch-fresh` to bypass the 24h PubMed cache
- `--no-network` for offline/seed-only

Mark items reviewed (so they won't reappear):

```bash
node src/index.js mark-reviewed pmid:12345678 doi:10.1016/j.jaci.2025.01.001
```

## Notes for Claude

- Parse the user's intent for subspecialty, format, and output path.
- If the user says "for Notion", use `--format csv` (importable as a Notion database) or `--format markdown` (paste as a Notion page).
- If the user says "for Obsidian" or "for my vault", use `--format markdown --output <vault-path>/A&I-week-of-<date>.md`.
- Report the rendered output back. Don't summarize away the schedule — the table of items is the deliverable.
- If PubMed is unreachable, the tool still emits a seed-only schedule with a stderr warning; surface that warning to the user.
