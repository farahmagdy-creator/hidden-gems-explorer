import { useState, useEffect, useCallback } from 'react';
import {
  BsGearFill, BsStars, BsGeoAltFill, BsCheckLg, BsXLg, BsStarFill, BsPlusLg, BsTrashFill,
} from 'react-icons/bs';
import { useApp } from '../context/AppContext';
import { adminPlacesAPI, adminUsersAPI, adminCategoriesAPI, adminReviewsAPI } from '../utils/endpoints';
import CategoryTag from '../components/CategoryTag';
import { CategoryIcon, CATEGORY_ICON_OPTIONS, DEFAULT_CATEGORY_ICON_KEY } from '../utils/categoryIcons';
import './Admin.css';

const TABS = [
  { id: 'pending', label: 'Pending Review' },
  { id: 'published', label: 'Published' },
  { id: 'categories', label: 'Categories' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'users', label: 'Users' },
];

export default function Admin() {
  const { user, refreshCategories } = useApp();
  const [activeTab, setActiveTab] = useState('pending');

  const [pending, setPending] = useState([]);
  const [allPlaces, setAllPlaces] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // id of item being acted on
  const [toast, setToast] = useState(null);

  // New-category form
  const [catForm, setCatForm] = useState({ name: '', slug: '', icon: DEFAULT_CATEGORY_ICON_KEY });
  const [catSubmitting, setCatSubmitting] = useState(false);
  const [catError, setCatError] = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pendingData, allData, usersData, categoriesData, reviewsData] = await Promise.all([
        adminPlacesAPI.getPending(),
        adminPlacesAPI.getAll(),
        adminUsersAPI.getAll(),
        adminCategoriesAPI.getAll(),
        adminReviewsAPI.getAll(),
      ]);
      setPending(pendingData);
      setAllPlaces(allData);
      setUsers(usersData);
      setCategories(categoriesData);
      setReviews(reviewsData);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const approve = async (id, name) => {
    setActionLoading(id);
    try {
      await adminPlacesAPI.approve(id);
      setPending(prev => prev.filter(p => p._id !== id));
      await loadAll();
      showToast(`"${name}" approved and published`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to approve', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const reject = async (id, name) => {
    if (!window.confirm(`Reject and permanently remove "${name}"?`)) return;
    setActionLoading(id);
    try {
      await adminPlacesAPI.reject(id);
      setPending(prev => prev.filter(p => p._id !== id));
      showToast(`"${name}" rejected`, 'error');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reject', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const removePlace = async (id, name) => {
    if (!window.confirm(`Permanently remove "${name}" from the platform?`)) return;
    setActionLoading(id);
    try {
      await adminPlacesAPI.remove(id);
      setAllPlaces(prev => prev.filter(p => p._id !== id));
      showToast(`"${name}" removed`, 'error');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const toggleFeatured = async (id, name) => {
    setActionLoading(id);
    try {
      const updated = await adminPlacesAPI.toggleFeature(id);
      setAllPlaces(prev => prev.map(p => p._id === id ? updated : p));
      showToast(`"${name}" ${updated.isFeatured ? 'featured' : 'unfeatured'}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const setUserRole = async (id, name, newRole) => {
    const confirmMsg = newRole === 'admin'
      ? `Make "${name}" an admin? They'll get full access to this dashboard.`
      : `Remove admin access from "${name}"?`;
    if (!window.confirm(confirmMsg)) return;

    setActionLoading(id);
    try {
      const updated = await adminUsersAPI.setRole(id, newRole);
      setUsers(prev => prev.map(u => u._id === id ? updated : u));
      showToast(`"${name}" is now ${newRole === 'admin' ? 'an admin' : 'a regular user'}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update role', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const removeUser = async (id, name) => {
    if (!window.confirm(`Permanently delete "${name}"'s account?`)) return;
    setActionLoading(id);
    try {
      await adminUsersAPI.remove(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      showToast(`"${name}" account deleted`, 'error');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const createCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim() || !catForm.slug.trim()) return;
    setCatSubmitting(true);
    setCatError('');
    try {
      const created = await adminCategoriesAPI.create({
        name: catForm.name.trim(),
        slug: catForm.slug.trim().toLowerCase(),
        icon: catForm.icon || DEFAULT_CATEGORY_ICON_KEY,
      });
      setCategories(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setCatForm({ name: '', slug: '', icon: DEFAULT_CATEGORY_ICON_KEY });
      refreshCategories();
      showToast(`Category "${created.name}" added`);
    } catch (err) {
      setCatError(err.response?.data?.message || 'Could not create category');
    } finally {
      setCatSubmitting(false);
    }
  };

  const toggleCategoryActive = async (cat) => {
    setActionLoading(cat._id);
    try {
      const updated = await adminCategoriesAPI.update(cat._id, { isActive: !cat.isActive });
      setCategories(prev => prev.map(c => c._id === cat._id ? updated : c));
      refreshCategories();
      showToast(`"${cat.name}" ${updated.isActive ? 'enabled' : 'disabled'}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update category', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const deleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"? This only works if no places use it.`)) return;
    setActionLoading(cat._id);
    try {
      await adminCategoriesAPI.remove(cat._id);
      setCategories(prev => prev.filter(c => c._id !== cat._id));
      refreshCategories();
      showToast(`"${cat.name}" deleted`, 'error');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete category — it may still be in use', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const deleteReview = async (review) => {
    if (!window.confirm(`Delete this review by "${review.name}"?`)) return;
    setActionLoading(review._id);
    try {
      await adminReviewsAPI.remove(review._id);
      setReviews(prev => prev.filter(r => r._id !== review._id));
      showToast('Review deleted', 'error');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete review', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const publishedPlaces = allPlaces.filter(p => p.approved);

  const tabCounts = {
    pending: pending.length,
    published: publishedPlaces.length,
    categories: categories.length,
    reviews: reviews.length,
    users: users.length,
  };

  if (loading) {
    return (
      <div className="page admin-page d-flex align-items-center justify-content-center">
        <div className="spinner-border text-brand" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="page admin-page">
      {toast && (
        <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>
      )}

      <div className="container">
        {/* Header */}
        <div className="admin-header">
          <div>
            <p className="admin-eyebrow d-flex align-items-center gap-2">
              <BsGearFill /> Admin Panel
            </p>
            <h1 className="admin-title">Content Management</h1>
          </div>
          <div className="admin-stats">
            <div className="admin-stat">
              <span className="stat-num">{allPlaces.filter(p => p.approved).length}</span>
              <span className="stat-lbl">Published</span>
            </div>
            <div className="admin-stat">
              <span className="stat-num pending-num">{pending.length}</span>
              <span className="stat-lbl">Pending</span>
            </div>
            <div className="admin-stat">
              <span className="stat-num">{allPlaces.filter(p => p.isFeatured).length}</span>
              <span className="stat-lbl">Featured</span>
            </div>
            <div className="admin-stat">
              <span className="stat-num">{users.length}</span>
              <span className="stat-lbl">Users</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tabCounts[tab.id] > 0 && (
                <span className={`tab-count ${tab.id === 'pending' ? 'orange' : ''}`}>
                  {tabCounts[tab.id]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── PENDING ── */}
        {activeTab === 'pending' && (
          <div className="admin-list">
            {pending.length === 0 ? (
              <div className="admin-empty">
                <div style={{ fontSize: '2.5rem' }}><BsStars /></div>
                <h3>All caught up!</h3>
                <p>No submissions waiting for review.</p>
              </div>
            ) : (
              pending.map(p => (
                <div key={p._id} className="admin-card">
                  <img src={p.images?.[0]} alt={p.name} className="admin-card-img" />
                  <div className="admin-card-body">
                    <div className="admin-card-top">
                      <div>
                        <span className="admin-category-badge">
                          <CategoryTag slug={p.category} />
                        </span>
                        <h3 className="admin-card-name">{p.name}</h3>
                        <p className="admin-card-location d-flex align-items-center gap-1">
                          <BsGeoAltFill size={11} /> {p.location}, {p.city}
                        </p>
                      </div>
                      <div className="admin-card-meta">
                        <span>By <strong>{p.submittedBy?.name || p.submitterName || 'Unknown'}</strong></span>
                        <span>{new Date(p.createdAt).toLocaleDateString('en-GB')}</span>
                      </div>
                    </div>
                    <p className="admin-card-desc">{p.description}</p>
                    <div className="admin-card-tags">
                      {(p.tags || []).map(t => <span key={t} className="badge bg-tag">#{t}</span>)}
                    </div>
                    <div className="admin-actions">
                      <button
                        className="action-approve d-inline-flex align-items-center gap-1"
                        onClick={() => approve(p._id, p.name)}
                        disabled={actionLoading === p._id}
                      >
                        {actionLoading === p._id ? 'Working…' : <><BsCheckLg /> Approve & Publish</>}
                      </button>
                      <button
                        className="action-reject d-inline-flex align-items-center gap-1"
                        onClick={() => reject(p._id, p.name)}
                        disabled={actionLoading === p._id}
                      >
                        <BsXLg /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── PUBLISHED (all places) ── */}
        {activeTab === 'published' && (
          <div className="admin-table-wrap table-responsive">
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Place</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {publishedPlaces.map(p => (
                  <tr key={p._id}>
                    <td><div className="table-place-name">{p.name}</div></td>
                    <td>
                      <span className="table-cat">
                        <CategoryTag slug={p.category} />
                      </span>
                    </td>
                    <td className="table-location">{p.location}</td>
                    <td>
                      <span className={`status-pill ${p.approved ? 'approved' : 'waiting'}`}>
                        {p.approved ? 'Live' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <span className="table-rating d-inline-flex align-items-center gap-1">
                        {p.rating ? <><BsStarFill size={11} /> {p.rating}</> : '—'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`featured-toggle ${p.isFeatured ? 'on' : 'off'}`}
                        onClick={() => toggleFeatured(p._id, p.name)}
                        disabled={!p.approved || actionLoading === p._id}
                      >
                        {p.isFeatured ? 'Featured' : '+ Feature'}
                      </button>
                    </td>
                    <td>
                      <button
                        className="table-remove"
                        onClick={() => removePlace(p._id, p.name)}
                        disabled={actionLoading === p._id}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── CATEGORIES ── */}
        {activeTab === 'categories' && (
          <div className="admin-list">
            <div className="admin-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0px' }}>
              <h3 className="admin-card-name" style={{ margin: 0, whiteSpace: 'nowrap' }}>Add a Category</h3>
              {catError && <div className="auth-server-error" style={{ width: '100%' }}>{catError}</div>}
              <form onSubmit={createCategory} className="d-flex flex-wrap gap-2 align-items-end" style={{ marginLeft: '60px' }}>
                <div>
                  <label className="form-label">Name</label>
                  <input
                    className="form-control"
                    placeholder="e.g. Museum"
                    value={catForm.name}
                    onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">Slug</label>
                  <input
                    className="form-control"
                    placeholder="e.g. museum"
                    value={catForm.slug}
                    onChange={e => setCatForm(f => ({ ...f, slug: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">Icon</label>
                  <div className="d-flex align-items-center gap-2">
                    <select
                      className="form-control"
                      style={{ width: '170px' }}
                      value={catForm.icon}
                      onChange={e => setCatForm(f => ({ ...f, icon: e.target.value }))}
                    >
                      {CATEGORY_ICON_OPTIONS.map(opt => (
                        <option key={opt.key} value={opt.key}>{opt.label}</option>
                      ))}
                    </select>
                    <CategoryIcon iconKey={catForm.icon} style={{ fontSize: '1.3rem' }} />
                  </div>
                </div>
                <button type="submit" className="action-approve d-inline-flex align-items-center gap-1" disabled={catSubmitting}>
                  <BsPlusLg /> {catSubmitting ? 'Adding…' : 'Add Category'}
                </button>
              </form>
            </div>

            {categories.map(cat => (
              <div key={cat._id} className="admin-card" style={{ padding: '14px 20px' }}>
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex align-items-center gap-2">
                    <CategoryIcon iconKey={cat.icon} style={{ fontSize: '1.3rem' }} />
                    <div>
                      <div className="admin-card-name" style={{ fontSize: '0.95rem' }}>{cat.name}</div>
                      <div className="admin-card-location">/{cat.slug}</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-shrink-0">
                    <span className={`status-pill ${cat.isActive ? 'approved' : 'waiting'}`}>
                      {cat.isActive ? 'Active' : 'Disabled'}
                    </span>
                    <button
                      className="featured-toggle on"
                      onClick={() => toggleCategoryActive(cat)}
                      disabled={actionLoading === cat._id}
                    >
                      {cat.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      className="table-remove"
                      onClick={() => deleteCategory(cat)}
                      disabled={actionLoading === cat._id}
                    >
                      <BsTrashFill size={11} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── REVIEWS ── */}
        {activeTab === 'reviews' && (
          <div className="admin-table-wrap table-responsive">
            {reviews.length === 0 ? (
              <div className="admin-empty">
                <div style={{ fontSize: '2.5rem' }}><BsStars /></div>
                <h3>No reviews yet</h3>
              </div>
            ) : (
              <table className="table admin-table mb-0">
                <thead>
                  <tr>
                    <th>Place</th>
                    <th>Author</th>
                    <th>Rating</th>
                    <th>Review</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(r => (
                    <tr key={r._id}>
                      <td className="table-place-name">{r.place?.name || 'Unknown place'}</td>
                      <td className="table-location">{r.user?.name || r.name}</td>
                      <td>
                        <span className="table-rating d-inline-flex align-items-center gap-1">
                          <BsStarFill size={11} /> {r.rating}
                        </span>
                      </td>
                      <td style={{ maxWidth: '320px' }}>{r.text}</td>
                      <td className="table-location">{new Date(r.createdAt).toLocaleDateString('en-GB')}</td>
                      <td>
                        <button
                          className="table-remove"
                          onClick={() => deleteReview(r)}
                          disabled={actionLoading === r._id}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ── USERS ── */}
        {activeTab === 'users' && (
          <div className="admin-table-wrap table-responsive">
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div className="table-place-name">
                        {u.name} {u._id === user._id && <span className="you-badge">you</span>}
                      </div>
                    </td>
                    <td className="table-location">{u.email}</td>
                    <td>
                      <span className={`role-pill ${u.role}`}>
                        {u.role === 'admin' ? (
                          <span className="d-inline-flex align-items-center gap-1"><BsGearFill size={10} /> Admin</span>
                        ) : 'User'}
                      </span>
                    </td>
                    <td className="table-location">
                      {new Date(u.createdAt).toLocaleDateString('en-GB')}
                    </td>
                    <td>
                      <div className="user-actions">
                        {u.role === 'admin' ? (
                          <button
                            className="table-remove"
                            onClick={() => setUserRole(u._id, u.name, 'user')}
                            disabled={u._id === user._id || actionLoading === u._id}
                            title={u._id === user._id ? "You can't demote yourself" : ''}
                          >
                            Remove Admin
                          </button>
                        ) : (
                          <button
                            className="action-approve"
                            style={{ padding: '5px 12px', fontSize: '0.75rem' }}
                            onClick={() => setUserRole(u._id, u.name, 'admin')}
                            disabled={actionLoading === u._id}
                          >
                            Make Admin
                          </button>
                        )}
                        <button
                          className="table-remove"
                          onClick={() => removeUser(u._id, u.name)}
                          disabled={u._id === user._id || actionLoading === u._id}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
