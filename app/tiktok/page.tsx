import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'
import { SITE_URL } from '../site'

export const metadata: Metadata = {
  title: 'TikTok Video Downloader | ClipDrop',
  description: 'Preview public TikTok videos and photo posts with ClipDrop. Paste a TikTok link to see available media formats.',
  alternates: { canonical: `${SITE_URL}/tiktok` },
}

export default function TikTokPage() {
  return <Downloader platform="tiktok" />
}
