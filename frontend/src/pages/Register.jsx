import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [llgs, setLlgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    password: '', confirm_password: '',
    nid: '', llg_id: '', ward: '',
  });

  useEffect(() => {
    api.get('/public/llgs').then((r) => setLlgs(r.data)).catch(() => {});
  }, []);

  function change(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      return toast.error('Passwords do not match');
    }
    if (form.password.length < 8) {
      return toast.error('Password must be at least 8 characters');
    }

    setLoading(true);
    try {
      const { confirm_password, ...data } = form;
      await register(data);
      toast.success('Account created! Welcome to YSS Fee Assistance.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center font-black text-lg text-white mx-auto mb-4 shadow-lg">
            YSS
          </div>
          <h1 className="text-2xl font-bold text-white">Create Your Account</h1>
          <p className="text-blue-200/70 mt-1 text-sm">Register to apply for the DDA Tertiary Fee Subsidy</p>
        </div>

        <div className="card">
          <form onSubmit={submit} className="space-y-4">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First Name *</label>
                <input type="text" name="first_name" required className="input-field"
                  placeholder="John" value={form.first_name} onChange={change} />
              </div>
              <div>
                <label className="label">Last Name *</label>
                <input type="text" name="last_name" required className="input-field"
                  placeholder="Doe" value={form.last_name} onChange={change} />
              </div>
            </div>

            <div>
              <label className="label">Email Address *</label>
              <input type="email" name="email" required className="input-field"
                placeholder="you@example.com" value={form.email} onChange={change} />
            </div>

            <div>
              <label className="label">Phone Number</label>
              <input type="tel" name="phone" className="input-field"
                placeholder="+675 7XXX XXXX" value={form.phone} onChange={change} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Password *</label>
                <input type="password" name="password" required className="input-field"
                  placeholder="Min. 8 characters" value={form.password} onChange={change} />
              </div>
              <div>
                <label className="label">Confirm Password *</label>
                <input type="password" name="confirm_password" required className="input-field"
                  placeholder="Repeat password" value={form.confirm_password} onChange={change} />
              </div>
            </div>

            <div className="divider" />
            <p className="text-xs text-blue-300/70 -mt-2 mb-1">District Information</p>

            <div>
              <label className="label">National ID (NID)</label>
              <input type="text" name="nid" className="input-field"
                placeholder="Your NID number" value={form.nid} onChange={change} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">LLG</label>
                <select name="llg_id" className="select-field" value={form.llg_id} onChange={change}>
                  <option value="">Select LLG</option>
                  {llgs.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Ward</label>
                <input type="text" name="ward" className="input-field"
                  placeholder="e.g. Ward 5" value={form.ward} onChange={change} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="divider" />
          <p className="text-center text-sm text-blue-200/70">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-300 hover:text-blue-200 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
