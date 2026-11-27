import React, { useState } from 'react';
import { Pizza } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClassName = 'w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e1e8fd] to-[#dce2f7] dark:from-[#1e293b] dark:to-[#171b26] text-[#004b6e] dark:text-[#8cceff]',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={fallbackClassName} role="img" aria-label={alt}>
        <Pizza className="w-7 h-7 opacity-75" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
