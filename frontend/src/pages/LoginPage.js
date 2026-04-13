import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      login(data.user, data.access, data.refresh);
      toast.success(`Welcome back, ${data.user.first_name || data.user.username}! 🌿`);
      navigate(data.user.role === 'citizen' ? '/reports' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">🌿 Swachhata</div>
          <h1>Making India Cleaner, Together</h1>
          <p>Report civic issues, track resolution, earn eco points, and be a citizen champion.</p>
          <div className="auth-stats">
            <div className="auth-stat"><span>10K+</span><label>Reports</label></div>
            <div className="auth-stat"><span>85%</span><label>Resolved</label></div>
            <div className="auth-stat"><span>50+</span><label>Cities</label></div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your account</p>
          </div>
          <form onSubmit={submit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-input" name="username" value={form.username}
                onChange={handle} placeholder="Enter your username" autoComplete="username" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password" value={form.password}
                onChange={handle} placeholder="Enter your password" autoComplete="current-password" />
            </div>
            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
              {loading ? <><div className="spinner" style={{width:18,height:18,borderWidth:2}} /> Signing in...</> : 'Sign In'}
            </button>
          </form>
          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
          <div className="auth-demo">
            <p>Demo credentials:</p>
            <code>admin / admin123</code> &nbsp;|&nbsp; <code>citizen / pass123</code>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirm_password: '',
    first_name: '', last_name: '', phone: '', city: '', ward_number: '', role: 'citizen'
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) return toast.error('Please fill required fields');
    if (form.password !== form.confirm_password) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      login(data.user, data.access, data.refresh);
      toast.success('Account created! Welcome to Swachhata 🎉');
      navigate('/reports');
    } catch (err) {
      const errors = err.response?.data;
      if (errors) {
        const msg = Object.values(errors).flat().join(' ');
        toast.error(msg);
      } else {
        toast.error('Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">🌿 Swachhata</div>
          <h1>Join the Clean India Movement</h1>
          <p>Be the change. Report issues, earn rewards, and help build a better India.</p>
          <div className="auth-features">
            {['📸 Submit photo reports with GPS', '🤖 AI-powered issue classification',
              '📊 Real-time tracking dashboard', '🏆 Earn eco points & rewards'].map(f => (
              <div key={f} className="auth-feature-item">{f}</div>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card" style={{ maxWidth: 480 }}>
          <div className="auth-card-header">
            <h2>Create Account</h2>
            <p>Join thousands of active citizens</p>
          </div>
          <form onSubmit={submit} className="auth-form">
            <div className="auth-form-grid">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-input" name="first_name" value={form.first_name} onChange={handle} placeholder="Arjun" />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-input" name="last_name" value={form.last_name} onChange={handle} placeholder="Sharma" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Username *</label>
              <input className="form-input" name="username" value={form.username} onChange={handle} placeholder="arjun_sharma" required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" name="email" value={form.email} onChange={handle} placeholder="arjun@email.com" required />
            </div>
            <div className="auth-form-grid">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" name="password" value={form.password} onChange={handle} placeholder="Min 6 chars" required />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input className="form-input" type="password" name="confirm_password" value={form.confirm_password} onChange={handle} placeholder="Repeat password" required />
              </div>
            </div>
            <div className="auth-form-grid">
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" name="phone" value={form.phone} onChange={handle} placeholder="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" name="city" value={form.city} onChange={handle} placeholder="Mumbai" />
              </div>
            </div>
            <div className="auth-form-grid">
              <div className="form-group">
                <label className="form-label">Ward Number</label>
                <input className="form-input" name="ward_number" value={form.ward_number} onChange={handle} placeholder="Ward 12" />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-input form-select" name="role" value={form.role} onChange={handle}>
                  <option value="citizen">Citizen</option>
                  <option value="authority">Authority</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <button className="btn btn-primary w-full btn-lg" type="submit" disabled={loading}>
              {loading ? <><div className="spinner" style={{width:18,height:18,borderWidth:2}} /> Creating Account...</> : 'Create Account'}
            </button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
