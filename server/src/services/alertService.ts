import { getDb } from '../db/schema';

export function detectAlerts() {
  const db = getDb();
  const kws = db.prepare('SELECT id, term FROM keywords WHERE active = 1').all() as { id: number; term: string }[];
  for (const kw of kws) {
    const snaps = db.prepare(`
      SELECT id, captured_at FROM serp_snapshots
      WHERE keyword_id = ?
      ORDER BY captured_at DESC LIMIT 2
    `).all(kw.id) as { id: number; captured_at: string }[];
    if (snaps.length < 2) continue;
    const [latest, prior] = snaps;

    const latestRows = db.prepare(`
      SELECT r.url, r.position, u.classification
      FROM serp_results r LEFT JOIN urls u ON u.url = r.url
      WHERE r.snapshot_id = ?
    `).all(latest.id) as any[];
    const priorRows = db.prepare(`
      SELECT r.url, r.position, u.classification
      FROM serp_results r LEFT JOIN urls u ON u.url = r.url
      WHERE r.snapshot_id = ?
    `).all(prior.id) as any[];

    const priorByUrl = Object.fromEntries(priorRows.map(r => [r.url, r]));
    const latestByUrl = Object.fromEntries(latestRows.map(r => [r.url, r]));

    for (const row of latestRows) {
      const prev = priorByUrl[row.url];
      if (row.classification === 'negative') {
        if (!prev) {
          insertAlert(kw.id, 'new-negative', 'critical', `New negative URL on page 1 for "${kw.term}"`, row.url, `Position ${row.position}`);
        } else if (prev.position > row.position) {
          insertAlert(kw.id, 'rank-climb', 'warn', `Negative URL climbed for "${kw.term}"`, row.url, `${prev.position} → ${row.position}`);
        }
      }
    }
    for (const row of priorRows) {
      if (row.classification === 'negative' && !latestByUrl[row.url]) {
        insertAlert(kw.id, 'rank-drop', 'info', `Negative URL fell off page 1 for "${kw.term}"`, row.url, `was position ${row.position}`);
      }
    }
  }
}

function insertAlert(keywordId: number, kind: string, severity: string, title: string, url: string, detail: string) {
  const db = getDb();
  const exists = db.prepare(`
    SELECT 1 FROM alerts
    WHERE keyword_id = ? AND kind = ? AND url = ?
      AND created_at > datetime('now', '-1 day')
  `).get(keywordId, kind, url);
  if (exists) return;
  db.prepare('INSERT INTO alerts (kind, severity, title, detail, url, keyword_id) VALUES (?, ?, ?, ?, ?, ?)')
    .run(kind, severity, title, detail, url, keywordId);
}
