import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, favoritesAPI, categoriesAPI } from '../utils/endpoints';
import { DEFAULT_CATEGORY_ICON_KEY } from '../utils/categoryIcons';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [favorites, setFavorites] = useState([]); // array of place IDs
  const [categories, setCategories] = useState([]); // [{ _id, name, slug, icon }]
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Categories are public and needed on almost every page (filters, submit
  // form, badges) — load them once here instead of re-fetching per page.
  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const data = await categoriesAPI.getActive();
      setCategories(data || []);
    } catch {
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  // On mount: if a token exists, validate it and load the user
  useEffect(() => {
    const token = localStorage.getItem('hg_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    authAPI.me()
      .then((me) => {
        setUser(me);
        return favoritesAPI.getAll();
      })
      .then((favs) => {
        setFavorites((favs || []).map(p => p._id));
      })
      .catch(() => {
        localStorage.removeItem('hg_token');
        localStorage.removeItem('hg_user');
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('hg_token', token);
    localStorage.setItem('hg_user', JSON.stringify(userData));
    favoritesAPI.getAll()
      .then((favs) => setFavorites((favs || []).map(p => p._id)))
      .catch(() => {});
  };

  const logout = () => {
    setUser(null);
    setFavorites([]);
    localStorage.removeItem('hg_token');
    localStorage.removeItem('hg_user');
  };

  const toggleFavorite = useCallback(async (placeId) => {
    if (!user) {
      throw new Error('LOGIN_REQUIRED');
    }
    // optimistic update
    setFavorites(prev =>
      prev.includes(placeId) ? prev.filter(id => id !== placeId) : [...prev, placeId]
    );
    try {
      await favoritesAPI.toggle(placeId);
    } catch (err) {
      // revert on failure
      setFavorites(prev =>
        prev.includes(placeId) ? prev.filter(id => id !== placeId) : [...prev, placeId]
      );
      throw err;
    }
  }, [user]);

  const isFavorite = (placeId) => favorites.includes(placeId);

  const isAdmin = user?.role === 'admin';

  // Looks up a category by slug; falls back gracefully if categories
  // haven't loaded yet or the slug is unknown (e.g. a disabled category).
  const getCategory = useCallback((slug) => {
    return categories.find(c => c.slug === slug) || { name: slug, slug, icon: DEFAULT_CATEGORY_ICON_KEY };
  }, [categories]);

  return (
    <AppContext.Provider value={{
      user, authLoading, login, logout, isAdmin,
      favorites, toggleFavorite, isFavorite,
      categories, categoriesLoading, getCategory, refreshCategories: loadCategories,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
