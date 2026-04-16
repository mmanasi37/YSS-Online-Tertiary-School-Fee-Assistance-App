import React, { useEffect, useState } from 'react';
import api from '../utils/api';

export default function Guidelines() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/public/guidelines').then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 rounded-full border-4 border-blue-400 border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="page-container max-w-4xl">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="page-title mb-2">Application Guidelines</h1>
        <p className="text-blue-200/70">
          {data.year} Yangoru-Saussia District Tertiary School Fee Subsidy Scheme
        </p>
      </div>

      <div className="space-y-6">
        {/* Key Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'PNG Institutions', value: data.amount_png },
            { label: 'India Scholarships', value: data.amount_india },
            { label: 'Application Deadline', value: data.deadline },
          ].map((item) => (
            <div key={item.label} className="card text-center">
              <p className="text-xs text-blue-400/70 mb-1 uppercase tracking-wider">{item.label}</p>
              <p className="text-sm font-semibold text-white leading-snug">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Payment note */}
        <div className="card border-blue-400/40" style={{ borderColor: 'rgba(96,165,250,0.4)' }}>
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="font-semibold text-blue-200 text-sm">Payment Method</p>
              <p className="text-sm text-blue-100/70 mt-0.5">{data.payment_method}</p>
            </div>
          </div>
        </div>

        {/* Eligibility */}
        <Section title="Eligibility Criteria" icon="✓">
          <ul className="space-y-2">
            {data.eligibility.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-blue-100/80 leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        {/* Documents */}
        <Section title="Required Documents" icon="📄">
          <ul className="space-y-2">
            {data.documents_required.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="text-blue-400 mt-0.5 text-sm font-bold flex-shrink-0">{i + 1}.</span>
                <span className="text-sm text-blue-100/80 leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        {/* Process */}
        <Section title="Application Process" icon="🔄">
          <ol className="space-y-3">
            {data.process_steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/30 text-blue-300 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-sm text-blue-100/80 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </Section>

        {/* Notes */}
        <Section title="Important Notes" icon="⚠️">
          <ul className="space-y-2">
            {data.notes.map((note, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-blue-100/80 leading-relaxed">{note}</span>
              </li>
            ))}
          </ul>
        </Section>

        {/* LLGs */}
        <Section title="Covered LLGs" icon="🗺️">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {data.llgs.map((llg) => (
              <div key={llg} className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                <p className="text-sm font-medium text-blue-200">{llg}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="card">
      <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
      {children}
    </div>
  );
}
