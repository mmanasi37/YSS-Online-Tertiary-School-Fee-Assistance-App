import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats]       = useState(null);
  const [apps, setApps]         = useState([]);
  const [llgs, setLlgs]         = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [tab, setTab] = useState('applications');
  // Filters
  const [filterStatus, setFilterStatus] = useState('');
  const [filterLLG,    setFilterLLG]    = useState('');
  const [search,       setSearch]       = useState('');
  // Announcement form
  const [annForm, setAnnForm] = useState({ title: '', content: '', category: 'announcement' });
  const [posting, setPosting] = useState(false);
  // LLG President form
  const [llpForm, setLlpForm] = useState({
    first_name: '', last_name: '', email: '', password: '', phone: '', llg_id: '',
  });
  const [creatingLLP, setCreatingLLP] = useState(false);

  function loadApps() {
    const params = new URLSearchParams();
    if (filterStatus) params.set('status', filterStatus);
    if (filterLLG)    params.set('llg_id', filterLLG);
    if (search)       params.set('search', search);
    api.get(`/admin/applications?${params}`).then((r) => setApps(r.data)).catch(() => {});
  }

  function loadAll() {
    api.get('/admin/stats').then((r) => setStats(r.data)).catch(() => {});
    api.get('/public/llgs').then((r) => setLlgs(r.data)).catch(() => {});
    api.get('/admin/announcements').then((r) => setAnnouncements(r.data)).catch(() => {});
    loadApps();
  }

  useEffect(() => { loadAll(); }, []);
  useEffect(() => { loadApps(); }, [filterStatus, filterLLG, search]);

  async function postAnnouncement(e) {
    e.preventDefault();
    setPosting(true);
    try {
      await api.post('/admin/announcements', annForm);
      toast.success('Announcement posted');
      setAnnForm({ title: '', content: '', category: 'announcement' });
      api.get('/admin/announcements').then((r) => setAnnouncements(r.data));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post');
    } finally {
      setPosting(false);
    }
  }

  async function deleteAnnouncement(id) {
    if (!window.confirm('Delete this announcement?')) return;
    await api.delete(`/admin/announcements/${id}`).catch(() => {});
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    toast.success('Deleted');
  }

  async function createLLP(e) {
    e.preventDefault();
    setCreatingLLP(true);
    try {
      await api.post('/admin/users/llg-president', llpForm);
      toast.success('LLG President account created');
      setLlpForm({ first_name: '', last_name: '', email: '', password: '', phone: '', llg_id: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setCreatingLLP(false);
    }
  }

  return (
    <div className="page-container">
      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-8">Admin Dashboard</h1>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
          {[
            { label: 'Total',       value: stats.total,    color: 'text-white' },
            { label: 'Submitted',   value: stats.submitted, color: 'text-yellow-400' },
            { label: 'Under Review',value: stats.review,   color: 'text-blue-400' },
            { label: 'Endorsed',    value: stats.endorsed, color: 'text-indigo-400' },
            { label: 'Approved',    value: stats.approved, color: 'text-green-400' },
            { label: 'Rejected',    value: stats.rejected, color: 'text-red-400' },
            { label: 'Paid',        value: stats.paid,     color: 'text-emerald-400' },
          ].map((s) => (
            <div key={s.label} className="card text-center p-3">
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-xs text-blue-200/50 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Stats by LLG */}
      {stats?.byLLG?.length > 0 && (
        <div className="card mb-8">
          <h3 className="font-semibold text-white mb-4 text-sm">Applications by LLG</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.byLLG.map((r) => (
              <div key={r.llg_name} className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-black text-blue-300">{r.count}</p>
                <p className="text-xs text-blue-200/60 mt-1">{r.llg_name}</p>
              </div>
            ))}
          </div>
          {stats.totalFees > 0 && (
            <p className="text-sm text-blue-200/70 mt-4">
              Total Approved Fees: <span className="text-green-400 font-bold">K{Number(stats.totalFees).toLocaleString()}</span>
            </p>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          ['applications', 'Applications'],
          ['announcements', 'Announcements'],
          ['llp', 'LLG Accounts'],
        ].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === key ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/15'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Applications Tab */}
      {tab === 'applications' && (
        <>
          {/* Filters */}
          <div className="card mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input className="input-field" placeholder="Search name, ref, institution…"
                value={search} onChange={(e) => setSearch(e.target.value)} />
              <select className="select-field" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All statuses</option>
                {['submitted','under_review','endorsed','approved','rejected','paid'].map((s) => (
                  <option key={s} value={s}>{s.replace('_',' ')}</option>
                ))}
              </select>
              <select className="select-field" value={filterLLG} onChange={(e) => setFilterLLG(e.target.value)}>
                <option value="">All LLGs</option>
                {llgs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            {apps.length === 0 ? (
              <div className="card text-center py-10">
                <p className="text-blue-200/50">No applications found.</p>
              </div>
            ) : apps.map((app) => (
              <Link key={app.id} to={`/admin/applications/${app.id}`}
                className="card flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/15 transition-colors block">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{app.student_full_name}</p>
                  <p className="text-xs text-blue-200/60 truncate">{app.institution_name} · {app.course}</p>
                  <p className="text-xs text-blue-400/50">{app.reference_no} · {app.llg_name}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {app.fee_amount && (
                    <span className="text-sm text-blue-300 font-medium">K{Number(app.fee_amount).toLocaleString()}</span>
                  )}
                  <StatusBadge status={app.status} />
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* Announcements Tab */}
      {tab === 'announcements' && (
        <>
          <div className="card mb-6">
            <h3 className="font-semibold text-white mb-4">Post New Announcement</h3>
            <form onSubmit={postAnnouncement} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input className="input-field" placeholder="Announcement title" required
                  value={annForm.title} onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div>
                <label className="label">Content</label>
                <textarea rows={4} className="input-field resize-none" placeholder="Announcement content…" required
                  value={annForm.content} onChange={(e) => setAnnForm((p) => ({ ...p, content: e.target.value }))} />
              </div>
              <div>
                <label className="label">Category</label>
                <select className="select-field" value={annForm.category}
                  onChange={(e) => setAnnForm((p) => ({ ...p, category: e.target.value }))}>
                  <option value="announcement">Announcement</option>
                  <option value="guideline">Guideline</option>
                  <option value="general">General</option>
                </select>
              </div>
              <button type="submit" disabled={posting} className="btn-primary">
                {posting ? 'Posting…' : 'Post Announcement'}
              </button>
            </form>
          </div>

          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{a.title}</p>
                    <p className="text-xs text-blue-400/50 mt-0.5">{new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => deleteAnnouncement(a.id)}
                    className="text-red-400 hover:text-red-300 transition-colors text-sm shrink-0">Delete</button>
                </div>
                <p className="text-sm text-blue-100/60 mt-2 line-clamp-2">{a.content}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* LLG Accounts Tab */}
      {tab === 'llp' && (
        <div className="card max-w-lg">
          <h3 className="font-semibold text-white mb-4">Create LLG President Account</h3>
          <form onSubmit={createLLP} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First Name *</label>
                <input className="input-field" required placeholder="First name"
                  value={llpForm.first_name} onChange={(e) => setLlpForm((p) => ({ ...p, first_name: e.target.value }))} />
              </div>
              <div>
                <label className="label">Last Name *</label>
                <input className="input-field" required placeholder="Last name"
                  value={llpForm.last_name} onChange={(e) => setLlpForm((p) => ({ ...p, last_name: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="label">Email *</label>
              <input type="email" className="input-field" required placeholder="president@llg.pg"
                value={llpForm.email} onChange={(e) => setLlpForm((p) => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" placeholder="+675 7XXX XXXX"
                value={llpForm.phone} onChange={(e) => setLlpForm((p) => ({ ...p, phone: e.target.value }))} />
            </div>
            <div>
              <label className="label">Password *</label>
              <input type="password" className="input-field" required placeholder="Temporary password"
                value={llpForm.password} onChange={(e) => setLlpForm((p) => ({ ...p, password: e.target.value }))} />
            </div>
            <div>
              <label className="label">Assigned LLG *</label>
              <select className="select-field" required value={llpForm.llg_id}
                onChange={(e) => setLlpForm((p) => ({ ...p, llg_id: e.target.value }))}>
                <option value="">Select LLG</option>
                {llgs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <button type="submit" disabled={creatingLLP} className="btn-primary w-full">
              {creatingLLP ? 'Creating…' : 'Create Account'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
