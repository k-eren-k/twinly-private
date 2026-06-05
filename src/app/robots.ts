import { MetadataRoute } from 'next';
import { getCanonicalAppOrigin } from '@/lib/paddle-utils';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = getCanonicalAppOrigin();

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/admin/',
                '/admin-login/',
                '/dashboard/',
                '/api/',
                '/auth/',
            ],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
