import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'TikTok Video Downloader | ClipDrop',
  description: 'Check whether the configured provider can return media details and a downloadable file for a public TikTok link.',
}

export default function TikTokPage() {
  return <Downloader platform="tiktok" />
}
