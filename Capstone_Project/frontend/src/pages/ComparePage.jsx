import { useState } from 'react';
import { Link } from 'react-router-dom';
import DoorstepStrip from '../components/DoorstepStrip';
import { getCompare, toggleCompare, clearCompare } from '../utils/storage';
import { formatPrice } from '../utils/format';

export default function ComparePage() {
  const [items, setItems] = useState(getCompare());

  const removeOne = (p) => {
    const res = toggleCompare(p);
    setItems(res.list);
    window.dispatchEvent(new Event('gadapa-storage'));
  };

  const resetAll = () => {
    clearCompare();
    setItems([]);
    window.dispatchEvent(new Event('gadapa-storage'));
  };

  return (
    <main className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 className="form-title" style={{ marginBottom: 4 }}>Compare homes</h1>
          <p className="form-subtitle" style={{ marginBottom: 0 }}>
            Side-by-side comparison of up to 3 doorways.
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn-pill btn-outline btn-sm" onClick={resetAll}>
            Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="state-box">
          <div className="state-arch">3</div>
          <h3>Pick homes to compare</h3>
          <p>Tap <strong>⇄</strong> on up to 3 listings to compare price, size, facing, and amenities side by side.</p>
          <Link to="/" className="btn-pill btn-indigo">Explore homes</Link>
        </div>
      ) : (
        <div className="compare-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Feature</th>
                {items.map((p) => (
                  <th key={p.id}>
                    <div style={{ maxWidth: 150 }}>
                      <div className="compare-arch-mini">
                        {p.imageUrls?.[0] ? (
                          <img src={p.imageUrls[0]} alt={p.title} />
                        ) : (
                          <span>{p.bhk} BHK</span>
                        )}
                      </div>
                      <DoorstepStrip dots={7} />
                    </div>
                    <Link to={`/properties/${p.id}`} className="compare-title">{p.title}</Link>
                    <button
                      type="button"
                      className="bell-clear-btn"
                      onClick={() => removeOne(p)}
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr><td>Price</td>{items.map((p) => <td key={p.id}><strong>{formatPrice(p.price, p.listingType)}</strong></td>)}</tr>
              <tr><td>Price / sq.ft</td>{items.map((p) => <td key={p.id}>₹{p.areaSqft ? Math.round(p.price / p.areaSqft).toLocaleString('en-IN') : '—'}</td>)}</tr>
              <tr><td>City & Locality</td>{items.map((p) => <td key={p.id}>{p.locality}, {p.city}</td>)}</tr>
              <tr><td>Type</td>{items.map((p) => <td key={p.id}>{p.propertyType} ({p.listingType})</td>)}</tr>
              <tr><td>BHK / Baths</td>{items.map((p) => <td key={p.id}>{p.bhk} BHK · {p.bathrooms} baths</td>)}</tr>
              <tr><td>Area</td>{items.map((p) => <td key={p.id}>{p.areaSqft} sq.ft</td>)}</tr>
              <tr><td>Floor / Facing</td>{items.map((p) => <td key={p.id}>{p.floorNumber || 'G'} · {p.facing || 'East'}</td>)}</tr>
              <tr><td>Furnishing</td>{items.map((p) => <td key={p.id}>{(p.furnishing || '').replace('_', ' ')}</td>)}</tr>
              <tr><td>Parking / Lift</td>{items.map((p) => <td key={p.id}>{p.parking ? 'Yes' : 'No'} / {p.lift ? 'Yes' : 'No'}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
