import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'TikTok Video Downloader | ClipDrop',
  description: 'Preview public TikTok videos and photo posts with ClipDrop. Paste a TikTok link to see available media formats.',
}

export default function TikTokPage() {
  return <Downloader platform="tiktok" />
}
