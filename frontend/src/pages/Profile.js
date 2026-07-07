import { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BsStars, BsCheckCircleFill, BsHourglassSplit, BsExclamationTriangleFill,
  BsTreeFill, BsGeoAltFill, BsStarFill, BsPlusLg, BsPencilFill, BsTrashFill,
} from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { placesAPI } from '../utils/endpoints';
import { getPriceSymbol } from '../utils/mockData';
import CategoryTag from '../components/CategoryTag';
import './Profile.css';

export default function Profile() {
  const { user, authLoading } = useApp();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all | live | pending
  const [actionLoading, setActionLoading] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await placesAPI.getMine();
      setPlaces(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load your submissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  const deletePlace = async (id, name) => {
    if (!window.confirm(`Delete your submission "${name}"? This can't be undone.`)) return;
    setActionLoading(id);
    try {
      await placesAPI.remove(id);
      setPlaces(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete submission');
    } finally {
      setActionLoading(null);
    }
  };

  if (authLoading) {
    return (
      <div className="page d-flex align-items-center justify-content-center">
        <div className="spinner-border text-brand" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const liveCount = places.filter(p => p.approved).length;
  const pendingCount = places.filter(p => !p.approved).length;

  const filtered = places.filter(p => {
    if (filter === 'live') return p.approved;
    if (filter === 'pending') return !p.approved;
    return true;
  });

  return (
    <div className="page profile-page">
      <div className="container">
        {/* Header */}
        <div className="profile-header">
          <div className="profile-avatar">{user.name?.[0]?.toUpperCase() || '?'}</div>
          <div>
            <p className="profile-eyebrow d-flex align-items-center gap-2">
              <BsStars /> Your Account
            </p>
            <h1 className="profile-title">{user.name}</h1>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="profile-stats">
          <div className="profile-stat">
            <span className="profile-stat-num">{places.length}</span>
            <span className="profile-stat-lbl">Total Submitted</span>
          </div>
          <div className="profile-stat">
            <span className="profile-stat-num live">{liveCount}</span>
            <span className="profile-stat-lbl">Live on Site</span>
          </div>
          <div className="profile-stat">
            <span className="profile-stat-num pending">{pendingCount}</span>
            <span className="profile-stat-lbl">Awaiting Review</span>
          </div>
        </div>

        {/* Section */}
        <div className="profile-section">
          <div className="profile-section-header">
            <h2 className="profile-section-title">My Submitted Gems</h2>
            <Link to="/submit" className="btn btn-warning btn-sm px-3 d-inline-flex align-items-center gap-1">
              <BsPlusLg /> Share Another
            </Link>
          </div>

          {/* Filter tabs */}
          <div className="profile-filters">
            <button
              className={`profile-filter ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({places.length})
            </button>
            <button
              className={`profile-filter d-inline-flex align-items-center gap-1 ${filter === 'live' ? 'active' : ''}`}
              onClick={() => setFilter('live')}
            >
              <BsCheckCircleFill size={12} /> Live ({liveCount})
            </button>
            <button
              className={`profile-filter d-inline-flex align-items-center gap-1 ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              <BsHourglassSplit size={12} /> Pending ({pendingCount})
            </button>
          </div>

          {/* List */}
          {loading ? (
            <div className="d-flex justify-content-center py-5">
              <div className="spinner-border text-brand" role="status">
                <span className="visually-hidden">Loading…</span>
              </div>
            </div>
          ) : error ? (
            <div className="empty-state">
              <div className="empty-icon"><BsExclamationTriangleFill /></div>
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button className="btn btn-outline-primary mt-3" onClick={load}>
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="profile-empty">
              <div style={{ fontSize: '2.5rem' }}><BsTreeFill /></div>
              <h3>
                {filter === 'all' && "You haven't submitted any gems yet"}
                {filter === 'live' && "Nothing live yet"}
                {filter === 'pending' && "Nothing pending review"}
              </h3>
              <p>
                {filter === 'all'
                  ? 'Know a hidden spot? Share it with the community.'
                  : 'Switch tabs to see your other submissions.'}
              </p>
              {filter === 'all' && (
                <Link to="/submit" className="btn btn-primary mt-3">
                  Share your first gem
                </Link>
              )}
            </div>
          ) : (
            <div className="profile-list">
              {filtered.map(p => (
                <div key={p._id} className="profile-card">
                  <img src={p.images?.[0]} alt={p.name} className="profile-card-img" />
                  <div className="profile-card-body">
                    <div className="profile-card-top">
                      <div>
                        <span className="badge bg-tag">
                          <CategoryTag slug={p.category} />
                        </span>
                        <h3 className="profile-card-name">
                          {p.approved ? (
                            <Link to={`/place/${p._id}`}>{p.name}</Link>
                          ) : (
                            p.name
                          )}
                        </h3>
                        <p className="profile-card-location d-flex align-items-center gap-1">
                          <BsGeoAltFill size={11} /> {p.location}, {p.city}
                        </p>
                      </div>
                      <span className={`status-pill ${p.approved ? 'approved' : 'waiting'}`}>
                        {p.approved ? (
                          <span className="d-inline-flex align-items-center gap-1"><BsCheckCircleFill size={11} /> Live</span>
                        ) : (
                          <span className="d-inline-flex align-items-center gap-1"><BsHourglassSplit size={11} /> Pending Review</span>
                        )}
                      </span>
                    </div>

                    <p className="profile-card-desc">{p.description}</p>

                    <div className="profile-card-footer">
                      <span className="profile-card-price">{getPriceSymbol(p.priceRange)}</span>
                      {p.approved && (
                        <span className="profile-card-rating d-inline-flex align-items-center gap-1">
                          {p.rating ? <><BsStarFill size={11} /> {p.rating} ({p.reviewCount || 0} reviews)</> : 'No reviews yet'}
                        </span>
                      )}
                      <span className="profile-card-date">
                        Submitted {new Date(p.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    {!p.approved && (
                      <>
                        <div className="profile-pending-note d-flex align-items-start gap-2">
                          <BsStars className="mt-1 flex-shrink-0" />
                          <span>Our admin team is reviewing this submission. You'll see it appear on the site once approved.</span>
                        </div>
                        <div className="d-flex gap-2 mt-2">
                          <Link
                            to={`/place/${p._id}/edit`}
                            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                          >
                            <BsPencilFill size={11} /> Edit
                          </Link>
                          <button
                            className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                            onClick={() => deletePlace(p._id, p.name)}
                            disabled={actionLoading === p._id}
                          >
                            <BsTrashFill size={11} /> {actionLoading === p._id ? 'Deleting…' : 'Delete'}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
