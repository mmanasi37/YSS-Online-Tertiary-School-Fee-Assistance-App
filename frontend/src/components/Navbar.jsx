import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_DASH = {
  student:       '/dashboard',
  llg_president: '/llg-portal',
  admin:         '/admin',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const dashPath = user ? ROLE_DASH[user.role] : null;
  const active   = (p) => location.pathname === p;

  const linkCls = (p) =>
    `text-sm font-medium transition-colors duration-200 ${
      active(p) ? 'text-blue-300' : 'text-white/80 hover:text-white'
    }`;

  function handleLogout() {
    logout();
    navigate('/');
    setOpen(false);
  }

  return (
    <nav className="sticky top-0 z-50 bg-primary-950/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0" onClick={() => setOpen(false)}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center font-bold text-xs text-white shadow-lg">
              YSS
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="font-bold text-white text-sm">YSS District</p>
              <p className="text-blue-300 text-xs">Fee Assistance Portal</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/"             className={linkCls('/')}>Home</Link>
            <Link to="/guidelines"   className={linkCls('/guidelines')}>Guidelines</Link>
            <Link to="/announcements" className={linkCls('/announcements')}>Announcements</Link>
            {user && <Link to={dashPath} className={linkCls(dashPath)}>Dashboard</Link>}
            {user?.role === 'student' && (
              <Link to="/apply" className="btn-primary text-sm py-2 px-4">Apply Now</Link>
            )}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="text-xs text-blue-200">
                  {user.first_name} {user.last_name}
                  <span className="ml-1 text-white/40 capitalize">({user.role.replace('_', ' ')})</span>
                </span>
                <button onClick={handleLogout} className="btn-secondary text-sm py-1.5 px-4">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login"    className="text-sm text-white/80 hover:text-white transition-colors">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Register</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white/80 hover:text-white p-1"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="md:hidden border-t border-white/10 py-4 space-y-3 pb-5">
            {[['/', 'Home'], ['/guidelines', 'Guidelines'], ['/announcements', 'Announcements']].map(([path, label]) => (
              <Link key={path} to={path} className="block text-white/80 hover:text-white py-1.5"
                onClick={() => setOpen(false)}>{label}</Link>
            ))}
            {user && (
              <Link to={dashPath} className="block text-blue-300 hover:text-blue-200 py-1.5 font-medium"
                onClick={() => setOpen(false)}>Dashboard</Link>
            )}
            {user?.role === 'student' && (
              <Link to="/apply" className="block text-blue-300 hover:text-blue-200 py-1.5 font-semibold"
                onClick={() => setOpen(false)}>Apply Now</Link>
            )}
            <div className="pt-2 border-t border-white/10">
              {user ? (
                <>
                  <p className="text-xs text-blue-300 mb-2">
                    {user.first_name} {user.last_name} · {user.role.replace('_', ' ')}
                  </p>
                  <button onClick={handleLogout} className="btn-danger text-sm py-2 px-4">Logout</button>
                </>
              ) : (
                <div className="flex gap-3">
                  <Link to="/login"    className="btn-secondary text-sm py-2 px-4" onClick={() => setOpen(false)}>Login</Link>
                  <Link to="/register" className="btn-primary  text-sm py-2 px-4" onClick={() => setOpen(false)}>Register</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
