import { MetadataRoute } from 'next';
import { seoRoutes } from '@/lib/seo-routes';
import { BRAND } from '@/lib/brand';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.PUBLIC_URL || process.env.SITE_URL || BRAND.portalUrl).replace(/\/$/, '');
  return seoRoutes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: route.lastmod ? new Date(route.lastmod) : new Date(),
    changeFrequency: route.changefreq || 'weekly',
    priority: route.priority !== undefined ? route.priority : 0.8,
  }));
}
