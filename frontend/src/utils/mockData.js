// Price ranges are a small fixed set tied to the backend enum
// (models/Place.js: priceRange: ['budget','mid','premium']), so they stay
// hardcoded here — unlike categories, which are now fully dynamic and
// loaded from the API (see AppContext.categories / components/CategoryTag).

export const PRICE_RANGES = [
  { id: 'budget', label: 'Budget Friendly', symbol: '$' },
  { id: 'mid', label: 'Mid Range', symbol: '$$' },
  { id: 'premium', label: 'Premium', symbol: '$$$' },
];

export const getPriceSymbol = (priceId) => {
  const p = PRICE_RANGES.find(r => r.id === priceId);
  return p ? p.symbol : '$';
};

export const getPriceLabel = (priceId) => {
  const p = PRICE_RANGES.find(r => r.id === priceId);
  return p ? p.label : priceId;
};
