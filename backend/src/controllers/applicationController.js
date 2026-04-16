const { getDb } = require('../database/db');

function generateRefNo() {
  const yr  = new Date().getFullYear();
  const rnd = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  return `YSS-${yr}-${rnd}`;
}

function notify(db, userId, title, message, type = 'info') {
  db.prepare(
    "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)"
  ).run(userId, title, message, type);
}

// POST /api/applications
async function submitApplication(req, res) {
  try {
    const db = getDb();
    const studentId = req.user.id;

    const {
      llg_id, ward, village,
      student_full_name, date_of_birth, gender, email, phone, residential_address,
      parents_reside_in, occupation_of_parents,
      father_name, mother_name, guardian_name, guardian_relationship, guardian_contact,
      councillor_name, councillor_phone,
      priest_pastor_name, priest_pastor_phone,
      nid,
      institution_name, institution_location, institution_type,
      course, year_of_study, academic_year, student_id_no,
      fee_amount, institution_bank, institution_account,
    } = req.body;

    if (!llg_id || !student_full_name || !institution_name || !course) {
      return res.status(400).json({ error: 'llg_id, student_full_name, institution_name and course are required' });
    }

    // Unique reference number
    let reference_no = generateRefNo();
    while (db.prepare('SELECT id FROM applications WHERE reference_no = ?').get(reference_no)) {
      reference_no = generateRefNo();
    }

    const result = db.prepare(`
      INSERT INTO applications (
        reference_no, student_id, llg_id, ward, village,
        student_full_name, date_of_birth, gender, email, phone, residential_address,
        parents_reside_in, occupation_of_parents,
        father_name, mother_name, guardian_name, guardian_relationship, guardian_contact,
        councillor_name, councillor_phone,
        priest_pastor_name, priest_pastor_phone,
        nid,
        institution_name, institution_location, institution_type,
        course, year_of_study, academic_year, student_id_no,
        fee_amount, institution_bank, institution_account
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      reference_no, studentId, llg_id, ward || null, village || null,
      student_full_name, date_of_birth || null, gender || null, email || null, phone || null, residential_address || null,
      parents_reside_in || null, occupation_of_parents || null,
      father_name || null, mother_name || null, guardian_name || null, guardian_relationship || null, guardian_contact || null,
      councillor_name || null, councillor_phone || null,
      priest_pastor_name || null, priest_pastor_phone || null,
      nid || null,
      institution_name, institution_location || null, institution_type || null,
      course, year_of_study || null, academic_year || null, student_id_no || null,
      fee_amount || null, institution_bank || null, institution_account || null
    );

    notify(db, studentId,
      'Application Submitted',
      `Your application ${reference_no} has been submitted and is awaiting LLG President endorsement.`,
      'success'
    );

    const application = db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Application submitted successfully', application, reference_no });
  } catch (err) {
    console.error('submitApplication error:', err.message);
    res.status(500).json({ error: 'Failed to submit application' });
  }
}

// GET /api/applications/my
function getMyApplications(req, res) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT a.id, a.reference_no, a.student_full_name, a.institution_name, a.course,
           a.status, a.llg_endorsement_status, a.fee_amount, a.academic_year,
           a.submitted_at, a.updated_at, l.name AS llg_name
    FROM applications a
    LEFT JOIN llgs l ON a.llg_id = l.id
    WHERE a.student_id = ?
    ORDER BY a.submitted_at DESC
  `).all(req.user.id);

  res.json(rows);
}

// GET /api/applications/:id
function getApplicationById(req, res) {
  const db = getDb();
  const app = db.prepare(`
    SELECT a.*, l.name AS llg_name
    FROM applications a
    LEFT JOIN llgs l ON a.llg_id = l.id
    WHERE a.id = ?
  `).get(req.params.id);

  if (!app) return res.status(404).json({ error: 'Application not found' });

  if (req.user.role === 'student' && app.student_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.json(app);
}

// POST /api/applications/:id/documents
function uploadDocument(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { doc_type } = req.body;
    if (!doc_type) return res.status(400).json({ error: 'doc_type is required' });

    const db = getDb();
    const app = db.prepare(
      'SELECT id FROM applications WHERE id = ? AND student_id = ?'
    ).get(req.params.id, req.user.id);

    if (!app) return res.status(404).json({ error: 'Application not found' });

    const result = db.prepare(`
      INSERT INTO documents (application_id, doc_type, original_name, file_name, file_path, file_size, mime_type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.params.id, doc_type,
      req.file.originalname, req.file.filename,
      req.file.path, req.file.size, req.file.mimetype
    );

    const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Document uploaded', document: doc });
  } catch (err) {
    console.error('uploadDocument error:', err.message);
    res.status(500).json({ error: 'Upload failed' });
  }
}

// GET /api/applications/:id/documents
function getApplicationDocuments(req, res) {
  const db = getDb();

  // Ensure student can only see their own docs
  const app = db.prepare('SELECT student_id FROM applications WHERE id = ?').get(req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  if (req.user.role === 'student' && app.student_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const docs = db.prepare(
    'SELECT id, doc_type, original_name, file_size, mime_type, uploaded_at FROM documents WHERE application_id = ? ORDER BY uploaded_at DESC'
  ).all(req.params.id);

  res.json(docs);
}

module.exports = { submitApplication, getMyApplications, getApplicationById, uploadDocument, getApplicationDocuments };
