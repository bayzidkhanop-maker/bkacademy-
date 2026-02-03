
import React, { useEffect, useState } from 'react';
import { getMediaFromDB } from '../utils/db';

interface AsyncImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  fallbackSrc?: string;
}

const AsyncImage: React.FC<AsyncImageProps> = ({ src, fallbackSrc, className, alt, ...props }) => {
  const [imageSrc, setImageSrc] = useState<string>(fallbackSrc || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadImage = async () => {
      setLoading(true);
      if (!src) {
        setImageSrc(fallbackSrc || '');
        setLoading(false);
        return;
      }

      // Check if it's a Database ID
      if (src.startsWith('media_')) {
        try {
          const url = await getMediaFromDB(src);
          if (active) setImageSrc(url || fallbackSrc || '');
        } catch (e) {
          console.error("Failed to load image from DB", e);
          if (active) setImageSrc(fallbackSrc || '');
        }
      } else {
        // Regular URL or Base64
        if (active) setImageSrc(src);
      }
      if (active) setLoading(false);
    };

    loadImage();

    return () => {
      active = false;
    };
  }, [src, fallbackSrc]);

  if (loading) {
    return <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 ${className}`}></div>;
  }

  return (
    <img 
      src={imageSrc} 
      alt={alt} 
      className={className} 
      onError={(e) => {
        if (fallbackSrc) (e.target as HTMLImageElement).src = fallbackSrc;
      }}
      {...props} 
    />
  );
};

export default AsyncImage;
