import api from './api';

// ===== AUTH =====
export const authAPI = {
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  login:    (data) => api.post('/auth/login', data).then(r => r.data),
  me:       ()     => api.get('/auth/me').then(r => r.data),
};

// ===== PLACES (public) =====
export const placesAPI = {
  // Returns { places, page, pages, total }
  getAll:  (params) => api.get('/places', { params }).then(r => r.data),
  getOne:  (id)      => api.get(`/places/${id}`).then(r => r.data),
  getMine: ()        => api.get('/places/mine').then(r => r.data),
  submit:  (data)    => api.post('/places', data).then(r => r.data),
  update:  (id, data) => api.patch(`/places/${id}`, data).then(r => r.data),
  remove:  (id)      => api.delete(`/places/${id}`).then(r => r.data),
};

// ===== PLACES (admin) =====
export const adminPlacesAPI = {
  getPending: ()     => api.get('/places/admin/pending').then(r => r.data),
  getAll:     ()     => api.get('/places/admin/all').then(r => r.data),
  approve:    (id)   => api.patch(`/places/admin/${id}/approve`).then(r => r.data),
  reject:     (id)   => api.patch(`/places/admin/${id}/reject`).then(r => r.data),
  toggleFeature: (id) => api.patch(`/places/admin/${id}/feature`).then(r => r.data),
  remove:     (id)   => api.delete(`/places/admin/${id}`).then(r => r.data),
};

// ===== REVIEWS (own collection — nested under a place) =====
export const reviewsAPI = {
  listForPlace: (placeId)         => api.get(`/places/${placeId}/reviews`).then(r => r.data),
  add:          (placeId, data)   => api.post(`/places/${placeId}/reviews`, data).then(r => r.data),
  update:       (placeId, reviewId, data) => api.patch(`/places/${placeId}/reviews/${reviewId}`, data).then(r => r.data),
  remove:       (placeId, reviewId) => api.delete(`/places/${placeId}/reviews/${reviewId}`).then(r => r.data),
};

// ===== REVIEWS (admin moderation, cross-place) =====
export const adminReviewsAPI = {
  getAll: ()        => api.get('/reviews/admin/all').then(r => r.data),
  remove: (reviewId) => api.delete(`/reviews/admin/${reviewId}`).then(r => r.data),
};

// ===== CATEGORIES (public) =====
export const categoriesAPI = {
  getActive: () => api.get('/categories').then(r => r.data),
};

// ===== CATEGORIES (admin) =====
export const adminCategoriesAPI = {
  getAll: ()          => api.get('/categories/admin/all').then(r => r.data),
  create: (data)      => api.post('/categories', data).then(r => r.data),
  update: (id, data)  => api.patch(`/categories/${id}`, data).then(r => r.data),
  remove: (id)         => api.delete(`/categories/${id}`).then(r => r.data),
};

// ===== USERS (admin) =====
export const adminUsersAPI = {
  getAll:        ()      => api.get('/users/admin').then(r => r.data),
  setRole:       (id, role) => api.patch(`/users/admin/${id}/role`, { role }).then(r => r.data),
  remove:        (id)    => api.delete(`/users/admin/${id}`).then(r => r.data),
};

// ===== FAVORITES =====
export const favoritesAPI = {
  getAll: ()       => api.get('/favorites').then(r => r.data),
  toggle: (placeId) => api.post(`/favorites/${placeId}`).then(r => r.data),
};
