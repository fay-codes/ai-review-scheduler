#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { writeFile } from 'node:fs/promises';
import { DEFAULTS, SUBSPECIALTIES } from './config.js';
import { fetchAllJournals } from './sources/pubmed.js';
import { loadSeed } from './sources/seed.js';
import { dedupe } from './dedupe.js';
import { filterUnreviewed, loadReviewed, markReviewed } from './reviewed.js';
import { buildSchedule, nextMonday } from './schedule.js';
import { toMarkdown } from './format/markdown.js';
import { toJSON } from './format/json.js';
import { toCSV } from './format/csv.js';
import { toHTML } from './format/html.js';

const FORMATTERS = { markdown: toMarkdown, json: toJSON, csv: toCSV, html: toHTML };

function usage() {
  return `Usage:
  ai-review [options]
  ai-review mark-reviewed <id>...

Options:
  --week <YYYY-MM-DD>      Week start date (default: next Monday)
  --subspecialty <name>    Focus subspecialty (default: rotates by ISO week)
                           ${SUBSPECIALTIES.join(', ')}, or "all"
  --format <fmt>           markdown | json | csv | html  (default: markdown)
  --output <path>          Write to file instead of stdout
  --max-items <n>          Max items in schedule (default: ${DEFAULTS.maxItems})
  --fetch-fresh            Bypass 24h cache, re-fetch from PubMed
  --no-network             Skip network sources (seed only)
  -h, --help               Show this help
`;
}

async function runSchedule(opts) {
  const weekStart = opts.week ? new Date(`${opts.week}T00:00:00Z`) : nextMonday();
  if (Number.isNaN(weekStart.getTime())) throw new Error(`Invalid --week: ${opts.week}`);

  if (opts.subspecialty && opts.subspecialty !== 'all' && !SUBSPECIALTIES.includes(opts.subspecialty)) {
    throw new Error(`Unknown --subspecialty: ${opts.subspecialty}\nValid: ${SUBSPECIALTIES.join(', ')}, all`);
  }

  const seed = await loadSeed();
  const journal = opts.noNetwork
    ? []
    : await fetchAllJournals({
        days: DEFAULTS.lookbackDays,
        subspecialty: opts.subspecialty,
        fresh: opts.fetchFresh,
      });

  const reviewed = await loadReviewed();
  const pool = filterUnreviewed(dedupe([...seed, ...journal]), reviewed);

  const schedule = buildSchedule({
    items: pool,
    weekStart,
    subspecialty: opts.subspecialty,
    maxItems: opts.maxItems ?? DEFAULTS.maxItems,
  });

  const formatter = FORMATTERS[opts.format ?? DEFAULTS.format];
  if (!formatter) throw new Error(`Unknown --format: ${opts.format}`);
  const out = formatter(schedule);

  if (opts.output) {
    await writeFile(opts.output, out);
    process.stderr.write(`Wrote ${opts.output} (${schedule.itemCount} items, ~${schedule.totalMinutes} min)\n`);
  } else {
    process.stdout.write(out);
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv[0] === 'mark-reviewed') {
    const ids = argv.slice(1);
    if (!ids.length) {
      process.stderr.write('mark-reviewed requires at least one id\n');
      process.exit(1);
    }
    await markReviewed(ids);
    process.stderr.write(`Marked ${ids.length} item(s) as reviewed.\n`);
    return;
  }

  const { values } = parseArgs({
    args: argv,
    options: {
      week: { type: 'string' },
      subspecialty: { type: 'string' },
      format: { type: 'string' },
      output: { type: 'string' },
      'max-items': { type: 'string' },
      'fetch-fresh': { type: 'boolean' },
      'no-network': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(usage());
    return;
  }

  await runSchedule({
    week: values.week,
    subspecialty: values.subspecialty,
    format: values.format,
    output: values.output,
    maxItems: values['max-items'] ? Number(values['max-items']) : undefined,
    fetchFresh: !!values['fetch-fresh'],
    noNetwork: !!values['no-network'],
  });
}

main().catch((err) => {
  process.stderr.write(`Error: ${err.message}\n`);
  process.exit(1);
});
