const { getDb } = require('../database/db');

function getPublicAnnouncements(_req, res) {
  const db = getDb();
  const rows = db.prepare(
    'SELECT id, title, content, category, created_at FROM announcements WHERE is_active = 1 ORDER BY created_at DESC'
  ).all();
  res.json(rows);
}

function getLLGs(_req, res) {
  const db = getDb();
  res.json(db.prepare('SELECT id, name, code FROM llgs ORDER BY name').all());
}

function getGuidelines(_req, res) {
  res.json({
    year: new Date().getFullYear(),
    amount_png: 'Up to K1,000 per student (DHERST-approved PNG institutions)',
    amount_india: 'Full fees for selected India scholarship recipients',
    deadline: 'Usually mid-February each year — check Announcements for exact date',
    budget: 'DDA allocates up to K1 million+ annually',
    payment_method: 'Direct payment to institution (not to individuals)',
    llgs: ['West Yangoru LLG', 'East Yangoru LLG', 'Numbo LLG', 'Saussia LLG'],
    eligibility: [
      'Must be a genuine resident of Yangoru-Saussia District',
      'Parent or guardian must reside in or originate from Yangoru-Saussia District',
      'Must be enrolled at a DHERST-approved tertiary institution',
      'Must hold a valid acceptance/offer letter from the institution',
      'Must provide proof of residency',
      'Must obtain LLG President endorsement (digital via this portal)',
    ],
    documents_required: [
      'Acceptance/offer letter from a recognised tertiary institution',
      'Proof of residency (utility bill, community letter, or statutory declaration)',
      'Latest academic transcripts or confirmation of enrollment',
      'National ID (NID) or a valid government-issued photo ID',
      'Institutional bank / payment details for fee transfer',
    ],
    process_steps: [
      'Register on this portal with your personal and LLG details',
      'Complete the online application form fully and honestly',
      'Upload all required supporting documents (PDF or JPEG, max 5 MB each)',
      'Submit — your LLG President will be notified to review and endorse',
      'LLG President endorses (or declines) your application digitally',
      'DDA reviews endorsed applications and notifies successful applicants',
      'Fee payment is transferred directly to your institution by the DDA',
    ],
    notes: [
      'Ghost applicants (false identities) will be permanently disqualified and referred to authorities',
      'Incomplete applications will not be considered',
      'All information provided is subject to verification',
      'Payments go directly to the institution — the DDA does not pay individuals',
      'Check your dashboard regularly for status updates and notifications',
    ],
  });
}

module.exports = { getPublicAnnouncements, getLLGs, getGuidelines };
