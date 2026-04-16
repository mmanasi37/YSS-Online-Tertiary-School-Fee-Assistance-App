import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const DOC_TYPE_LABELS = {
  acceptance_letter:  'Acceptance Letter',
  transcript:         'Academic Transcript',
  nid:                'NID / Photo ID',
  proof_of_residency: 'Proof of Residency',
  other:              'Other',
};

const STATUSES = ['submitted', 'under_review', 'endorsed', 'approved', 'rejected', 'paid'];

export default function AdminApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get(`/admin/applications/${id}`)
      .then((r) => {
        setApp(r.data);
        setNewStatus(r.data.status);
        setAdminNotes(r.data.admin_notes || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  async function updateStatus() {
    setUpdating(true);
    try {
      await api.put(`/admin/applications/${id}/status`, { status: newStatus, admin_notes: adminNotes });
      toast.success('Status updated');
      setApp((p) => ({ ...p, status: newStatus, admin_notes: adminNotes }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 rounded-full border-4 border-blue-400 border-t-transparent animate-spin" />
    </div>
  );

  if (!app) return (
    <div className="page-container text-center">
      <p className="text-blue-200/60">Application not found.</p>
      <Link to="/admin" className="btn-primary mt-4 inline-block">Back to Admin</Link>
    </div>
  );

  return (
    <div className="page-container max-w-4xl">
      {/* Back */}
      <Link to="/admin" className="text-blue-400 text-sm hover:text-blue-300 transition-colors">← Admin Dashboard</Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mt-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">{app.student_full_name}</h1>
          <p className="text-blue-200/70 text-sm">{app.institution_name} · {app.course}</p>
          <p className="text-xs text-blue-400/50 mt-1">Ref: {app.reference_no}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Student Details */}
          <Section title="Student Details">
            <Grid>
              <Field label="Full Name"          value={app.student_full_name} />
              <Field label="Village"            value={app.village} />
              <Field label="LLG"                value={app.llg_name} />
              <Field label="Ward"               value={app.ward} />
              <Field label="Phone"              value={app.phone || app.student_reg_phone} />
              <Field label="NID"                value={app.nid} />
              <Field label="Date of Birth"      value={app.date_of_birth} />
              <Field label="Gender"             value={app.gender} />
              <Field label="Email"              value={app.email || app.student_reg_email} />
            </Grid>
          </Section>

          {/* Parents */}
          <Section title="Parents Information">
            <Grid>
              <Field label="Name of Father"        value={app.father_name} />
              <Field label="Name of Mother"        value={app.mother_name} />
              <Field label="Parents Reside in"     value={app.parents_reside_in} />
              <Field label="Occupation of Parents" value={app.occupation_of_parents} />
            </Grid>
          </Section>

          {/* Witnesses */}
          <Section title="Witnesses">
            <Grid>
              <Field label="Village Councillor"    value={app.councillor_name} />
              <Field label="Councillor Phone"      value={app.councillor_phone} />
              <Field label="Priest / Pastor"       value={app.priest_pastor_name} />
              <Field label="Priest/Pastor Phone"   value={app.priest_pastor_phone} />
            </Grid>
          </Section>

          {/* Institution */}
          <Section title="Institution Details">
            <Grid>
              <Field label="Institution"        value={app.institution_name} />
              <Field label="Location"           value={app.institution_location} />
              <Field label="Type"               value={app.institution_type} />
              <Field label="Course"             value={app.course} />
              <Field label="Year of Study"      value={app.year_of_study ? `Year ${app.year_of_study}` : null} />
              <Field label="Academic Year"      value={app.academic_year} />
              <Field label="Student ID"         value={app.student_id_no} />
              <Field label="Fee Amount"         value={app.fee_amount ? `K${Number(app.fee_amount).toLocaleString()}` : null} />
              <Field label="Institution Bank"   value={app.institution_bank} />
              <Field label="Account No."        value={app.institution_account} />
            </Grid>
          </Section>

          {/* LLG Endorsement */}
          <Section title="LLG Endorsement">
            <div className="flex items-center gap-3 mb-2">
              <StatusBadge status={app.llg_endorsement_status} />
              {app.llg_endorsed_at && (
                <span className="text-xs text-blue-400/60">{new Date(app.llg_endorsed_at).toLocaleDateString()}</span>
              )}
            </div>
            {app.llg_endorsement_notes && (
              <p className="text-sm text-blue-200/70 italic">"{app.llg_endorsement_notes}"</p>
            )}
          </Section>

          {/* Documents */}
          <Section title="Supporting Documents">
            {app.documents?.length === 0 ? (
              <p className="text-sm text-blue-200/50">No documents uploaded.</p>
            ) : (
              <ul className="space-y-2">
                {app.documents?.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 text-sm">
                    <svg className="w-4 h-4 text-blue-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-blue-200/80">{DOC_TYPE_LABELS[d.doc_type] || d.doc_type}</span>
                    <span className="text-blue-400/50 text-xs">{d.original_name}</span>
                    {d.file_size && (
                      <span className="text-blue-400/30 text-xs">{(d.file_size / 1024).toFixed(0)} KB</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        {/* Sidebar — Status Update */}
        <div className="space-y-4">
          <div className="card-solid sticky top-20">
            <h3 className="font-bold text-white mb-4">Update Status</h3>
            <div className="mb-3">
              <label className="label">New Status</label>
              <select className="select-field" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="label">Admin Notes</label>
              <textarea rows={4} className="input-field resize-none"
                placeholder="Notes visible to student on rejection/approval…"
                value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
            </div>
            <button onClick={updateStatus} disabled={updating || newStatus === app.status && adminNotes === (app.admin_notes || '')}
              className="btn-primary w-full">
              {updating ? 'Saving…' : 'Update Status'}
            </button>

            <div className="divider" />
            <p className="text-xs text-blue-400/50 text-center">
              Submitted {new Date(app.submitted_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="card">
      <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{title}</h3>
      {children}
    </div>
  );
}

function Grid({ children }) {
  return <div className="grid grid-cols-2 gap-x-6 gap-y-2">{children}</div>;
}

function Field({ label, value }) {
  if (!value) return null;
  return (
    <div className="col-span-1">
      <p className="text-xs text-blue-200/40">{label}</p>
      <p className="text-sm text-white font-medium break-all">{value}</p>
    </div>
  );
}
