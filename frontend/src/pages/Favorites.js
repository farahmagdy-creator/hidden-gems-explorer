import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BsLockFill, BsStars, BsTreeFill, BsHeart, BsArrowRight } from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { favoritesAPI } from '../utils/endpoints';
import PlaceCard from '../components/PlaceCard';
import './Favorites.css';

export default function Favorites() {
  const { user, authLoading, favorites } = useApp();
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    try {
      const data = await favoritesAPI.getAll();
      setSavedPlaces(data);
    } catch {
      setSavedPlaces([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadFavorites(); }, [loadFavorites, favorites.length]);

  if (authLoading || loading) {
    return (
      <div className="page favorites-page d-flex align-items-center justify-content-center">
        <div className="spinner-border text-brand" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page favorites-page">
        <div className="container">
          <div className="favs-empty">
            <div className="favs-empty-icon"><BsLockFill /></div>
            <h3>Sign in to see your saved gems</h3>
            <p>Create a free account to start building your own collection.</p>
            <Link to="/login" className="btn btn-warning mt-3">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page favorites-page">
      <div className="container">
        {/* Header */}
        <div className="favs-header">
          <div>
            <p className="favs-eyebrow d-flex align-items-center gap-2">
              <BsStars /> Your Collection
            </p>
            <h1 className="favs-title">Saved Gems</h1>
            <div className="divider" />
            <p className="favs-subtitle">
              {savedPlaces.length > 0
                ? `${savedPlaces.length} place${savedPlaces.length !== 1 ? 's' : ''} saved to your collection`
                : 'Your collection is empty — start exploring to save places you love.'}
            </p>
          </div>
        </div>

        {/* Grid or empty state */}
        {savedPlaces.length > 0 ? (
          <>
            <div className="places-grid">
              {savedPlaces.map((place, i) => (
                <PlaceCard key={place._id} place={place} index={i} />
              ))}
            </div>

            <div className="favs-footer">
              <p>Want to discover more?</p>
              <Link to="/" className="btn btn-primary d-inline-flex align-items-center gap-2">
                Explore more gems <BsArrowRight />
              </Link>
            </div>
          </>
        ) : (
          <div className="favs-empty">
            <div className="favs-empty-icon"><BsTreeFill /></div>
            <h3>Nothing saved yet</h3>
            <p className="d-flex align-items-center justify-content-center gap-1">
              Tap the <BsHeart /> on any place to save it here for later.
            </p>
            <Link to="/" className="btn btn-warning mt-3">
              Start Exploring
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
