export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://unirankers.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/settings', '/notifications', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
