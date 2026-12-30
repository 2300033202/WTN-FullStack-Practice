import { useEffect, useState } from 'react';
import api from '../api/client';
import DoorstepStrip from '../components/DoorstepStrip';
import { getApiError } from '../utils/format';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', city: '', agencyName: '', bio: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/users/me')
      .then((res) => {
        setProfile(res.data);
        setForm({
          name: res.data.name || '',
          phone: res.data.phone || '',
          city: res.data.city || 'Vijayawada',
          agencyName: res.data.agencyName || '',
          bio: res.data.bio || '',
        });
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const res = await api.put('/users/me', form);
      setProfile(res.data);
      setMsg('Profile saved to gadapa_user!');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Loading profile</h3>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="auth-split">
        <div className="auth-arch-panel">
          <div className="auth-arch-body">
            <div className="auth-arch-inner-dot">
              {(profile?.name || 'G').charAt(0).toUpperCase()}
            </div>
            <h2>{profile?.name}</h2>
            <p>{profile?.email}</p>
            <span className="nav-role-tag" style={{ marginTop: 14 }}>
              {profile?.role}
            </span>
          </div>
          <DoorstepStrip dots={12} />
        </div>

        <div className="form-box">
          <h1 className="form-title">Your profile</h1>
          <p className="form-subtitle">Stored separately in <code>user-service</code> (<code>gadapa_user</code>).</p>

          {error && <div className="alert alert-error">{error}</div>}
          {msg && <div className="alert alert-success">{msg}</div>}

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Full name</label>
              <input
                className="form-input"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input
                  className="form-input"
                  placeholder="98480 12345"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Preferred city</label>
                <select
                  className="form-select"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                >
                  <option value="Vijayawada">Vijayawada</option>
                  <option value="Guntur">Guntur</option>
                  <option value="Hyderabad">Hyderabad</option>
                </select>
              </div>
            </div>
            {profile?.role === 'AGENT' && (
              <div className="form-group">
                <label>Agency / Owner name</label>
                <input
                  className="form-input"
                  placeholder="e.g. Krishna Homes Realty"
                  value={form.agencyName}
                  onChange={(e) => setForm((p) => ({ ...p, agencyName: e.target.value }))}
                />
              </div>
            )}
            <div className="form-group">
              <label>About you</label>
              <textarea
                className="form-textarea"
                placeholder="Short note for buyers or agents..."
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn-pill btn-kumkum" disabled={saving}>
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
