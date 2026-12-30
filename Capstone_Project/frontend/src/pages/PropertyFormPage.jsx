import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import PropertyArch from '../components/PropertyArch';
import { getApiError } from '../utils/format';

const EMPTY_FORM = {
  title: '',
  description: '',
  listingType: 'SALE',
  propertyType: 'APARTMENT',
  price: 6800000,
  bhk: 2,
  bathrooms: 2,
  areaSqft: 1150,
  floorNumber: '3rd',
  totalFloors: 5,
  facing: 'East',
  furnishing: 'SEMI_FURNISHED',
  city: 'Vijayawada',
  locality: '',
  address: '',
  pincode: '',
  parking: true,
  lift: true,
  amenities: 'Parking,Lift,Power Backup,Security',
};

export default function PropertyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/properties/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          title: p.title || '',
          description: p.description || '',
          listingType: p.listingType || 'SALE',
          propertyType: p.propertyType || 'APARTMENT',
          price: p.price || 0,
          bhk: p.bhk || 2,
          bathrooms: p.bathrooms || 2,
          areaSqft: p.areaSqft || 1000,
          floorNumber: p.floorNumber || '',
          totalFloors: p.totalFloors || 5,
          facing: p.facing || 'East',
          furnishing: p.furnishing || 'SEMI_FURNISHED',
          city: p.city || 'Vijayawada',
          locality: p.locality || '',
          address: p.address || '',
          pincode: p.pincode || '',
          parking: Boolean(p.parking),
          lift: Boolean(p.lift),
          amenities: Array.isArray(p.amenities) ? p.amenities.join(',') : '',
        });
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        bhk: Number(form.bhk),
        bathrooms: Number(form.bathrooms),
        areaSqft: Number(form.areaSqft),
        totalFloors: form.totalFloors ? Number(form.totalFloors) : null,
      };
      if (isEdit) {
        await api.put(`/properties/${id}`, payload);
      } else {
        await api.post('/properties', payload);
      }
      navigate('/my-listings');
    } catch (err) {
      setError(getApiError(err));
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="page-container state-box">
        <div className="state-arch">...</div>
        <h3>Loading listing...</h3>
      </main>
    );
  }

  return (
    <main className="page-container">
      <Link to="/my-listings" className="nav-link">
        ← Back to My Listings
      </Link>

      <h1 className="form-title" style={{ marginTop: 14 }}>
        {isEdit ? 'Edit property listing' : 'Add a new home'}
      </h1>
      <p className="form-subtitle">
        {isEdit
          ? 'Update details below. Changes save directly to gadapa_property.'
          : 'New agent listings start as PENDING until an Admin approves them.'}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-split">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="prop-title">Listing Title</label>
            <input
              id="prop-title"
              className="form-input"
              placeholder="e.g. Sunlit 2 BHK near Benz Circle"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prop-listing-type">Listing Type</label>
              <select
                id="prop-listing-type"
                className="form-select"
                value={form.listingType}
                onChange={(e) => update('listingType', e.target.value)}
              >
                <option value="SALE">Sale (Buy)</option>
                <option value="RENT">Rent</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="prop-type">Property Type</label>
              <select
                id="prop-type"
                className="form-select"
                value={form.propertyType}
                onChange={(e) => update('propertyType', e.target.value)}
              >
                <option value="APARTMENT">Apartment</option>
                <option value="HOUSE">House</option>
                <option value="VILLA">Villa</option>
                <option value="PLOT">Plot</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prop-price">
                Price (INR {form.listingType === 'RENT' ? 'per month' : 'total'})
              </label>
              <input
                id="prop-price"
                type="number"
                className="form-input"
                min="1000"
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prop-area">Area (sq.ft)</label>
              <input
                id="prop-area"
                type="number"
                className="form-input"
                min="150"
                value={form.areaSqft}
                onChange={(e) => update('areaSqft', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prop-bhk">BHK</label>
              <input
                id="prop-bhk"
                type="number"
                min="1"
                max="10"
                className="form-input"
                value={form.bhk}
                onChange={(e) => update('bhk', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prop-bath">Bathrooms</label>
              <input
                id="prop-bath"
                type="number"
                min="1"
                max="10"
                className="form-input"
                value={form.bathrooms}
                onChange={(e) => update('bathrooms', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prop-city">City</label>
              <select
                id="prop-city"
                className="form-select"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
              >
                <option value="Vijayawada">Vijayawada</option>
                <option value="Guntur">Guntur</option>
                <option value="Hyderabad">Hyderabad</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="prop-locality">Locality</label>
              <input
                id="prop-locality"
                className="form-input"
                placeholder="e.g. Benz Circle"
                value={form.locality}
                onChange={(e) => update('locality', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prop-floor">Floor</label>
              <input
                id="prop-floor"
                className="form-input"
                placeholder="e.g. 3rd"
                value={form.floorNumber}
                onChange={(e) => update('floorNumber', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="prop-facing">Facing</label>
              <select
                id="prop-facing"
                className="form-select"
                value={form.facing}
                onChange={(e) => update('facing', e.target.value)}
              >
                <option value="East">East</option>
                <option value="West">West</option>
                <option value="North">North</option>
                <option value="South">South</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prop-furnish">Furnishing</label>
              <select
                id="prop-furnish"
                className="form-select"
                value={form.furnishing}
                onChange={(e) => update('furnishing', e.target.value)}
              >
                <option value="FURNISHED">Furnished</option>
                <option value="SEMI_FURNISHED">Semi-Furnished</option>
                <option value="UNFURNISHED">Unfurnished</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="prop-pin">Pincode</label>
              <input
                id="prop-pin"
                className="form-input"
                placeholder="520010"
                value={form.pincode}
                onChange={(e) => update('pincode', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prop-address">Address</label>
            <input
              id="prop-address"
              className="form-input"
              placeholder="Door number, street or landmark"
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="prop-amenities">Amenities (comma-separated)</label>
            <input
              id="prop-amenities"
              className="form-input"
              value={form.amenities}
              onChange={(e) => update('amenities', e.target.value)}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', gap: 18 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.parking}
                onChange={(e) => update('parking', e.target.checked)}
              />
              Parking available
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.lift}
                onChange={(e) => update('lift', e.target.checked)}
              />
              Lift available
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="prop-desc">Description</label>
            <textarea
              id="prop-desc"
              className="form-textarea"
              placeholder="Describe the light, neighbourhood, nearby schools or metro..."
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <button type="submit" className="btn-pill btn-kumkum" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Publish listing'}
          </button>
        </form>

        <aside>
          <p className="results-meta" style={{ marginTop: 0 }}>
            Live doorway preview
          </p>
          <PropertyArch
            index={0}
            property={{
              id: id || 0,
              title: form.title || 'Your home title',
              listingType: form.listingType,
              propertyType: form.propertyType,
              price: form.price,
              bhk: form.bhk,
              locality: form.locality || 'Locality',
              city: form.city,
              imageUrls: [],
            }}
          />
        </aside>
      </div>
    </main>
  );
}
