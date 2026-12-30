import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { getApiError } from '../utils/format';

const SLOTS = ['10:30 am', '12:00 pm', '4:00 pm', '5:30 pm'];

export default function MyActivityPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [reschedId, setReschedId] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState(SLOTS[0]);

  useEffect(() => {
    Promise.all([api.get('/enquiries/my'), api.get('/visits/my')])
      .then(([eRes, vRes]) => {
        setEnquiries(eRes.data || []);
        setVisits(vRes.data || []);
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const cancelVisit = async (id) => {
    if (!window.confirm('Cancel this site visit?')) return;
    setError('');
    setMsg('');
    try {
      const res = await api.patch(`/visits/${id}/status`, { status: 'CANCELLED' });
      setVisits((prev) => prev.map((v) => (v.id === id ? res.data : v)));
      setMsg('Visit cancelled.');
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const openReschedule = (visit) => {
    setReschedId(visit.id);
    setNewDate(visit.visitDate);
    setNewSlot(visit.timeSlot);
  };

  const submitReschedule = async (id) => {
    setError('');
    setMsg('');
    try {
      const res = await api.patch(`/visits/${id}/reschedule`, {
        visitDate: newDate,
        timeSlot: newSlot,
      });
      setVisits((prev) => prev.map((v) => (v.id === id ? res.data : v)));
      setReschedId(null);
      setMsg(`Visit rescheduled to ${newDate} at ${newSlot}.`);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Loading your enquiries and visits</h3>
      </main>
    );
  }

  return (
    <main className="page-container">
      <h1 className="form-title">My visits & enquiries</h1>
      <p className="form-subtitle">Track every doorstep conversation and upcoming site visit.</p>

      {error && <div className="alert alert-error">{error}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      <h2 className="section-heading">Upcoming & past site visits</h2>
      {visits.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>
          No visits booked yet. <Link to="/" style={{ color: 'var(--kumkum)', fontWeight: 700 }}>Browse homes</Link> to pick a day!
        </p>
      ) : (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {visits.map((v) => (
            <div key={v.id}>
              <div className="ticket-row">
                <div className="ticket-main">
                  <span className="ticket-date">{v.visitDate}</span>
                  <div>
                    <Link
                      to={`/properties/${v.propertyId}`}
                      style={{ fontWeight: 700, color: 'var(--indigo)' }}
                    >
                      {v.propertyTitle}
                    </Link>
                    <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                      {v.timeSlot} · {v.locality || v.city} · Agent: {v.agentName || v.agentEmail}
                    </div>
                  </div>
                  <span className={`status-badge status-${v.status === 'CONFIRMED' ? 'AVAILABLE' : v.status === 'REQUESTED' ? 'PENDING' : v.status === 'COMPLETED' ? 'ON_HOLD' : 'REJECTED'}`}>
                    {v.status}
                  </span>
                </div>
                {(v.status === 'REQUESTED' || v.status === 'CONFIRMED') && (
                  <div className="ticket-actions">
                    <button type="button" className="btn-pill btn-outline btn-sm" onClick={() => openReschedule(v)}>
                      Reschedule
                    </button>
                    <button type="button" className="btn-pill btn-kumkum btn-sm" onClick={() => cancelVisit(v.id)}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {reschedId === v.id && (
                <div className="inline-drawer" style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                  <input
                    type="date"
                    className="form-input"
                    style={{ width: 'auto' }}
                    value={newDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                  <select
                    className="form-select"
                    style={{ width: 'auto' }}
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                  >
                    {SLOTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button type="button" className="btn-pill btn-indigo btn-sm" onClick={() => submitReschedule(v.id)}>
                    Save new slot
                  </button>
                  <button type="button" className="btn-pill btn-outline btn-sm" onClick={() => setReschedId(null)}>
                    Close
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <h2 className="section-heading" style={{ marginTop: 36 }}>Your enquiries</h2>
      {enquiries.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>You have not sent any enquiries yet.</p>
      ) : (
        <div className="ticket-list" style={{ marginTop: 0 }}>
          {enquiries.map((e) => (
            <div className="ticket-row" key={e.id}>
              <div className="ticket-main" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                <Link to={`/properties/${e.propertyId}`} style={{ fontWeight: 700, color: 'var(--indigo)' }}>
                  {e.propertyTitle}
                </Link>
                <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>{e.message}</div>
                <div className="mini-path" aria-label={`Status: ${e.status}`}>
                  <span className="mini-dot done-NEW">NEW</span>
                  <span className="mini-sep" />
                  <span className={`mini-dot ${e.status === 'CONTACTED' || e.status === 'CLOSED' ? 'done-CONTACTED' : ''}`}>
                    CONTACTED
                  </span>
                  <span className="mini-sep" />
                  <span className={`mini-dot ${e.status === 'CLOSED' ? 'done-CLOSED' : ''}`}>
                    CLOSED
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
