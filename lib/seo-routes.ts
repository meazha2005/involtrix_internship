export interface SeoRoute {
  path: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
  lastmod?: string;
}

export const seoRoutes: SeoRoute[] = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
  { path: '/login', changefreq: 'monthly', priority: 0.7 },
  { path: '/register', changefreq: 'monthly', priority: 0.8 },
  { path: '/verify', changefreq: 'monthly', priority: 0.6 },
];
