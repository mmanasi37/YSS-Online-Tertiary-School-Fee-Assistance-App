import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [apps, setApps]   = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/applications/my'),
      api.get('/notifications'),
    ]).then(([appRes, notifRes]) => {
      setApps(appRes.data);
      setNotifs(notifRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function markAllRead() {
    await api.put('/notifications/read-all').catch(() => {});
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  }

  const unread = notifs.filter((n) => !n.is_read).length;

  const stats = {
    total:    apps.length,
    approved: apps.filter((a) => a.status === 'approved' || a.status === 'paid').length,
    pending:  apps.filter((a) => ['submitted', 'under_review', 'endorsed'].includes(a.status)).length,
    rejected: apps.filter((a) => a.status === 'rejected').length,
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 rounded-full border-4 border-blue-400 border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            My Dashboard
          </h1>
          <p className="text-blue-200/60 text-sm mt-1">
            Welcome, {user.first_name} {user.last_name}
            {user.llg_name && <span> · {user.llg_name}</span>}
          </p>
        </div>
        <Link to="/apply" className="btn-primary self-start sm:self-auto">
          + New Application
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Applications', value: stats.total,    color: 'text-white' },
          { label: 'Approved / Paid',    value: stats.approved, color: 'text-green-400' },
          { label: 'In Progress',        value: stats.pending,  color: 'text-yellow-400' },
          { label: 'Not Approved',       value: stats.rejected, color: 'text-red-400' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-blue-200/60 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications list */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-white mb-4">My Applications</h2>
          {apps.length === 0 ? (
            <div className="card text-center py-14">
              <p className="text-blue-200/50 mb-4">You haven't submitted any applications yet.</p>
              <Link to="/apply" className="btn-primary">Start Your Application</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {apps.map((app) => (
                <Link key={app.id} to={`/applications/${app.id}`}
                  className="card block hover:bg-white/15 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{app.institution_name}</p>
                      <p className="text-sm text-blue-200/70 truncate">{app.course}</p>
                      <p className="text-xs text-blue-400/60 mt-1">Ref: {app.reference_no}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <StatusBadge status={app.status} />
                      {app.fee_amount && (
                        <span className="text-xs text-blue-300 font-medium">K{Number(app.fee_amount).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-blue-400/40 mt-3">
                    Submitted {new Date(app.submitted_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Notifications panel */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">
              Notifications
              {unread > 0 && (
                <span className="ml-2 bg-blue-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{unread}</span>
              )}
            </h2>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                Mark all read
              </button>
            )}
          </div>

          {notifs.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-blue-200/50 text-sm">No notifications yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifs.slice(0, 10).map((n) => (
                <div key={n.id}
                  className={`card p-4 transition-colors ${n.is_read ? 'opacity-60' : 'border-blue-400/40'}`}
                  style={!n.is_read ? { borderColor: 'rgba(96,165,250,0.4)' } : {}}>
                  <p className="text-sm font-semibold text-white">{n.title}</p>
                  <p className="text-xs text-blue-100/70 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-xs text-blue-400/40 mt-2">
                    {new Date(n.created_at).toLocaleDateString('en-PG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
