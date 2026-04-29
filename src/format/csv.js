import { TYPE_LABELS } from '../config.js';

function esc(v) {
  if (v == null) return '';
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const HEADERS = ['Day', 'Time', 'Title', 'Type', 'Source', 'ReadMin', 'URL', 'Subspecialty', 'Priority'];

export function toCSV(schedule) {
  const rows = [HEADERS.join(',')];
  for (const slot of schedule.slots) {
    for (const it of slot.items) {
      rows.push(
        [
          slot.day,
          slot.time,
          it.title,
          TYPE_LABELS[it.type] ?? it.type,
          it.source,
          it.readMin,
          it.url ?? '',
          it.subspecialty ?? '',
          (it.score ?? 0).toFixed(3),
        ]
          .map(esc)
          .join(','),
      );
    }
  }
  return rows.join('\n') + '\n';
}
