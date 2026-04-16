import React from 'react';

const STYLES = {
  submitted:   'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  under_review:'bg-blue-400/20  text-blue-300  border-blue-400/30',
  endorsed:    'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  approved:    'bg-green-500/20  text-green-300  border-green-500/30',
  rejected:    'bg-red-500/20    text-red-300    border-red-500/30',
  paid:        'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  pending:     'bg-orange-500/20 text-orange-300 border-orange-500/30',
};

const LABELS = {
  submitted:   'Submitted',
  under_review:'Under Review',
  endorsed:    'LLG Endorsed',
  approved:    'Approved',
  rejected:    'Rejected',
  paid:        'Paid',
  pending:     'Pending',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] ?? 'bg-gray-500/20 text-gray-300 border-gray-500/30';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {LABELS[status] ?? status}
    </span>
  );
}
