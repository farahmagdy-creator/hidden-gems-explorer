import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BsLockFill, BsStars, BsCheckLg, BsArrowLeft, BsArrowRight } from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { placesAPI } from '../utils/endpoints';
import { PRICE_RANGES } from '../utils/mockData';
import { CategoryIcon } from '../utils/categoryIcons';
import './SubmitPlace.css';

const STEPS = ['Basic Info', 'Details', 'Submit'];

export default function SubmitPlace() {
  const { user, authLoading, categories } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [form, setForm] = useState({
    name: '', category: '', location: '', city: '',
    priceRange: '', description: '', tags: '', imageUrl: '',
  });
  const [errors, setErrors] = useState({});

  // Must be logged in to submit
  if (!authLoading && !user) {
    return (
      <div className="page submit-page">
        <div className="container">
          <div className="submit-success">
            <div className="success-icon"><BsLockFill /></div>
            <h2>Sign in to share a gem</h2>
            <p>You need an account so we know who discovered this place.</p>
            <div className="success-actions">
              <Link to="/login" className="btn btn-primary">Sign In</Link>
              <Link to="/" className="btn btn-outline-primary">Back to Explore</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = 'Name is required';
      if (!form.category) e.category = 'Pick a category';
      if (!form.location.trim()) e.location = 'Location is required';
      if (!form.city.trim()) e.city = 'City is required';
    }
    if (step === 1) {
      if (!form.priceRange) e.priceRange = 'Pick a price range';
      if (!form.description.trim()) e.description = 'Tell us about this place';
      if (form.description.trim().length < 30) e.description = 'At least 30 characters please';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validateStep()) setStep(s => s + 1);
  };

  const back = () => setStep(s => s - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setServerError('');

    try {
      await placesAPI.submit({
        name: form.name,
        category: form.category,
        description: form.description,
        location: form.location,
        city: form.city,
        priceRange: form.priceRange,
        images: form.imageUrl ? [form.imageUrl] : [
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80'
        ],
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      });
      setSubmitted(true);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong submitting your gem. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setStep(0);
    setForm({ name:'',category:'',location:'',city:'',priceRange:'',description:'',tags:'',imageUrl:'' });
  };

  if (submitted) {
    return (
      <div className="page submit-page">
        <div className="container">
          <div className="submit-success">
            <div className="success-icon"><BsStars /></div>
            <h2>Gem Submitted!</h2>
            <p>
              Thank you for sharing <strong>{form.name}</strong>.<br />
              Our admin team will review it before it goes live.
            </p>
            <div className="success-actions">
              <Link to="/" className="btn btn-primary">Explore more gems</Link>
              <button className="btn btn-outline-primary" onClick={resetForm}>
                Submit another
              </button>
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
          {/* Left: info panel */}
          <div className="submit-sidebar">
            <p className="submit-eyebrow d-flex align-items-center gap-2">
              <BsStars /> Share the Unknown
            </p>
            <h1 className="submit-heading">
              Know a<br />
              <em>hidden gem?</em>
            </h1>
            <p className="submit-lead">
              Help the community discover places that don't advertise themselves.
              Every submission is reviewed before going live.
            </p>
            <div className="submit-steps-guide">
              {STEPS.map((s, i) => (
                <div key={s} className={`guide-step ${i === step ? 'current' : i < step ? 'done' : ''}`}>
                  <div className="guide-dot">{i < step ? <BsCheckLg /> : i + 1}</div>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form */}
          <div className="submit-form-wrap">
            {/* Progress bar */}
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>

            <form className="submit-form" onSubmit={handleSubmit}>
              {serverError && (
                <div className="auth-server-error" style={{ marginBottom: '20px' }}>{serverError}</div>
              )}

              {/* ── STEP 0: Basic Info ── */}
              {step === 0 && (
                <div className="form-step">
                  <h3 className="form-step-title">Basic Info</h3>

                  <div className="form-group">
                    <label className="form-label">Place Name *</label>
                    <input
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      placeholder="e.g. The Dusty Page Bookshop"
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
                        placeholder="e.g. El-Attarin"
                        value={form.location}
                        onChange={e => update('location', e.target.value)}
                      />
                      {errors.location && <span className="field-error">{errors.location}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input
                        className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                        placeholder="e.g. Alexandria"
                        value={form.city}
                        onChange={e => update('city', e.target.value)}
                      />
                      {errors.city && <span className="field-error">{errors.city}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* ── STEP 1: Details ── */}
              {step === 1 && (
                <div className="form-step">
                  <h3 className="form-step-title">Tell us more</h3>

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
                      placeholder="What makes this place special? What should visitors know? Be specific — the best submissions feel like a tip from a friend."
                      rows={5}
                      value={form.description}
                      onChange={e => update('description', e.target.value)}
                    />
                    <span className="char-count">{form.description.length} / 500</span>
                    {errors.description && <span className="field-error">{errors.description}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tags <span className="optional">(optional)</span></label>
                    <input
                      className="form-control"
                      placeholder="cozy, coffee, rooftop, sea view  (comma separated)"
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
                    <span className="field-hint">Paste a public image URL or leave blank for a default photo.</span>
                  </div>
                </div>
              )}

              {/* ── STEP 2: Review & Submit ── */}
              {step === 2 && (
                <div className="form-step">
                  <h3 className="form-step-title">Review & Submit</h3>
                  <div className="review-summary">
                    <div className="summary-row">
                      <span className="summary-label">Name</span>
                      <span className="summary-value">{form.name}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Category</span>
                      <span className="summary-value d-inline-flex align-items-center gap-1">
                        {(() => {
                          const c = categories.find(c => c.slug === form.category);
                          return c ? <><CategoryIcon iconKey={c.icon} /> {c.name}</> : null;
                        })()}
                      </span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Location</span>
                      <span className="summary-value">{form.location}, {form.city}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Price</span>
                      <span className="summary-value">{PRICE_RANGES.find(p => p.id === form.priceRange)?.label}</span>
                    </div>
                    <div className="summary-row summary-desc">
                      <span className="summary-label">Description</span>
                      <span className="summary-value">{form.description}</span>
                    </div>
                    {form.tags && (
                      <div className="summary-row">
                        <span className="summary-label">Tags</span>
                        <span className="summary-value">{form.tags}</span>
                      </div>
                    )}
                  </div>
                  <p className="submit-note d-flex align-items-start gap-2">
                    <BsStars className="mt-1 flex-shrink-0" />
                    <span>Your submission will be reviewed by our admin team. Once approved, it will appear on the platform for everyone to discover.</span>
                  </p>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="form-actions">
                {step > 0 && (
                  <button type="button" className="btn btn-outline-primary d-inline-flex align-items-center gap-2" onClick={back} disabled={submitting}>
                    <BsArrowLeft /> Back
                  </button>
                )}
                {step < STEPS.length - 1 ? (
                  <button type="button" className="btn btn-primary d-inline-flex align-items-center gap-2" onClick={next}>
                    Next step <BsArrowRight />
                  </button>
                ) : (
                  <button type="submit" className="btn btn-warning submit-final-btn d-inline-flex align-items-center gap-2" disabled={submitting}>
                    {submitting ? 'Submitting…' : <><BsStars /> Submit my Gem</>}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
