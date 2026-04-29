import { DEFAULTS, JOURNALS, MESH } from '../config.js';
import { cacheKey, readCache, writeCache } from '../cache.js';

const BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const TOOL = 'ai-review-scheduler';
const EMAIL = process.env.NCBI_EMAIL || '';
const UA = `${TOOL}/0.1 (Node.js)`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function withCommon(qs) {
  const p = new URLSearchParams(qs);
  p.set('tool', TOOL);
  if (EMAIL) p.set('email', EMAIL);
  return p.toString();
}

function estimateReadMin(title = '') {
  const len = title.length;
  if (len < 60) return 5;
  if (len < 120) return 8;
  return 12;
}

function buildTerm({ ta, days, mesh }) {
  const parts = [`"${ta}"[ta]`, `"last ${days} days"[dp]`];
  if (mesh) parts.push(mesh);
  return parts.join(' AND ');
}

async function getJSON(url) {
  const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function esearch({ ta, days, mesh, retmax = 25 }) {
  const qs = withCommon({
    db: 'pubmed',
    retmode: 'json',
    retmax: String(retmax),
    term: buildTerm({ ta, days, mesh }),
  });
  const json = await getJSON(`${BASE}/esearch.fcgi?${qs}`);
  return json?.esearchresult?.idlist ?? [];
}

async function esummary(pmids) {
  if (!pmids.length) return {};
  const qs = withCommon({ db: 'pubmed', retmode: 'json', id: pmids.join(',') });
  const json = await getJSON(`${BASE}/esummary.fcgi?${qs}`);
  return json?.result ?? {};
}

function summaryToItem(s, journalWeight) {
  const pmid = s.uid;
  const doi = (s.articleids || []).find((a) => a.idtype === 'doi')?.value;
  const id = doi ? `doi:${doi}` : `pmid:${pmid}`;
  return {
    id,
    pmid,
    doi: doi || null,
    title: (s.title || '').replace(/\.$/, ''),
    source: s.fulljournalname || s.source || 'PubMed',
    type: 'journal-article',
    date: s.pubdate || s.epubdate || null,
    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    subspecialty: null,
    readMin: estimateReadMin(s.title),
    weight: journalWeight,
  };
}

export async function fetchJournal({ ta, weight, days, subspecialty, fresh }) {
  const mesh = subspecialty && subspecialty !== 'all' ? MESH[subspecialty] : null;
  const key = cacheKey('pubmed', { ta, days, mesh });
  const cached = await readCache(key, { fresh });
  if (cached) return cached;
  try {
    const ids = await esearch({ ta, days, mesh });
    if (!ids.length) {
      await writeCache(key, []);
      return [];
    }
    await sleep(DEFAULTS.pubmedRateLimitMs);
    const result = await esummary(ids);
    const items = ids
      .map((pmid) => result[pmid])
      .filter(Boolean)
      .map((s) => ({ ...summaryToItem(s, weight), subspecialty }));
    await writeCache(key, items);
    return items;
  } catch (err) {
    process.stderr.write(`[pubmed] ${ta}: ${err.message} (continuing)\n`);
    return [];
  }
}

export async function fetchAllJournals({ days = DEFAULTS.lookbackDays, subspecialty, fresh } = {}) {
  const out = [];
  for (const j of JOURNALS) {
    const items = await fetchJournal({ ta: j.ta, weight: j.weight, days, subspecialty, fresh });
    out.push(...items);
    await sleep(DEFAULTS.pubmedRateLimitMs);
  }
  return out;
}
