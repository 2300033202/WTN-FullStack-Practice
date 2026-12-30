import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import DoorstepStrip from '../components/DoorstepStrip';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../utils/format';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      loginSuccess(res.data);
      if (res.data.user.role === 'AGENT') {
        navigate('/my-listings');
      } else {
        navigate('/');
      }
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
          <div className="auth-arch-body">
            <div className="auth-arch-inner-dot">G</div>
            <h2>Welcome back to your doorstep.</h2>
            <p>
              Sign in as a Customer to find your home, or as an Agent to list
              properties in Vijayawada, Guntur & Hyderabad.
            </p>
          </div>
          <DoorstepStrip dots={12} />
        </div>

        <div className="form-box">
          <h1 className="form-title">Login to Gadapa</h1>
          <p className="form-subtitle">
            Enter your email and password to receive a secure JWT session.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-pill btn-kumkum"
              style={{ width: '100%', padding: '13px' }}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Open my doorway'}
            </button>
          </form>

          <p style={{ marginTop: 18, color: 'var(--muted)' }}>
            New here?{' '}
            <Link to="/register" style={{ color: 'var(--kumkum)', fontWeight: 700 }}>
              Create an account
            </Link>
          </p>

          <div className="demo-hint">
            <strong>Demo accounts (passwords are in your local <code>.env</code>):</strong>
            <div>Customer: <code>sita.customer@gadapa.local</code></div>
            <div>Agent: <code>ravi.agent@gadapa.local</code></div>
            <div>Admin: <code>admin@gadapa.local</code></div>
          </div>
        </div>
      </div>
    </main>
  );
}
