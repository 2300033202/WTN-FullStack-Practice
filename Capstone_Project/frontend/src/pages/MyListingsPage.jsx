import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { formatPrice, getApiError } from '../utils/format';

export default function MyListingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    api
      .get('/properties/my')
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property listing?')) return;
    try {
      await api.delete(`/properties/${id}`);
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <main className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="form-title" style={{ marginBottom: 4 }}>
            Your listings
          </h1>
          <p className="form-subtitle" style={{ marginBottom: 0 }}>
            Manage your live and pending doorways across Gadapa.
          </p>
        </div>
        <Link to="/properties/new" className="btn-pill btn-kumkum">
          + Add new home
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginTop: 20 }}>{error}</div>}

      {loading ? (
        <div className="state-box">
          <div className="state-arch">...</div>
          <h3>Loading your listings</h3>
        </div>
      ) : items.length === 0 ? (
        <div className="state-box">
          <div className="state-arch">0</div>
          <h3>No listings yet</h3>
          <p>Add your first property to welcome buyers and tenants.</p>
          <Link to="/properties/new" className="btn-pill btn-indigo">
            Add your first home
          </Link>
        </div>
      ) : (
        <div className="ticket-list">
          {items.map((p) => (
            <div className="ticket-row" key={p.id}>
              <div className="ticket-main">
                <span className="ticket-date">
                  {formatPrice(p.price, p.listingType)}
                </span>
                <div>
                  <Link
                    to={`/properties/${p.id}`}
                    style={{ fontWeight: 700, color: 'var(--indigo)', fontSize: '1.02rem' }}
                  >
                    {p.title}
                  </Link>
                  <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                    {p.bhk} BHK · {p.locality}, {p.city} · {p.viewsCount} views
                  </div>
                </div>
                <span className={`status-badge status-${p.status}`}>
                  {p.status.replace('_', ' ')}
                </span>
              </div>

              <div className="ticket-actions">
                <Link to={`/properties/${p.id}/edit`} className="btn-pill btn-outline btn-sm">
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  className="btn-pill btn-leaf btn-sm"
                  style={{ background: 'var(--kumkum)', borderColor: 'var(--kumkum)' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
