import { useApp } from '../context/AppContext';
import { CategoryIcon } from '../utils/categoryIcons';

// Renders a category's Bootstrap icon + display name, looked up from the
// dynamic categories list (loaded from /api/categories) instead of a
// hardcoded frontend enum — so admin-added categories show up correctly
// everywhere without a frontend deploy.
export default function CategoryTag({ slug, iconOnly = false, className = '' }) {
  const { getCategory } = useApp();
  const category = getCategory(slug);

  return (
    <span className={`d-inline-flex align-items-center gap-1 ${className}`}>
      <CategoryIcon iconKey={category.icon} />
      {!iconOnly && <span>{category.name}</span>}
    </span>
  );
}
