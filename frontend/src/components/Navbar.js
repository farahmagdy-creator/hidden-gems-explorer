import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BsGem, BsGearFill, BsPersonFill, BsList, BsX } from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import './Navbar.css';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { favorites, user, logout, isAdmin } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar navbar-expand-lg fixed-top hg-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        {/* Logo */}
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2">
          <BsGem className="logo-gem" />
          <span className="logo-text">Hidden<em>Gems</em></span>
        </Link>

        {/* Mobile hamburger */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          onClick={() => setMenuOpen(m => !m)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <BsX size={28} /> : <BsList size={28} />}
        </button>

        {/* Desktop Nav */}
        <div className="collapse navbar-collapse d-none d-lg-flex">
          <div className="navbar-nav mx-auto d-flex flex-row gap-1">
            <Link to="/" className={`nav-link nav-pill ${isActive('/') ? 'active' : ''}`}>Explore</Link>
            <Link to="/favorites" className={`nav-link nav-pill ${isActive('/favorites') ? 'active' : ''}`}>
              Saved
              {favorites.length > 0 && (
                <span className="badge rounded-pill nav-badge ms-1">{favorites.length}</span>
              )}
            </Link>
            <Link to="/submit" className={`nav-link nav-pill ${isActive('/submit') ? 'active' : ''}`}>Share a Gem</Link>
            {isAdmin && (
              <Link to="/admin" className={`nav-link nav-pill nav-pill-admin d-flex align-items-center gap-1 ${isActive('/admin') ? 'active' : ''}`}>
                <BsGearFill size={13} /> Admin
              </Link>
            )}
          </div>

          <div className="d-flex align-items-center gap-3">
            {user ? (
              <div className="d-flex align-items-center gap-3">
                <Link to="/profile" className="user-name">Hi, {user.name}</Link>
                <button className="btn btn-ghost" onClick={logout}>Sign out</button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm px-4 py-2">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`mobile-menu d-lg-none ${menuOpen ? 'open' : ''}`}>
        <div className="container d-flex flex-column gap-1 py-2">
          <Link to="/" className={`mobile-link ${isActive('/') ? 'active' : ''}`}>Explore</Link>
          <Link to="/favorites" className={`mobile-link ${isActive('/favorites') ? 'active' : ''}`}>
            Saved {favorites.length > 0 && `(${favorites.length})`}
          </Link>
          <Link to="/submit" className={`mobile-link ${isActive('/submit') ? 'active' : ''}`}>Share a Gem</Link>
          {user && (
            <Link to="/profile" className={`mobile-link d-flex align-items-center gap-2 ${isActive('/profile') ? 'active' : ''}`}>
              <BsPersonFill /> My Profile
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={`mobile-link d-flex align-items-center gap-2 ${isActive('/admin') ? 'active' : ''}`}>
              <BsGearFill /> Admin Dashboard
            </Link>
          )}
          {user && (
            <button className="mobile-link text-start btn btn-link p-0 ps-3" onClick={logout}>Sign out</button>
          )}
          {!user && (
            <Link to="/login" className="mobile-link" style={{ color: 'var(--amber)' }}>Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
