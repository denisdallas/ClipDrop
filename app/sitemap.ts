import type { MetadataRoute } from 'next'
import { PUBLIC_ROUTE_PATHS, SITE_URL } from './site'

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTE_PATHS.map((path) => ({
    url: path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`,
  }))
}
