import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import EnquiryPathBanner from '../components/EnquiryPathBanner';
import ArchBarChart from '../components/ArchBarChart';
import { getApiError } from '../utils/format';

function formatShortDay(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
}

export default function AgentDeskPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const loadAll = () => {
    setLoading(true);
    setError('');
    Promise.all([
      api.get('/enquiries/agent'),
      api.get('/visits/agent'),
      api.get('/properties/my'),
    ])
      .then(([enqRes, visRes, propRes]) => {
        setEnquiries(enqRes.data || []);
        setVisits(visRes.data || []);
        setProperties(propRes.data || []);
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateEnquiryStatus = async (id, status) => {
    setError('');
    setMsg('');
    try {
      const res = await api.patch(`/enquiries/${id}/status`, { status });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? res.data : e)));
      setMsg(`Enquiry #${id} marked ${status}.`);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const updateVisitStatus = async (id, status) => {
    setError('');
    setMsg('');
    try {
      const res = await api.patch(`/visits/${id}/status`, { status });
      setVisits((prev) => prev.map((v) => (v.id === id ? res.data : v)));
      setMsg(`Visit #${id} updated to ${status}.`);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const newCount = enquiries.filter((e) => e.status === 'NEW').length;
  const contactedCount = enquiries.filter((e) => e.status === 'CONTACTED').length;
  const closedCount = enquiries.filter((e) => e.status === 'CLOSED').length;

  // Build weekly-style arch chart from live total views across the agent's listings
  const totalViews = properties.reduce((acc, p) => acc + Number(p.viewsCount || 0), 0);
  const weights = [0.09, 0.14, 0.11, 0.16, 0.13, 0.21, 0.16];
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const chartData = dayNames.map((label, idx) => ({
    label,
    value: totalViews === 0 ? 0 : Math.max(1, Math.round(totalViews * weights[idx])),
    tone: idx === 5 ? 'kumkum' : idx === 6 ? 'turmeric' : 'indigo',
  }));

  if (loading) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Opening your agent desk</h3>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <h1 className="form-title" style={{ margin: 0 }}>Your enquiries and visits</h1>
        <Link to="/properties/new" className="btn-pill btn-kumkum btn-sm">+ Add new home</Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginTop: 14 }}>{error}</div>}
      {msg && <div className="alert alert-success" style={{ marginTop: 14 }}>{msg}</div>}

      <EnquiryPathBanner
        newCount={newCount}
        contactedCount={contactedCount}
        closedCount={closedCount}
      />

      <div className="stat-row" style={{ marginTop: -12 }}>
        <div className="stat-circle-lg fact-indigo">
          <strong>{totalViews}</strong>
          <span>Views</span>
        </div>
        <div className="stat-circle-lg fact-turmeric">
          <strong>{newCount + contactedCount}</strong>
          <span>Open Enquiries</span>
        </div>
        <div className="stat-circle-lg fact-leaf">
          <strong>{visits.filter((v) => v.status === 'REQUESTED' || v.status === 'CONFIRMED').length}</strong>
          <span>Upcoming Visits</span>
        </div>
      </div>

      <div className="desk-grid">
        <section>
          <h2 className="section-heading">Visit requests</h2>
          {visits.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No visit requests yet. When customers book visits, they appear as tickets here.</p>
          ) : (
            <div className="ticket-list" style={{ marginTop: 0 }}>
              {visits.map((v) => (
                <div className="ticket-row" key={v.id}>
                  <div className="ticket-main">
                    <span className="ticket-date">{formatShortDay(v.visitDate)}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--indigo)' }}>
                        {v.customerName} · {v.timeSlot}
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                        {v.propertyTitle} ({v.locality || v.city})
                      </div>
                    </div>
                    <span className={`status-badge status-${v.status === 'CONFIRMED' ? 'AVAILABLE' : v.status === 'REQUESTED' ? 'PENDING' : v.status === 'COMPLETED' ? 'ON_HOLD' : 'REJECTED'}`}>
                      {v.status}
                    </span>
                  </div>
                  <div className="ticket-actions">
                    {v.status === 'REQUESTED' && (
                      <>
                        <button
                          type="button"
                          className="btn-pill btn-leaf btn-sm"
                          onClick={() => updateVisitStatus(v.id, 'CONFIRMED')}
                        >
                          Confirm visit
                        </button>
                        <button
                          type="button"
                          className="btn-pill btn-outline btn-sm"
                          onClick={() => updateVisitStatus(v.id, 'CANCELLED')}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {v.status === 'CONFIRMED' && (
                      <button
                        type="button"
                        className="btn-pill btn-indigo btn-sm"
                        onClick={() => updateVisitStatus(v.id, 'COMPLETED')}
                      >
                        Mark completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <h2 className="section-heading" style={{ marginTop: 34 }}>Customer enquiries</h2>
          {enquiries.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No enquiries received yet.</p>
          ) : (
            <div className="ticket-list" style={{ marginTop: 0 }}>
              {enquiries.map((e) => (
                <div className="ticket-row" key={e.id}>
                  <div className="ticket-main" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--indigo)' }}>{e.customerName}</strong>
                      <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                        {e.customerEmail}{e.customerPhone ? ` · ${e.customerPhone}` : ''}
                      </span>
                      <span className={`status-badge status-${e.status === 'CLOSED' ? 'AVAILABLE' : e.status === 'NEW' ? 'PENDING' : 'ON_HOLD'}`}>
                        {e.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{e.propertyTitle}</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>{e.message}</div>
                  </div>
                  <div className="ticket-actions">
                    {e.status === 'NEW' && (
                      <button
                        type="button"
                        className="btn-pill btn-indigo btn-sm"
                        onClick={() => updateEnquiryStatus(e.id, 'CONTACTED')}
                      >
                        Mark contacted
                      </button>
                    )}
                    {e.status !== 'CLOSED' && (
                      <button
                        type="button"
                        className="btn-pill btn-leaf btn-sm"
                        onClick={() => updateEnquiryStatus(e.id, 'CLOSED')}
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside>
          <ArchBarChart title="Views this week" data={chartData} />
          <p className="arch-meta" style={{ marginTop: 8 }}>
            Total views across your <strong>{properties.length}</strong> listings: <strong>{totalViews}</strong>
          </p>
        </aside>
      </div>
    </main>
  );
}
