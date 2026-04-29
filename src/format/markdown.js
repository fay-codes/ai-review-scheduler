import { TYPE_LABELS } from '../config.js';

function fmtDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function itemLine(it) {
  const title = it.url ? `[${it.title}](${it.url})` : it.title;
  return `- **${title}** [${TYPE_LABELS[it.type] ?? it.type}] | ${it.readMin} min read\n  Source: ${it.source}`;
}

export function toMarkdown(schedule) {
  const lines = [];
  lines.push(`# A&I Review Schedule — Week of ${fmtDate(schedule.weekStart)}`);
  lines.push('');
  lines.push(`**Focus:** ${schedule.focusLabel}`);
  lines.push('');
  for (const slot of schedule.slots) {
    if (!slot.items.length) continue;
    lines.push(`## ${slot.day} ${slot.time} (${slot.minutes} min)`);
    for (const it of slot.items) lines.push(itemLine(it));
    lines.push('');
  }
  if (schedule.itemCount === 0) {
    lines.push('_No items scheduled this week — try `--fetch-fresh` or widen `--subspecialty=all`._');
    lines.push('');
  }
  lines.push(`**Total this week: ~${schedule.totalMinutes} minutes across ${schedule.sessions} sessions**`);
  lines.push('');
  lines.push(`**Next week: ${schedule.nextWeekFocusLabel}**`);
  lines.push('');
  return lines.join('\n');
}
