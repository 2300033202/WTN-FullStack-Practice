import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import DoorstepStrip from '../components/DoorstepStrip';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../utils/format';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'CUSTOMER',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/register', form);
      loginSuccess(res.data);
      navigate(res.data.user.role === 'AGENT' ? '/my-listings' : '/');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      <div className="auth-split">
        <div className="auth-arch-panel">
          <div className="auth-arch-body kumkum">
            <div className="auth-arch-inner-dot">+</div>
            <h2>Step across a fresh threshold.</h2>
            <p>
              Register as a Customer to explore verified homes, or as an Agent to
              publish your own properties.
            </p>
          </div>
          <DoorstepStrip dots={12} />
        </div>

        <div className="form-box">
          <h1 className="form-title">Create account</h1>
          <p className="form-subtitle">
            Passwords are hashed securely with BCrypt before saving to MySQL.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>I am joining as a</label>
              <div className="role-toggle">
                <button
                  type="button"
                  className={`role-choice ${form.role === 'CUSTOMER' ? 'active' : ''}`}
                  onClick={() => update('role', 'CUSTOMER')}
                >
                  Customer (Buy / Rent)
                </button>
                <button
                  type="button"
                  className={`role-choice ${form.role === 'AGENT' ? 'active' : ''}`}
                  onClick={() => update('role', 'AGENT')}
                >
                  Agent / Owner
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                type="text"
                className="form-input"
                placeholder="e.g. Lakshmi Narayana"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone">Phone (optional)</label>
                <input
                  id="reg-phone"
                  type="text"
                  className="form-input"
                  placeholder="98480 12345"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password (min 6 characters)</label>
              <input
                id="reg-password"
                type="password"
                className="form-input"
                placeholder="Create a strong password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-pill btn-indigo"
              style={{ width: '100%', padding: '13px' }}
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Join Gadapa'}
            </button>
          </form>

          <p style={{ marginTop: 18, color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--kumkum)', fontWeight: 700 }}>
              Login here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
