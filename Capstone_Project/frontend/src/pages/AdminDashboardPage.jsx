import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import ArchBarChart from '../components/ArchBarChart';
import EnquiryPathBanner from '../components/EnquiryPathBanner';
import { formatPrice, getApiError } from '../utils/format';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('listings');
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/auth/users'),
      api.get('/properties/admin/all'),
      api.get('/enquiries'),
      api.get('/visits'),
      api.get('/properties/admin/reports').catch(() => ({ data: [] })),
    ])
      .then(([uRes, pRes, eRes, vRes, rRes]) => {
        setUsers(uRes.data || []);
        setListings(pRes.data || []);
        setEnquiries(eRes.data || []);
        setVisits(vRes.data || []);
        setReports(rRes.data || []);
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const updateListingStatus = async (id, status) => {
    setError('');
    setMsg('');
    try {
      const res = await api.patch(`/properties/${id}/status`, { status });
      setListings((prev) => prev.map((p) => (p.id === id ? res.data : p)));
      setMsg(`Listing #${id} updated to ${status}.`);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Opening admin desk</h3>
        {tab === 'reports' && (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {reports.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No fake-listing reports submitted.</p>
          ) : reports.map((r) => (
            <div className="ticket-row" key={r.id}>
              <div className="ticket-main">
                <span className="status-badge status-REJECTED">REPORTED</span>
                <div>
                  <Link to={`/properties/${r.propertyId}`} style={{ fontWeight: 700, color: 'var(--indigo)' }}>
                    {r.propertyTitle}
                  </Link>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {r.reason} — reported by {r.reporterEmail}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
    );
  }

  const pendingListings = listings.filter((p) => p.status === 'PENDING');
  const chartData = [
    { label: 'Users', value: users.length, tone: 'indigo' },
    { label: 'Listings', value: listings.length, tone: 'leaf' },
    { label: 'Pending', value: pendingListings.length, tone: 'turmeric' },
    { label: 'Enquiries', value: enquiries.length, tone: 'kumkum' },
    { label: 'Visits', value: visits.length, tone: 'indigo' },
  ];

  return (
    <main className="page-container">
      <h1 className="form-title">Admin dashboard</h1>
      <p className="form-subtitle">
        Approve new doorways and oversee users, listings, enquiries, and site visits across Gadapa.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="desk-grid">
        <div>
          <div className="stat-row">
            <div className="stat-circle-lg fact-indigo">
              <strong>{users.length}</strong>
              <span>Users</span>
            </div>
            <div className="stat-circle-lg fact-leaf">
              <strong>{listings.length}</strong>
              <span>Listings</span>
            </div>
            <div className="stat-circle-lg fact-turmeric">
              <strong>{enquiries.length}</strong>
              <span>Enquiries</span>
            </div>
            <div className="stat-circle-lg" style={{ background: 'var(--kumkum)', color: '#fff' }}>
              <strong>{visits.length}</strong>
              <span>Visits</span>
            </div>
          </div>
          <EnquiryPathBanner
            newCount={enquiries.filter((e) => e.status === 'NEW').length}
            contactedCount={enquiries.filter((e) => e.status === 'CONTACTED').length}
            closedCount={enquiries.filter((e) => e.status === 'CLOSED').length}
          />
        </div>
        <ArchBarChart title="Platform overview" data={chartData} />
      </div>

      <div className="admin-tabs">
        {['listings', 'users', 'enquiries', 'visits', 'reports'].map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'listings' && pendingListings.length > 0 ? ` (${pendingListings.length} pending)` : ''}
            {t === 'reports' && reports.length > 0 ? ` (${reports.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'listings' && (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {listings.map((p) => (
            <div className="ticket-row" key={p.id}>
              <div className="ticket-main">
                <span className="ticket-date">{formatPrice(p.price, p.listingType)}</span>
                <div>
                  <Link to={`/properties/${p.id}`} style={{ fontWeight: 700, color: 'var(--indigo)' }}>
                    {p.title}
                  </Link>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {p.locality}, {p.city} · Agent: {p.agentName} ({p.agentEmail})
                  </div>
                </div>
                <span className={`status-badge status-${p.status}`}>{p.status}</span>
              </div>
              <div className="ticket-actions">
                {p.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      className="btn-pill btn-leaf btn-sm"
                      onClick={() => updateListingStatus(p.id, 'AVAILABLE')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn-pill btn-kumkum btn-sm"
                      onClick={() => updateListingStatus(p.id, 'REJECTED')}
                    >
                      Reject
                    </button>
                  </>
                )}
                {p.status !== 'PENDING' && (
                  <select
                    className="form-select"
                    style={{ width: 'auto', padding: '5px 12px', fontSize: '0.82rem' }}
                    value={p.status}
                    onChange={(e) => updateListingStatus(p.id, e.target.value)}
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                    <option value={p.listingType === 'RENT' ? 'RENTED' : 'SOLD'}>
                      {p.listingType === 'RENT' ? 'RENTED' : 'SOLD'}
                    </option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {users.map((u) => (
            <div className="ticket-row" key={u.id}>
              <div className="ticket-main">
                <span className="nav-role-tag">{u.role}</span>
                <div>
                  <strong style={{ color: 'var(--indigo)' }}>{u.name}</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {u.email}{u.phone ? ` · ${u.phone}` : ''}
                  </div>
                </div>
              </div>
              <span className="status-badge status-AVAILABLE">{u.active ? 'ACTIVE' : 'DISABLED'}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {enquiries.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No enquiries yet.</p>
          ) : enquiries.map((e) => (
            <div className="ticket-row" key={e.id}>
              <div className="ticket-main">
                <span className={`status-badge status-${e.status === 'CLOSED' ? 'AVAILABLE' : e.status === 'NEW' ? 'PENDING' : 'ON_HOLD'}`}>
                  {e.status}
                </span>
                <div>
                  <strong style={{ color: 'var(--indigo)' }}>{e.propertyTitle}</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    From {e.customerName} ({e.customerEmail}) → Agent {e.agentEmail}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'visits' && (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {visits.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No site visits booked yet.</p>
          ) : visits.map((v) => (
            <div className="ticket-row" key={v.id}>
              <div className="ticket-main">
                <span className="ticket-date">{v.visitDate}</span>
                <div>
                  <strong style={{ color: 'var(--indigo)' }}>{v.propertyTitle}</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {v.timeSlot} · {v.customerName} → Agent {v.agentEmail}
                  </div>
                </div>
                <span className={`status-badge status-${v.status === 'CONFIRMED' ? 'AVAILABLE' : v.status === 'REQUESTED' ? 'PENDING' : v.status === 'COMPLETED' ? 'ON_HOLD' : 'REJECTED'}`}>
                  {v.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'reports' && (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {reports.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No fake-listing reports submitted.</p>
          ) : reports.map((r) => (
            <div className="ticket-row" key={r.id}>
              <div className="ticket-main">
                <span className="status-badge status-REJECTED">REPORTED</span>
                <div>
                  <Link to={`/properties/${r.propertyId}`} style={{ fontWeight: 700, color: 'var(--indigo)' }}>
                    {r.propertyTitle}
                  </Link>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {r.reason} — reported by {r.reporterEmail}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
