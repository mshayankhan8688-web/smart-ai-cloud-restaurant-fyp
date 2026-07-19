import type { MenuCategory } from '@/types';
import {
  Grid3X3, Soup, Utensils, Pizza, ChefHat, Fish, Salad, CupSoda, IceCream, Star,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Grid3X3, Soup, Utensils, Pizza, ChefHat, Fish, Salad, CupSoda, IceCream, Star,
};

interface CategoryTabsProps {
  categories: MenuCategory[];
  activeCategory: string;
  onSelect: (id: string) => void;
}

export function CategoryTabs({ categories, activeCategory, onSelect }: CategoryTabsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map((cat) => {
        const Icon = iconMap[cat.icon] || Grid3X3;
        const isActive = cat.id === activeCategory;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap text-sm font-medium transition-all duration-200 shrink-0 ${
              isActive
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
                : 'bg-white dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-700 hover:border-primary-300 dark:hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-400'
            }`}
          >
            {Icon && <Icon size={16} />}
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
