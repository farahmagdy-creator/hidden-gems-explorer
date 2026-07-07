import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BsGem, BsStars, BsArrowRight } from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { authAPI } from '../utils/endpoints';
import './Login.css';

export default function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const { login } = useApp();
  const navigate = useNavigate();

  const update = (f, v) => {
    setForm(p => ({ ...p, [f]: v }));
    if (errors[f]) setErrors(p => ({ ...p, [f]: '' }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const e = {};
    if (mode === 'register' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError('');

    try {
      const data = mode === 'register'
        ? await authAPI.register({ name: form.name, email: form.email, password: form.password })
        : await authAPI.login({ email: form.email, password: form.password });

      login(
        { _id: data._id, name: data.name, email: data.email, role: data.role },
        data.token
      );
      navigate('/');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page login-page">
      <div className="row g-0 login-container">
        {/* Left panel */}
        <div className="col-12 col-md-6 login-left">
          <div className="login-brand">
            <BsGem className="login-gem" />
            <span className="login-brand-name">Hidden<em>Gems</em></span>
          </div>
          <h2 className="login-tagline">
            The places locals<br />
            <em>keep to themselves</em>
          </h2>
          <p className="login-desc">
            Join our community of explorers. Save your favourite spots,
            share hidden places, and discover places that don't advertise.
          </p>
          <div className="login-perks">
            <div className="perk"><BsStars /> Save gems to your collection</div>
            <div className="perk"><BsStars /> Submit hidden places</div>
            <div className="perk"><BsStars /> Leave reviews for others</div>
          </div>
        </div>

        {/* Right panel: form */}
        <div className="col-12 col-md-6 login-right">
          <div className="login-form-card">
            {/* Toggle */}
            <div className="login-toggle">
              <button
                className={`toggle-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => { setMode('login'); setErrors({}); setServerError(''); }}
                type="button"
              >Sign In</button>
              <button
                className={`toggle-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => { setMode('register'); setErrors({}); setServerError(''); }}
                type="button"
              >Create Account</button>
            </div>

            <h3 className="form-card-title">
              {mode === 'login' ? 'Welcome back' : 'Join the community'}
            </h3>

            {serverError && (
              <div className="auth-server-error">{serverError}</div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === 'register' && (
                <div>
                  <label className="form-label">Your Name</label>
                  <input
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    placeholder="Sara Ahmed"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
              )}

              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div>
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                />
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <button type="submit" className="btn btn-primary auth-submit d-flex align-items-center justify-content-center gap-2" disabled={loading}>
                {loading ? (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                ) : (
                  <>{mode === 'login' ? 'Sign In' : 'Create Account'} <BsArrowRight /></>
                )}
              </button>
            </form>

            <p className="auth-note">
              {mode === 'login'
                ? "Don't have an account? "
                : 'Already have an account? '}
              <button
                className="auth-switch-btn"
                onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErrors({}); setServerError(''); }}
                type="button"
              >
                {mode === 'login' ? 'Create one' : 'Sign in'}
              </button>
            </p>

            <div className="auth-skip">
              <Link to="/" className="d-inline-flex align-items-center gap-1">Continue as guest <BsArrowRight size={12} /></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
