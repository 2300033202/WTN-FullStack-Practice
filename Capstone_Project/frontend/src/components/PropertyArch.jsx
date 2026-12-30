import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DoorstepStrip from './DoorstepStrip';
import { formatPrice, TONE_CYCLE, HEIGHT_CYCLE } from '../utils/format';
import { getWishlist, toggleWishlist, getCompare, toggleCompare } from '../utils/storage';

export default function PropertyArch({ property, index = 0 }) {
  const tone = TONE_CYCLE[index % TONE_CYCLE.length];
  const heightClass = HEIGHT_CYCLE[index % HEIGHT_CYCLE.length];
  const hasPhoto = property.imageUrls && property.imageUrls.length > 0;

  const [saved, setSaved] = useState(() => getWishlist().some((p) => p.id === property.id));
  const [compared, setCompared] = useState(() => getCompare().some((p) => p.id === property.id));

  useEffect(() => {
    const sync = () => {
      setSaved(getWishlist().some((p) => p.id === property.id));
      setCompared(getCompare().some((p) => p.id === property.id));
    };
    window.addEventListener('gadapa-storage', sync);
    return () => window.removeEventListener('gadapa-storage', sync);
  }, [property.id]);

  const onSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSaved(toggleWishlist(property));
    window.dispatchEvent(new Event('gadapa-storage'));
  };

  const onCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompare(property);
    if (res.limitReached) {
      window.alert('You can compare up to 3 homes at a time. Remove one on the Compare page first.');
      return;
    }
    setCompared(res.added);
    window.dispatchEvent(new Event('gadapa-storage'));
  };

  return (
    <div className={`arch-item ${heightClass}`}>
      <div className="arch-media-wrap">
        <Link to={`/properties/${property.id}`} className={`arch-frame tone-${tone}`}>
          {hasPhoto ? (
            <img src={property.imageUrls[0]} alt={property.title} className="arch-photo" />
          ) : (
            <>
              <span className="arch-type-badge">
                {property.listingType === 'RENT' ? 'For Rent' : 'For Sale'}
              </span>
              <div className="arch-inner-door">
                <span>{property.bhk} BHK</span>
                <span>{property.propertyType}</span>
              </div>
            </>
          )}
          {property.status === 'AVAILABLE' && (
            <span className="verified-corner" title="Admin Verified Listing">✓ Verified</span>
          )}
        </Link>
        <div className="arch-quick-btns">
          <button
            type="button"
            className={`arch-mini-btn ${saved ? 'active-save' : ''}`}
            onClick={onSave}
            title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            aria-label="Toggle wishlist"
          >
            {saved ? '♥' : '♡'}
          </button>
          <button
            type="button"
            className={`arch-mini-btn ${compared ? 'active-cmp' : ''}`}
            onClick={onCompare}
            title={compared ? 'Remove from compare' : 'Add to compare (max 3)'}
            aria-label="Toggle compare"
          >
            ⇄
          </button>
        </div>
      </div>
      <DoorstepStrip dots={12} />
      <Link to={`/properties/${property.id}`} className="arch-caption">
        <p className="arch-price">{formatPrice(property.price, property.listingType)}</p>
        <p className="arch-meta">
          {property.bhk} BHK, {property.locality}, {property.city}
        </p>
        <p className="arch-title-sub">{property.title}</p>
      </Link>
    </div>
  );
}
