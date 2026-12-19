import {
  Construction,
  Droplets,
  HelpCircle,
  Lightbulb,
  Trash2,
  Waves,
} from 'lucide-react';
import { getCategoryLabel } from '../utils/constants';

export function CategoryIcon({ category, size = 15 }) {
  switch (category) {
    case 'Road':
      return <Construction size={size} />;
    case 'Water':
      return <Droplets size={size} />;
    case 'Electricity':
      return <Lightbulb size={size} />;
    case 'Garbage':
      return <Trash2 size={size} />;
    case 'Drainage':
      return <Waves size={size} />;
    case 'Other':
    default:
      return <HelpCircle size={size} />;
  }
}

export default function CategoryBadge({ category }) {
  return (
    <span className="category-badge">
      <CategoryIcon category={category} size={13} />
      {getCategoryLabel(category)}
    </span>
  );
}
