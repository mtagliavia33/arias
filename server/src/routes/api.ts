import { Router } from 'express';
import { getDb } from '../db/schema';
import { captureAllKeywords, captureSnapshot, summarizeBoard, getLatestPage1 } from '../services/serpService';
import { generateContent, ContentInput } from '../services/contentService';
import { classifyAndStore } from '../services/classifyService';
import { detectAlerts } from '../services/alertService';

export const api = Router();

// ---- Dashboard ----
api.get('/board', (_req, res) => {
  res.json(summarizeBoard());
});

// ---- Keywords ----
api.get('/keywords', (_req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM keywords ORDER BY priority, term').all());
});
api.post('/keywords', (req, res) => {
  const { term, priority } = req.body;
  if (!term) return res.status(400).json({ error: 'term required' });
  const db = getDb();
  const info = db.prepare('INSERT OR IGNORE INTO keywords (term, priority) VALUES (?, ?)').run(term, priority ?? 1);
  res.json({ id: info.lastInsertRowid });
});
api.delete('/keywords/:id', (req, res) => {
  getDb().prepare('UPDATE keywords SET active = 0 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ---- SERP ----
api.post('/serp/capture', async (_req, res) => {
  try {
    const result = await captureAllKeywords();
    detectAlerts();
    res.json({ snapshots: result.length });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});
api.post('/serp/capture/:keywordId', async (req, res) => {
  const db = getDb();
  const kw = db.prepare('SELECT * FROM keywords WHERE id = ?').get(req.params.keywordId) as any;
  if (!kw) return res.status(404).json({ error: 'keyword not found' });
  try {
    const r = await captureSnapshot(kw.id, kw.term);
    detectAlerts();
    res.json(r);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});
api.get('/serp/keyword/:id', (req, res) => {
  res.json(getLatestPage1(Number(req.params.id)));
});
api.get('/serp/history/:id', (req, res) => {
  const db = getDb();
  const snaps = db.prepare(`
    SELECT id, captured_at FROM serp_snapshots
    WHERE keyword_id = ?
    ORDER BY captured_at DESC LIMIT 30
  `).all(req.params.id) as any[];
  const data = snaps.map(s => {
    const rows = db.prepare(`
      SELECT r.position, r.url, r.domain, u.classification
      FROM serp_results r LEFT JOIN urls u ON u.url = r.url
      WHERE r.snapshot_id = ?
      ORDER BY r.position
    `).all(s.id);
    return { ...s, rows };
  });
  res.json(data);
});

// ---- URLs ----
api.get('/urls', (req, res) => {
  const db = getDb();
  const cls = req.query.classification as string | undefined;
  const sql = cls
    ? 'SELECT * FROM urls WHERE classification = ? ORDER BY last_seen DESC NULLS LAST'
    : 'SELECT * FROM urls ORDER BY last_seen DESC NULLS LAST';
  res.json(cls ? db.prepare(sql).all(cls) : db.prepare(sql).all());
});
api.patch('/urls/:id', (req, res) => {
  const { classification, sentiment, notes, authority_score } = req.body;
  const db = getDb();
  db.prepare(`
    UPDATE urls SET
      classification = COALESCE(?, classification),
      sentiment = COALESCE(?, sentiment),
      notes = COALESCE(?, notes),
      authority_score = COALESCE(?, authority_score),
      reviewed_at = datetime('now')
    WHERE id = ?
  `).run(classification ?? null, sentiment ?? null, notes ?? null, authority_score ?? null, req.params.id);
  res.json({ ok: true });
});
api.post('/urls/:id/classify', async (req, res) => {
  const db = getDb();
  const url = db.prepare('SELECT url FROM urls WHERE id = ?').get(req.params.id) as { url: string } | undefined;
  if (!url) return res.status(404).json({ error: 'not found' });
  try {
    const r = await classifyAndStore(url.url);
    res.json(r);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// ---- Assets ----
api.get('/assets', (_req, res) => {
  res.json(getDb().prepare('SELECT * FROM assets ORDER BY authority_score DESC NULLS LAST').all());
});
api.post('/assets', (req, res) => {
  const { name, url, platform, kind, authority_score, notes } = req.body;
  const db = getDb();
  const info = db.prepare('INSERT INTO assets (name, url, platform, kind, authority_score, notes) VALUES (?, ?, ?, ?, ?, ?)')
    .run(name, url, platform, kind, authority_score ?? null, notes ?? null);
  res.json({ id: info.lastInsertRowid });
});
api.patch('/assets/:id', (req, res) => {
  const { name, status, notes, authority_score } = req.body;
  getDb().prepare('UPDATE assets SET name = COALESCE(?, name), status = COALESCE(?, status), notes = COALESCE(?, notes), authority_score = COALESCE(?, authority_score) WHERE id = ?')
    .run(name ?? null, status ?? null, notes ?? null, authority_score ?? null, req.params.id);
  res.json({ ok: true });
});
api.delete('/assets/:id', (req, res) => {
  getDb().prepare('DELETE FROM assets WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ---- Content ----
api.get('/content', (req, res) => {
  const db = getDb();
  const status = req.query.status as string | undefined;
  const sql = status ? 'SELECT * FROM content_pieces WHERE status = ? ORDER BY updated_at DESC' : 'SELECT * FROM content_pieces ORDER BY updated_at DESC';
  res.json(status ? db.prepare(sql).all(status) : db.prepare(sql).all());
});
api.get('/content/:id', (req, res) => {
  const row = getDb().prepare('SELECT * FROM content_pieces WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
});
api.post('/content/generate', async (req, res) => {
  try {
    const out = await generateContent(req.body as ContentInput);
    res.json(out);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});
api.patch('/content/:id', (req, res) => {
  const { title, body, status, published_url, target_platform } = req.body;
  const db = getDb();
  db.prepare(`
    UPDATE content_pieces SET
      title = COALESCE(?, title),
      body = COALESCE(?, body),
      status = COALESCE(?, status),
      published_url = COALESCE(?, published_url),
      target_platform = COALESCE(?, target_platform),
      published_at = CASE WHEN ? = 'published' THEN datetime('now') ELSE published_at END,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(title ?? null, body ?? null, status ?? null, published_url ?? null, target_platform ?? null, status ?? null, req.params.id);
  res.json({ ok: true });
});
api.delete('/content/:id', (req, res) => {
  getDb().prepare('DELETE FROM content_pieces WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ---- Outreach Targets ----
api.get('/outreach/targets', (_req, res) => {
  res.json(getDb().prepare('SELECT * FROM outreach_targets ORDER BY authority_score DESC NULLS LAST').all());
});
api.post('/outreach/targets', (req, res) => {
  const { name, kind, outlet, email, website, twitter, linkedin, authority_score, relevance, notes } = req.body;
  const info = getDb().prepare(`
    INSERT INTO outreach_targets (name, kind, outlet, email, website, twitter, linkedin, authority_score, relevance, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, kind ?? null, outlet ?? null, email ?? null, website ?? null, twitter ?? null, linkedin ?? null, authority_score ?? null, relevance ?? null, notes ?? null);
  res.json({ id: info.lastInsertRowid });
});

// ---- Work Orders ----
api.get('/work', (req, res) => {
  const status = req.query.status as string | undefined;
  const db = getDb();
  res.json(status
    ? db.prepare('SELECT * FROM work_orders WHERE status = ? ORDER BY priority, id').all(status)
    : db.prepare('SELECT * FROM work_orders ORDER BY status, priority, id').all());
});
api.post('/work', (req, res) => {
  const { title, description, kind, content_id, asset_id, target_url, priority, due_date } = req.body;
  const info = getDb().prepare(`
    INSERT INTO work_orders (title, description, kind, content_id, asset_id, target_url, priority, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, description ?? null, kind ?? null, content_id ?? null, asset_id ?? null, target_url ?? null, priority ?? 2, due_date ?? null);
  res.json({ id: info.lastInsertRowid });
});
api.patch('/work/:id', (req, res) => {
  const { status, completed_at } = req.body;
  getDb().prepare(`
    UPDATE work_orders SET
      status = COALESCE(?, status),
      completed_at = CASE WHEN ? = 'done' THEN datetime('now') ELSE completed_at END
    WHERE id = ?
  `).run(status ?? null, status ?? null, req.params.id);
  res.json({ ok: true });
});

// ---- Alerts ----
api.get('/alerts', (req, res) => {
  const onlyUnack = req.query.unack === '1';
  const db = getDb();
  res.json(onlyUnack
    ? db.prepare('SELECT * FROM alerts WHERE acknowledged = 0 ORDER BY created_at DESC LIMIT 100').all()
    : db.prepare('SELECT * FROM alerts ORDER BY created_at DESC LIMIT 200').all());
});
api.post('/alerts/:id/ack', (req, res) => {
  getDb().prepare('UPDATE alerts SET acknowledged = 1 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ---- Strategy plan generator (high-level: gives the user a 90-day playbook) ----
api.get('/strategy', (_req, res) => {
  const board = summarizeBoard();
  const negCount = board.reduce((sum, b) => sum + b.counts.negative, 0);
  const ownedCount = board.reduce((sum, b) => sum + b.counts.owned, 0);
  res.json({
    summary: { total_negatives_on_page1: negCount, owned_slots: ownedCount, keywords_tracked: board.length },
    board,
    recommendations: buildRecommendations(board),
  });
});

function buildRecommendations(board: any[]) {
  const recs: { priority: number; title: string; rationale: string }[] = [];
  for (const b of board) {
    if (b.counts.negative >= 2) {
      recs.push({
        priority: 1,
        title: `Suppress 2+ negatives on "${b.keyword.term}"`,
        rationale: `Page 1 has ${b.counts.negative} negative URLs. Need to push at least ${b.counts.negative} more positive high-DA pages above them. Generate 2 articles + 1 press release this week.`,
      });
    }
    if (b.counts.owned + b.counts.friendly < 6) {
      recs.push({
        priority: 2,
        title: `Build positive density for "${b.keyword.term}"`,
        rationale: `Only ${b.counts.owned + b.counts.friendly} owned/friendly slots out of 10. Target: 7+. Add Crunchbase, Wikipedia draft (if notable), Forbes Council piece, podcast appearance.`,
      });
    }
  }
  recs.push({ priority: 3, title: 'Recurring content cadence', rationale: 'Publish 2 LinkedIn articles + 1 press release per week. Use Claude generation to keep velocity. Each piece links to the next-best owned property.' });
  recs.push({ priority: 3, title: 'Backlink outreach', rationale: 'Pitch 10 podcasters and 10 industry journalists per month. Goal: 3 placements/month with brand backlinks.' });
  return recs.sort((a, b) => a.priority - b.priority);
}
