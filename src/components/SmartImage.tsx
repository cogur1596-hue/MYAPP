import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { resolveListingImageUrl } from '../lib/supabase';

interface SmartImageProps {
  src?: string | null;
  category?: string | null;
  title?: string | null;
  alt: string;
  className?: string;
}

export default function SmartImage({
  src,
  category,
  title,
  alt,
  className = 'w-full h-full object-cover',
}: SmartImageProps) {
  const resolvedSrc = resolveListingImageUrl(src, category, title);
  const [currentSrc, setCurrentSrc] = useState(resolvedSrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(resolveListingImageUrl(src, category, title));
    setFailed(false);
  }, [src, category, title]);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-100 to-slate-200 text-slate-500 p-4 text-center">
        <Package className="w-8 h-8 text-indigo-400 mb-2" />
        <span className="text-xs font-medium text-slate-600 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        const fallback = resolveListingImageUrl(null, category, title);
        if (currentSrc !== fallback) {
          setCurrentSrc(fallback);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
