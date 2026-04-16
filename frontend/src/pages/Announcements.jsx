import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const CAT_LABEL = { announcement: 'Announcement', guideline: 'Guideline', general: 'General' };
const CAT_COLOR = {
  announcement: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  guideline:    'bg-purple-500/20 text-purple-300 border-purple-500/30',
  general:      'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

export default function Announcements() {
  const [items, setItems]  = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/public/announcements').then((r) => setItems(r.data)).catch(() => {});
  }, []);

  const filtered = filter === 'all' ? items : items.filter((i) => i.category === filter);

  return (
    <div className="page-container max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="page-title mb-1">Announcements</h1>
        <p className="text-blue-200/60 text-sm">Latest updates from the Yangoru-Saussia DDA</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['all', 'announcement', 'guideline', 'general'].map((f) => (
          <button key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === f
                ? 'bg-blue-500 text-white'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}>
            {f === 'all' ? 'All' : CAT_LABEL[f] || f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-blue-200/50">No announcements at this time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article key={item.id} className="card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <h2 className="font-bold text-white text-lg leading-snug">{item.title}</h2>
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border flex-shrink-0 ${CAT_COLOR[item.category] ?? CAT_COLOR.general}`}>
                  {CAT_LABEL[item.category] ?? item.category}
                </span>
              </div>
              <p className="text-blue-100/75 text-sm leading-relaxed whitespace-pre-line">{item.content}</p>
              <p className="text-xs text-blue-400/50 mt-4">
                {new Date(item.created_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
