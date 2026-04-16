import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

export default function LLGDashboard() {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);
  const [history, setHistory]   = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // { app, action: 'endorse'|'reject' }
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  function load() {
    Promise.all([
      api.get('/llg/pending'),
      api.get('/llg/all'),
    ]).then(([pendRes, allRes]) => {
      setPending(pendRes.data);
      setHistory(allRes.data.filter((a) => a.llg_endorsement_status !== 'pending'));
    }).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function act(action) {
    if (!modal) return;
    setProcessing(true);
    try {
      await api.put(`/llg/applications/${modal.app.id}/${action}`, { notes });
      toast.success(action === 'endorse' ? 'Application endorsed successfully' : 'Application rejected');
      setModal(null);
      setNotes('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    } finally {
      setProcessing(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 rounded-full border-4 border-blue-400 border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">LLG President Portal</h1>
        <p className="text-blue-200/60 text-sm mt-1">
          {user.first_name} {user.last_name} · {user.llg_name || 'LLG President'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card text-center">
          <p className="text-3xl font-black text-yellow-400">{pending.length}</p>
          <p className="text-xs text-blue-200/60 mt-1">Awaiting Endorsement</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-black text-green-400">
            {history.filter((a) => a.llg_endorsement_status === 'endorsed').length}
          </p>
          <p className="text-xs text-blue-200/60 mt-1">Endorsed</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-black text-red-400">
            {history.filter((a) => a.llg_endorsement_status === 'rejected').length}
          </p>
          <p className="text-xs text-blue-200/60 mt-1">Rejected</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('pending')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            tab === 'pending' ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/15'
          }`}>
          Pending ({pending.length})
        </button>
        <button onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            tab === 'history' ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/15'
          }`}>
          History ({history.length})
        </button>
      </div>

      {/* Pending applications */}
      {tab === 'pending' && (
        <>
          {pending.length === 0 ? (
            <div className="card text-center py-14">
              <svg className="w-12 h-12 text-green-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-blue-200/60">All applications have been reviewed.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pending.map((app) => (
                <div key={app.id} className="card">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white">{app.student_full_name}</p>
                      <p className="text-sm text-blue-200/70">{app.institution_name} — {app.course}</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-blue-400/70">
                        <span>Ward: {app.ward || 'N/A'}</span>
                        {app.fee_amount && <span>K{Number(app.fee_amount).toLocaleString()}</span>}
                        <span>Year {app.year_of_study || '?'} · {app.academic_year}</span>
                      </div>
                      <div className="text-xs text-blue-400/50 mt-1">
                        {app.student_email} {app.student_phone && `· ${app.student_phone}`}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => { setModal({ app, action: 'endorse' }); setNotes(''); }}
                        className="btn-success text-sm py-2 px-4">Endorse</button>
                      <button
                        onClick={() => { setModal({ app, action: 'reject' }); setNotes(''); }}
                        className="btn-danger text-sm py-2 px-4">Reject</button>
                    </div>
                  </div>
                  <p className="text-xs text-blue-400/40 mt-3">
                    Submitted: {new Date(app.submitted_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* History */}
      {tab === 'history' && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="card text-center py-10">
              <p className="text-blue-200/50">No history yet.</p>
            </div>
          ) : history.map((app) => (
            <div key={app.id} className="card opacity-90">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{app.student_full_name}</p>
                  <p className="text-sm text-blue-200/60">{app.institution_name} — {app.course}</p>
                  {app.llg_endorsement_notes && (
                    <p className="text-xs text-blue-300/60 mt-1 italic">"{app.llg_endorsement_notes}"</p>
                  )}
                </div>
                <StatusBadge status={app.llg_endorsement_status} />
              </div>
              {app.llg_endorsed_at && (
                <p className="text-xs text-blue-400/40 mt-2">
                  {new Date(app.llg_endorsed_at).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-primary-900 border border-white/20 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">
              {modal.action === 'endorse' ? 'Endorse Application' : 'Reject Application'}
            </h3>
            <p className="text-sm text-blue-200/70 mb-4">
              {modal.app.student_full_name} — {modal.app.institution_name}
            </p>
            <div className="mb-4">
              <label className="label">
                {modal.action === 'endorse' ? 'Endorsement Notes (optional)' : 'Reason for Rejection *'}
              </label>
              <textarea rows={3} className="input-field resize-none"
                placeholder={modal.action === 'endorse' ? 'Any notes…' : 'Please provide a reason'}
                value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                disabled={processing || (modal.action === 'reject' && !notes)}
                onClick={() => act(modal.action)}
                className={`flex-1 ${modal.action === 'endorse' ? 'btn-success' : 'btn-danger'}`}>
                {processing ? '…' : modal.action === 'endorse' ? 'Confirm Endorse' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
