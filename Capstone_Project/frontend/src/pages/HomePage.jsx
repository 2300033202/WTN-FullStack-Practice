import { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import PropertyArch from '../components/PropertyArch';
import { getApiError } from '../utils/format';
import { getRecentlyViewed } from '../utils/storage';

const PAGE_SIZE = 6;

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [listingType, setListingType] = useState(searchParams.get('type') || 'SALE');
  const [bhk, setBhk] = useState(searchParams.get('bhk') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [locality, setLocality] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [furnishing, setFurnishing] = useState('');
  const [amenityFilter, setAmenityFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [parking, setParking] = useState(false);
  const [lift, setLift] = useState(false);
  const [underBudget, setUnderBudget] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [showMore, setShowMore] = useState(false);

  const [cities, setCities] = useState(['Vijayawada', 'Guntur', 'Hyderabad']);
  const [properties, setProperties] = useState([]);
  const [recent] = useState(() => getRecentlyViewed());
  const [fallbackMsg, setFallbackMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'SALE' || paramType === 'RENT') {
      setListingType(paramType);
    }
  }, [searchParams]);

  useEffect(() => {
    api
      .get('/search/cities')
      .then((res) => {
        const list = Object.keys(res.data || {});
        if (list.length > 0) setCities(list);
      })
      .catch(() => {});
  }, []);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    setFallbackMsg('');
    try {
      const params = {};
      if (listingType) params.listingType = listingType;
      if (propertyType) params.propertyType = propertyType;
      if (bhk) params.bhk = bhk;
      if (city) params.city = city;
      if (locality.trim()) params.locality = locality.trim();
      if (minPrice) params.minPrice = minPrice;
      const effectiveMax = maxPrice || (underBudget ? (listingType === 'RENT' ? 25000 : 8000000) : '');
      if (effectiveMax) params.maxPrice = effectiveMax;
      if (furnishing) params.furnishing = furnishing;
      if (parking) params.parking = true;
      if (lift) params.lift = true;

      const res = await api.get('/search', { params });
      let list = res.data?.items || [];
      if (amenityFilter.trim()) {
        const needle = amenityFilter.trim().toLowerCase();
        list = list.filter((p) =>
          (p.amenities || []).some((a) => a.toLowerCase().includes(needle))
        );
      }
      setProperties(list);
      setPage(1);
      if (res.data?.fallback) {
        setFallbackMsg(res.data.message || 'Search is temporarily busy.');
      }
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [listingType, propertyType, bhk, city, locality, minPrice, maxPrice, furnishing, parking, lift, underBudget, amenityFilter]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const sortedProperties = useMemo(() => {
    const copy = [...properties];
    if (sortBy === 'price-asc') copy.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === 'price-desc') copy.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === 'area-desc') copy.sort((a, b) => Number(b.areaSqft) - Number(a.areaSqft));
    else if (sortBy === 'views-desc') copy.sort((a, b) => Number(b.viewsCount) - Number(a.viewsCount));
    return copy;
  }, [properties, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedProperties.length / PAGE_SIZE));
  const pagedItems = sortedProperties.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSentenceSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (listingType) next.type = listingType;
    if (bhk) next.bhk = bhk;
    if (city) next.city = city;
    setSearchParams(next);
    fetchProperties();
  };

  const resetFilters = () => {
    setListingType('SALE');
    setBhk('');
    setCity('');
    setLocality('');
    setPropertyType('');
    setFurnishing('');
    setAmenityFilter('');
    setMinPrice('');
    setMaxPrice('');
    setParking(false);
    setLift(false);
    setUnderBudget(false);
    setSortBy('newest');
    setSearchParams({});
  };

  const hasFilters = bhk || city || locality || propertyType || furnishing || amenityFilter || minPrice || maxPrice || parking || lift || underBudget;

  return (
    <main className="page-container">
      <section className="hero-search">
        <form onSubmit={handleSentenceSubmit} className="sentence-line">
          <span>I want to</span>
          <select aria-label="Buy or Rent" className="sentence-select" value={listingType} onChange={(e) => setListingType(e.target.value)}>
            <option value="SALE">buy</option>
            <option value="RENT">rent</option>
          </select>

          <span>a</span>
          <select aria-label="BHK size" className="sentence-select" value={bhk} onChange={(e) => setBhk(e.target.value)}>
            <option value="">any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
          </select>

          <span>home in</span>
          <select aria-label="City" className="sentence-select" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">any city</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <button type="submit" className="search-circle-btn">Search</button>
        </form>

        <div className="filter-chips" role="group" aria-label="Quick filters">
          <button type="button" className={`chip ${furnishing === 'FURNISHED' ? 'active' : ''}`}
            onClick={() => setFurnishing((prev) => (prev === 'FURNISHED' ? '' : 'FURNISHED'))}>
            Furnished
          </button>
          <button type="button" className={`chip ${parking ? 'active' : ''}`}
            onClick={() => setParking((prev) => !prev)}>
            Parking
          </button>
          <button type="button" className={`chip ${lift ? 'active' : ''}`}
            onClick={() => setLift((prev) => !prev)}>
            Lift
          </button>
          <button type="button" className={`chip ${underBudget ? 'active' : ''}`}
            onClick={() => setUnderBudget((prev) => !prev)}>
            {listingType === 'RENT' ? 'Under ₹25k' : 'Under ₹80 lakh'}
          </button>
          <button type="button" className={`chip ${showMore ? 'active' : ''}`}
            onClick={() => setShowMore((prev) => !prev)}>
            {showMore ? 'Fewer filters' : 'More filters'}
          </button>
          {hasFilters && (
            <button type="button" className="chip" onClick={resetFilters}>Clear filters</button>
          )}
        </div>

        {showMore && (
          <div className="more-filters-bar">
            <input
              className="form-input"
              placeholder="Locality (e.g. Benz Circle)"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
            />
            <select className="form-select" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
              <option value="">Any type</option>
              <option value="APARTMENT">Apartment</option>
              <option value="HOUSE">House</option>
              <option value="VILLA">Villa</option>
              <option value="PLOT">Plot</option>
            </select>
            <input
              className="form-input"
              type="number"
              placeholder="Min price (₹)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input
              className="form-input"
              type="number"
              placeholder="Max price (₹)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Amenity (e.g. Gym)"
              value={amenityFilter}
              onChange={(e) => setAmenityFilter(e.target.value)}
            />
          </div>
        )}

        {!loading && !error && (
          <div className="meta-sort-row">
            <p className="results-meta" style={{ margin: 0 }}>
              Showing <strong>{sortedProperties.length}</strong> {sortedProperties.length === 1 ? 'home' : 'homes'}
              {city ? ` in ${city}` : ' across Vijayawada, Guntur & Hyderabad'}
              {listingType === 'RENT' ? ' for rent' : ' to buy'}.
            </p>
            <select
              aria-label="Sort results"
              className="form-select"
              style={{ width: 'auto', padding: '6px 14px', fontSize: '0.88rem' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="area-desc">Largest area</option>
              <option value="views-desc">Most viewed</option>
            </select>
          </div>
        )}
      </section>

      {fallbackMsg && <div className="alert alert-error" style={{ marginTop: 18 }}>{fallbackMsg}</div>}

      {loading && (
        <div className="state-box">
          <div className="state-arch">...</div>
          <h3>Finding open doorways</h3>
        </div>
      )}

      {!loading && error && (
        <div className="state-box">
          <div className="state-arch">!</div>
          <h3>Could not load homes</h3>
          <p>{error}</p>
          <button type="button" onClick={fetchProperties} className="btn-pill btn-kumkum">Try again</button>
        </div>
      )}

      {!loading && !error && sortedProperties.length === 0 && (
        <div className="state-box">
          <div className="state-arch">0</div>
          <h3>No matching homes right now</h3>
          <p>Try picking a different city, BHK size, or clearing filters.</p>
          <button type="button" onClick={resetFilters} className="btn-pill btn-indigo">Show all homes</button>
        </div>
      )}

      {!loading && !error && pagedItems.length > 0 && (
        <>
          <section className="arch-grid" aria-label="Property listings">
            {pagedItems.map((property, index) => (
              <PropertyArch key={property.id} property={property} index={index} />
            ))}
          </section>

          {totalPages > 1 && (
            <div className="pagination-row" aria-label="Pagination">
              <button type="button" className="btn-pill btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ← Previous
              </button>
              <span className="arch-meta" style={{ margin: 0 }}>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button type="button" className="btn-pill btn-outline btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {!loading && recent.length > 0 && !hasFilters && (
        <section style={{ marginTop: 52 }}>
          <h2 className="section-heading">Recently viewed doorways</h2>
          <div className="arch-grid">
            {recent.slice(0, 3).map((p, i) => (
              <PropertyArch key={`recent-${p.id}`} property={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
