CREATE TABLE IF NOT EXISTS asks(
 id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, anon_id TEXT NOT NULL,
 question_masked TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',source_ids TEXT DEFAULT '[]',
 feedback TEXT,latency_ms INTEGER,model TEXT,release_id TEXT,tokens INTEGER DEFAULT 0,
 cost_usd REAL DEFAULT 0,error_code TEXT,is_test INTEGER NOT NULL,
 reserved REAL NOT NULL DEFAULT 0, referred INTEGER DEFAULT 0, replied_day TEXT
);
CREATE INDEX IF NOT EXISTS device_time ON asks(anon_id,created_at);
CREATE INDEX IF NOT EXISTS ask_time ON asks(created_at);
CREATE TABLE IF NOT EXISTS incidents(id TEXT PRIMARY KEY, created_at INTEGER, code TEXT, affected INTEGER, is_test INTEGER, resolution TEXT);
CREATE TABLE IF NOT EXISTS releases(id TEXT PRIMARY KEY, created_at INTEGER, revision TEXT, model TEXT, changes TEXT, exam TEXT, decision TEXT, reviewer TEXT, rollback TEXT, followup TEXT);
CREATE TABLE IF NOT EXISTS reports(week TEXT PRIMARY KEY,created_at INTEGER,report TEXT);
CREATE TABLE IF NOT EXISTS switches(name TEXT PRIMARY KEY,enabled INTEGER NOT NULL);
INSERT OR IGNORE INTO switches VALUES('tutor',1);
