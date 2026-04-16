require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getDb } = require('./db');
const { initializeDatabase } = require('./schema');

async function seed() {
  initializeDatabase();
  const db = getDb();

  // --- LLGs ---
  const insertLLG = db.prepare('INSERT OR IGNORE INTO llgs (name, code) VALUES (?, ?)');
  [
    ['West Yangoru LLG',  'WEST_YANGORU'],
    ['East Yangoru LLG',  'EAST_YANGORU'],
    ['Numbo LLG',         'NUMBO'],
    ['Saussia LLG',       'SAUSSIA'],
  ].forEach(([name, code]) => insertLLG.run(name, code));

  // --- Admin account ---
  const adminExists = db.prepare("SELECT id FROM users WHERE email = 'admin@yss.pg'").get();
  if (!adminExists) {
    const hash = await bcrypt.hash('Admin@2025!', 12);
    db.prepare(`
      INSERT INTO users (email, password_hash, role, first_name, last_name)
      VALUES ('admin@yss.pg', ?, 'admin', 'DDA', 'Administrator')
    `).run(hash);
    console.log('Admin created  →  admin@yss.pg  /  Admin@2025!');
  }

  // --- Sample announcement ---
  const annExists = db.prepare('SELECT id FROM announcements LIMIT 1').get();
  if (!annExists) {
    db.prepare(`
      INSERT INTO announcements (title, content, category)
      VALUES (?, ?, 'announcement')
    `).run(
      '2025 Tertiary Fee Subsidy – Applications Now Open',
      `The Yangoru-Saussia District Development Authority is pleased to announce that applications for the 2025 Tertiary School Fee Subsidy Scheme are now open. Deadline: 15 February 2025.

Eligible students from all four LLGs (West Yangoru, East Yangoru, Numbo, and Saussia) are encouraged to apply online through this portal. Paper forms are also available at the District Education Office in Yangoru Station.

Payments of up to K1,000 will be made directly to the enrolled institution. For inquiries contact the District Education Officer.`
    );

    db.prepare(`
      INSERT INTO announcements (title, content, category)
      VALUES (?, ?, 'guideline')
    `).run(
      'Important: Ghost Applicants Will Be Disqualified',
      'The DDA reminds all applicants that only true names are accepted. Any application found to contain false or fraudulent information will be immediately disqualified and the matter referred to relevant authorities. Integrity of this scheme is paramount.'
    );
  }

  console.log('Database seeded successfully.');
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
