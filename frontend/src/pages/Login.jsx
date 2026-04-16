import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLE_DASH = { student: '/dashboard', llg_president: '/llg-portal', admin: '/admin' };

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  function change(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.first_name}!`);
      navigate(ROLE_DASH[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center font-black text-lg text-white mx-auto mb-4 shadow-lg">
            YSS
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-blue-200/70 mt-1 text-sm">Sign in to your fee assistance account</p>
        </div>

        <div className="card">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input
                type="email" name="email" required
                className="input-field" placeholder="you@example.com"
                value={form.email} onChange={change} autoComplete="email"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password" name="password" required
                className="input-field" placeholder="••••••••"
                value={form.password} onChange={change} autoComplete="current-password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="divider" />
          <p className="text-center text-sm text-blue-200/70">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-300 hover:text-blue-200 font-medium transition-colors">
              Register here
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-blue-200/40 mt-6">
          Admin / LLG President accounts are created by the DDA.
        </p>
      </div>
    </div>
  );
}
