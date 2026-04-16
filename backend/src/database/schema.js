const { getDb } = require('./db');

function initializeDatabase() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS llgs (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT    NOT NULL,
      code TEXT    UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT    UNIQUE NOT NULL,
      phone         TEXT,
      password_hash TEXT    NOT NULL,
      role          TEXT    NOT NULL DEFAULT 'student',
      first_name    TEXT    NOT NULL,
      last_name     TEXT    NOT NULL,
      nid           TEXT,
      llg_id        INTEGER REFERENCES llgs(id),
      ward          TEXT,
      is_verified   INTEGER DEFAULT 0,
      created_at    TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS applications (
      id                       INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_no             TEXT    UNIQUE NOT NULL,
      student_id               INTEGER NOT NULL REFERENCES users(id),
      llg_id                   INTEGER NOT NULL REFERENCES llgs(id),
      ward                     TEXT,
      status                   TEXT    DEFAULT 'submitted',
      -- Student personal
      student_full_name        TEXT    NOT NULL,
      date_of_birth            TEXT,
      gender                   TEXT,
      email                    TEXT,
      phone                    TEXT,
      residential_address      TEXT,
      -- Parent / guardian
      father_name              TEXT,
      mother_name              TEXT,
      guardian_name            TEXT,
      guardian_relationship    TEXT,
      guardian_contact         TEXT,
      -- Identity
      nid                      TEXT,
      -- Institution
      institution_name         TEXT    NOT NULL,
      institution_location     TEXT,
      institution_type         TEXT,
      course                   TEXT    NOT NULL,
      year_of_study            INTEGER,
      academic_year            TEXT,
      student_id_no            TEXT,
      -- Paper form fields
      village                  TEXT,
      parents_reside_in        TEXT,
      occupation_of_parents    TEXT,
      councillor_name          TEXT,
      councillor_phone         TEXT,
      priest_pastor_name       TEXT,
      priest_pastor_phone      TEXT,
      -- Financial
      fee_amount               REAL,
      institution_bank         TEXT,
      institution_account      TEXT,
      -- LLG endorsement
      llg_endorsement_status   TEXT    DEFAULT 'pending',
      llg_endorsed_at          TEXT,
      llg_endorsement_notes    TEXT,
      llg_president_id         INTEGER REFERENCES users(id),
      -- Admin
      admin_notes              TEXT,
      admin_id                 INTEGER REFERENCES users(id),
      -- Timestamps
      submitted_at             TEXT    DEFAULT (datetime('now')),
      updated_at               TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS documents (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      doc_type       TEXT    NOT NULL,
      original_name  TEXT    NOT NULL,
      file_name      TEXT    NOT NULL,
      file_path      TEXT    NOT NULL,
      file_size      INTEGER,
      mime_type      TEXT,
      uploaded_at    TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      title      TEXT    NOT NULL,
      content    TEXT    NOT NULL,
      category   TEXT    DEFAULT 'general',
      is_active  INTEGER DEFAULT 1,
      created_by INTEGER REFERENCES users(id),
      created_at TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title      TEXT    NOT NULL,
      message    TEXT    NOT NULL,
      type       TEXT    DEFAULT 'info',
      is_read    INTEGER DEFAULT 0,
      created_at TEXT    DEFAULT (datetime('now'))
    );
  `);

  // Safe migration: add new columns to existing databases
  const newCols = [
    "ALTER TABLE applications ADD COLUMN village TEXT",
    "ALTER TABLE applications ADD COLUMN parents_reside_in TEXT",
    "ALTER TABLE applications ADD COLUMN occupation_of_parents TEXT",
    "ALTER TABLE applications ADD COLUMN councillor_name TEXT",
    "ALTER TABLE applications ADD COLUMN councillor_phone TEXT",
    "ALTER TABLE applications ADD COLUMN priest_pastor_name TEXT",
    "ALTER TABLE applications ADD COLUMN priest_pastor_phone TEXT",
  ];
  for (const sql of newCols) {
    try { db.exec(sql); } catch (_) { /* column already exists */ }
  }

  console.log('Database initialized.');
}

module.exports = { initializeDatabase };
