import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'arias.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  _db = new Database(dbPath);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  migrate(_db);
  return _db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS keywords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      term TEXT NOT NULL UNIQUE,
      priority INTEGER DEFAULT 1,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS serp_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword_id INTEGER NOT NULL REFERENCES keywords(id),
      captured_at TEXT DEFAULT (datetime('now')),
      provider TEXT NOT NULL,
      raw_json TEXT
    );

    CREATE TABLE IF NOT EXISTS serp_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      snapshot_id INTEGER NOT NULL REFERENCES serp_snapshots(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      url TEXT NOT NULL,
      title TEXT,
      snippet TEXT,
      domain TEXT
    );

    CREATE TABLE IF NOT EXISTS urls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL UNIQUE,
      domain TEXT,
      title TEXT,
      classification TEXT NOT NULL DEFAULT 'unknown',
      sentiment TEXT,
      sentiment_confidence REAL,
      authority_score INTEGER,
      notes TEXT,
      first_seen TEXT DEFAULT (datetime('now')),
      last_seen TEXT,
      reviewed_at TEXT
    );
    -- classification: owned | friendly | neutral | negative | unknown
    -- sentiment: positive | neutral | negative

    CREATE TABLE IF NOT EXISTS assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      platform TEXT,
      kind TEXT,
      authority_score INTEGER,
      status TEXT DEFAULT 'active',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    -- platform: e.g. linkedin, x, medium, wordpress, crunchbase, youtube, podcast, press, owned-domain, directory
    -- kind: profile | publication | press-release | article | video | podcast-ep | directory-listing | book | speaker-bio
    -- status: active | needs-update | archived

    CREATE TABLE IF NOT EXISTS content_pieces (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      target_keyword TEXT,
      target_platform TEXT,
      target_asset_id INTEGER REFERENCES assets(id),
      angle TEXT,
      body TEXT,
      meta_json TEXT,
      status TEXT DEFAULT 'draft',
      generated_by TEXT,
      published_url TEXT,
      published_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    -- kind: article | press-release | profile-bio | social-post | outreach-email | podcast-pitch | speaker-bio
    -- status: draft | review | approved | scheduled | published | rejected

    CREATE TABLE IF NOT EXISTS outreach_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      kind TEXT,
      outlet TEXT,
      email TEXT,
      website TEXT,
      twitter TEXT,
      linkedin TEXT,
      authority_score INTEGER,
      relevance TEXT,
      status TEXT DEFAULT 'new',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    -- kind: journalist | blogger | podcaster | partner | speaker-bureau | conference | influencer
    -- status: new | researching | pitched | replied | won | dead

    CREATE TABLE IF NOT EXISTS outreach_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_id INTEGER NOT NULL REFERENCES outreach_targets(id) ON DELETE CASCADE,
      content_id INTEGER REFERENCES content_pieces(id),
      subject TEXT,
      body TEXT,
      direction TEXT,
      status TEXT DEFAULT 'queued',
      sent_at TEXT,
      reply_at TEXT,
      provider_id TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    -- direction: outbound | inbound
    -- status: queued | sent | bounced | replied | won | dead

    CREATE TABLE IF NOT EXISTS work_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      kind TEXT,
      content_id INTEGER REFERENCES content_pieces(id),
      asset_id INTEGER REFERENCES assets(id),
      target_url TEXT,
      priority INTEGER DEFAULT 2,
      status TEXT DEFAULT 'open',
      due_date TEXT,
      completed_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    -- kind: publish | edit-profile | submit-press-release | record-video | request-podcast | book-speaking | submit-directory | request-link
    -- status: open | in-progress | done | blocked

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kind TEXT NOT NULL,
      severity TEXT DEFAULT 'info',
      title TEXT NOT NULL,
      detail TEXT,
      url TEXT,
      keyword_id INTEGER REFERENCES keywords(id),
      acknowledged INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    -- kind: new-negative | rank-climb | rank-drop | new-mention | weekly-summary
    -- severity: info | warn | critical

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_serp_results_snapshot ON serp_results(snapshot_id);
    CREATE INDEX IF NOT EXISTS idx_serp_snapshots_keyword ON serp_snapshots(keyword_id, captured_at DESC);
    CREATE INDEX IF NOT EXISTS idx_urls_classification ON urls(classification);
    CREATE INDEX IF NOT EXISTS idx_alerts_unack ON alerts(acknowledged, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_content_status ON content_pieces(status);
    CREATE INDEX IF NOT EXISTS idx_work_status ON work_orders(status, priority);
  `);
}
