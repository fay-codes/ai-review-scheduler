import { TYPE_LABELS } from '../config.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function renderItem(it) {
  const title = it.url
    ? `<a href="${esc(it.url)}">${esc(it.title)}</a>`
    : esc(it.title);
  return `<li><strong>${title}</strong> <span class="tag">${esc(TYPE_LABELS[it.type] ?? it.type)}</span> · ${it.readMin} min<br><span class="src">${esc(it.source)}</span></li>`;
}

export function toHTML(schedule) {
  const slots = schedule.slots
    .filter((s) => s.items.length > 0)
    .map(
      (s) =>
        `<section><h2>${esc(s.day)} ${esc(s.time)} <span class="meta">(${s.minutes} min)</span></h2><ul>${s.items.map(renderItem).join('')}</ul></section>`,
    )
    .join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>A&amp;I Review — Week of ${esc(fmtDate(schedule.weekStart))}</title>
<style>
:root{--fg:#111;--muted:#666;--accent:#1a5fb4;--bg:#fff;--tag:#eef2ff}
@media (prefers-color-scheme: dark){:root{--fg:#eee;--muted:#aaa;--accent:#7aa2f7;--bg:#111;--tag:#23304a}}
body{font:16px/1.55 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;max-width:720px;margin:2rem auto;padding:0 1rem;color:var(--fg);background:var(--bg)}
h1{font-size:1.5rem;margin-bottom:.25rem}
.focus{color:var(--muted);margin-bottom:1.5rem}
h2{font-size:1.1rem;margin-top:1.5rem;border-bottom:1px solid var(--muted);padding-bottom:.25rem}
.meta{color:var(--muted);font-weight:normal;font-size:.9rem}
ul{padding-left:1.25rem}li{margin:.5rem 0}
.tag{background:var(--tag);color:var(--accent);padding:1px 6px;border-radius:4px;font-size:.8rem}
.src{color:var(--muted);font-size:.9rem}
a{color:var(--accent)}
footer{margin-top:2rem;padding-top:1rem;border-top:1px solid var(--muted);color:var(--muted)}
</style></head><body>
<h1>A&amp;I Review Schedule — Week of ${esc(fmtDate(schedule.weekStart))}</h1>
<p class="focus">Focus: <strong>${esc(schedule.focusLabel)}</strong></p>
${slots || '<p><em>No items scheduled this week.</em></p>'}
<footer>Total this week: ~${schedule.totalMinutes} minutes across ${schedule.sessions} sessions. Next week: <strong>${esc(schedule.nextWeekFocusLabel)}</strong>.</footer>
</body></html>
`;
}
