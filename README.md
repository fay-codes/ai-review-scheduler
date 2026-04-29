# A&I Guidelines & Articles Review Scheduler

A Node.js CLI that generates a personalized weekly schedule for reviewing the latest allergy and immunology guidelines, society statements, and key journal articles.

Pulls recent journal publications via PubMed E-utilities (JACI, Allergy, Clin Exp Allergy, Clin Exp Immunol) and merges them with a hand-curated seed list of high-impact guidelines and society statements. Items are ranked by guideline > society statement > landmark article > journal article, weighted by source credibility and recency, then allocated into Mon/Wed/Fri study slots that rotate across A&I subspecialties (PID first).

Outputs Markdown (Notion paste / Obsidian vault drop), JSON, CSV (Notion DB import), or HTML.

## Requirements

- Node.js >= 20 (uses built-in `fetch` and `node:util` `parseArgs`)

## Quick start

```bash
node src/index.js                              # markdown to stdout, this week
node src/index.js --format html --output sched.html
node src/index.js --subspecialty primary-immunodeficiency
node src/index.js --max-items 5 --fetch-fresh
node src/index.js --no-network                 # offline, seed-only
```

## CLI

```
ai-review [options]
ai-review mark-reviewed <id>...

Options:
  --week <YYYY-MM-DD>      Week start date (default: next Monday)
  --subspecialty <name>    Focus subspecialty (default: rotates by ISO week)
                           primary-immunodeficiency, drug-allergy, food-allergy,
                           anaphylaxis, urticaria-angioedema, atopic-dermatitis,
                           rhinitis, immunotherapy-biologics, or "all"
  --format <fmt>           markdown | json | csv | html  (default: markdown)
  --output <path>          Write to file instead of stdout
  --max-items <n>          Max items in schedule (default: 10)
  --fetch-fresh            Bypass 24h cache, re-fetch from PubMed
  --no-network             Skip network sources (seed only)
```

## Behavior

- **Subspecialty rotation:** ISO week number mod 8, starting at primary immunodeficiency (index 0). Override with `--subspecialty`.
- **Caching:** PubMed responses cached in `.scheduler-cache/<sha1>.json` for 24h. `--fetch-fresh` bypasses.
- **Reviewed tracking:** `ai-review mark-reviewed doi:10.x/y pmid:12345` appends to `reviewed-items.json`. Future runs filter those items out.
- **Graceful fallback:** If PubMed is unreachable, the seed file (`data/seed.json`) still produces a usable schedule.

## Curated seed

`data/seed.json` holds the guidelines/society-statements/landmarks layer (these don't have stable public feeds, so they're curated by hand). Add new entries as guidelines drop:

```json
{
  "id": "eaaci-anaphylaxis-2025",
  "title": "EAACI Anaphylaxis Guideline 2025 Update",
  "type": "guideline",
  "source": "EAACI",
  "date": "2025-11-15",
  "url": "https://...",
  "subspecialty": "anaphylaxis",
  "readMin": 12,
  "weight": 1.0
}
```

`type` is one of: `guideline`, `society-statement`, `landmark-article`, `journal-article`.

## Recurring runs

Pair with `cron`, `launchd`, or Claude Code's `/loop`:

```bash
# Every Sunday at 6pm: write next week's schedule to a Notion-importable CSV
0 18 * * 0  cd /path/to/repo && node src/index.js --format csv --output ~/Notion/ai-review.csv
```

## Claude Code skill

A wrapper skill at `.claude/skills/ai-review-schedule/SKILL.md` lets you trigger the CLI from a Claude Code session ("give me this week's A&I review schedule").
