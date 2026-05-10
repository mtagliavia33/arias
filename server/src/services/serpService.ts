import { getDb } from '../db/schema';
import { getSerpProvider, SerpResult } from '../providers/serp';

export type Page1Slot = SerpResult & {
  classification: 'owned' | 'friendly' | 'neutral' | 'negative' | 'unknown';
  sentiment?: string | null;
  notes?: string | null;
};

export async function captureSnapshot(keywordId: number, term: string) {
  const db = getDb();
  const provider = getSerpProvider();
  const results = await provider.search(term, { num: 10 });

  const insertSnap = db.prepare('INSERT INTO serp_snapshots (keyword_id, provider, raw_json) VALUES (?, ?, ?)');
  const info = insertSnap.run(keywordId, provider.name, JSON.stringify(results));
  const snapshotId = Number(info.lastInsertRowid);

  const insertResult = db.prepare('INSERT INTO serp_results (snapshot_id, position, url, title, snippet, domain) VALUES (?, ?, ?, ?, ?, ?)');
  const upsertUrl = db.prepare(`
    INSERT INTO urls (url, domain, title, last_seen)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(url) DO UPDATE SET last_seen = datetime('now'), title = COALESCE(urls.title, excluded.title)
  `);

  const txn = db.transaction((rows: SerpResult[]) => {
    for (const r of rows) {
      insertResult.run(snapshotId, r.position, r.url, r.title, r.snippet ?? null, r.domain);
      upsertUrl.run(r.url, r.domain, r.title);
    }
  });
  txn(results);

  return { snapshotId, count: results.length, results };
}

export function captureAllKeywords() {
  const db = getDb();
  const kws = db.prepare('SELECT id, term FROM keywords WHERE active = 1').all() as { id: number; term: string }[];
  return Promise.all(kws.map(k => captureSnapshot(k.id, k.term)));
}

export function getLatestPage1(keywordId: number): Page1Slot[] {
  const db = getDb();
  const snap = db.prepare('SELECT id FROM serp_snapshots WHERE keyword_id = ? ORDER BY captured_at DESC LIMIT 1').get(keywordId) as { id: number } | undefined;
  if (!snap) return [];
  const rows = db.prepare(`
    SELECT r.position, r.url, r.title, r.snippet, r.domain,
           u.classification, u.sentiment, u.notes
    FROM serp_results r
    LEFT JOIN urls u ON u.url = r.url
    WHERE r.snapshot_id = ?
    ORDER BY r.position
  `).all(snap.id) as any[];
  return rows.map(r => ({
    position: r.position,
    url: r.url,
    title: r.title,
    snippet: r.snippet,
    domain: r.domain,
    classification: r.classification ?? 'unknown',
    sentiment: r.sentiment,
    notes: r.notes,
  }));
}

export function summarizeBoard() {
  const db = getDb();
  const kws = db.prepare('SELECT id, term, priority FROM keywords WHERE active = 1 ORDER BY priority, id').all() as any[];
  return kws.map(k => {
    const slots = getLatestPage1(k.id);
    const counts = {
      owned: slots.filter(s => s.classification === 'owned').length,
      friendly: slots.filter(s => s.classification === 'friendly').length,
      neutral: slots.filter(s => s.classification === 'neutral').length,
      negative: slots.filter(s => s.classification === 'negative').length,
      unknown: slots.filter(s => s.classification === 'unknown').length,
    };
    const score = Math.max(0, Math.min(100, Math.round(((counts.owned + counts.friendly) / Math.max(slots.length, 1)) * 100 - counts.negative * 5)));
    return { keyword: k, slots, counts, score };
  });
}
