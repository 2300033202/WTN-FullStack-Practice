import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PropertyArch from '../components/PropertyArch';
import { getWishlist, getCompare, getRecentlyViewed } from '../utils/storage';

export default function SavedPage() {
  const [wishlist, setWishlist] = useState(getWishlist());
  const [compare, setCompare] = useState(getCompare());
  const [recent] = useState(getRecentlyViewed());

  useEffect(() => {
    const sync = () => {
      setWishlist(getWishlist());
      setCompare(getCompare());
    };
    window.addEventListener('gadapa-storage', sync);
    return () => window.removeEventListener('gadapa-storage', sync);
  }, []);

  return (
    <main className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 className="form-title" style={{ marginBottom: 4 }}>Saved homes</h1>
          <p className="form-subtitle" style={{ marginBottom: 0 }}>
            Your wishlist and homes you recently viewed.
          </p>
        </div>
        <Link to="/compare" className="btn-pill btn-indigo">
          Compare selected ({compare.length}/3)
        </Link>
      </div>

      <h2 className="section-heading" style={{ marginTop: 26 }}>Wishlist ({wishlist.length})</h2>
      {wishlist.length === 0 ? (
        <div className="state-box" style={{ padding: '32px 16px' }}>
          <div className="state-arch">♥</div>
          <h3>No saved homes yet</h3>
          <p>Tap the heart on any doorway arch to save it here.</p>
          <Link to="/" className="btn-pill btn-kumkum">Browse homes</Link>
        </div>
      ) : (
        <section className="arch-grid">
          {wishlist.map((p, i) => (
            <PropertyArch key={p.id} property={p} index={i} />
          ))}
        </section>
      )}

      {recent.length > 0 && (
        <>
          <h2 className="section-heading" style={{ marginTop: 48 }}>Recently viewed</h2>
          <section className="arch-grid">
            {recent.slice(0, 3).map((p, i) => (
              <PropertyArch key={p.id} property={p} index={i} />
            ))}
          </section>
        </>
      )}
    </main>
  );
}
