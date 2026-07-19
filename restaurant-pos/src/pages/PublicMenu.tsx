import { useState, useMemo } from 'react';
import { Star } from 'lucide-react';
import { menuItems, menuCategories } from '@/data/menu';
import { getFoodImage } from '@/utils/foodImages';
import { formatCurrency } from '@/utils/formatters';

const publicCategories = menuCategories.filter((c) => c.id !== 'all');

export function PublicMenu() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return menuItems.filter((i) => i.available);
    return menuItems.filter((i) => i.available && i.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="pt-20">
      {/* Header banner */}
      <section className="relative py-24 sm:py-32 bg-secondary-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-30 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-secondary-900/80 to-secondary-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-primary-400 text-sm uppercase tracking-[0.3em] mb-4">Discover</p>
          <h1 className="font-display text-5xl sm:text-6xl font-bold text-white mb-4">Our Menu</h1>
          <p className="text-secondary-400 max-w-xl mx-auto">
            From wood-fired mains to delicate desserts — every dish is prepared fresh in our kitchen.
          </p>
        </div>
      </section>

      {/* Category tabs */}
      <section className="sticky top-20 z-40 bg-white/95 backdrop-blur-md border-b border-secondary-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            <button
              onClick={() => setActiveCategory('all')}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                activeCategory === 'all'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-secondary-100 text-secondary-600 hover:bg-secondary-200'
              }`}
            >
              All Dishes
            </button>
            {publicCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-secondary-100 text-secondary-600 hover:bg-secondary-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Menu grid */}
      <section className="py-16 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-secondary-500 mb-8">
            {filtered.length} dish{filtered.length !== 1 ? 'es' : ''} available
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {filtered.map((dish) => (
              <article
                key={dish.id}
                className="flex gap-5 p-4 sm:p-5 bg-white rounded-2xl border border-secondary-200 food-card-hover group"
              >
                <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-xl overflow-hidden">
                  <img
                    src={getFoodImage(dish.category, dish.image, dish.id)}
                    alt={dish.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-secondary-900">
                      {dish.name}
                    </h3>
                    <span className="text-primary-600 font-bold shrink-0">
                      {formatCurrency(dish.price)}
                    </span>
                  </div>
                  <p className="text-sm text-secondary-500 leading-relaxed line-clamp-2 mb-2">
                    {dish.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {(dish.isFeatured || dish.isPopular) && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                        <Star size={10} fill="currentColor" />
                        {dish.isFeatured ? 'Chef Special' : 'Popular'}
                      </span>
                    )}
                    {dish.allergens && dish.allergens.length > 0 && (
                      <span className="text-xs text-secondary-400">
                        Contains: {dish.allergens.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="text-center text-secondary-500 py-16">No dishes in this category right now.</p>
          )}
        </div>
      </section>
    </div>
  );
}
