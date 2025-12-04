import React, { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useLocation } from 'react-router-dom';

const MetaTags = () => {
  const { language } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    // Meta tags cho tiếng Việt
    const viMeta = {
      title: 'KidoLock - Phần mềm chặn web độc hại & kiểm soát trẻ em bằng AI',
      description: 'KidoLock giúp phụ huynh kiểm soát máy tính của con, chặn web đen, game, YouTube và phát hiện nội dung độc hại bằng AI để bảo vệ trẻ an toàn.',
      keywords: 'KidoLock, phần mềm chặn web, kiểm soát trẻ em, AI, bảo vệ trẻ, parental control, web filter',
      siteName: 'KidoLock',
      url: `https://kidolock.com${location.pathname}`,
      image: 'https://kidolock.com/banner.png',
      imageAlt: 'KidoLock - Phần mềm bảo vệ trẻ em',
      type: 'website'
    };

    // Meta tags cho tiếng Anh
    const enMeta = {
      title: 'KidoLock - Parental Control & AI Web Filter for Kids',
      description: 'KidoLock helps parents manage kids\' computer use, block games, YouTube, and detect harmful websites with AI for safe digital learning.',
      keywords: 'KidoLock, parental control, web filter, AI, kids safety, computer monitoring, digital learning',
      siteName: 'KidoLock',
      url: `https://kidolock.com${location.pathname}`,
      image: 'https://kidolock.com/banner.png',
      imageAlt: 'KidoLock - Kids Safety Software',
      type: 'website'
    };

    const currentMeta = language === 'vi' ? viMeta : enMeta;

    // Cập nhật title
    document.title = currentMeta.title;

    // Cập nhật hoặc tạo meta tags
    const updateMetaTag = (name, content, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let metaTag = document.querySelector(selector);
      
      if (!metaTag) {
        metaTag = document.createElement('meta');
        if (property) {
          metaTag.setAttribute('property', name);
        } else {
          metaTag.setAttribute('name', name);
        }
        document.head.appendChild(metaTag);
      }
      metaTag.setAttribute('content', content);
    };

    // Cập nhật các meta tags cơ bản
    updateMetaTag('description', currentMeta.description);
    updateMetaTag('keywords', currentMeta.keywords);
    updateMetaTag('author', 'KidoLock Team');
    updateMetaTag('robots', 'index, follow');
    updateMetaTag('viewport', 'width=device-width, initial-scale=1.0');

    // Cập nhật Open Graph tags (Facebook, LinkedIn, etc.)
    updateMetaTag('og:title', currentMeta.title, true);
    updateMetaTag('og:description', currentMeta.description, true);
    updateMetaTag('og:image', currentMeta.image, true);
    updateMetaTag('og:image:alt', currentMeta.imageAlt, true);
    updateMetaTag('og:url', currentMeta.url, true);
    updateMetaTag('og:type', currentMeta.type, true);
    updateMetaTag('og:site_name', currentMeta.siteName, true);
    updateMetaTag('og:locale', language === 'vi' ? 'vi_VN' : 'en_US', true);

    // Cập nhật Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image', true);
    updateMetaTag('twitter:title', currentMeta.title, true);
    updateMetaTag('twitter:description', currentMeta.description, true);
    updateMetaTag('twitter:image', currentMeta.image, true);
    updateMetaTag('twitter:image:alt', currentMeta.imageAlt, true);
    updateMetaTag('twitter:site', '@kidolock', true);
    updateMetaTag('twitter:creator', '@kidolock', true);

    // Cập nhật các meta tags khác
    updateMetaTag('theme-color', '#2563EB');
    updateMetaTag('msapplication-TileColor', '#2563EB');
    updateMetaTag('apple-mobile-web-app-capable', 'yes');
    updateMetaTag('apple-mobile-web-app-status-bar-style', 'default');
    updateMetaTag('apple-mobile-web-app-title', currentMeta.title);

  }, [language, location.pathname]);

  return null; // Component này không render gì cả
};

export default MetaTags;
