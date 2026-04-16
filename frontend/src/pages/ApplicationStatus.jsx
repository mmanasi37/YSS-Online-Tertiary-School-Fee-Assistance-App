import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const STATUS_TIMELINE = ['submitted', 'under_review', 'endorsed', 'approved', 'paid'];
const STATUS_LABELS   = {
  submitted:   'Submitted',
  under_review:'Under Review',
  endorsed:    'LLG Endorsed',
  approved:    'Approved',
  paid:        'Payment Sent',
  rejected:    'Rejected',
};

const DOC_TYPES = {
  acceptance_letter:  'Acceptance Letter',
  transcript:         'Transcript',
  nid:                'NID / Photo ID',
  proof_of_residency: 'Proof of Residency',
  other:              'Other',
};

export default function ApplicationStatus() {
  const { id } = useParams();
  const [app, setApp]   = useState(null);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [docType, setDocType] = useState('acceptance_letter');
  const [docFile, setDocFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  function load() {
    Promise.all([
      api.get(`/applications/${id}`),
      api.get(`/applications/${id}/documents`),
    ]).then(([appRes, docRes]) => {
      setApp(appRes.data);
      setDocs(docRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [id]);

  async function uploadDoc(e) {
    e.preventDefault();
    if (!docFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('document', docFile);
      fd.append('doc_type', docType);
      await api.post(`/applications/${id}/documents`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Document uploaded');
      setDocFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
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
      <Link to="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</Link>
    </div>
  );

  const timelineIdx = app.status === 'rejected' ? -1 : STATUS_TIMELINE.indexOf(app.status);

  return (
    <div className="page-container max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <Link to="/dashboard" className="text-blue-400 text-sm hover:text-blue-300 transition-colors">← My Dashboard</Link>
          <h1 className="text-2xl font-bold text-white mt-2">{app.institution_name}</h1>
          <p className="text-blue-200/70">{app.course}</p>
          <p className="text-xs text-blue-400/60 mt-1">Ref: {app.reference_no}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      {/* Timeline */}
      {app.status !== 'rejected' ? (
        <div className="card mb-6">
          <h3 className="font-semibold text-white mb-4 text-sm">Application Progress</h3>
          <div className="flex items-center gap-1">
            {STATUS_TIMELINE.map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center gap-1 text-center flex-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    i < timelineIdx  ? 'bg-green-500 text-white' :
                    i === timelineIdx ? 'bg-blue-500 text-white ring-2 ring-blue-300' :
                                        'bg-white/10 text-white/30'
                  }`}>
                    {i < timelineIdx ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs hidden sm:block leading-tight ${
                    i === timelineIdx ? 'text-blue-300 font-medium' : 'text-white/40'
                  }`}>{STATUS_LABELS[s]}</span>
                </div>
                {i < STATUS_TIMELINE.length - 1 && (
                  <div className={`h-0.5 flex-1 rounded-full ${i < timelineIdx ? 'bg-green-500' : 'bg-white/10'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      ) : (
        <div className="card mb-6 border-red-500/30" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
          <p className="text-red-300 font-semibold">Application Rejected</p>
          {app.llg_endorsement_notes && (
            <p className="text-sm text-red-200/70 mt-1">Note: {app.llg_endorsement_notes}</p>
          )}
          {app.admin_notes && (
            <p className="text-sm text-red-200/70 mt-1">Admin note: {app.admin_notes}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Student Details */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Student Details</h3>
          <dl className="space-y-2">
            <Detail label="Full Name"  value={app.student_full_name} />
            <Detail label="LLG"        value={app.llg_name} />
            <Detail label="Ward"       value={app.ward} />
            <Detail label="NID"        value={app.nid} />
            <Detail label="Gender"     value={app.gender} />
            <Detail label="DOB"        value={app.date_of_birth} />
          </dl>
        </div>

        {/* Institution */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Institution Details</h3>
          <dl className="space-y-2">
            <Detail label="Institution" value={app.institution_name} />
            <Detail label="Course"      value={app.course} />
            <Detail label="Year"        value={app.year_of_study ? `Year ${app.year_of_study}` : null} />
            <Detail label="Acad. Year"  value={app.academic_year} />
            <Detail label="Fee Amount"  value={app.fee_amount ? `K${Number(app.fee_amount).toLocaleString()}` : null} />
          </dl>
        </div>
      </div>

      {/* LLG Endorsement */}
      <div className="card mb-6">
        <h3 className="font-semibold text-white mb-3">LLG Endorsement</h3>
        <div className="flex items-center gap-3">
          <StatusBadge status={app.llg_endorsement_status === 'endorsed' ? 'endorsed' : app.llg_endorsement_status === 'rejected' ? 'rejected' : 'pending'} />
          {app.llg_endorsed_at && (
            <span className="text-xs text-blue-400/60">
              {new Date(app.llg_endorsed_at).toLocaleDateString()}
            </span>
          )}
        </div>
        {app.llg_endorsement_notes && (
          <p className="text-sm text-blue-200/70 mt-2 italic">"{app.llg_endorsement_notes}"</p>
        )}
      </div>

      {/* Documents */}
      <div className="card mb-6">
        <h3 className="font-semibold text-white mb-4">Uploaded Documents</h3>
        {docs.length === 0 ? (
          <p className="text-sm text-blue-200/50">No documents uploaded yet.</p>
        ) : (
          <ul className="space-y-2">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-3 text-sm">
                <svg className="w-4 h-4 text-blue-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-blue-200/80">{DOC_TYPES[d.doc_type] || d.doc_type}</span>
                <span className="text-blue-400/50 text-xs">{d.original_name}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Upload more */}
        {['submitted', 'under_review'].includes(app.status) && (
          <>
            <div className="divider" />
            <h4 className="text-sm font-medium text-blue-200 mb-3">Add Document</h4>
            <form onSubmit={uploadDoc} className="flex flex-col sm:flex-row gap-3">
              <select className="select-field flex-1" value={docType}
                onChange={(e) => setDocType(e.target.value)}>
                {Object.entries(DOC_TYPES).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setDocFile(e.target.files[0])}
                className="input-field sm:w-auto cursor-pointer file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-blue-500/30 file:text-blue-200 file:text-sm" />
              <button type="submit" disabled={uploading || !docFile} className="btn-primary">
                {uploading ? '…' : 'Upload'}
              </button>
            </form>
          </>
        )}
      </div>

      <p className="text-xs text-blue-400/40 text-center">
        Last updated: {new Date(app.updated_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  );
}

function Detail({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-xs text-blue-200/50">{label}</dt>
      <dd className="text-xs text-white font-medium text-right">{value}</dd>
    </div>
  );
}
