import { useState, useEffect, useRef } from 'react';
import { BsStars, BsSearch, BsX, BsExclamationTriangleFill, BsTreeFill } from 'react-icons/bs';
import PlaceCard from '../components/PlaceCard';
import { placesAPI } from '../utils/endpoints';
import { useApp } from '../context/AppContext';
import { PRICE_RANGES } from '../utils/mockData';
import { CategoryIcon } from '../utils/categoryIcons';
import './Home.css';

export default function Home() {
  const { categories } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activePrice, setActivePrice] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalCount, setTotalCount] = useState(null);

  const debounceRef = useRef(null);

  // fetchPlaces is defined outside useCallback to avoid stale closure issues
  // with search. useEffect re-runs whenever any filter/sort/search changes,
  // and debounces the actual API call only for the search input.
  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { limit: 24 };
        if (search.trim()) params.search = search.trim();
        if (activeCategory !== 'all') params.category = activeCategory;
        if (activePrice !== 'all') params.priceRange = activePrice;
        if (sortBy === 'rating') params.sort = 'rating';
        else if (sortBy === 'newest') params.sort = 'new';

        const data = await placesAPI.getAll(params);
        setPlaces(data.places || []);
        setTotalCount(data.total ?? (data.places || []).length);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load places. Is the server running?");
        setPlaces([]);
      } finally {
        setLoading(false);
      }
    };

    // Debounce only for search typing (400ms), instant for filter/sort changes
    const delay = search ? 400 : 0;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(run, delay);
    return () => clearTimeout(debounceRef.current);
  }, [search, activeCategory, activePrice, sortBy]);

  // For the "Try again" button
  const fetchPlaces = () => {
    setError('');
    setLoading(true);
    const params = { limit: 24 };
    if (search.trim()) params.search = search.trim();
    if (activeCategory !== 'all') params.category = activeCategory;
    if (activePrice !== 'all') params.priceRange = activePrice;
    if (sortBy === 'rating') params.sort = 'rating';
    else if (sortBy === 'newest') params.sort = 'new';
    placesAPI.getAll(params)
      .then(data => { setPlaces(data.places || []); setTotalCount(data.total ?? (data.places || []).length); })
      .catch(err => setError(err.response?.data?.message || "Couldn't load places."))
      .finally(() => setLoading(false));
  };

  const clearFilters = () => {
    setSearch('');
    setActiveCategory('all');
    setActivePrice('all');
    setSortBy('featured');
  };

  const hasFilters = search || activeCategory !== 'all' || activePrice !== 'all';

  return (
    <div className="home page">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
        </div>
        <div className="container">
          <div className="hero-content fade-in-up">
            <p className="hero-eyebrow d-flex align-items-center gap-2">
              <BsStars /> Discover the Undiscovered
            </p>
            <h1 className="hero-title">
              Find places the<br />
              <em>guidebooks missed</em>
            </h1>
            <p className="hero-subtitle">
              Real hidden gems shared by real locals — cozy cafés, quiet parks,
              secret viewpoints, and kitchens that don't have a sign outside.
            </p>

            {/* Search bar */}
            <div className="hero-search">
              <BsSearch className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by name, neighbourhood, or vibe…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch('')}>
                  <BsX size={16} />
                </button>
              )}
            </div>

            <div className="hero-stats">
              <span><strong>{totalCount ?? '—'}</strong> places listed</span>
              <span className="stat-dot">·</span>
              <span><strong>100%</strong> community driven</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Filters ── */}
      <section className="filters-bar">
        <div className="container">
          {/* Category pills */}
          <div className="filter-row">
            <div className="filter-pills">
              <button
                className={`pill ${activeCategory === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategory('all')}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat.slug}
                  className={`pill d-inline-flex align-items-center gap-1 ${activeCategory === cat.slug ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.slug)}
                >
                  <CategoryIcon iconKey={cat.icon} /> {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Second row: price + sort + count */}
          <div className="filter-row filter-row-2">
            <div className="price-pills">
              <button
                className={`pill pill-sm ${activePrice === 'all' ? 'active' : ''}`}
                onClick={() => setActivePrice('all')}
              >
                Any price
              </button>
              {PRICE_RANGES.map(p => (
                <button
                  key={p.id}
                  className={`pill pill-sm ${activePrice === p.id ? 'active' : ''}`}
                  onClick={() => setActivePrice(p.id)}
                >
                  {p.symbol} {p.label}
                </button>
              ))}
            </div>

            <div className="filter-right">
              <select
                className="form-select sort-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="featured">Featured first</option>
                <option value="rating">Top rated</option>
                <option value="newest">Newest</option>
              </select>

              {hasFilters && (
                <button className="clear-filters" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      <section className="results-section section">
        <div className="container">
          <div className="results-header">
            <div>
              <h2 className="results-title">
                {activeCategory !== 'all'
                  ? categories.find(c => c.slug === activeCategory)?.name
                  : search ? `Results for "${search}"` : 'All Gems'}
              </h2>
              {!loading && <p className="results-count">{places.length} place{places.length !== 1 ? 's' : ''} found</p>}
            </div>
          </div>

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
              <button className="btn btn-outline-primary mt-3" onClick={fetchPlaces}>
                Try again
              </button>
            </div>
          ) : places.length > 0 ? (
            <div className="places-grid">
              {places.map((place, i) => (
                <PlaceCard key={place._id} place={place} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><BsTreeFill /></div>
              <h3>No gems found here</h3>
              <p>Try a different search or clear your filters.</p>
              <button className="btn btn-outline-primary mt-3" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
