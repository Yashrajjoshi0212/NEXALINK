import { useState } from 'react';
import {
  Droplets,
  Hammer,
  Paintbrush,
  Sparkles,
  Sprout,
  Zap,
} from 'lucide-react';
import { CATEGORY_IMAGES } from '../data/seedData';
import { ServiceCategory } from '../types';

const FALLBACK_ICON: Record<ServiceCategory, typeof Droplets> = {
  Plumbing: Droplets,
  Cleaning: Sparkles,
  Electrical: Zap,
  Carpentry: Hammer,
  Painting: Paintbrush,
  Gardening: Sprout,
};

interface ServiceImageProps {
  category: ServiceCategory;
  alt?: string;
  className?: string;
}

export function ServiceImage({ category, alt, className = '' }: ServiceImageProps) {
  const [failed, setFailed] = useState(false);
  const asset = CATEGORY_IMAGES[category];
  const Icon = FALLBACK_ICON[category];

  if (failed || !asset?.src) {
    return (
      <div
        className={`bg-[#EFECE6] text-[#57534E] flex flex-col items-center justify-center gap-1.5 ${className}`}
        role="img"
        aria-label={alt || asset.alt}
      >
        <Icon className="w-6 h-6 text-[#B45309]" aria-hidden="true" />
        <span className="text-xs font-medium text-[#57534E]">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={asset.src}
      alt={alt || asset.alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
