import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_URL;
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/admin'],
      },
      {
        // Explicit Googlebot group (required by the SEO audit).
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/admin', '/api/admin'],
      },
      {
        // Allow AI answer engines to read public content, keep admin private.
        userAgent: [
          'GPTBot',
          'Google-Extended',
          'CCBot',
          'ClaudeBot',
          'PerplexityBot',
          'anthropic-ai',
        ],
        allow: '/',
        disallow: ['/admin', '/api/admin'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
