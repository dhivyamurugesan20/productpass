import React, { useEffect, useState } from 'react';
import {
  Laptop,
  Smartphone,
  Headphones,
  Coffee,
  Camera,
  Monitor,
  Watch,
  Router,
  Package,
} from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
}

export function ProductImage({ src, alt, category, className = 'w-full h-40' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const Icon = (() => {
    switch ((category || '').toLowerCase()) {
      case 'laptops':
        return Laptop;
      case 'smartphones':
        return Smartphone;
      case 'audio':
        return Headphones;
      case 'home appliances':
        return Coffee;
      case 'imaging':
        return Camera;
      case 'displays':
        return Monitor;
      case 'wearables':
        return Watch;
      case 'networking':
        return Router;
      default:
        return Package;
    }
  })();

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-indigo-50/40 text-slate-400 border border-slate-200/70 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-7 h-7 stroke-[1.5] text-slate-500" aria-hidden="true" />
        <span className="mt-1.5 text-[11px] font-medium text-slate-500 px-2 truncate max-w-full">
          {category || 'Hardware'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-slate-100 ${className}`}
    />
  );
}
