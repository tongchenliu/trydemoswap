// Tables are created on first use, so a fresh deploy needs no extra step.
const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
     id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar TEXT, email TEXT,
     email_verified INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`,
  // One row per way of signing in with another service.
  `CREATE TABLE IF NOT EXISTS identities (
     provider TEXT NOT NULL, uid TEXT NOT NULL,
     user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     created_at INTEGER NOT NULL, PRIMARY KEY (provider, uid), UNIQUE (user_id, provider))`,
  `CREATE TABLE IF NOT EXISTS passwords (
     email TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
     salt TEXT NOT NULL, hash TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
     id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     expires_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  // Balance is always the sum of this list; nothing in the browser can set it.
  `CREATE TABLE IF NOT EXISTS points (
     id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     delta INTEGER NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS points_user ON points(user_id)`,
  `CREATE TABLE IF NOT EXISTS messages (
     id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
     topic TEXT NOT NULL, email TEXT, body TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  // One live emailed code per address and purpose; `data` holds the waiting sign-up.
  `CREATE TABLE IF NOT EXISTS codes (
     email TEXT NOT NULL, purpose TEXT NOT NULL, hash TEXT NOT NULL, data TEXT,
     tries INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL, PRIMARY KEY (email, purpose))`,
  // When each person ticked the personal-data box, and which wording of the privacy page they saw.
  `CREATE TABLE IF NOT EXISTS consents (
     user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, version TEXT NOT NULL,
     agreed_at INTEGER NOT NULL, PRIMARY KEY (user_id, version))`,
  // Who runs the site. Added by hand in the database; owners are left out of the stats.
  `CREATE TABLE IF NOT EXISTS owners (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE)`,
  // Developers who may download the free assets. Site owners always can.
  `CREATE TABLE IF NOT EXISTS developers (
     user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, created_at INTEGER NOT NULL)`,
  // One row per person per day they were here signed in.
  `CREATE TABLE IF NOT EXISTS seen (
     user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL, PRIMARY KEY (user_id, day))`,
  // Uploaded web games. `build` is the live copy; its files sit in storage under g/<id>/<build>/.
  `CREATE TABLE IF NOT EXISTS games (
     id INTEGER PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     title TEXT NOT NULL, tagline TEXT NOT NULL, about TEXT NOT NULL, controls TEXT NOT NULL, tags TEXT NOT NULL,
     phone INTEGER NOT NULL, visibility TEXT NOT NULL, cover TEXT, shots TEXT NOT NULL DEFAULT '[]',
     build TEXT, bytes INTEGER NOT NULL DEFAULT 0, removed INTEGER NOT NULL DEFAULT 0,
     created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS games_user ON games(user_id)`,
  // Every copy that takes up storage, finished or not.
  `CREATE TABLE IF NOT EXISTS uploads (
     build TEXT PRIMARY KEY, game_id INTEGER NOT NULL, files INTEGER NOT NULL DEFAULT 0,
     bytes INTEGER NOT NULL DEFAULT 0, live INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`,
  // Games handed in by a developer's AI, waiting for the developer to look at them. `id` is a hash of the
  // secret in the link; the file sits in storage under draft/<id>/ for two days at most.
  `CREATE TABLE IF NOT EXISTS drafts (
     id TEXT PRIMARY KEY, kind TEXT NOT NULL, bytes INTEGER NOT NULL DEFAULT 0, cover INTEGER NOT NULL DEFAULT 0,
     data TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  // One row per person per game per day.
  `CREATE TABLE IF NOT EXISTS plays (
     game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE, day TEXT NOT NULL, who TEXT NOT NULL, PRIMARY KEY (game_id, day, who))`,
  `CREATE TABLE IF NOT EXISTS reports (
     id INTEGER PRIMARY KEY AUTOINCREMENT, game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
     reason TEXT NOT NULL, note TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS throttle (key TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS throttle_key ON throttle(key, at)`,
];

const done = new WeakMap();
export function ready(db) {
  if (!done.has(db)) {
    const p = db.batch(STATEMENTS.map((s) => db.prepare(s)));
    p.catch(() => done.delete(db));
    done.set(db, p);
  }
  return done.get(db);
}
