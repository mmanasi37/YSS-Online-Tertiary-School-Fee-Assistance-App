const { getDb } = require('../database/db');

function notify(db, userId, title, message, type = 'info') {
  db.prepare(
    "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)"
  ).run(userId, title, message, type);
}

function getPendingEndorsements(req, res) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT a.id, a.reference_no, a.student_full_name, a.institution_name, a.course,
           a.fee_amount, a.academic_year, a.submitted_at, a.ward,
           u.email AS student_email, u.phone AS student_phone
    FROM applications a
    LEFT JOIN users u ON a.student_id = u.id
    WHERE a.llg_id = ? AND a.llg_endorsement_status = 'pending'
    ORDER BY a.submitted_at ASC
  `).all(req.user.llg_id);

  res.json(rows);
}

function getAllEndorsements(req, res) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT a.id, a.reference_no, a.student_full_name, a.institution_name,
           a.status, a.llg_endorsement_status, a.fee_amount, a.submitted_at,
           a.llg_endorsed_at, a.llg_endorsement_notes
    FROM applications a
    WHERE a.llg_id = ?
    ORDER BY a.submitted_at DESC
  `).all(req.user.llg_id);

  res.json(rows);
}

function endorseApplication(req, res) {
  const db = getDb();
  const { id } = req.params;
  const { notes } = req.body;

  const app = db.prepare(
    "SELECT * FROM applications WHERE id = ? AND llg_id = ? AND llg_endorsement_status = 'pending'"
  ).get(id, req.user.llg_id);

  if (!app) return res.status(404).json({ error: 'Pending application not found for your LLG' });

  db.prepare(`
    UPDATE applications
    SET llg_endorsement_status = 'endorsed',
        status                 = 'endorsed',
        llg_endorsed_at        = datetime('now'),
        llg_endorsement_notes  = ?,
        llg_president_id       = ?,
        updated_at             = datetime('now')
    WHERE id = ?
  `).run(notes || null, req.user.id, id);

  notify(db, app.student_id,
    'Application Endorsed',
    `Your application ${app.reference_no} has been endorsed by your LLG President and forwarded to the DDA for review.`,
    'success'
  );

  res.json({ message: 'Application endorsed successfully' });
}

function rejectEndorsement(req, res) {
  const db = getDb();
  const { id } = req.params;
  const { notes } = req.body;

  const app = db.prepare(
    "SELECT * FROM applications WHERE id = ? AND llg_id = ? AND llg_endorsement_status = 'pending'"
  ).get(id, req.user.llg_id);

  if (!app) return res.status(404).json({ error: 'Pending application not found for your LLG' });

  db.prepare(`
    UPDATE applications
    SET llg_endorsement_status = 'rejected',
        status                 = 'rejected',
        llg_endorsement_notes  = ?,
        llg_president_id       = ?,
        updated_at             = datetime('now')
    WHERE id = ?
  `).run(notes || 'Not endorsed by LLG President.', req.user.id, id);

  notify(db, app.student_id,
    'Application Not Endorsed',
    `Your application ${app.reference_no} was not endorsed. Reason: ${notes || 'Please contact your LLG office for details.'}`,
    'error'
  );

  res.json({ message: 'Application rejected' });
}

module.exports = { getPendingEndorsements, getAllEndorsements, endorseApplication, rejectEndorsement };
