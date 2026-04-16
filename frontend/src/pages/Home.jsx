import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const ROLE_DASH = { student: '/dashboard', llg_president: '/llg-portal', admin: '/admin' };

export default function Home() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    api.get('/public/announcements').then((r) => setAnnouncements(r.data.slice(0, 3))).catch(() => {});
  }, []);

  const cta = user ? ROLE_DASH[user.role] : '/register';

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden py-24 px-4"
        style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 45%, #1d4ed8 100%)' }}>
        {/* decorative blobs */}
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1.5 text-blue-300 text-sm mb-6">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            Applications Open — Deadline mid-February
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight tracking-tight">
            Yangoru-Saussia District
            <span className="block text-blue-300 mt-1">Tertiary Fee Assistance</span>
          </h1>

          <p className="text-lg text-blue-100/75 max-w-2xl mx-auto mb-10 leading-relaxed">
            Apply online for the DDA Tertiary School Fee Subsidy Scheme.
            No more travelling to Yangoru Station — fast, transparent, and accessible from your phone.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to={cta} className="btn-primary text-base px-10 py-3 w-full sm:w-auto">
              {user ? 'Go to Dashboard' : 'Apply Now — It\'s Free'}
            </Link>
            <Link to="/guidelines" className="btn-secondary text-base px-10 py-3 w-full sm:w-auto">
              Read Guidelines
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: 'K1M+',    label: 'Annual Budget',    sub: 'DDA Allocation' },
            { value: 'K1,000',  label: 'Per Student',      sub: 'PNG Institutions' },
            { value: '4 LLGs',  label: 'Areas Covered',    sub: 'Yangoru-Saussia' },
            { value: '100%',    label: 'Online Process',    sub: 'No Office Visit Needed' },
          ].map((s) => (
            <div key={s.label} className="card text-center">
              <p className="text-3xl font-black text-blue-300">{s.value}</p>
              <p className="font-semibold text-white mt-1 text-sm">{s.label}</p>
              <p className="text-xs text-blue-200/50 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-10">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { n: '01', title: 'Register',         desc: 'Create your free account with your NID and LLG details.' },
              { n: '02', title: 'Apply Online',      desc: 'Fill in the digital form and upload required documents.' },
              { n: '03', title: 'LLG Endorsement',   desc: 'Your LLG President reviews and digitally endorses your application.' },
              { n: '04', title: 'DDA Review & Pay',  desc: 'DDA approves and pays fees directly to your institution.' },
            ].map((item) => (
              <div key={item.n} className="card relative overflow-hidden">
                <div className="absolute top-0 right-0 text-7xl font-black text-blue-500/10 leading-none pr-3 pt-1 pointer-events-none">
                  {item.n}
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center mb-3">
                  <span className="text-blue-300 font-bold text-sm">{item.n}</span>
                </div>
                <h3 className="font-bold text-white mb-1">{item.title}</h3>
                <p className="text-sm text-blue-200/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Announcements ── */}
      {announcements.length > 0 && (
        <section className="py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Latest Announcements</h2>
              <Link to="/announcements" className="text-blue-300 text-sm hover:text-blue-200 transition-colors">View all →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {announcements.map((a) => (
                <div key={a.id} className="card flex flex-col gap-2">
                  <p className="text-xs text-blue-400/60">{new Date(a.created_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <h3 className="font-semibold text-white leading-snug">{a.title}</h3>
                  <p className="text-sm text-blue-100/60 line-clamp-3 leading-relaxed">{a.content}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Eligibility CTA ── */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(30,58,138,0.8) 0%, rgba(29,78,216,0.5) 100%)' }}>
            <h2 className="text-xl font-bold text-white mb-5 text-center">Who Can Apply?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
              {[
                'Students from West Yangoru, East Yangoru, Numbo, or Saussia LLG',
                'Parent or guardian resides/originates from Yangoru-Saussia District',
                'Enrolled in a DHERST-approved tertiary institution',
                'Have a valid acceptance/offer letter from your institution',
                'Can obtain LLG President endorsement',
                'True identity only — no ghost applicants',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <svg className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-blue-100/80 leading-snug">{item}</span>
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link to={cta} className="btn-primary px-10 py-3">
                {user ? 'Go to Dashboard' : 'Start Your Application'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
