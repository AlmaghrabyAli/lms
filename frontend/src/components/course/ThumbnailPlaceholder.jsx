import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function ThumbnailPlaceholder({ thumbnailUrl, title, className }) {
  const [hasError, setHasError] = useState(false);

  const showImage = Boolean(thumbnailUrl) && !hasError;

  return (
    <div
      className={cn(
        'relative aspect-video w-full overflow-hidden bg-gradient-to-br from-primary-tint to-white flex items-center justify-center',
        className,
      )}
    >
      {showImage ? (
        <img
          src={thumbnailUrl}
          alt={title || 'Course thumbnail'}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <BookOpen className="w-10 h-10 text-primary/40" strokeWidth={1.5} aria-hidden="true" />
      )}
    </div>
  );
}
