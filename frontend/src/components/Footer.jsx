import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-primary-950/90 border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center font-bold text-xs text-white">
                YSS
              </div>
              <span className="font-semibold text-white">YSS District DDA</span>
            </div>
            <p className="text-blue-200/60 text-sm leading-relaxed">
              Yangoru-Saussia District Development Authority — Empowering the next generation
              through accessible tertiary education funding.
            </p>
            <p className="text-blue-300/60 text-xs mt-2">East Sepik Province, Papua New Guinea</p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm text-blue-200/70">
              {[
                ['/guidelines',   'Application Guidelines'],
                ['/announcements','Announcements'],
                ['/register',     'Register & Apply'],
                ['/login',        'Login'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-blue-300 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-1.5 text-sm text-blue-200/70">
              <li>District Education Officer</li>
              <li>Yangoru Station</li>
              <li>East Sepik Province, PNG</li>
              <li className="pt-2 text-blue-300/60 text-xs">
                Led by MP Hon. Richard Maru
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-200/40">
          <p>© {year} Yangoru-Saussia District Development Authority. All rights reserved.</p>
          <p>Built for the students of Yangoru-Saussia.</p>
          <a
            href="https://github.com/mmanasi37"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-300/60 hover:text-blue-300 transition-colors font-medium"
          >
            Designed &amp; Developed by Manasi.M
          </a>
        </div>
      </div>
    </footer>
  );
}
