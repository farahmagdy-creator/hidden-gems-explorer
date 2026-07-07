import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  BsTreeFill, BsArrowLeft, BsStars, BsHeartFill, BsHeart, BsGeoAltFill,
  BsStarFill, BsStar, BsTagFill, BsCashStack, BsCalendar3, BsPencilFill, BsTrashFill,
} from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { placesAPI, reviewsAPI } from '../utils/endpoints';
import { getPriceSymbol } from '../utils/mockData';
import CategoryTag from '../components/CategoryTag';
import './PlaceDetails.css';

export default function PlaceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, toggleFavorite, isFavorite } = useApp();

  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Editing an existing review (own review only)
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [editSubmitting, setEditSubmitting] = useState(false);

  const loadPlace = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const data = await placesAPI.getOne(id);
      setPlace(data);
    } catch (err) {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadPlace(); }, [loadPlace]);

  const fav = place ? isFavorite(place._id) : false;

  const handleFavClick = async () => {
    try {
      await toggleFavorite(place._id);
    } catch (err) {
      if (err.message === 'LOGIN_REQUIRED') navigate('/login');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!reviewText.trim()) return;

    setReviewSubmitting(true);
    setReviewError('');
    try {
      const newReview = await reviewsAPI.add(place._id, {
        rating: reviewRating,
        text: reviewText.trim(),
      });
      setPlace(p => ({
        ...p,
        reviews: [newReview, ...(p.reviews || [])],
      }));
      // Refresh place to pick up the updated cached rating/reviewCount
      loadPlace();
      setReviewText('');
      setReviewRating(5);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Could not submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditingId(review._id);
    setEditText(review.text);
    setEditRating(review.rating);
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = async (reviewId) => {
    setEditSubmitting(true);
    try {
      const updated = await reviewsAPI.update(place._id, reviewId, {
        rating: editRating,
        text: editText.trim(),
      });
      setPlace(p => ({
        ...p,
        reviews: p.reviews.map(r => r._id === reviewId ? updated : r),
      }));
      loadPlace();
      setEditingId(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update review');
    } finally {
      setEditSubmitting(false);
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewsAPI.remove(place._id, reviewId);
      setPlace(p => ({
        ...p,
        reviews: p.reviews.filter(r => r._id !== reviewId),
      }));
      loadPlace();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete review');
    }
  };

  if (loading) {
    return (
      <div className="page d-flex align-items-center justify-content-center">
        <div className="spinner-border text-brand" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  if (notFound || !place) {
    return (
      <div className="page not-found">
        <div className="container">
          <div className="empty-state">
            <div style={{ fontSize: '3rem' }}><BsTreeFill /></div>
            <h3>Place not found</h3>
            <p>This gem might have moved, been removed, or isn't approved yet.</p>
            <Link to="/" className="btn btn-primary mt-3 d-inline-flex align-items-center gap-2">
              <BsArrowLeft /> Back to Explore
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fullStars = Math.round(place.rating || 0);
  const reviews = place.reviews || [];
  const myReview = user && reviews.find(r => (r.user?._id || r.user) === user._id);

  return (
    <div className="page place-details-page">
      {/* Back button */}
      <div className="details-nav">
        <div className="container">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <BsArrowLeft /> Back
          </button>
        </div>
      </div>

      <div className="container">
        <div className="details-layout">
          {/* ── LEFT: Main content ── */}
          <div className="details-main">
            {/* Hero image */}
            <div className="details-image-wrap">
              <img src={place.images?.[0]} alt={place.name} className="details-image" />
              <div className="details-image-overlay" />
              {place.isFeatured && (
                <span className="details-featured-badge d-inline-flex align-items-center gap-1">
                  <BsStars size={12} /> Featured Gem
                </span>
              )}
            </div>

            {/* Title block */}
            <div className="details-header">
              <div className="details-category">
                <CategoryTag slug={place.category} />
              </div>

              <div className="details-title-row">
                <h1 className="details-title">{place.name}</h1>
                <button
                  className={`details-fav-btn ${fav ? 'active' : ''}`}
                  onClick={handleFavClick}
                  title={fav ? 'Remove from saved' : 'Save this gem'}
                >
                  {fav ? <BsHeartFill /> : <BsHeart />}
                </button>
              </div>

              <p className="details-location d-flex align-items-center gap-1">
                <BsGeoAltFill size={13} /> {place.location}, {place.city}
              </p>

              {/* Rating + price row */}
              <div className="details-meta-row">
                <div className="details-rating">
                  <span className="details-stars d-inline-flex">
                    {Array.from({ length: 5 }).map((_, i) =>
                      i < fullStars ? <BsStarFill key={i} size={13} /> : <BsStar key={i} size={13} />
                    )}
                  </span>
                  <span className="details-rating-num">{place.rating || 'New'}</span>
                  <span className="details-review-count">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
                </div>
                <div className="details-price">
                  <span className="price-symbol">{getPriceSymbol(place.priceRange)}</span>
                  <span className="price-label">
                    {place.priceRange === 'budget' ? 'Budget Friendly' : place.priceRange === 'mid' ? 'Mid Range' : 'Premium'}
                  </span>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="details-tags">
              {(place.tags || []).map(tag => (
                <span key={tag} className="details-tag">#{tag}</span>
              ))}
            </div>

            {/* Description */}
            <div className="details-section">
              <h3 className="section-label">About this place</h3>
              <div className="divider" />
              <p className="details-description">{place.description}</p>
            </div>

            {/* Submitted by */}
            <div className="submitted-by">
              <BsStars className="submitted-icon" />
              <span>Discovered and shared by <strong>{place.submittedBy?.name || place.submitterName || 'a community member'}</strong></span>
            </div>

            {/* ── Reviews ── */}
            <div className="details-section">
              <h3 className="section-label">Community Reviews</h3>
              <div className="divider" />

              {/* Review form */}
              {!myReview && (
                <div className="review-form-wrap">
                  <h4 className="review-form-title">
                    {user ? 'Share your experience' : 'Sign in to leave a review'}
                  </h4>
                  {user ? (
                    <form className="review-form" onSubmit={submitReview}>
                      {reviewError && <div className="auth-server-error">{reviewError}</div>}
                      <div className="star-picker">
                        {[1,2,3,4,5].map(s => (
                          <button
                            key={s}
                            type="button"
                            className={`star-btn ${s <= reviewRating ? 'active' : ''}`}
                            onClick={() => setReviewRating(s)}
                          ><BsStarFill /></button>
                        ))}
                      </div>
                      <textarea
                        className="form-control review-textarea"
                        placeholder="What made this place special? (or not?)"
                        value={reviewText}
                        onChange={e => setReviewText(e.target.value)}
                        rows={3}
                      />
                      <button type="submit" className="btn btn-primary review-submit" disabled={reviewSubmitting}>
                        {reviewSubmitting ? 'Posting…' : 'Post Review'}
                      </button>
                    </form>
                  ) : (
                    <Link to="/login" className="btn btn-primary d-inline-flex">
                      Sign In to Review
                    </Link>
                  )}
                </div>
              )}

              {/* Reviews list */}
              <div className="reviews-list">
                {reviews.length === 0 ? (
                  <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                    No reviews yet — be the first to share your experience!
                  </p>
                ) : (
                  reviews.map((r) => {
                    const isMine = user && (r.user?._id || r.user) === user._id;
                    const isEditing = editingId === r._id;
                    return (
                      <div key={r._id} className="review-card">
                        <div className="review-header">
                          <div className="review-avatar">{r.name?.[0] || '?'}</div>
                          <div className="review-meta">
                            <span className="review-author">{r.name}</span>
                            <span className="review-date">
                              {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-GB') : ''}
                            </span>
                          </div>
                          {!isEditing && (
                            <div className="review-stars d-inline-flex">
                              {Array.from({ length: 5 }).map((_, i) =>
                                i < r.rating ? <BsStarFill key={i} size={12} /> : <BsStar key={i} size={12} />
                              )}
                            </div>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="review-edit-form">
                            <div className="star-picker">
                              {[1,2,3,4,5].map(s => (
                                <button
                                  key={s}
                                  type="button"
                                  className={`star-btn ${s <= editRating ? 'active' : ''}`}
                                  onClick={() => setEditRating(s)}
                                ><BsStarFill /></button>
                              ))}
                            </div>
                            <textarea
                              className="form-control review-textarea"
                              value={editText}
                              onChange={e => setEditText(e.target.value)}
                              rows={3}
                            />
                            <div className="d-flex gap-2 mt-2">
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => saveEdit(r._id)}
                                disabled={editSubmitting || !editText.trim()}
                              >
                                {editSubmitting ? 'Saving…' : 'Save'}
                              </button>
                              <button className="btn btn-outline-primary btn-sm" onClick={cancelEdit}>
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="review-text">{r.text}</p>
                            {(isMine || isAdmin) && (
                              <div className="review-owner-actions d-flex gap-3">
                                {isMine && (
                                  <button
                                    className="review-action-btn d-inline-flex align-items-center gap-1"
                                    onClick={() => startEdit(r)}
                                  >
                                    <BsPencilFill size={11} /> Edit
                                  </button>
                                )}
                                <button
                                  className="review-action-btn danger d-inline-flex align-items-center gap-1"
                                  onClick={() => deleteReview(r._id)}
                                >
                                  <BsTrashFill size={11} /> Delete
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* ── RIGHT: Sidebar ── */}
          <aside className="details-sidebar">
            {/* Quick info card */}
            <div className="info-card">
              <h4 className="info-card-title">Quick Info</h4>
              <div className="info-row">
                <span className="info-icon"><BsGeoAltFill /></span>
                <div>
                  <span className="info-label">Location</span>
                  <span className="info-value">{place.location}, {place.city}</span>
                </div>
              </div>
              <div className="info-row">
                <span className="info-icon"><BsTagFill /></span>
                <div>
                  <span className="info-label">Category</span>
                  <span className="info-value"><CategoryTag slug={place.category} /></span>
                </div>
              </div>
              <div className="info-row">
                <span className="info-icon"><BsCashStack /></span>
                <div>
                  <span className="info-label">Price Range</span>
                  <span className="info-value">{getPriceSymbol(place.priceRange)}</span>
                </div>
              </div>
              <div className="info-row">
                <span className="info-icon"><BsCalendar3 /></span>
                <div>
                  <span className="info-label">Added</span>
                  <span className="info-value">
                    {place.createdAt
                      ? new Date(place.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                      : '—'}
                  </span>
                </div>
              </div>

              <button
                className={`sidebar-fav-btn d-flex align-items-center justify-content-center gap-2 ${fav ? 'active' : ''}`}
                onClick={handleFavClick}
              >
                {fav ? <><BsHeartFill /> Saved to Favorites</> : <><BsHeart /> Save this Gem</>}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
