const bcrypt = require('bcryptjs');
const { getDb } = require('../database/db');

function notify(db, userId, title, message, type = 'info') {
  db.prepare(
    "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)"
  ).run(userId, title, message, type);
}

function getStats(req, res) {
  const db = getDb();

  const total     = db.prepare("SELECT COUNT(*) AS c FROM applications").get().c;
  const submitted = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'submitted'").get().c;
  const review    = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'under_review'").get().c;
  const endorsed  = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'endorsed'").get().c;
  const approved  = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'approved'").get().c;
  const rejected  = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'rejected'").get().c;
  const paid      = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'paid'").get().c;
  const students  = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").get().c;
  const totalFees = db.prepare(
    "SELECT COALESCE(SUM(fee_amount), 0) AS t FROM applications WHERE status IN ('approved','paid')"
  ).get().t;

  const byLLG = db.prepare(`
    SELECT l.name AS llg_name, COUNT(a.id) AS count
    FROM llgs l
    LEFT JOIN applications a ON a.llg_id = l.id
    GROUP BY l.id, l.name
    ORDER BY l.name
  `).all();

  res.json({ total, submitted, review, endorsed, approved, rejected, paid, students, totalFees, byLLG });
}

function getAllApplications(req, res) {
  const db = getDb();
  const { status, llg_id, search } = req.query;

  let sql = `
    SELECT a.id, a.reference_no, a.student_full_name, a.institution_name, a.course,
           a.status, a.llg_endorsement_status, a.fee_amount, a.academic_year,
           a.submitted_at, a.updated_at, l.name AS llg_name, a.ward
    FROM applications a
    LEFT JOIN llgs l ON a.llg_id = l.id
    WHERE 1=1
  `;
  const params = [];

  if (status)  { sql += ' AND a.status = ?';  params.push(status); }
  if (llg_id)  { sql += ' AND a.llg_id = ?';  params.push(llg_id); }
  if (search)  {
    sql += ' AND (a.student_full_name LIKE ? OR a.reference_no LIKE ? OR a.institution_name LIKE ? OR a.course LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  sql += ' ORDER BY a.submitted_at DESC';

  res.json(db.prepare(sql).all(...params));
}

function getApplicationDetail(req, res) {
  const db = getDb();
  const app = db.prepare(`
    SELECT a.*, l.name AS llg_name,
           u.email AS student_reg_email, u.phone AS student_reg_phone
    FROM applications a
    LEFT JOIN llgs l ON a.llg_id = l.id
    LEFT JOIN users u ON a.student_id = u.id
    WHERE a.id = ?
  `).get(req.params.id);

  if (!app) return res.status(404).json({ error: 'Application not found' });

  const documents = db.prepare(
    'SELECT id, doc_type, original_name, file_size, mime_type, uploaded_at FROM documents WHERE application_id = ?'
  ).all(req.params.id);

  res.json({ ...app, documents });
}

function updateApplicationStatus(req, res) {
  const db = getDb();
  const { id } = req.params;
  const { status, admin_notes } = req.body;

  const VALID = ['submitted', 'under_review', 'endorsed', 'approved', 'rejected', 'paid'];
  if (!VALID.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID.join(', ')}` });
  }

  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
  if (!app) return res.status(404).json({ error: 'Application not found' });

  db.prepare(`
    UPDATE applications
    SET status     = ?,
        admin_notes= ?,
        admin_id   = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(status, admin_notes || app.admin_notes, req.user.id, id);

  const NOTIF = {
    under_review: [`Application Under Review`,
      `Your application ${app.reference_no} is currently under review by the DDA office.`, 'info'],
    approved:     [`Application Approved 🎉`,
      `Congratulations! Your application ${app.reference_no} has been APPROVED. Payment will be made directly to your institution.`, 'success'],
    rejected:     [`Application Rejected`,
      `Your application ${app.reference_no} was not approved. ${admin_notes || 'Please contact the DDA office for more information.'}`, 'error'],
    paid:         [`Payment Processed`,
      `Payment for your application ${app.reference_no} has been processed. Please confirm with your institution.`, 'success'],
  };

  if (NOTIF[status]) {
    notify(db, app.student_id, ...NOTIF[status]);
  }

  res.json({ message: 'Status updated successfully' });
}

function getAnnouncements(req, res) {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM announcements ORDER BY created_at DESC').all());
}

function createAnnouncement(req, res) {
  const { title, content, category } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'title and content are required' });

  const db = getDb();
  const result = db.prepare(
    "INSERT INTO announcements (title, content, category, created_by) VALUES (?, ?, ?, ?)"
  ).run(title, content, category || 'general', req.user.id);

  res.status(201).json(db.prepare('SELECT * FROM announcements WHERE id = ?').get(result.lastInsertRowid));
}

function deleteAnnouncement(req, res) {
  const db = getDb();
  db.prepare('DELETE FROM announcements WHERE id = ?').run(req.params.id);
  res.json({ message: 'Announcement deleted' });
}

function getAllUsers(req, res) {
  const db = getDb();
  res.json(db.prepare(`
    SELECT u.id, u.email, u.phone, u.role, u.first_name, u.last_name,
           u.ward, u.created_at, l.name AS llg_name
    FROM users u
    LEFT JOIN llgs l ON u.llg_id = l.id
    ORDER BY u.created_at DESC
  `).all());
}

async function createLLGPresident(req, res) {
  try {
    const { email, password, first_name, last_name, llg_id, phone } = req.body;
    if (!email || !password || !first_name || !last_name || !llg_id) {
      return res.status(400).json({ error: 'email, password, first_name, last_name and llg_id are required' });
    }

    const db = getDb();
    if (db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase())) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    db.prepare(`
      INSERT INTO users (email, phone, password_hash, role, first_name, last_name, llg_id)
      VALUES (?, ?, ?, 'llg_president', ?, ?, ?)
    `).run(email.toLowerCase(), phone || null, password_hash, first_name, last_name, llg_id);

    res.status(201).json({ message: 'LLG President account created successfully' });
  } catch (err) {
    console.error('createLLGPresident error:', err.message);
    res.status(500).json({ error: 'Failed to create account' });
  }
}

module.exports = {
  getStats, getAllApplications, getApplicationDetail, updateApplicationStatus,
  getAnnouncements, createAnnouncement, deleteAnnouncement, getAllUsers, createLLGPresident,
};
