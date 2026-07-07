import { Link } from 'react-router-dom';
import { BsGem, BsHeartFill } from 'react-icons/bs';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="hg-footer">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between gap-5 pb-4 footer-top">
          <div>
            <Link to="/" className="footer-logo d-flex align-items-center gap-2 mb-2">
              <BsGem className="footer-gem" />
              <span>Hidden<em>Gems</em></span>
            </Link>
            <p className="footer-tagline mb-0">
              Community-powered discovery of places<br />the guidebooks missed.
            </p>
          </div>
          <div className="d-flex gap-5 flex-wrap">
            <div className="d-flex flex-column gap-2">
              <h5>Explore</h5>
              <Link to="/">All Places</Link>
              <Link to="/favorites">Saved Gems</Link>
              <Link to="/submit">Share a Gem</Link>
            </div>
            <div className="d-flex flex-column gap-2">
              <h5>Platform</h5>
              <Link to="/login">Sign In</Link>
              <Link to="/admin">Admin</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom text-center">
          <p className="mb-0 d-inline-flex align-items-center gap-1">
            © 2025 Hidden Gems Explorer · Built with <BsHeartFill size={11} /> for the community
          </p>
        </div>
      </div>
    </footer>
  );
}
