import { PRODUCTS } from './data/products';

export const dynamic = 'force-static';

const SITE_URL = 'https://pikaworks.kr';

export default function sitemap() {
  const lastModified = new Date();
  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...PRODUCTS.map((p) => ({
      url: `${SITE_URL}/products/${p.slug}`,
      lastModified,
      // 블로그 연동 페이지는 글이 올라올 때마다 바뀌니 weekly, 나머지는 monthly
      changeFrequency: p.slug === 'blog' ? 'weekly' : 'monthly',
      priority: 0.8,
    })),
  ];
}
