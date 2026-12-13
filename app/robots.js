export default () => ({ rules: { userAgent: '*', disallow: '/admin' }, sitemap: process.env.SITE_URL + '/sitemap.xml' });
