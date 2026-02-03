
import React, { useEffect } from 'react';
import { getSettings } from '../utils/storage';

interface SEOProps {
  title: string;
  description?: string;
}

const SEO: React.FC<SEOProps> = ({ title, description }) => {
  const settings = getSettings();
  const siteName = settings.siteName || 'BK Academy';
  const fullTitle = `${title} | ${siteName}`;

  useEffect(() => {
    document.title = fullTitle;
    
    // Update meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description || 'Professional educational platform');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description || 'Professional educational platform';
      document.head.appendChild(meta);
    }
  }, [fullTitle, description]);

  return null;
};

export default SEO;
