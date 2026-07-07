import {
  BsCupHotFill,
  BsForkKnife,
  BsTreeFill,
  BsBookFill,
  BsPaletteFill,
  BsBasket3Fill,
  BsSunsetFill,
  BsShopWindow,
  BsCameraFill,
  BsMusicNoteBeamed,
  BsUmbrellaFill,
  BsBuildingFill,
  BsGem,
  BsStars,
} from 'react-icons/bs';

// Central registry mapping a category's `icon` key (stored in the DB, set by
// admins from the dropdown in Admin > Categories) to a Bootstrap Icon
// component from react-icons/bs. This replaces free-typed emoji so every
// category renders a consistent, real icon instead of relying on the
// admin's device/OS emoji font.
export const CATEGORY_ICON_OPTIONS = [
  { key: 'cafe', label: 'Cafe', Icon: BsCupHotFill },
  { key: 'restaurant', label: 'Restaurant', Icon: BsForkKnife },
  { key: 'park', label: 'Park', Icon: BsTreeFill },
  { key: 'bookshop', label: 'Bookshop', Icon: BsBookFill },
  { key: 'art', label: 'Art', Icon: BsPaletteFill },
  { key: 'market', label: 'Market', Icon: BsBasket3Fill },
  { key: 'viewpoint', label: 'Viewpoint', Icon: BsSunsetFill },
  { key: 'shop', label: 'Shop', Icon: BsShopWindow },
  { key: 'photo', label: 'Photo Spot', Icon: BsCameraFill },
  { key: 'music', label: 'Music', Icon: BsMusicNoteBeamed },
  { key: 'outdoors', label: 'Outdoors', Icon: BsUmbrellaFill },
  { key: 'landmark', label: 'Landmark', Icon: BsBuildingFill },
  { key: 'gem', label: 'Hidden Gem', Icon: BsGem },
  { key: 'other', label: 'Other', Icon: BsStars },
];

const ICON_MAP = Object.fromEntries(CATEGORY_ICON_OPTIONS.map(({ key, Icon }) => [key, Icon]));

export const DEFAULT_CATEGORY_ICON_KEY = 'other';

// Returns the Bootstrap Icon component for a given category icon key,
// falling back to a generic sparkle icon for unknown/legacy values
// (e.g. old categories that still have an emoji saved in `icon`).
export function getCategoryIcon(iconKey) {
  return ICON_MAP[iconKey] || BsStars;
}

// <CategoryIcon iconKey={category.icon} className="cat-icon" />
export function CategoryIcon({ iconKey, ...props }) {
  const Icon = getCategoryIcon(iconKey);
  return <Icon aria-hidden="true" {...props} />;
}
