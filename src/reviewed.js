import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const FILE = path.resolve(process.cwd(), 'reviewed-items.json');

export async function loadReviewed() {
  if (!existsSync(FILE)) return {};
  try {
    return JSON.parse(await readFile(FILE, 'utf8'));
  } catch {
    return {};
  }
}

export async function saveReviewed(map) {
  await writeFile(FILE, JSON.stringify(map, null, 2));
}

export function filterUnreviewed(items, reviewed) {
  return items.filter((it) => !reviewed[it.id]);
}

export async function markReviewed(ids, titlesById = {}) {
  const map = await loadReviewed();
  const at = new Date().toISOString();
  for (const id of ids) {
    map[id] = { reviewedAt: at, title: titlesById[id] ?? map[id]?.title ?? null };
  }
  await saveReviewed(map);
  return map;
}
