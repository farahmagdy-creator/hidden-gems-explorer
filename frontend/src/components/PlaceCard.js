import { Link, useNavigate } from 'react-router-dom';
import { BsStars, BsHeartFill, BsHeart, BsGeoAltFill, BsStarFill, BsStar } from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { getPriceSymbol } from '../utils/mockData';
import CategoryTag from './CategoryTag';
import './PlaceCard.css';

export default function PlaceCard({ place, index = 0 }) {
  const { toggleFavorite, isFavorite } = useApp();
  const navigate = useNavigate();
  const fav = isFavorite(place._id);

  const rotations = [-1.5, 1, -0.8, 1.2, -1, 0.6, -1.3, 0.9];
  const tiltDeg = rotations[index % rotations.length];

  const handleFavClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleFavorite(place._id);
    } catch (err) {
      if (err.message === 'LOGIN_REQUIRED') {
        navigate('/login');
      }
    }
  };

  const roundedRating = Math.round(place.rating || 0);

  return (
    <div className="card place-card" style={{ '--tilt': `${tiltDeg}deg` }}>
      {/* Polaroid image area */}
      <Link to={`/place/${place._id}`} className="card-image-wrap">
        <img
          src={place.images?.[0]}
          alt={place.name}
          className="card-image"
          loading="lazy"
        />
        <div className="card-image-overlay" />

        {/* Category badge */}
        <span className="badge card-category">
          <CategoryTag slug={place.category} />
        </span>

        {/* Featured ribbon */}
        {place.isFeatured && (
          <span className="badge card-featured d-inline-flex align-items-center gap-1">
            <BsStars size={11} /> Featured
          </span>
        )}
      </Link>

      {/* Polaroid bottom — white strip */}
      <div className="card-body card-body-custom">
        <div className="d-flex align-items-start justify-content-between gap-2">
          <h3 className="card-name">{place.name}</h3>
          <button
            className={`fav-btn ${fav ? 'active' : ''}`}
            onClick={handleFavClick}
            title={fav ? 'Remove from saved' : 'Save place'}
            aria-label={fav ? 'Remove from saved' : 'Save this place'}
          >
            {fav ? <BsHeartFill /> : <BsHeart />}
          </button>
        </div>

        <p className="card-location d-flex align-items-center gap-1 mb-0">
          <BsGeoAltFill className="loc-icon" /> {place.location}
        </p>

        <div className="card-meta d-flex align-items-center gap-1">
          <span className="card-stars d-inline-flex" title={`${place.rating} stars`}>
            {Array.from({ length: 5 }).map((_, i) =>
              i < roundedRating ? <BsStarFill key={i} size={11} /> : <BsStar key={i} size={11} />
            )}
          </span>
          <span className="card-rating-num">{place.rating || 'New'}</span>
          <span className="card-sep">·</span>
          <span className="badge card-price">{getPriceSymbol(place.priceRange)}</span>
        </div>

        <p className="card-desc mb-0">{place.description}</p>

        <div className="d-flex flex-wrap gap-1">
          {(place.tags || []).slice(0, 3).map(tag => (
            <span key={tag} className="badge card-tag">#{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
