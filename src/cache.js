import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { DEFAULTS } from './config.js';

const CACHE_DIR = path.resolve(process.cwd(), '.scheduler-cache');

export function cacheKey(source, params) {
  return createHash('sha1').update(`${source}::${JSON.stringify(params)}`).digest('hex');
}

async function ensureDir() {
  if (!existsSync(CACHE_DIR)) await mkdir(CACHE_DIR, { recursive: true });
}

export async function readCache(key, { fresh = false, ttlMs = DEFAULTS.cacheTtlMs } = {}) {
  if (fresh) return null;
  const file = path.join(CACHE_DIR, `${key}.json`);
  if (!existsSync(file)) return null;
  try {
    const raw = JSON.parse(await readFile(file, 'utf8'));
    if (Date.now() - raw.fetchedAt > ttlMs) return null;
    return raw.data;
  } catch {
    return null;
  }
}

export async function writeCache(key, data) {
  await ensureDir();
  const file = path.join(CACHE_DIR, `${key}.json`);
  await writeFile(file, JSON.stringify({ fetchedAt: Date.now(), data }, null, 2));
}
