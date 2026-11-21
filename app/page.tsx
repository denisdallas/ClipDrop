import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'
import { SITE_URL } from './site'

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
}

export default function HomePage() {
  return <Downloader platform="all" adsterraPlacementKey={process.env.key_2} />
}
