import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { BsStars, BsArrowLeft, BsCheckLg } from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { placesAPI } from '../utils/endpoints';
import { PRICE_RANGES } from '../utils/mockData';
import { CategoryIcon } from '../utils/categoryIcons';
import './SubmitPlace.css';

export default function EditPlace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, authLoading, categories } = useApp();

  const [loading, setLoading] = useState(true);
  const [notAllowed, setNotAllowed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '', category: '', location: '', city: '',
    priceRange: '', description: '', tags: '', imageUrl: '',
  });

  useEffect(() => {
    if (!user) return;
    placesAPI.getMine()
      .then((mine) => {
        const place = mine.find(p => p._id === id);
        if (!place) { setNotAllowed(true); return; }
        setForm({
          name: place.name || '',
          category: place.category || '',
          location: place.location || '',
          city: place.city || '',
          priceRange: place.priceRange || '',
          description: place.description || '',
          tags: (place.tags || []).join(', '),
          imageUrl: place.images?.[0] || '',
        });
      })
      .catch(() => setNotAllowed(true))
      .finally(() => setLoading(false));
  }, [id, user]);

  if (!authLoading && !user) {
    return (
      <div className="page submit-page">
        <div className="container">
          <div className="submit-success">
            <h2>Sign in required</h2>
            <p>You need to be signed in to edit a submission.</p>
            <Link to="/login" className="btn btn-primary">Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || authLoading) {
    return (
      <div className="page d-flex align-items-center justify-content-center">
        <div className="spinner-border text-brand" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  if (notAllowed) {
    return (
      <div className="page submit-page">
        <div className="container">
          <div className="submit-success">
            <h2>Can't edit this submission</h2>
            <p>This place either isn't yours, or no longer exists.</p>
            <Link to="/profile" className="btn btn-primary">Back to your profile</Link>
          </div>
        </div>
      </div>
    );
  }

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.category) e.category = 'Pick a category';
    if (!form.location.trim()) e.location = 'Location is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.priceRange) e.priceRange = 'Pick a price range';
    if (!form.description.trim() || form.description.trim().length < 30) {
      e.description = 'At least 30 characters please';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError('');
    try {
      await placesAPI.update(id, {
        name: form.name,
        category: form.category,
        description: form.description,
        location: form.location,
        city: form.city,
        priceRange: form.priceRange,
        images: form.imageUrl ? [form.imageUrl] : [],
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      });
      setSaved(true);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not save changes. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (saved) {
    return (
      <div className="page submit-page">
        <div className="container">
          <div className="submit-success">
            <div className="success-icon"><BsCheckLg /></div>
            <h2>Changes saved!</h2>
            <p>
              Your edits to <strong>{form.name}</strong> were saved.<br />
              It will need to be re-approved before it goes live again.
            </p>
            <div className="success-actions">
              <Link to="/profile" className="btn btn-primary">Back to your profile</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page submit-page">
      <div className="container">
        <div className="submit-layout">
          <div className="submit-sidebar">
            <p className="submit-eyebrow d-flex align-items-center gap-2">
              <BsStars /> Editing Submission
            </p>
            <h1 className="submit-heading">
              Update your<br /><em>hidden gem</em>
            </h1>
            <p className="submit-lead">
              Editing will send this place back for admin re-approval before it's visible again.
            </p>
            <Link to="/profile" className="d-inline-flex align-items-center gap-2" style={{ color: 'var(--amber)', fontSize: '0.85rem' }}>
              <BsArrowLeft /> Back to profile
            </Link>
          </div>

          <div className="submit-form-wrap">
            <form className="submit-form" onSubmit={handleSubmit}>
              {serverError && (
                <div className="auth-server-error" style={{ marginBottom: '20px' }}>{serverError}</div>
              )}

              <div className="form-step">
                <h3 className="form-step-title">Basic Info</h3>

                <div className="form-group">
                  <label className="form-label">Place Name *</label>
                  <input
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <div className="category-grid">
                    {categories.map(cat => (
                      <button
                        key={cat.slug}
                        type="button"
                        className={`cat-option ${form.category === cat.slug ? 'selected' : ''}`}
                        onClick={() => update('category', cat.slug)}
                      >
                        <CategoryIcon iconKey={cat.icon} className="cat-icon" />
                        <span className="cat-label">{cat.name}</span>
                      </button>
                    ))}
                  </div>
                  {errors.category && <span className="field-error">{errors.category}</span>}
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Neighbourhood / Area *</label>
                    <input
                      className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                      value={form.location}
                      onChange={e => update('location', e.target.value)}
                    />
                    {errors.location && <span className="field-error">{errors.location}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input
                      className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                      value={form.city}
                      onChange={e => update('city', e.target.value)}
                    />
                    {errors.city && <span className="field-error">{errors.city}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Price Range *</label>
                  <div className="price-options">
                    {PRICE_RANGES.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        className={`price-option ${form.priceRange === p.id ? 'selected' : ''}`}
                        onClick={() => update('priceRange', p.id)}
                      >
                        <span className="price-sym">{p.symbol}</span>
                        <span className="price-lbl">{p.label}</span>
                      </button>
                    ))}
                  </div>
                  {errors.priceRange && <span className="field-error">{errors.priceRange}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                    rows={5}
                    value={form.description}
                    onChange={e => update('description', e.target.value)}
                  />
                  <span className="char-count">{form.description.length} / 1000</span>
                  {errors.description && <span className="field-error">{errors.description}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Tags <span className="optional">(optional)</span></label>
                  <input
                    className="form-control"
                    placeholder="cozy, coffee, rooftop  (comma separated)"
                    value={form.tags}
                    onChange={e => update('tags', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Photo URL <span className="optional">(optional)</span></label>
                  <input
                    className="form-control"
                    placeholder="https://..."
                    value={form.imageUrl}
                    onChange={e => update('imageUrl', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-actions">
                <Link to="/profile" className="btn btn-outline-primary d-inline-flex align-items-center gap-2">
                  <BsArrowLeft /> Cancel
                </Link>
                <button type="submit" className="btn btn-warning submit-final-btn" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
