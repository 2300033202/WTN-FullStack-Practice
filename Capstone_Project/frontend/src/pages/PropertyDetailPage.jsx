import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import DoorstepStrip from '../components/DoorstepStrip';
import TrustScoreRing from '../components/TrustScoreRing';
import EmiCalculator from '../components/EmiCalculator';
import LeafletMap from '../components/LeafletMap';
import PropertyArch from '../components/PropertyArch';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getApiError } from '../utils/format';
import { getWishlist, toggleWishlist, getCompare, toggleCompare, recordRecentlyViewed } from '../utils/storage';

const TIME_SLOTS = ['10:30 am', '12:00 pm', '4:00 pm', '5:30 pm'];

function getNextDays(count = 5) {
  const days = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push({
      iso: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
    });
  }
  return days;
}

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const days = useMemo(() => getNextDays(5), []);

  const [property, setProperty] = useState(null);
  const [insights, setInsights] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [selectedDate, setSelectedDate] = useState(days[0].iso);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);
  const [visitBusy, setVisitBusy] = useState(false);

  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryBusy, setEnquiryBusy] = useState(false);

  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  const [saved, setSaved] = useState(false);
  const [compared, setCompared] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadAll = () => {
    setLoading(true);
    setError('');
    Promise.all([
      api.get(`/properties/${id}`),
      api.get(`/properties/${id}/insights`).catch(() => ({ data: null })),
      api.get(`/properties/${id}/similar`).catch(() => ({ data: [] })),
    ])
      .then(([pRes, iRes, sRes]) => {
        setProperty(pRes.data);
        setInsights(iRes.data);
        setSimilar(sRes.data || []);
        recordRecentlyViewed(pRes.data);
        setSaved(getWishlist().some((p) => p.id === pRes.data.id));
        setCompared(getCompare().some((p) => p.id === pRes.data.id));
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!id || !selectedDate) return;
    api
      .get(`/visits/property/${id}/booked-slots`, { params: { date: selectedDate } })
      .then((res) => {
        const taken = res.data || [];
        setBookedSlots(taken);
        if (taken.includes(selectedSlot)) {
          setSelectedSlot(TIME_SLOTS.find((s) => !taken.includes(s)) || '');
        }
      })
      .catch(() => setBookedSlots([]));
  }, [id, selectedDate]);

  const canManage =
    user &&
    (user.role === 'ADMIN' ||
      (user.role === 'AGENT' &&
        property?.agentEmail?.toLowerCase() === user.email?.toLowerCase()));

  const handleRequestVisit = async () => {
    if (!user) return navigate('/login');
    if (!selectedSlot) return setError('All slots are booked for this day. Pick another day.');
    setError('');
    setFeedback('');
    setVisitBusy(true);
    try {
      await api.post('/visits', {
        propertyId: property.id,
        propertyTitle: property.title,
        city: property.city,
        locality: property.locality,
        agentEmail: property.agentEmail,
        agentName: property.agentName,
        visitDate: selectedDate,
        timeSlot: selectedSlot,
      });
      setBookedSlots((prev) => [...prev, selectedSlot]);
      setFeedback(`Site visit requested for ${selectedDate} at ${selectedSlot}!`);
      setSelectedSlot(TIME_SLOTS.find((s) => s !== selectedSlot && !bookedSlots.includes(s)) || '');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setVisitBusy(false);
    }
  };

  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setError('');
    setFeedback('');
    setEnquiryBusy(true);
    try {
      await api.post('/enquiries', {
        propertyId: property.id,
        propertyTitle: property.title,
        city: property.city,
        locality: property.locality,
        agentEmail: property.agentEmail,
        agentName: property.agentName,
        customerPhone: enquiryPhone,
        message: enquiryMsg,
      });
      setFeedback('Enquiry sent! The agent receives a live Kafka notification.');
      setEnquiryMsg('');
      setShowEnquiry(false);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setEnquiryBusy(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setReportBusy(true);
    setError('');
    try {
      await api.post(`/properties/${id}/report`, { reason: reportReason });
      const ins = await api.get(`/properties/${id}/insights`);
      setInsights(ins.data);
      setShowReport(false);
      setReportReason('');
      setFeedback('Report submitted. Trust Score updated transparently.');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setReportBusy(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      const res = await api.post(`/properties/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProperty(res.data);
      setActiveImg(Math.max(0, (res.data.imageUrls?.length || 1) - 1));
      const ins = await api.get(`/properties/${id}/insights`);
      setInsights(ins.data);
      setFeedback(`Uploaded ${files.length} photo(s) & updated Trust Score!`);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.patch(`/properties/${id}/status`, { status: newStatus });
      setProperty(res.data);
      setFeedback(`Listing status updated to ${newStatus}.`);
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this property listing permanently?')) return;
    setDeleting(true);
    try {
      await api.delete(`/properties/${id}`);
      navigate('/my-listings');
    } catch (err) {
      setError(getApiError(err));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Opening home details</h3>
      </main>
    );
  }

  if (!property) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">!</div>
        <h3>Property unavailable</h3>
        <p>{error || 'We could not find this listing.'}</p>
        <Link to="/" className="btn-pill btn-indigo">Back to homes</Link>
      </main>
    );
  }

  const images = property.imageUrls || [];
  const priceDiff = insights?.localityAvgPricePerSqft
    ? insights.pricePerSqft - insights.localityAvgPricePerSqft
    : 0;

  return (
    <main className="page-container">
      <Link to="/" className="nav-link">← Back to all homes</Link>

      {error && <div className="alert alert-error" style={{ marginTop: 14 }}>{error}</div>}
      {feedback && <div className="alert alert-success" style={{ marginTop: 14 }}>{feedback}</div>}

      <section className="detail-layout">
        <div className="detail-arch-wrap">
          <div className="detail-arch-frame">
            {images.length > 0 ? (
              <img src={images[activeImg] || images[0]} alt={property.title} />
            ) : (
              <div className="detail-placeholder-inner">
                <span>{property.bhk} BHK</span>
                <span style={{ fontSize: '0.88rem', marginTop: 6 }}>
                  {property.propertyType} · {property.city}
                </span>
              </div>
            )}
          </div>
          <DoorstepStrip dots={14} />

          {images.length > 1 && (
            <div className="thumb-row">
              {images.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  className={`thumb-circle ${idx === activeImg ? 'active' : ''}`}
                  onClick={() => setActiveImg(idx)}
                >
                  <img src={url} alt={`Photo ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14, alignItems: 'center' }}>
            <button
              type="button"
              className={`btn-pill btn-sm ${saved ? 'btn-kumkum' : 'btn-outline'}`}
              onClick={() => {
                setSaved(toggleWishlist(property));
                window.dispatchEvent(new Event('gadapa-storage'));
              }}
            >
              {saved ? '♥ Saved' : '♡ Save home'}
            </button>
            <button
              type="button"
              className={`btn-pill btn-sm ${compared ? 'btn-indigo' : 'btn-outline'}`}
              onClick={() => {
                const res = toggleCompare(property);
                if (res.limitReached) return window.alert('You can compare up to 3 homes at a time.');
                setCompared(res.added);
                window.dispatchEvent(new Event('gadapa-storage'));
              }}
            >
              {compared ? '⇄ In Compare' : '⇄ Compare'}
            </button>
            <button
              type="button"
              className="bell-clear-btn"
              onClick={() => setShowReport((prev) => !prev)}
            >
              ⚑ Report fake listing
            </button>
          </div>

          {showReport && (
            <form onSubmit={handleReport} className="inline-drawer">
              <label style={{ fontWeight: 700, color: 'var(--kumkum)', display: 'block', marginBottom: 6 }}>
                Why are you reporting this listing?
              </label>
              <textarea
                className="form-textarea"
                placeholder="e.g. Wrong photos, misleading price, duplicate listing..."
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                minLength={5}
                required
              />
              <button type="submit" className="btn-pill btn-kumkum btn-sm" style={{ marginTop: 8 }} disabled={reportBusy}>
                {reportBusy ? 'Submitting...' : 'Submit report'}
              </button>
            </form>
          )}

          <p className="arch-meta" style={{ marginTop: 14 }}>
            Listed by <strong>{property.agentName || 'Gadapa Agent'}</strong> · {property.viewsCount} views
          </p>

          {canManage && (
            <div className="inline-drawer">
              <label style={{ fontWeight: 700, color: 'var(--indigo)', display: 'block', marginBottom: 8 }}>
                Upload property photos (JPG / PNG / WEBP)
              </label>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageUpload} disabled={uploading} />
              {uploading && <p className="arch-meta">Uploading photos...</p>}
            </div>
          )}

          {property.latitude != null && property.longitude != null && (
            <div style={{ marginTop: 22 }}>
              <h3 className="section-heading">Location on Map</h3>
              <LeafletMap
                lat={property.latitude}
                lng={property.longitude}
                title={property.title}
                locality={`${property.locality}, ${property.city}`}
              />
            </div>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className={`status-badge status-${property.status}`}>
              {property.status.replace('_', ' ')}
            </span>
            {insights?.verified && (
              <span className="status-badge status-AVAILABLE">✓ Verified</span>
            )}
          </div>

          <h1 className="detail-heading" style={{ marginTop: 10 }}>{property.title}</h1>
          <p className="detail-price">{formatPrice(property.price, property.listingType)}</p>

          {insights && (
            <div className="psf-strip">
              <strong>₹{insights.pricePerSqft.toLocaleString('en-IN')} / sq.ft</strong>
              <span>
                vs ₹{insights.localityAvgPricePerSqft.toLocaleString('en-IN')} / sq.ft ({insights.comparisonScope}) —{' '}
                {priceDiff === 0
                  ? 'right at average'
                  : priceDiff < 0
                    ? `₹${Math.abs(priceDiff).toLocaleString('en-IN')} below average`
                    : `₹${priceDiff.toLocaleString('en-IN')} above average`}
              </span>
            </div>
          )}

          <div className="fact-circles" aria-label="Key property facts">
            <div className="fact-circle fact-indigo">
              <strong>{property.bhk}</strong><span>bedrooms</span>
            </div>
            <div className="fact-circle fact-turmeric">
              <strong>{property.areaSqft}</strong><span>sq.ft</span>
            </div>
            <div className="fact-circle fact-white">
              <strong>{property.floorNumber || 'G'}</strong><span>floor</span>
            </div>
            <div className="fact-circle fact-leaf">
              <strong>{property.facing || 'East'}</strong><span>facing</span>
            </div>
          </div>

          {insights && (
            <TrustScoreRing score={insights.trustScore} reasons={insights.trustReasons} />
          )}

          <p style={{ margin: '18px 0 12px' }}>
            {property.description || 'Comfortable residential home ready for viewing.'}
          </p>

          <div className="detail-section">
            <h3>Location & Details</h3>
            <p style={{ margin: '0 0 6px', fontWeight: 600 }}>
              {property.locality}, {property.city}{property.pincode ? ` — ${property.pincode}` : ''}
            </p>
            {property.address && <p style={{ margin: '0 0 8px', color: 'var(--muted)' }}>{property.address}</p>}
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>
              {property.propertyType} · {property.furnishing.replace('_', ' ')} · {property.bathrooms} baths ·
              Parking: {property.parking ? 'Yes' : 'No'} · Lift: {property.lift ? 'Yes' : 'No'}
            </p>
          </div>

          {property.amenities?.length > 0 && (
            <div className="detail-section">
              <h3>Amenities</h3>
              <div className="amenity-list">
                {property.amenities.map((a) => (
                  <span key={a} className="amenity-pill">{a}</span>
                ))}
              </div>
            </div>
          )}

          {!canManage && property.status === 'AVAILABLE' && (
            <div className="detail-section">
              <h3>Pick a day to visit</h3>
              <div className="day-circles">
                {days.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    className={`day-circle ${selectedDate === d.iso ? 'active' : ''}`}
                    onClick={() => setSelectedDate(d.iso)}
                  >
                    <span>{d.weekday}</span><span>{d.dayNum}</span>
                  </button>
                ))}
              </div>

              <div className="slot-pills">
                {TIME_SLOTS.map((slot) => {
                  const taken = bookedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      className={`slot-pill ${selectedSlot === slot && !taken ? 'active' : ''}`}
                      onClick={() => setSelectedSlot(slot)}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="button" className="btn-pill btn-indigo" disabled={visitBusy || !selectedSlot} onClick={handleRequestVisit}>
                  {visitBusy ? 'Requesting...' : 'Request visit'}
                </button>
                <button type="button" className="btn-pill btn-outline" onClick={() => setShowEnquiry((prev) => !prev)}>
                  Send enquiry
                </button>
              </div>

              {showEnquiry && (
                <form onSubmit={handleSendEnquiry} className="inline-drawer">
                  <div className="form-group">
                    <label>Your phone (optional)</label>
                    <input className="form-input" placeholder="98490 54321" value={enquiryPhone} onChange={(e) => setEnquiryPhone(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Message to {property.agentName || 'the agent'}</label>
                    <textarea className="form-textarea" placeholder="I am interested in this home. Is the price negotiable?"
                      value={enquiryMsg} onChange={(e) => setEnquiryMsg(e.target.value)} minLength={5} required />
                  </div>
                  <button type="submit" className="btn-pill btn-kumkum" disabled={enquiryBusy}>
                    {enquiryBusy ? 'Sending...' : 'Send message'}
                  </button>
                </form>
              )}
            </div>
          )}

          {property.listingType === 'SALE' && (
            <div style={{ marginTop: 22 }}>
              <EmiCalculator propertyPrice={property.price} />
            </div>
          )}

          {canManage && (
            <div className="detail-section">
              <h3>Manage listing</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <Link to={`/properties/${property.id}/edit`} className="btn-pill btn-indigo btn-sm">Edit listing</Link>
                {property.status !== 'PENDING' && property.status !== 'REJECTED' && (
                  <select className="form-select" style={{ width: 'auto' }} value={property.status} onChange={(e) => handleStatusChange(e.target.value)}>
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                    <option value={property.listingType === 'RENT' ? 'RENTED' : 'SOLD'}>
                      {property.listingType === 'RENT' ? 'RENTED' : 'SOLD'}
                    </option>
                  </select>
                )}
                <button type="button" onClick={handleDelete} disabled={deleting} className="btn-pill btn-kumkum btn-sm">
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {similar.length > 0 && (
        <section style={{ marginTop: 56 }}>
          <h2 className="section-heading">Similar homes you may like</h2>
          <div className="arch-grid">
            {similar.map((p, i) => (
              <PropertyArch key={p.id} property={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
