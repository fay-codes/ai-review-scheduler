import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SEED_FILE = path.resolve(HERE, '..', '..', 'data', 'seed.json');

const REQUIRED = ['id', 'title', 'type', 'source', 'subspecialty', 'readMin'];

export async function loadSeed() {
  if (!existsSync(SEED_FILE)) return [];
  try {
    const arr = JSON.parse(await readFile(SEED_FILE, 'utf8'));
    if (!Array.isArray(arr)) return [];
    return arr.filter((it) => REQUIRED.every((k) => it[k] != null));
  } catch (err) {
    process.stderr.write(`[seed] failed to parse seed.json: ${err.message}\n`);
    return [];
  }
}
