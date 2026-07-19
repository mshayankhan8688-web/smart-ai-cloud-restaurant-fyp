const CATEGORY_IMAGES: Record<string, string> = {
  starters:
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
  'main-course':
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
  pizza:
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
  pasta:
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80',
  seafood:
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80',
  salads:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  beverages:
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80',
  desserts:
    'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&q=80',
  specials:
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
};

// Per-dish photos keyed by menu item id (see src/data/menu.ts)
const DISH_IMAGES: Record<string, string> = {
  // Starters
  'st-001': 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&q=80', // bruschetta
  'st-002': 'https://images.unsplash.com/photo-1604909052743-94e838986d24?w=800&q=80', // calamari
  'st-003': 'https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?w=800&q=80', // tuna tartare
  'st-004': 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80', // onion soup
  // Main Course
  'mc-001': 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80', // ribeye steak
  'mc-002': 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&q=80', // roast chicken
  'mc-003': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80', // lamb tagine
  'mc-004': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80', // beef wellington
  'mc-005': 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&q=80', // mushroom risotto
  // Pizza
  'pz-001': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80', // margherita
  'pz-002': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80', // diavola
  'pz-003': 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&q=80', // truffle mushroom
  'pz-004': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80', // quattro formaggi
  // Pasta
  'pa-001': 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&q=80', // carbonara
  'pa-002': 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&q=80', // lobster fettuccine
  'pa-003': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80', // penne arrabbiata
  // Seafood
  'sf-001': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80', // salmon
  'sf-002': 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=800&q=80', // octopus
  // Salads
  'sl-001': 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=800&q=80', // caesar salad
  'sl-002': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80', // mediterranean bowl
  // Beverages
  'be-001': 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=800&q=80', // espresso
  'be-002': 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=800&q=80', // orange juice
  'be-003': 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=800&q=80', // lemonade
  'be-004': 'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?w=800&q=80', // italian soda
  'be-005': 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=800&q=80', // wine
  'be-006': 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800&q=80', // craft beer
  // Desserts
  'de-001': 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80', // tiramisu
  'de-002': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80', // panna cotta
  'de-003': 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80', // chocolate fondant
  'de-004': 'https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=800&q=80', // gelato
  // Chef Specials
  'sp-001': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', // wagyu burger
  'sp-002': 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800&q=80', // seafood platter
};

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=85';

export const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=900&q=80';

export const GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&q=80',
  'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600&q=80',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
  'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=600&q=80',
];

/**
 * Returns the best image for a dish.
 * Priority: explicit image > per-dish photo (by id) > category fallback.
 */
export function getFoodImage(category: string, image?: string, dishId?: string): string {
  if (image) return image;
  if (dishId && DISH_IMAGES[dishId]) return DISH_IMAGES[dishId];
  return CATEGORY_IMAGES[category] ?? CATEGORY_IMAGES.specials;
}
