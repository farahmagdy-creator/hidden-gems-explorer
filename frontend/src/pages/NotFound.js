import { Link } from 'react-router-dom';
import { BsCompass, BsArrowLeft } from 'react-icons/bs';

export default function NotFound() {
  return (
    <div className="page not-found">
      <div className="container">
        <div className="empty-state">
          <div style={{ fontSize: '3rem' }}><BsCompass /></div>
          <h3>Lost the trail?</h3>
          <p>This page doesn't exist — maybe it moved, or maybe it was never a gem to begin with.</p>
          <Link to="/" className="btn btn-primary mt-3 d-inline-flex align-items-center gap-2">
            <BsArrowLeft /> Back to Explore
          </Link>
        </div>
      </div>
    </div>
  );
}
