import { PRIORITY_WEIGHTS, SLOTS, SUBSPECIALTIES, SUBSPECIALTY_LABELS } from './config.js';

export function isoWeekNumber(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

export function nextMonday(from = new Date()) {
  const d = new Date(from);
  const day = d.getDay();
  const offset = day === 1 ? 7 : (8 - day) % 7 || 7;
  d.setDate(d.getDate() + offset);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function pickFocus(weekStart, override) {
  if (override && override !== 'all' && SUBSPECIALTIES.includes(override)) {
    return { focus: override, index: SUBSPECIALTIES.indexOf(override), explicit: true };
  }
  if (override === 'all') return { focus: 'all', index: -1, explicit: true };
  const idx = isoWeekNumber(weekStart) % SUBSPECIALTIES.length;
  return { focus: SUBSPECIALTIES[idx], index: idx, explicit: false };
}

export function nextFocus(index) {
  if (index < 0) return SUBSPECIALTIES[0];
  return SUBSPECIALTIES[(index + 1) % SUBSPECIALTIES.length];
}

function recencyBoost(dateStr) {
  if (!dateStr) return 0.6;
  const t = Date.parse(dateStr);
  if (Number.isNaN(t)) return 0.6;
  const days = Math.max(0, (Date.now() - t) / 86400000);
  return 1 / (1 + days / 7);
}

export function rank(items, focus, explicit = false) {
  const scored = items.map((it) => {
    const typeW = PRIORITY_WEIGHTS[it.type] ?? 0.4;
    const srcW = it.weight ?? 0.6;
    const rec = recencyBoost(it.date);
    const isFocus = focus && focus !== 'all' && it.subspecialty === focus;
    const focusBoost = isFocus ? 1.25 : 1.0;
    return { ...it, score: typeW * srcW * rec * focusBoost, _focusMatch: isFocus };
  });
  const sorted = explicit && focus && focus !== 'all'
    ? scored.sort((a, b) => Number(b._focusMatch) - Number(a._focusMatch) || b.score - a.score)
    : scored.sort((a, b) => b.score - a.score);
  return sorted.map(({ _focusMatch, ...rest }) => rest);
}

export function allocate(ranked, maxItems, slots = SLOTS) {
  const remaining = ranked.slice(0, Math.max(maxItems, 0));
  const assigned = slots.map((s) => ({ ...s, items: [], usedMin: 0 }));
  for (const it of remaining) {
    const slot = assigned
      .map((s, i) => ({ s, i, free: s.minutes - s.usedMin }))
      .filter((x) => x.free >= Math.min(it.readMin, 5))
      .sort((a, b) => b.free - a.free)[0];
    if (!slot) break;
    slot.s.items.push(it);
    slot.s.usedMin += it.readMin;
  }
  const totalMinutes = assigned.reduce((sum, s) => sum + s.usedMin, 0);
  const sessions = assigned.filter((s) => s.items.length > 0).length;
  return { slots: assigned, totalMinutes, sessions };
}

export function buildSchedule({ items, weekStart, subspecialty, maxItems }) {
  const { focus, index, explicit } = pickFocus(weekStart, subspecialty);
  const ranked = rank(items, focus, explicit);
  const { slots, totalMinutes, sessions } = allocate(ranked, maxItems);
  return {
    weekStart: weekStart.toISOString().slice(0, 10),
    focus,
    focusLabel: focus === 'all' ? 'All subspecialties' : SUBSPECIALTY_LABELS[focus],
    nextWeekFocus: nextFocus(index),
    nextWeekFocusLabel: SUBSPECIALTY_LABELS[nextFocus(index)],
    slots,
    totalMinutes,
    sessions,
    itemCount: slots.reduce((n, s) => n + s.items.length, 0),
  };
}
